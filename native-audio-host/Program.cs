using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text.Json;
using NAudio.CoreAudioApi;
using NAudio.Wave;
using GuguNativeAudio;

var host = new AudioHost();
string? line;
while ((line = Console.ReadLine()) is not null)
{
    host.Handle(line);
}
host.Dispose();

internal sealed class AudioHost : IDisposable
{
    private readonly object gate = new();
    private readonly HashSet<PlaybackSession> sessions = new();
    private readonly HashSet<PlaybackSession> fadingSessions = new();
    private readonly Dictionary<string, PlaybackSession> groupedSessions = new();

    public void Handle(string line)
    {
        var id = 0;
        try
        {
            using var document = JsonDocument.Parse(line);
            var root = document.RootElement;
            id = root.GetProperty("id").GetInt32();
            switch (root.GetProperty("command").GetString())
            {
                case "list-devices": ListDevices(id); break;
                case "key-state": KeyState(id, root); break;
                case "send-hotkey": _ = SendHotkey(id, root.GetProperty("key").GetInt32()); break;
                case "play": Play(id, root); break;
                case "stop": Stop(id, root); break;
                case "set-volume": SetVolume(id, root); break;
                default: Reply(new AudioReply { Id = id, Ok = false, Error = "未知原生音频命令" }); break;
            }
        }
        catch (Exception error)
        {
            Reply(new AudioReply { Id = id, Ok = false, Error = error.Message });
        }
    }

    private static MMDevice DefaultDevice(MMDeviceEnumerator enumerator) => enumerator.GetDefaultAudioEndpoint(DataFlow.Render, Role.Multimedia);

    [DllImport("user32.dll", ExactSpelling = true)]
    private static extern short GetAsyncKeyState(int virtualKey);

    private static bool KeyDown(int virtualKey) => (GetAsyncKeyState(virtualKey) & 0x8000) != 0;

    [StructLayout(LayoutKind.Sequential)]
    private struct KeyboardInput { public ushort key, scan; public uint flags, time; public UIntPtr extra; }
    [StructLayout(LayoutKind.Explicit, Size = 32)]
    private struct InputUnion { [FieldOffset(0)] public KeyboardInput keyboard; }
    [StructLayout(LayoutKind.Sequential)]
    private struct Input { public uint type; public InputUnion data; }
    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint SendInput(uint count, Input[] inputs, int size);
    private static readonly SemaphoreSlim inputGate = new(1, 1);
    private static Input KeyInput(int key, bool up = false) => new() { type = 1, data = new() { keyboard = new() { key = (ushort)key, flags = (up ? 2u : 0u) | (key is >= 33 and <= 46 ? 1u : 0u) } } };

    private static async Task SendHotkey(int id, int key)
    {
        if (!(key is 8 or 9 or 13 or 27 or 32 or >= 33 and <= 40 or 45 or 46 or >= 48 and <= 57 or >= 65 and <= 90 or >= 96 and <= 135))
        { Reply(new AudioReply { Id = id, Ok = false, NotSent = true, Error = "无效的播放器快捷键" }); return; }
        await inputGate.WaitAsync();
        var notSent = true;
        try
        {
            // Do not release the user's held modifiers or accidentally send Ctrl+Alt/Shift.
            var watch = Stopwatch.StartNew();
            while (KeyDown(0x10) || KeyDown(0x12) || KeyDown(0x5B) || KeyDown(0x5C) || KeyDown(key))
            {
                if (watch.ElapsedMilliseconds > 2000) throw new InvalidOperationException("请松开其他组合键后再触发背景音乐联动");
                await Task.Delay(15);
            }
            var controlHeld = KeyDown(0x11);
            var inputs = controlHeld ? new[] { KeyInput(key), KeyInput(key, true) } : new[] { KeyInput(0x11), KeyInput(key), KeyInput(key, true), KeyInput(0x11, true) };
            var sent = SendInput((uint)inputs.Length, inputs, Marshal.SizeOf<Input>());
            notSent = sent == 0;
            if (sent != inputs.Length)
            {
                if (sent > 0) SendInput(1, new[] { KeyInput(key, true) }, Marshal.SizeOf<Input>());
                if (!controlHeld && sent > 0) SendInput(1, new[] { KeyInput(0x11, true) }, Marshal.SizeOf<Input>());
                throw new InvalidOperationException("播放器快捷键发送失败，请确认播放器权限和全局快捷键设置");
            }
            Reply(new AudioReply { Id = id, Ok = true });
        }
        catch (Exception error) { Reply(new AudioReply { Id = id, Ok = false, NotSent = notSent, Error = error.Message }); }
        finally { inputGate.Release(); }
    }

