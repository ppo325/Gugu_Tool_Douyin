import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export class AudioSourceDecoder {
  constructor({ decoder, directory, exists = existsSync, mkdir = mkdirSync, writeFile = writeFileSync, readdir = readdirSync, stat = statSync, unlink = unlinkSync, maxCacheBytes = 128 * 1024 * 1024, maxCacheAgeMs = 14 * 24 * 60 * 60 * 1000, now = Date.now, maintenanceIntervalMs = 60000 }) {
    this.decoder = decoder;
    this.directory = directory;
    this.exists = exists;
    this.mkdir = mkdir;
    this.writeFile = writeFile;
    this.readdir = readdir;
    this.stat = stat;
    this.unlink = unlink;
    this.maxCacheBytes = maxCacheBytes;
    this.maxCacheAgeMs = maxCacheAgeMs;
    this.now = now;
    this.maintenanceIntervalMs = maintenanceIntervalMs;
    this.lastMaintenanceAt = -Infinity;
    this.activePaths = new Map();
  }

  async decodePath(path) {
    const key = resolve(path).toLowerCase();
    this.activePaths.set(key, (this.activePaths.get(key) || 0) + 1);
    try {
      const now = this.now();
      if (now < this.lastMaintenanceAt || now - this.lastMaintenanceAt >= this.maintenanceIntervalMs) {
        this.pruneCache({ now });
        this.lastMaintenanceAt = now;
      }
      return await this.decoder.decode(path);
    } finally {
      const readers = this.activePaths.get(key) - 1;
      if (readers) this.activePaths.set(key, readers);
      else this.activePaths.delete(key);
    }
  }

  decodeBuffer(buffer, extension = ".mp3") {
    const audio = Buffer.from(buffer);
    const name = `${createHash("sha256").update(audio).digest("hex")}${extension}`;
    const path = join(this.directory, name);
    // A killed write can leave a truncated file under the full buffer's hash.
    // Restore it from the current bytes before asking FFmpeg to decode it.
    let cached = false;
    try { cached = this.exists(path) && this.stat(path).size === audio.length; } catch { }
    if (!cached) {
      this.mkdir(this.directory, { recursive: true });
      this.writeFile(path, audio);
    }
    return this.decodePath(path);
  }

  pruneCache({ activePaths = [], now = this.now() } = {}) {
    const active = new Set([...this.activePaths.keys(), ...activePaths.map(path => resolve(path).toLowerCase())]);
    let entries;
    try { entries = this.readdir(this.directory); } catch { return; }
    const files = entries.map(name => {
      const path = join(this.directory, name);
      try {
        const info = this.stat(path);
        return info.isFile() ? { path, size: info.size, mtimeMs: info.mtimeMs } : null;
      } catch { return null; }
    }).filter(Boolean);
    const removable = files.filter(file => !active.has(resolve(file.path).toLowerCase())).sort((left, right) => left.mtimeMs - right.mtimeMs);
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
}
