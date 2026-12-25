import { execFile } from 'node:child_process';

const software = Object.freeze({ encoder: null, encodeArgs: [], decodeArgs: [] });
const candidates = [
  { encoder: 'h264_nvenc', encodeArgs: ['-c:v', 'h264_nvenc', '-preset', 'p5', '-tune', 'hq', '-rc', 'vbr', '-cq', '15', '-b:v', '0'], decodeArgs: ['-hwaccel', 'cuda'] },
  { encoder: 'h264_qsv', encodeArgs: ['-c:v', 'h264_qsv', '-preset', 'medium', '-global_quality', '15'], decodeArgs: process.platform === 'win32' ? ['-hwaccel', 'd3d11va'] : ['-hwaccel', 'qsv'] },
  { encoder: 'h264_amf', encodeArgs: ['-c:v', 'h264_amf', '-quality', 'quality', '-rc', 'cqp', '-qp_i', '15', '-qp_p', '15', '-qp_b', '15'], decodeArgs: process.platform === 'win32' ? ['-hwaccel', 'd3d11va'] : [] }
];
const detectors = new Map();
const CACHE_MS = 10 * 60 * 1000;
const abortError = () => Object.assign(Error('媒体处理已取消'), { name: 'AbortError' });

// An encoder appearing in -encoders only proves the binary supports it, not that
// the current driver/device can open a session. Probe using the actual job options.
export class VideoAcceleration {
  constructor(executable, { run, timeoutMs = 2000, budgetMs = 6500 } = {}) {
    this.run = run || ((args, timeout) => new Promise((resolve, reject) => {
      execFile(executable, ['-hide_banner', '-nostdin', ...args], { windowsHide: true, shell: false, timeout, maxBuffer: 256 * 1024 },
        (error, stdout, stderr) => error ? reject(error) : resolve({ stdout, stderr }));
    }));
    this.timeoutMs = timeoutMs; this.budgetMs = budgetMs;
    this.promise = null; this.expires = 0;
  }

  async probe() {
    const deadline = Date.now() + this.budgetMs;
    const run = async args => {
      const remaining = Math.min(this.timeoutMs, deadline - Date.now());
      if (remaining <= 0) throw Error('Video capability probe timed out');
      let timer;
      try { return await Promise.race([this.run(args, remaining), new Promise((_, reject) => { timer = setTimeout(() => reject(Error('Video capability probe timed out')), remaining); })]); }
      finally { clearTimeout(timer); }
    };
    try {
      const { stdout = '' } = await run(['-encoders']);
      for (const candidate of candidates) {
        if (!new RegExp(`\\b${candidate.encoder}\\b`).test(stdout)) continue;
        try {
          await run(['-loglevel', 'error', '-f', 'lavfi', '-i', 'color=black:size=256x256:rate=30', '-frames:v', '2', '-an', ...candidate.encodeArgs, '-pix_fmt', 'yuv420p', '-f', 'null', '-']);
          return candidate;
        } catch { /* Try the next installed vendor before using software. */ }
      }
    } catch { /* Missing FFmpeg, bounded timeout, or no available hardware. */ }
    return software;
  }

  get({ signal } = {}) {
    if (signal?.aborted) return Promise.reject(abortError());
    if (!this.promise || Date.now() >= this.expires) {
      this.expires = Date.now() + CACHE_MS;
      this.promise = this.probe();
    }
    if (!signal) return this.promise;
    // Cancellation only detaches this caller from a short shared probe.
    return new Promise((resolve, reject) => {
      const cancel = () => { cleanup(); reject(abortError()); };
      const cleanup = () => signal.removeEventListener('abort', cancel);
      signal.addEventListener('abort', cancel, { once: true });
      this.promise.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
      if (signal.aborted) cancel();
    });
  }
}

export function getVideoAcceleration(executable, options) {
  let detector = detectors.get(executable);
  if (!detector) {
    if (detectors.size >= 8) detectors.delete(detectors.keys().next().value);
    detector = new VideoAcceleration(executable); detectors.set(executable, detector);
  }
  return detector.get(options);
}

export function hardwareDecodeArgs(acceleration, info) {
  // Native VP8/VP9 hardware decoders drop WebM alpha. ProRes and other RGB/alpha
  // codecs keep their software decoders even when the packed output uses NVENC.
  if (info.hasAlpha || !['h264', 'hevc', 'vp8', 'vp9', 'av1', 'mpeg2video', 'vc1'].includes(info.codec)) return [];
  return acceleration.decodeArgs;
}
