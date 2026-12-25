import { spawn as spawnProcess } from "node:child_process";
import { terminateOwnedProcessTree } from "../runtime/ownedProcessCleanup.js";

function message(error) {
  return error instanceof Error ? error.message : String(error);
}

export class NativeAudioHost {
  constructor({ executablePath, spawn = spawnProcess, terminateProcess = terminateOwnedProcessTree, onStatus = () => undefined, onPlaybackStarted = () => undefined, requestTimeoutMs = 10000, healthCheckIntervalMs = 15000 }) {
    this.executablePath = executablePath;
    this.spawn = spawn;
    this.terminateProcess = terminateProcess;
    this.onStatus = onStatus;
    this.onPlaybackStarted = onPlaybackStarted;
    this.child = undefined;
    this.buffer = "";
    this.nextId = 1;
    this.pending = new Map();
    this.completions = new Map();
    this.requestTimeoutMs = requestTimeoutMs;
    this.healthCheckIntervalMs = healthCheckIntervalMs;
    this.healthTimer = undefined;
    this.childListeners = new Map();
    this.disposed = false;
    this.disposePromise = undefined;
  }

  async start() {
    if (this.disposed) throw new Error("原生音频服务已关闭");
    if (this.child) return this.child;
    let child;
    try { child = this.spawn(this.executablePath, [], { stdio: ["pipe", "pipe", "pipe"], windowsHide: true }); }
    catch (error) { throw Object.assign(new Error(`原生音频服务无法启动：${message(error)}`), { transport: true }); }
    this.child = child;
    this.buffer = "";
    const listeners = {
      stdout: chunk => { if (this.child === child) this.receive(String(chunk)); },
      stderr: chunk => { if (this.child === child) this.onStatus(`原生音频服务：${String(chunk).trim()}`); },
      error: error => this.failChild(child, new Error(`原生音频服务无法启动：${message(error)}`)),
      stdinError: error => this.failChild(child, new Error(`原生音频写入失败：${message(error)}`)),
      exit: (code, signal) => {
      this.failChild(child, new Error(`原生音频服务已退出（${signal || `代码 ${code ?? "未知"}`}）`));
      }
    };
    this.childListeners.set(child, listeners);
    child.stdout?.on("data", listeners.stdout);
    child.stderr?.on("data", listeners.stderr);
    child.once("error", listeners.error);
    child.stdin?.once?.("error", listeners.stdinError);
    child.once("exit", listeners.exit);
    return child;
  }

  listDevices() {
    return this.request("list-devices");
  }

  keyState(keys) {
    return this.request("key-state", keys ? { keys } : undefined);
  }

  sendHotkey(key) {
    return this.request("send-hotkey", { key });
  }

  play({ path, deviceId = "default", volume = 1, loop = false, playbackGroup = "", fadeInMs = 0, fadeOutMs = 0, onStarted, overlap = false }) {
    return this.request("play", { path, deviceId, volume, loop, playbackGroup, fadeInMs, fadeOutMs, ...(overlap === true ? { overlap: true } : {}) }, true, onStarted);
  }

  async setVolume(playbackGroup, volume) {
    if (this.disposed || !this.child) return {};
    const child = this.child;
    await Promise.resolve();
    if (this.disposed || this.child !== child) return {};
    return this.requestOnce(child, "set-volume", { playbackGroup, volume: Math.max(0, Math.min(1, Number(volume) || 0)) });
  }

  async stop(playbackGroup = "", fadeOutMs = 0) {
    if (this.disposed || !this.child) return Promise.resolve({});
    const child = this.child;
    await Promise.resolve();
    if (this.disposed || this.child !== child) return {};
    return this.requestOnce(child, "stop", { playbackGroup, fadeOutMs });
  }

  dispose() {
    if (this.disposed) return this.disposePromise || Promise.resolve();
    this.disposed = true;
    if (this.child) this.failChild(this.child, new Error("原生音频服务已关闭"));
    else this.failAll(new Error("原生音频服务已关闭"));
    return this.disposePromise || Promise.resolve();
  }

  async request(command, payload = {}, waitForCompletion = false, onStarted) {
    // Only read-only discovery is safe to replay after an ambiguous write.
    for (let attempt = 0; ; attempt++) {
      try {
        const child = await this.start();
        if (this.disposed) throw new Error("原生音频服务已关闭");
        return await this.requestOnce(child, command, payload, waitForCompletion, onStarted);
      } catch (error) {
        if (this.disposed || command !== "list-devices" || attempt >= 1 || !error.transport) throw error;
      }
    }
  }