    private static void KeyState(int id, JsonElement root)
    {
        // Read only explicitly configured keys. No keyboard hook or key interception.
        if (root.TryGetProperty("keys", out var requested) && requested.ValueKind == JsonValueKind.Array)
        {
            var keys = requested.EnumerateArray().Take(256).Select(item => item.GetInt32()).Where(key => key > 0 && key < 256).Distinct().Where(KeyDown).ToArray();
            Reply(new AudioReply { Id = id, Ok = true, Keys = keys });
            return;
        }
        var pressed = KeyDown(0x5A) && !KeyDown(0x10) && !KeyDown(0x11) && !KeyDown(0x12) && !KeyDown(0x5B) && !KeyDown(0x5C);
        Reply(new AudioReply { Id = id, Ok = true, Pressed = pressed });
    }

    private void ListDevices(int id)
    {
        using var enumerator = new MMDeviceEnumerator();
        var defaultDevice = DefaultDevice(enumerator);
        var devices = enumerator.EnumerateAudioEndPoints(DataFlow.Render, DeviceState.Active)
            .Select(item => new AudioDevice { Id = item.ID, Name = item.FriendlyName, IsDefault = item.ID == defaultDevice.ID })
            .ToArray();
        Reply(new AudioReply { Id = id, Ok = true, Devices = devices, DefaultDeviceId = defaultDevice.ID });
        defaultDevice.Dispose();
    }

    private void Play(int id, JsonElement root)
    {
        var path = root.GetProperty("path").GetString();
        if (string.IsNullOrWhiteSpace(path) || !File.Exists(path)) throw new FileNotFoundException("找不到要播放的 PCM 音频文件", path);
        var requestedId = root.TryGetProperty("deviceId", out var requested) ? requested.GetString() : "default";
        var volume = root.TryGetProperty("volume", out var requestedVolume) ? Math.Clamp(requestedVolume.GetSingle(), 0f, 1f) : 1f;
        var loop = root.TryGetProperty("loop", out var requestedLoop) && requestedLoop.GetBoolean();
        var playbackGroup = root.TryGetProperty("playbackGroup", out var requestedGroup) ? requestedGroup.GetString() ?? "" : "";
        var overlap = root.TryGetProperty("overlap", out var requestedOverlap) && requestedOverlap.GetBoolean();
        var fadeInMs = ReadMilliseconds(root, "fadeInMs");
        var fadeOutMs = ReadMilliseconds(root, "fadeOutMs");
        lock (gate)
        {
            if (!overlap && !string.IsNullOrWhiteSpace(playbackGroup)) StopGroup(playbackGroup);
            using var enumerator = new MMDeviceEnumerator();
            var defaultDevice = DefaultDevice(enumerator);
            var selected = requestedId == "default" ? defaultDevice : TryActiveDevice(enumerator, requestedId) ?? defaultDevice;
            PlaybackSession? session = null;
            try
            {
                var fallback = selected.ID != requestedId && requestedId != "default";
                var reader = new WaveFileReader(path);
                WaveStream source = loop ? new LoopStream(reader) : reader;
                var output = new WasapiOut(selected, AudioClientShareMode.Shared, false, 100);
                var volumeProvider = new VolumeWaveProvider16(source) { Volume = fadeInMs > 0 ? 0 : volume };
                session = new PlaybackSession(id, playbackGroup, output, reader, selected, volumeProvider, volume);
                session.PlaybackStopped = (_, args) => Finished(session, args.Exception);
                output.PlaybackStopped += session.PlaybackStopped;
                output.Init(volumeProvider);
                sessions.Add(session);
                if (!string.IsNullOrWhiteSpace(playbackGroup)) groupedSessions[playbackGroup] = session;
                output.Play();
                session.StartFadeIn(fadeInMs);
                if (!loop) session.ScheduleNaturalFadeOut(fadeOutMs);
                Reply(new AudioReply { Id = id, Ok = true, DeviceId = selected.ID, Fallback = fallback });
            }
            catch
            {
                if (session is not null) RemoveSession(session);
                session?.Dispose();
                if (session is null) selected.Dispose();
                throw;
            }
            finally
            {
                if (!ReferenceEquals(selected, defaultDevice)) defaultDevice.Dispose();
            }
        }
    }

    private static MMDevice? TryActiveDevice(MMDeviceEnumerator enumerator, string? id)
    {
        if (string.IsNullOrWhiteSpace(id)) return null;
        try
        {
            var candidate = enumerator.GetDevice(id);
            if ((candidate.State & DeviceState.Active) != 0) return candidate;
            candidate.Dispose();
        }
        catch { }
        return null;
    }

