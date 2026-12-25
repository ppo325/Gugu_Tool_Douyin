using NAudio.Wave;

namespace GuguNativeAudio;

internal sealed class LoopStream : WaveStream
{
    private readonly WaveStream source;

    public LoopStream(WaveStream source) => this.source = source;

    public override WaveFormat WaveFormat => source.WaveFormat;
    public override long Length => long.MaxValue;
    public override long Position { get => source.Position; set => source.Position = value; }

    public override int Read(byte[] buffer, int offset, int count)
    {
        var total = 0;
        while (total < count)
        {
            var read = source.Read(buffer, offset + total, count - total);
            if (read == 0)
            {
                // Rewinding an empty/unreadable source must not spin the audio thread forever.
                if (source.Position == 0) break;
                source.Position = 0;
                continue;
            }
            total += read;
        }
        return total;
    }
}