  requestOnce(child, command, payload = {}, waitForCompletion = false, onStarted) {
    if (this.disposed) return Promise.reject(new Error("原生音频服务已关闭"));
    if (this.child !== child || !child?.stdin) return Promise.reject(Object.assign(new Error("原生音频服务不可用"), { transport: true }));
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      // A stop acknowledgement follows its requested fade (the helper caps it at 60s).
      const fade = command === "stop" ? Math.max(0, Math.min(60000, Number(payload.fadeOutMs) || 0)) : 0;
      const timer = setTimeout(() => this.failChild(child, new Error(`原生音频服务请求超时：${command}`)), this.requestTimeoutMs + fade);
      this.pending.set(id, { resolve, reject, waitForCompletion, timer, onStarted });
      try {
        // The Windows helper can read stdin using the system code page. Keep the
        // JSON wire ASCII so Unicode paths survive without changing the helper.
        const line = JSON.stringify({ id, command, ...payload }).replace(/[\u0080-\uffff]/g, character =>
          `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
        child.stdin.write(`${line}\n`, error => {
          if (error) this.failChild(child, new Error(`原生音频写入失败：${message(error)}`));
        });
      } catch (error) { this.failChild(child, new Error(`原生音频写入失败：${message(error)}`)); }
    });
  }

  scheduleHealthCheck() {
    if (this.healthTimer || this.disposed || !this.child || !this.completions.size) return;
    const child = this.child;
    this.healthTimer = setTimeout(async () => {
      try {
        if (this.child === child && this.completions.size) await this.requestOnce(child, "list-devices");
      } catch { /* Transport failure already rejects playback; a device error still proves liveness. */ }
      finally {
        if (this.child === child) {
          this.healthTimer = undefined;
          this.scheduleHealthCheck();
        }
      }
    }, this.healthCheckIntervalMs);
    this.healthTimer.unref?.();
  }

  receive(chunk) {
    this.buffer += chunk;
    let newline = this.buffer.indexOf("\n");
    while (newline >= 0) {
      const line = this.buffer.slice(0, newline).trim();
      this.buffer = this.buffer.slice(newline + 1);
      if (line) this.receiveMessage(line);
      newline = this.buffer.indexOf("\n");
    }
  }

  receiveMessage(line) {
    let payload;
    try { payload = JSON.parse(line); } catch { this.onStatus(`原生音频服务返回无效数据：${line}`); return; }
    if (!Number.isFinite(payload?.id)) return;
    if (payload.type === "finished") {
      const completion = this.completions.get(payload.id);
      if (!completion) {
        const pending = this.pending.get(payload.id);
        if (pending?.waitForCompletion) pending.finished = payload;
        return;
      }
      this.completions.delete(payload.id);
      if (!this.completions.size) { clearTimeout(this.healthTimer); this.healthTimer = undefined; }
      if (payload.ok === false) completion.reject(new Error(payload.error || "原生音频播放失败"));
      else completion.resolve(payload);
      return;
    }
    const pending = this.pending.get(payload.id);
    if (!pending) return;
    this.pending.delete(payload.id);
    clearTimeout(pending.timer);
    if (payload.ok === false) pending.reject(Object.assign(new Error(payload.error || "原生音频服务请求失败"), { notSent: payload.notSent === true }));
    else if (pending.waitForCompletion) {
      const { id, ok, ...result } = payload;
      this.completions.set(id, { resolve: () => pending.resolve(result), reject: pending.reject });
      this.scheduleHealthCheck();
      this.onPlaybackStarted(result);
      pending.onStarted?.(result);
      if (pending.finished) this.receiveMessage(JSON.stringify(pending.finished));
    } else {
      const { id, ok, ...result } = payload;
      pending.resolve(result);
    }
  }

  failAll(error) {
    clearTimeout(this.healthTimer);
    this.healthTimer = undefined;
    for (const { reject, timer } of this.pending.values()) { clearTimeout(timer); reject(error); }
    this.pending.clear();
    for (const { reject } of this.completions.values()) reject(error);
    this.completions.clear();
  }

  failChild(child, error) {
    if (this.child !== child) return;
    this.detachChildListeners(child);
    this.child = undefined;
    this.buffer = "";
    this.failAll(Object.assign(error, { transport: true }));
    try { child.stdin?.end(); } catch { }
    let terminationResult;
    try { terminationResult = this.terminateProcess(child); } catch { terminationResult = undefined; }
    const termination = Promise.resolve(terminationResult).catch(() => undefined);
    if (this.disposed) this.disposePromise = termination;
  }

  detachChildListeners(child) {
    const listeners = this.childListeners.get(child);
    if (!listeners) return;
    child.stdout?.removeListener?.("data", listeners.stdout);
    child.stderr?.removeListener?.("data", listeners.stderr);
    child.removeListener?.("error", listeners.error);
    child.stdin?.removeListener?.("error", listeners.stdinError);
    child.removeListener?.("exit", listeners.exit);
    this.childListeners.delete(child);
  }
}
