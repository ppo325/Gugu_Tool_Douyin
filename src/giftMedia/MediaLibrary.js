import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { availableParallelism } from "node:os";
import { createReadStream } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { getVideoAcceleration, hardwareDecodeArgs } from "./VideoAcceleration.js";

const threads = Math.max(1, Math.min(availableParallelism?.() || 4, 4));
const abortError = () => Object.assign(new Error("媒体处理已取消"), { name: "AbortError" });
function checkAbort(signal) { if (signal?.aborted) throw abortError(); }

function runFfmpeg(executable, args, { signal, duration = 0, onProgress = () => {} } = {}) {
  checkAbort(signal);
  return new Promise((resolvePromise, reject) => {
    const child = spawn(executable, ["-hide_banner", "-nostdin", "-y", "-threads", String(threads), "-filter_threads", String(threads), "-filter_complex_threads", String(threads), "-stats_period", "0.1", "-progress", "pipe:1", "-nostats", ...args], {
      windowsHide: true, shell: false, stdio: ["ignore", "pipe", "pipe"]
    });
    let stderr = "", progress = "", timedOut = false;
    const cancel = () => child.kill();
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, 15 * 60 * 1000);
    timer.unref(); signal?.addEventListener("abort", cancel, { once: true });
    const cleanup = () => { clearTimeout(timer); signal?.removeEventListener("abort", cancel); };
    child.stderr.on("data", chunk => { stderr = (stderr + chunk.toString()).slice(-65536); });
    child.stdout.on("data", chunk => {
      progress += chunk.toString();
      const lines = progress.split(/\r?\n/); progress = lines.pop();
      for (const line of lines) {
        const time = line.match(/^out_time_us=(\d+)$/);
        if (time && duration > 0) onProgress(Math.max(0, Math.min(100, Number(time[1]) / (duration * 10000))));
      }
    });
    child.once("error", error => { cleanup(); reject(signal?.aborted ? abortError() : new Error(`无法启动 FFmpeg：${error.message}`)); });
    child.once("close", code => {
      cleanup();
      if (signal?.aborted) reject(abortError());
      else if (code === 0) { if (duration > 0) onProgress(100); resolvePromise(stderr); }
      else reject(new Error(timedOut ? "FFmpeg 处理超时，请选择较短的媒体文件" : `FFmpeg 处理失败：${stderr.trim().slice(-2000) || `退出代码 ${code}`}`));
    });
    if (signal?.aborted) cancel();
  });
}

async function contentHash(path, signal) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) { checkAbort(signal); hash.update(chunk); }
  checkAbort(signal); return hash.digest("hex");
}

