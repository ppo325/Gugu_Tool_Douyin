import { createHash } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawn as spawnProcess } from "node:child_process";

export function buildFfmpegArguments(inputPath, outputPath) {
  return ["-y", "-i", inputPath, "-vn", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", outputPath];
}

export function decodedCachePath(cacheDirectory, inputPath, mtimeMs) {
  const key = createHash("sha256").update(`${resolve(inputPath)}:${mtimeMs}`).digest("hex");
  return join(cacheDirectory, `${key}.wav`);
}

// An interrupted FFmpeg process leaves a file before it has finalized the
// RIFF/data lengths. Existence alone does not make that file playable.
function completePcmWav(path) {
  let file;
  try {
    const size = statSync(path).size;
    file = openSync(path, "r");
    const header = Buffer.alloc(16);
    if (readSync(file, header, 0, 12, 0) !== 12 || header.toString("ascii", 0, 4) !== "RIFF" || header.toString("ascii", 8, 12) !== "WAVE" || header.readUInt32LE(4) + 8 !== size) return false;
    let pcm = false, data = false;
    for (let offset = 12; offset + 8 <= size;) {
      if (readSync(file, header, 0, 8, offset) !== 8) return false;
      const name = header.toString("ascii", 0, 4), length = header.readUInt32LE(4);
      offset += 8;
      if (offset + length > size) return false;
      if (name === "fmt ") {
        if (length < 16 || readSync(file, header, 0, 16, offset) !== 16) return false;
        pcm = header.readUInt16LE(0) === 1 && header.readUInt16LE(2) === 2 && header.readUInt32LE(4) === 48000 && header.readUInt16LE(12) === 4 && header.readUInt16LE(14) === 16;
      }
      if (name === "data") data = length > 0 && length % 4 === 0;
      offset += length + (length % 2);
    }
    return pcm && data;
  } catch { return false; }
  finally { if (file !== undefined) try { closeSync(file); } catch { } }
}

export class FfmpegDecoder {
  constructor({ ffmpegPath, cacheDirectory, spawn = spawnProcess, stat = statSync, exists = existsSync, mkdir = mkdirSync, readdir = readdirSync, unlink = unlinkSync, maxCacheBytes = 512 * 1024 * 1024, maxCacheAgeMs = 30 * 24 * 60 * 60 * 1000 }) {
    this.ffmpegPath = ffmpegPath;
    this.cacheDirectory = cacheDirectory;
    this.spawn = spawn;
    this.stat = stat;
    this.exists = exists;
    this.mkdir = mkdir;
    this.readdir = readdir;
    this.unlink = unlink;
    this.maxCacheBytes = maxCacheBytes;
    this.maxCacheAgeMs = maxCacheAgeMs;
    this.pending = new Map();
  }

  cachePathFor(inputPath) { return decodedCachePath(this.cacheDirectory, inputPath, this.stat(inputPath).mtimeMs); }

  async decode(inputPath) {
    const outputPath = this.cachePathFor(inputPath);
    if (this.pending.has(outputPath)) return this.pending.get(outputPath);
    if (this.exists(outputPath) && completePcmWav(outputPath)) return outputPath;
    this.mkdir(this.cacheDirectory, { recursive: true });
    this.pruneCache({ activePaths: [outputPath] });
    const task = this.run(inputPath, outputPath).then(() => {
      this.pruneCache({ activePaths: [outputPath] });
      return outputPath;
    }, error => {
      // FFmpeg creates its output before decoding finishes; never reuse a failed partial file.
      try { this.unlink(outputPath); } catch { }
      throw error;
    }).finally(() => this.pending.delete(outputPath));
    this.pending.set(outputPath, task);
    return task;
  }

  pruneCache({ activePaths = [], now = Date.now() } = {}) {
    const active = new Set([...activePaths, ...this.pending.keys()].map(path => resolve(path)));
    let entries;
    try { entries = this.readdir(this.cacheDirectory); } catch { return; }
    const files = entries.map(name => {
      const path = join(this.cacheDirectory, name);
      try {
        const info = this.stat(path);
        return name.toLowerCase().endsWith(".wav") && info.isFile() ? { path, size: info.size, mtimeMs: info.mtimeMs } : null;
      } catch { return null; }
    }).filter(Boolean);
    const removable = files.filter(file => !active.has(resolve(file.path))).sort((left, right) => left.mtimeMs - right.mtimeMs);
    const expired = this.maxCacheAgeMs > 0 ? removable.filter(file => now - file.mtimeMs > this.maxCacheAgeMs) : [];
    const remove = new Set(expired.map(file => file.path));
    let total = files.reduce((sum, file) => sum + file.size, 0) - expired.reduce((sum, file) => sum + file.size, 0);
    for (const file of removable) {
      if (remove.has(file.path) || total <= this.maxCacheBytes) continue;
      remove.add(file.path);
      total -= file.size;
    }
    for (const path of remove) {
      try { this.unlink(path); } catch { }
    }
  }

  run(inputPath, outputPath) {
    return new Promise((resolvePromise, reject) => {
      let stderr = "";
      let child;
      try {
        child = this.spawn(this.ffmpegPath, buildFfmpegArguments(inputPath, outputPath), { windowsHide: true });
      } catch (error) {
        reject(new Error(`FFmpeg 解码失败：${error instanceof Error ? error.message : String(error)}`));
        return;
      }
      child.stderr?.on("data", chunk => { stderr += String(chunk); });
      child.once("error", error => reject(new Error(`FFmpeg 解码失败：${error.message}`)));
      child.once("close", code => {
        if (code === 0) resolvePromise();
        else reject(new Error(`FFmpeg 解码失败：${stderr.trim() || `退出代码 ${code}`}`));
      });
    });
  }
}