    private void Stop(int id, JsonElement root)
    {
        var playbackGroup = root.TryGetProperty("playbackGroup", out var requestedGroup) ? requestedGroup.GetString() ?? "" : "";
        var fadeOutMs = ReadMilliseconds(root, "fadeOutMs");
        var fading = new List<PlaybackSession>();
        lock (gate)
        {
            if (string.IsNullOrWhiteSpace(playbackGroup)) StopAll();
            else if (fadeOutMs > 0)
            {
                foreach (var outgoing in fadingSessions.Where(item => item.PlaybackGroup == playbackGroup).ToArray()) StopSession(outgoing);
                foreach (var session in sessions.Where(item => item.PlaybackGroup == playbackGroup).ToArray())
                {
                    if (!RemoveSession(session)) continue;
                    fading.Add(session);
                    fadingSessions.Add(session);
                }
            }
            else StopGroup(playbackGroup);
        }
        if (fading.Count > 0)
        {
            _ = FinishStoppedSessionsAfterFadeAsync(fading, fadeOutMs, id);
            return;
        }
        Reply(new AudioReply { Id = id, Ok = true });
    }

    private static int ReadMilliseconds(JsonElement root, string property) => root.TryGetProperty(property, out var value) && value.TryGetInt32(out var milliseconds) ? Math.Clamp(milliseconds, 0, 60000) : 0;

    private void SetVolume(int id, JsonElement root)
    {
        var playbackGroup = root.GetProperty("playbackGroup").GetString();
        if (string.IsNullOrWhiteSpace(playbackGroup)) throw new ArgumentException("音量调整需要指定播放分组");
        var volume = Math.Clamp(root.GetProperty("volume").GetSingle(), 0f, 1f);
        lock (gate)
        {
            foreach (var session in sessions)
                if (session.PlaybackGroup == playbackGroup) session.SetVolume(volume);
            foreach (var fading in fadingSessions)
                if (fading.PlaybackGroup == playbackGroup) fading.SetVolume(volume);
        }
        Reply(new AudioReply { Id = id, Ok = true });
    }

    private void Finished(PlaybackSession session, Exception? error)
    {
        lock (gate)
        {
            if (!sessions.Remove(session)) return;
            if (!string.IsNullOrWhiteSpace(session.PlaybackGroup) && groupedSessions.TryGetValue(session.PlaybackGroup, out var active) && ReferenceEquals(active, session)) groupedSessions.Remove(session.PlaybackGroup);
        }
        session.Dispose();
        Reply(error is null ? new AudioReply { Id = session.Id, Ok = true, Type = "finished" } : new AudioReply { Id = session.Id, Ok = false, Type = "finished", Error = error.Message });
    }

    private void StopGroup(string playbackGroup)
    {
        foreach (var session in sessions.Where(item => item.PlaybackGroup == playbackGroup).ToArray()) StopSession(session);
        foreach (var fading in fadingSessions.Where(item => item.PlaybackGroup == playbackGroup).ToArray()) StopSession(fading);
    }

    private void StopAll()
    {
        foreach (var session in sessions.Concat(fadingSessions).Distinct().ToArray()) StopSession(session);
    }

    private void StopSession(PlaybackSession session)
    {
        var removed = RemoveSession(session);
        removed = fadingSessions.Remove(session) || removed;
        if (!removed) return;
        session.Dispose();
        Reply(new AudioReply { Id = session.Id, Ok = true, Type = "finished" });
    }

    private async Task FinishStoppedSessionsAfterFadeAsync(List<PlaybackSession> voices, int fadeOutMs, int stopCommandId)
    {
        var failures = await Task.WhenAll(voices.Select(session => FinishStoppedSessionAfterFadeAsync(session, fadeOutMs)));
        var failure = failures.FirstOrDefault(error => error is not null);
        Reply(failure is null ? new AudioReply { Id = stopCommandId, Ok = true } : new AudioReply { Id = stopCommandId, Ok = false, Error = failure.Message });
    }

    private async Task<Exception?> FinishStoppedSessionAfterFadeAsync(PlaybackSession session, int fadeOutMs)
    {
        Exception? failure = null;
        try { await session.FadeOutAndStopAsync(fadeOutMs); }
        catch (Exception error) { failure = error; }
        lock (gate)
        {
            if (fadingSessions.Remove(session))
            {
                session.Dispose();
                Reply(failure is null ? new AudioReply { Id = session.Id, Ok = true, Type = "finished" } : new AudioReply { Id = session.Id, Ok = false, Type = "finished", Error = failure.Message });
            }
        }
        return failure;
    }