function metadata(stderr) {
  const time = stderr.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  const video = stderr.match(/Stream #[^\r\n]*Video:\s*([^,\s]+)[^\r\n]*?\s(\d{1,6})x(\d{1,6})(?:[,\s])/);
  const videoLine = stderr.match(/Stream #[^\r\n]*Video:[^\r\n]*/)?.[0] || '';
  return {
    duration: time ? Number(time[1]) * 3600 + Number(time[2]) * 60 + Number(time[3]) : 0,
    width: video ? Number(video[2]) : 0, height: video ? Number(video[3]) : 0, codec: video?.[1] ?? "",
    pixelFormat: videoLine.match(/,\s*([a-z][a-z0-9]*)(?:\([^)]*\))?,\s*\d{1,6}x\d{1,6}/i)?.[1] || '',
    hasAlpha: /\b(?:yuva\w*|rgba\w*|bgra\w*|argb|abgr|gbrap\w*)\b|alpha_mode\s*:\s*1/i.test(stderr),
    hasAudio: /Stream #[^\r\n]*Audio:/.test(stderr)
  };
}
const decoder = info => info.codec === "vp9" ? ["-c:v", "libvpx-vp9"] : info.codec === "vp8" ? ["-c:v", "libvpx"] : [];
const browserH264 = info => !info.hasAlpha && info.codec === 'h264' && ['yuv420p', 'yuvj420p'].includes(info.pixelFormat);
const sourceIdentity = info => JSON.stringify([info.size,info.mtimeMs,info.ctimeMs,info.birthtimeMs,info.ino,info.dev]);
async function validFile(path) { try { const entry = await stat(path); return entry.isFile() && entry.size > 0; } catch { return false; } }
async function cachedPlayback(directory, info) {
  try {
    info ||= JSON.parse(await readFile(join(directory, "metadata.json"), "utf8"));
    if (!["video", "alpha-sbs"].includes(info.playbackFormat)) return null;
    const playbackPath = join(directory, "playback.mp4");
    if (!(await validFile(playbackPath))) return null;
    return { playbackPath, playbackFormat: info.playbackFormat, ...(info.playbackFormat === "alpha-sbs" ? { packedWidth: info.packedWidth, packedHeight: info.packedHeight } : {}) };
  } catch { return null; }
}
async function cachedMedia(directory, kind) {
  try {
    const info = JSON.parse(await readFile(join(directory, "metadata.json"), "utf8"));
    if (info.videoFile && !["video.webm", "video.mp4"].includes(info.videoFile)) return null;
    const path = join(directory, kind === "video" ? info.videoFile || "video.webm" : "audio.wav");
    const audioPath = kind === "video" && info.hasAudio ? join(directory, "audio.wav") : "";
    if (!(Number.isFinite(info.duration) && info.duration > 0)) return null;
    if (kind === "video" && !(info.width > 0 && info.height > 0)) return null;
    for (const file of [path, audioPath].filter(Boolean)) if (!(await validFile(file))) return null;
    return { path, duration: info.duration, width: kind === "video" ? info.width : 0, height: kind === "video" ? info.height : 0, audioPath, ...await cachedPlayback(directory, info) };
  } catch { return null; }
}

function progressReporter(file, onProgress = () => {}) {
  return (stage, percent = null, overallPercent = null) => onProgress({ stage, file, percent, completed: stage === "ready" ? 1 : 0, total: 1, failedCount: 0, overallPercent });
}

export class MediaLibrary {
  constructor({ directory, ffmpegPath }) {
    this.directory = resolve(directory); this.ffmpegPath = ffmpegPath; this.pending = new Map();
  }

  videoAcceleration(signal) { return getVideoAcceleration(this.ffmpegPath, { signal }); }

  async decodeVideo(info, args, options) {
    const acceleration = await this.videoAcceleration(options.signal), hardware = hardwareDecodeArgs(acceleration, info);
    let progress = 0;
    const attemptOptions = { ...options, onProgress: value => { progress = Math.max(progress, value); options.onProgress?.(progress); } };
    if (hardware.length) {
      try { return await runFfmpeg(this.ffmpegPath, [...hardware, ...args], attemptOptions); }
      catch (error) { if (error.name === 'AbortError') throw error; }
    }
    return runFfmpeg(this.ffmpegPath, [...decoder(info), ...args], attemptOptions);
  }

  sourceIndexPath(source,kind) {
    return join(this.directory,`source-index-v1-${createHash('sha256').update(kind+'\0'+source).digest('hex')}.json`);
  }
  async indexedMedia(source,kind,identity) {
    try {
      const entry=JSON.parse(await readFile(this.sourceIndexPath(source,kind),'utf8'));
      if(entry.identity!==identity||!new RegExp(`^${kind}-v1-[a-f0-9]{64}$`).test(entry.key))return null;
      const media=await cachedMedia(join(this.directory,entry.key),kind);
      if(!media)return null;
      if(entry.playbackKey){
        if(!/^playback-v1-[a-f0-9]{64}$/.test(entry.playbackKey))return null;
        const playback=await cachedPlayback(join(this.directory,entry.playbackKey));
        if(!playback)return null;
        Object.assign(media,playback);
      }
      return entry.hasPlayback&&!media.playbackPath?null:media;
    } catch { return null; }
  }
  async indexSource(source,kind,identity,key,media) {
    let temporary;
    try {
      if(sourceIdentity(await stat(source))!==identity)return;
      const path=this.sourceIndexPath(source,kind);temporary=path+'.'+randomUUID()+'.tmp';
      const playbackKey=media?.playbackPath?basename(dirname(media.playbackPath)):'';
      await writeFile(temporary,JSON.stringify({identity,key,hasPlayback:Boolean(media?.playbackPath),...(/^playback-v1-[a-f0-9]{64}$/.test(playbackKey)?{playbackKey}:{})}));await rename(temporary,path);
    } catch { /* An optional fast index must not turn a successful import into a failure. */ }
    finally { if(temporary)await rm(temporary,{force:true}).catch(()=>{}); }
  }

  // Each caller can cancel its subscription; the encoder stops when nobody still needs its result.
  shared(key, factory, { signal, onProgress = () => {} } = {}) {
    checkAbort(signal);
    let entry = this.pending.get(key);
    if (entry?.controller.signal.aborted) {
      // The old encoder still owns its temporary paths until cleanup finishes.
      // A new import must not subscribe to that cancelled result or race its cleanup.
      return entry.promise.catch(() => {}).then(() => this.shared(key, factory, { signal, onProgress }));
    }
    if (!entry) {
      entry = { controller: new AbortController(), listeners: new Set(), last: null };
      this.pending.set(key, entry);
      const emit = value => { entry.last = value; for (const listener of entry.listeners) listener(value); };
      entry.promise = Promise.resolve().then(() => factory(entry.controller.signal, emit)).finally(() => { if (this.pending.get(key) === entry) this.pending.delete(key); });
    }
    return new Promise((resolvePromise, reject) => {
      let cancelled = false;
      const listener = value => { if (!cancelled) onProgress(value); };
      const cleanup = () => { entry.listeners.delete(listener); signal?.removeEventListener("abort", cancel); };
      const cancel = () => {
        cancelled = true; cleanup();
        if (!entry.listeners.size) {
          entry.controller.abort();
          // Wait for process exit and temporary-file cleanup before reporting final cancellation.
          entry.promise.then(() => reject(abortError()), () => reject(abortError()));
        } else reject(abortError());
      };
      entry.listeners.add(listener); signal?.addEventListener("abort", cancel, { once: true });
      if (entry.last) listener(entry.last);
      entry.promise.then(value => { cleanup(); if (!cancelled) resolvePromise(value); }, error => { cleanup(); if (!cancelled) reject(error); });
      if (signal?.aborted) cancel();
    });
  }

  async importFolder(inputPath, kind, { onProgress = () => {}, signal } = {}) {
    if (kind !== 'video' && kind !== 'audio') throw Error('媒体类型必须为 video 或 audio');
    if (typeof inputPath !== 'string' || !inputPath.trim()) throw Error('请选择有效的媒体文件夹');
    checkAbort(signal);
    const path = resolve(inputPath), extensions = kind === 'video' ? ['.mov','.webm','.mp4','.mkv','.avi'] : ['.mp3','.wav','.ogg','.m4a','.aac','.flac'];
    const files = (await readdir(path, { withFileTypes: true })).filter(entry => entry.isFile() && extensions.includes(extname(entry.name).toLowerCase())).map(entry => entry.name).sort();
    checkAbort(signal);
    const result = { path, name: basename(path) || path, items: [], failed: [] };
    const progress = (completed, event = {}) => onProgress({ stage: 'checking', file: '', percent: null, ...event, completed, total: files.length, failedCount: result.failed.length, overallPercent: event.overallPercent === null ? null : files.length ? (completed + (event.stage === 'ready' ? 0 : (event.overallPercent || 0) / 100)) / files.length * 100 : 100 });
    progress(0, { overallPercent: null });
    for (const [index, file] of files.entries()) {
      checkAbort(signal);
      try { result.items.push(await this.importFile(join(path, file), kind, { signal, onProgress: event => { if (event.stage !== 'ready') progress(index, event); } })); }
      catch (error) { if (error.name === 'AbortError') throw error; result.failed.push({ name: file, error: String(error.message || error) }); }
      progress(index + 1, { stage: 'ready', file, percent: 100, overallPercent: 100 });
    }
    if (!files.length) progress(0, { stage: 'ready', percent: 100, overallPercent: 100 });
    return result;
  }

  async importFile(inputPath, kind, { onProgress = () => {}, signal } = {}) {
    if (kind !== "video" && kind !== "audio") throw new Error("媒体类型必须为 video 或 audio");
    if (typeof inputPath !== "string" || !inputPath.trim()) throw new Error("请选择有效的媒体文件");
    let temporary;
    const report = progressReporter(basename(inputPath), onProgress);
    try {
      checkAbort(signal); report("checking");
      const source = resolve(inputPath);
      const info=await stat(source),identity=sourceIdentity(info);
      if (!info.isFile()) throw new Error("请选择文件，不能导入文件夹");
      await mkdir(this.directory, { recursive: true }); checkAbort(signal);
      let media=await this.indexedMedia(source,kind,identity);
      if(media){checkAbort(signal);report('cached',100,100);report('ready',100,100);return {...media,name:basename(source)};}
      // Seed indexes for older caches (or renamed files) before copying large sources.
      const existingKey=`${kind}-v1-${await contentHash(source,signal)}`;
      media=await cachedMedia(join(this.directory,existingKey),kind);
      if(media&&(kind!=='video'||media.playbackPath)){
        checkAbort(signal);await this.indexSource(source,kind,identity,existingKey,media);checkAbort(signal);
        report('cached',100,100);report('ready',100,100);return {...media,name:basename(source)};
      }
      temporary = await mkdtemp(join(this.directory, ".import-"));
      const snapshot = join(temporary, `source${extname(source)}`);
      report("copying"); await copyFile(source, snapshot); checkAbort(signal);
      const key = `${kind}-v1-${await contentHash(snapshot, signal)}`, destination = join(this.directory, key);
      media = await cachedMedia(destination, kind);
      if (media && kind === "video" && !media.playbackPath) {
        // Upgrade a legacy cache using the original snapshot, avoiding another lossy WebM generation.
        const upgraded = await this.preparePlayback({ ...media, path: snapshot }, { signal, onProgress: event => { if (event.stage !== "ready") report(event.stage, event.percent, event.overallPercent); } });
        media = { ...upgraded, path: media.path };
      }
      if (!media) {
        const workTemporary = temporary;
        if (!this.pending.has(key)) temporary = undefined;
        media = await this.shared(key, async (workSignal, emit) => {
          try { return await this.convert(snapshot, workTemporary, destination, kind, { signal: workSignal, onProgress: emit }); }
          finally { await rm(workTemporary, { recursive: true, force: true }); }
        }, { signal, onProgress: event => report(event.stage, event.percent, event.overallPercent) });
      }
      checkAbort(signal); await this.indexSource(source,kind,identity,key,media);checkAbort(signal);report("ready", 100, 100);
      return { ...media, name: basename(source) };
    } catch (error) {
      if (error.name === "AbortError") throw error;
      throw new Error(`媒体导入失败：${error.message}`, { cause: error });
    } finally { if (temporary) await rm(temporary, { recursive: true, force: true }); }
  }

  async probe(source, signal) {
    return metadata(await runFfmpeg(this.ffmpegPath, ["-i", source, "-map", "0:v:0?", "-map", "0:a:0?", "-c", "copy", "-t", "0", "-f", "null", "-"], { signal }));
  }

  async playback(source, temporary, info, { signal, onProgress = () => {} } = {}) {
    const playbackFormat = info.hasAlpha ? "alpha-sbs" : "video", output = join(temporary, "playback.mp4");
    const packedWidth = Math.ceil(info.width / 2) * 4, packedHeight = Math.ceil(info.height / 2) * 2;
    const args = ["-i", source];
    if (info.hasAlpha) {
      // Each half is padded independently: no scale or frame-rate conversion, including odd sources.
      args.push("-filter_complex", `[0:v:0]format=rgba,split=2[color][alpha];[color]format=rgb24,pad=${packedWidth / 2}:${packedHeight}:0:0:black[rgb];[alpha]alphaextract,pad=${packedWidth / 2}:${packedHeight}:0:0:black,format=rgb24[mask];[rgb][mask]hstack=inputs=2,format=yuv420p[packed]`, "-map", "[packed]");
    } else args.push("-map", "0:v:0");
    args.push("-an");
    const fields = { playbackFormat, ...(info.hasAlpha ? { packedWidth, packedHeight } : {}) };
    const ending = ["-movflags", "+faststart", output];
    let progress = 0;
    const options = { signal, duration: info.duration, onProgress: value => { progress = Math.max(progress, value); onProgress(progress); } };
    if (browserH264(info)) {
      await runFfmpeg(this.ffmpegPath, [...args, "-c:v", "copy", ...ending], options);
      return { ...fields, playbackEncoder: 'copy', playbackDecoder: 'copy' };
    }
    if (!info.hasAlpha) args.push("-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2");
    const quality = ["-pix_fmt", "yuv420p", "-fps_mode", "passthrough"];
    const acceleration = await this.videoAcceleration(signal), hardware = hardwareDecodeArgs(acceleration, info);
    if (acceleration.encoder) {
      // A source profile, unsupported dimensions or exhausted GPU session can
      // fail after the tiny probe succeeds. Retry without hardware decoding,
      // then without the hardware encoder. Each attempt replaces partial output.
      for (const input of hardware.length ? [hardware, decoder(info)] : [decoder(info)]) {
        try {
          await runFfmpeg(this.ffmpegPath, [...input, ...args, ...acceleration.encodeArgs, ...quality, ...ending], options);
          return { ...fields, playbackEncoder: acceleration.encoder, playbackDecoder: input === hardware ? hardware[1] : 'software' };
        } catch (error) { if (error.name === 'AbortError') throw error; }
      }
    }
    await runFfmpeg(this.ffmpegPath, [...decoder(info), ...args, "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-threads", String(threads), ...quality, ...ending], options);
    return { ...fields, playbackEncoder: 'libx264', playbackDecoder: 'software' };
  }

  async preparePlayback(media, { onProgress = () => {}, signal } = {}) {
    if (!media?.path) return media;
    checkAbort(signal);
    const report = progressReporter(media.name || basename(media.path), onProgress);
    try {
      report("checking");
      if (["video", "alpha-sbs"].includes(media.playbackFormat) && await validFile(media.playbackPath)) { report("ready", 100, 100); return media; }
      const key = `playback-v1-${await contentHash(media.path, signal)}`, destination = join(this.directory, key);
      let playback = await cachedPlayback(destination);
      if (!playback) playback = await this.shared(key, async (workSignal, emit) => {
        let temporary;
        try {
          checkAbort(workSignal); await mkdir(this.directory, { recursive: true });
          temporary = await mkdtemp(join(this.directory, ".playback-"));
          const source = join(temporary, `source${extname(media.path)}`);
          await copyFile(media.path, source); checkAbort(workSignal);
          if (`playback-v1-${await contentHash(source, workSignal)}` !== key) throw Error("媒体文件在准备期间发生变化");
          const info = await this.probe(source, workSignal);
          if (!(info.width > 0 && info.duration > 0)) throw Error("没有可播放的视频");
          const fields = await this.playback(source, temporary, info, { signal: workSignal, onProgress: percent => emit({ stage: "converting", percent, overallPercent: percent }) });
          checkAbort(workSignal); await rm(source);
          await writeFile(join(temporary, "metadata.json"), JSON.stringify(fields)); checkAbort(workSignal);
          try { await rename(temporary, destination); } catch (error) { if (!(await cachedPlayback(destination))) throw error; }
          return await cachedPlayback(destination);
        } finally { if (temporary) await rm(temporary, { recursive: true, force: true }); }
      }, { signal, onProgress: event => report(event.stage, event.percent, event.overallPercent) });
      checkAbort(signal); report("ready", 100, 100); return { ...media, ...playback };
    } catch (error) { if (error.name === "AbortError") throw error; return media; }
  }

  async convert(snapshot, temporary, destination, kind, { signal, onProgress = () => {} } = {}) {
    const report = (stage, percent = null, overallPercent = null) => onProgress({ stage, percent, overallPercent });
    report("checking"); const info = await this.probe(snapshot, signal);
    if (!(info.duration > 0)) throw new Error("无法读取媒体时长，请选择完整的音视频文件");
    if (kind === "video" && !info.width) throw new Error("文件中没有可播放的视频画面");
    if (kind === "audio" && !info.hasAudio) throw new Error("文件中没有可播放的音轨");
    if (kind === "video") {
      report("converting", 0, 0); checkAbort(signal);
      const extension = extname(snapshot).toLowerCase();
      const compatibleWebm = extension === '.webm' && ['vp8', 'vp9', 'av1'].includes(info.codec);
      const compatibleMp4 = browserH264(info) && ['.mp4', '.m4v'].includes(extension);
      if (compatibleWebm || compatibleMp4) {
        info.videoFile = compatibleMp4 ? 'video.mp4' : 'video.webm';
        if (!info.hasAudio) await copyFile(snapshot, join(temporary, info.videoFile));
        else await runFfmpeg(this.ffmpegPath, ['-i', snapshot, '-map', '0:v:0', '-an', '-c:v', 'copy', join(temporary, info.videoFile)], { signal });
        report('converting', 100, 60);
      } else {
        // A browser-compatible alpha fallback has no equivalent H264 hardware
        // codec. Keep libvpx decoding alpha and only accelerate opaque sources.
        await this.decodeVideo(info, ["-i", snapshot, "-map", "0:v:0", "-an", "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-b:v", "0", "-crf", "25", "-deadline", "realtime", "-cpu-used", "8", "-row-mt", "1", "-threads", String(threads), "-fps_mode", "passthrough", join(temporary, "video.webm")], { signal, duration: info.duration, onProgress: percent => report("converting", percent, percent * .6) });
      }
    }
    if (info.hasAudio) {
      report("audio", 0, kind === "video" ? 60 : 0); checkAbort(signal);
      await runFfmpeg(this.ffmpegPath, ["-i", snapshot, "-map", "0:a:0", "-vn", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", "-threads", "2", join(temporary, "audio.wav")], { signal, duration: info.duration, onProgress: percent => report("audio", percent, kind === "video" ? 60 + percent * .1 : percent) });
    }
    if (kind === "video") {
      try { Object.assign(info, await this.playback(snapshot, temporary, info, { signal, onProgress: percent => report("converting", percent, 70 + percent * .29) })); }
      catch (error) { if (error.name === "AbortError") throw error; await rm(join(temporary, "playback.mp4"), { force: true }); }
    }
    checkAbort(signal); await rm(snapshot);
    await writeFile(join(temporary, "metadata.json"), JSON.stringify(info)); checkAbort(signal);
    try { await rename(temporary, destination); }
    catch (error) {
      if (!(await cachedMedia(destination, kind))) {
        // Only replace an incomplete content-addressed cache inside our managed directory.
        if(resolve(destination)!==join(this.directory,basename(destination))||!/^(video|audio)-v1-[a-f0-9]{64}$/.test(basename(destination)))throw error;
        await rm(destination,{recursive:true,force:true});await rename(temporary,destination);
      }
    }
    const result = await cachedMedia(destination, kind);
    if (!result) throw new Error("转换结果不完整，请重新导入媒体文件");
    return result;
  }
}
