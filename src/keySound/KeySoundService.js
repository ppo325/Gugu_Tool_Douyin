import { pathToFileURL } from "node:url";
import { keySoundPlaybackVolume, findAudioFiles, normalizeKeySoundBindings, normalizeKeySoundStopHotkey, pickRandomAudio } from "./keySoundLibrary.js";

function duplicateAccelerator(bindings) {
  const used = new Set();
  return bindings.find(binding => binding.accelerator && (used.has(binding.accelerator) || !used.add(binding.accelerator)))?.accelerator || "";
}

export class KeySoundService {
  constructor({ globalShortcut, decode, onPlay, onStop, onStatus, getPlaybackOptions = () => ({ volume: 100, outputDeviceId: "default" }), findFiles = findAudioFiles, chooseRandom = pickRandomAudio }) {
    this.globalShortcut = globalShortcut;
    this.decode = decode;
    this.onPlay = onPlay;
    this.onStop = onStop;
    this.onStatus = onStatus;
    this.getPlaybackOptions = getPlaybackOptions;
    this.findFiles = findFiles;
    this.chooseRandom = chooseRandom;
    this.bindings = [];
    this.stopHotkey = normalizeKeySoundStopHotkey();
    this.active = null;
    this.stopPromise = null;
    this.generation = 0;
    this.disposed = false;
  }

  updateBindings(value, stopHotkey) {
    if (this.disposed) return { ok: false, message: "按键音效服务已关闭" };
    const bindings = normalizeKeySoundBindings(value);
    const nextStopHotkey = normalizeKeySoundStopHotkey(stopHotkey ?? this.stopHotkey);
    const duplicate = duplicateAccelerator([...bindings, { accelerator: nextStopHotkey.accelerator }]);
    if (duplicate) return { ok: false, bindings: this.bindings, stopHotkey: this.stopHotkey, message: `快捷键重复：${duplicate}` };
    const previous = this.bindings;
    const previousStopHotkey = this.stopHotkey;
    this.unregisterAll();
    for (const binding of bindings) {
      if (!binding.accelerator) continue;
      let registered = false;
      try { registered = this.globalShortcut.register(binding.accelerator, () => void this.play(binding.id)); } catch { registered = false; }
      if (!registered) {
        this.unregisterAll();
        this.bindings = previous;
        this.stopHotkey = previousStopHotkey;
        this.registerAll(previous, previousStopHotkey);
        return { ok: false, bindings: previous, stopHotkey: previousStopHotkey, message: `系统已占用快捷键：${binding.displayHotkey}` };
      }
    }
    if (nextStopHotkey.accelerator) {
      let registered = false;
      try { registered = this.globalShortcut.register(nextStopHotkey.accelerator, () => this.stop()); } catch { registered = false; }
      if (!registered) {
        this.unregisterAll();
        this.bindings = previous;
        this.stopHotkey = previousStopHotkey;
        this.registerAll(previous, previousStopHotkey);
        return { ok: false, bindings: previous, stopHotkey: previousStopHotkey, message: `系统已占用快捷键：${nextStopHotkey.displayHotkey}` };
      }
    }
    this.bindings = bindings;
    this.stopHotkey = nextStopHotkey;
    if (this.active && !bindings.some(binding => binding.id === this.active.bindingId)) this.stop();
    return { ok: true, bindings, stopHotkey: nextStopHotkey, message: "快捷键绑定已保存" };
  }

  registerAll(bindings, stopHotkey = this.stopHotkey) {
    for (const binding of bindings) if (binding.accelerator) this.globalShortcut.register(binding.accelerator, () => void this.play(binding.id));
    if (stopHotkey.accelerator) this.globalShortcut.register(stopHotkey.accelerator, () => this.stop());
  }

  unregisterAll() {
    this.globalShortcut.unregisterAll();
  }

  async play(id) {
    if (this.disposed) return { ok: false, message: "按键音效服务已关闭" };
    const binding = this.bindings.find(item => item.id === id);
    if (!binding) return { ok: false, message: "找不到该音频绑定" };
    const stopping = this.stop();
    const generation = this.generation;
    const current = () => !this.disposed && generation === this.generation && this.bindings.some(item => item.id === id);
    try {
      const stopped = await stopping;
      if (!current()) return { ok: false, cancelled: true };
      if (stopped?.ok === false) return stopped;
      const input = binding.source.mode === "folder" ? this.chooseRandom(this.findFiles(binding.source.path)) : binding.source.path;
      if (!input) throw new Error(binding.source.mode === "folder" ? "随机文件夹中没有支持的音频文件" : "音频文件不存在");
      const decodedPath = await this.decode(input);
      if (!current()) return { ok: false, cancelled: true };
      const options = this.getPlaybackOptions();
      const payload = {
        bindingId: binding.id,
        source: pathToFileURL(decodedPath).href,
        filePath: input,
        loop: binding.loop,
        volume: keySoundPlaybackVolume(input,options),
        outputDeviceId: options.outputDeviceId || "default"
      };
      this.startPlayback(payload, current);
      this.onStatus(`正在播放：${binding.displayHotkey}`);
      return { ok: true, payload };
    } catch (error) {
      if (!current()) return { ok: false, cancelled: true };
      this.active = null;
      const message = error instanceof Error ? error.message : String(error);
      this.onStatus(`音频无法播放：${message}`);
      return { ok: false, message };
    }
  }

  async stop() {
    this.generation += 1;
    if (!this.active) return this.stopPromise;
    this.active = null;
    const stopping = Promise.resolve().then(() => this.onStop()).then(() => {
      if (!this.disposed) this.onStatus("已停止播放");
    }).catch(error => {
      const message = error instanceof Error ? error.message : String(error);
      if (!this.disposed) this.onStatus(`音频停止失败：${message}`);
      return { ok: false, message };
    });
    this.stopPromise = stopping;
    try {
      return await stopping;
    } finally {
      if (this.stopPromise === stopping) this.stopPromise = null;
    }
  }

  async restartForOutputChange() {
    if (this.disposed || !this.active) return;
    const options = this.getPlaybackOptions();
    const active = { ...this.active, volume: keySoundPlaybackVolume(this.active.filePath,options), outputDeviceId: options.outputDeviceId || "default" };
    const stopping = this.stop();
    const generation = this.generation;
    const current = () => !this.disposed && generation === this.generation;
    try {
      const stopped = await stopping;
      if (!current() || stopped?.ok === false) return;
      this.startPlayback(active, current);
      this.onStatus("声音输出已切换，正在从头播放");
    } catch (error) {
      if (current()) {
        this.active = null;
        this.onStatus(`音频无法播放：${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  startPlayback(payload, isCurrent) {
    this.active = payload;
    // The parent must check isCurrent after its own asynchronous preparation.
    Promise.resolve(this.onPlay(payload, { isCurrent })).catch(error => {
      if (!isCurrent() || this.active !== payload) return;
      this.active = null;
      this.onStatus(`音频无法播放：${error instanceof Error ? error.message : String(error)}`);
    });
  }

  dispose() {
    this.disposed = true;
    const stopping = this.stop();
    this.unregisterAll();
    return stopping;
  }
}