    private bool RemoveSession(PlaybackSession session)
    {
        if (!sessions.Remove(session)) return false;
        if (!string.IsNullOrWhiteSpace(session.PlaybackGroup) && groupedSessions.TryGetValue(session.PlaybackGroup, out var active) && ReferenceEquals(active, session)) groupedSessions.Remove(session.PlaybackGroup);
        return true;
    }

    public void Dispose()
    {
        lock (gate) StopAll();
    }

    private static void Reply(AudioReply payload)
    {
        Console.WriteLine(JsonSerializer.Serialize(payload, AudioJsonContext.Default.AudioReply));
        Console.Out.Flush();
    }

    private sealed class PlaybackSession : IDisposable
    {
        private readonly CancellationTokenSource fadeCancellation = new();
        private readonly CancellationToken fadeToken;
        private readonly object volumeGate = new();
        private float targetVolume;
        private float fadeLevel = 1f;
        private int disposed;

        public PlaybackSession(int id, string playbackGroup, IWavePlayer output, WaveFileReader reader, MMDevice device, VolumeWaveProvider16 volumeProvider, float targetVolume)
        {
            Id = id;
            fadeToken = fadeCancellation.Token;
            PlaybackGroup = playbackGroup;
            Output = output;
            Reader = reader;
            Device = device;
            VolumeProvider = volumeProvider;
            this.targetVolume = targetVolume;
        }

        public int Id { get; }
        public string PlaybackGroup { get; }
        public IWavePlayer Output { get; }
        public WaveFileReader Reader { get; }
        public MMDevice Device { get; }
        public VolumeWaveProvider16 VolumeProvider { get; }
        public EventHandler<StoppedEventArgs>? PlaybackStopped { get; set; }

        public void SetVolume(float volume)
        {
            lock (volumeGate)
            {
                targetVolume = volume;
                VolumeProvider.Volume = targetVolume * fadeLevel;
            }
        }

        private void SetFadeLevel(float level)
        {
            lock (volumeGate)
            {
                fadeLevel = level;
                VolumeProvider.Volume = targetVolume * fadeLevel;
            }
        }

        public void StartFadeIn(int fadeInMs)
        {
            if (fadeInMs <= 0) { SetFadeLevel(1); return; }
            SetFadeLevel(0);
            _ = FadeVolumeAsync(1, Math.Min(fadeInMs, HalfDurationMilliseconds()));
        }

        public void ScheduleNaturalFadeOut(int fadeOutMs)
        {
            var duration = Math.Min(fadeOutMs, HalfDurationMilliseconds());
            if (duration <= 0) return;
            _ = FadeOutNearEndAsync(Math.Max(0, (int)Reader.TotalTime.TotalMilliseconds - duration), duration);
        }

        public async Task FadeOutAndStopAsync(int fadeOutMs)
        {
            await FadeVolumeAsync(0, fadeOutMs);
            if (Volatile.Read(ref disposed) == 0)
            {
                try { Output.Stop(); }
                catch (ObjectDisposedException) when (Volatile.Read(ref disposed) != 0) { }
            }
        }

        private int HalfDurationMilliseconds() => Math.Max(0, (int)Reader.TotalTime.TotalMilliseconds / 2);

        private async Task FadeOutNearEndAsync(int delayMilliseconds, int fadeOutMs)
        {
            try
            {
                await Task.Delay(delayMilliseconds, fadeToken);
                await FadeVolumeAsync(0, fadeOutMs);
            }
            catch (OperationCanceledException) { }
        }

        private async Task FadeVolumeAsync(float target, int milliseconds)
        {
            if (milliseconds <= 0) { SetFadeLevel(target); return; }
            float start;
            lock (volumeGate) start = fadeLevel;
            var stopwatch = Stopwatch.StartNew();
            try
            {
                while (stopwatch.ElapsedMilliseconds < milliseconds)
                {
                    fadeToken.ThrowIfCancellationRequested();
                    var progress = Math.Clamp((float)stopwatch.ElapsedMilliseconds / milliseconds, 0f, 1f);
                    SetFadeLevel(start + (target - start) * progress);
                    await Task.Delay(20, fadeToken);
                }
                SetFadeLevel(target);
            }
            catch (OperationCanceledException) { }
        }

        public void Dispose()
        {
            if (Interlocked.Exchange(ref disposed, 1) != 0) return;
            fadeCancellation.Cancel();
            fadeCancellation.Dispose();
            if (PlaybackStopped is not null) Output.PlaybackStopped -= PlaybackStopped;
            try { Output.Stop(); }
            finally
            {
                Output.Dispose();
                Reader.Dispose();
                Device.Dispose();
            }
        }
    }
}
