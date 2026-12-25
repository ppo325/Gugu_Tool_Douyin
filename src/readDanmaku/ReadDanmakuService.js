import { synthesizeEdgeSpeech } from "./EdgeSpeechSynthesis.js";
import { giftIncrement } from "../shared/giftConsumption.js";
import { normalizeReadDanmakuVoice } from "./edgeVoices.js";
export { EDGE_CHINESE_VOICES, normalizeReadDanmakuVoice } from "./edgeVoices.js";

const DEFAULT_MESSAGE_TYPES = { chat: true, gift: true, enter: false, like: false, follow: false };
const DEFAULT_TEMPLATES = { chat: "{user}喵喵到：{text}", gift: "{user}投喂了{count}个{gift}", enter: "{user}蹦蹦跳跳的进入直播间", like: "{user}点了一个巨大的赞", follow: "{user}关注了一个小可爱" };
const USER_TEMPLATE_TYPES = ["chat", "gift", "enter", "like"];
const PREFETCH_LIMIT = 3;
const INTER_ITEM_BREATH_MS = 180;
const MAX_RECENT_MESSAGES = 1000;
const JAPANESE_TEXT_MARKS = new Set(["ー", "々", "〆", "ヵ", "ヶ", "ゝ", "ゞ", "ヽ", "ヾ"]);

export class ReadDanmakuService {
  constructor({ config = {}, synthesize, prepareAudio = async audio => audio, onAudio = async () => {}, onStop = () => {}, onStatus = () => {}, synthesisTimeoutMs } = {}) {
    this.synthesize = synthesize || synthesizeEdgeSpeech;
    this.prepareAudio = prepareAudio;
    this.onAudio = onAudio;
    this.onStop = onStop;
    this.onStatus = onStatus;
    this.synthesisTimeoutMs = synthesisTimeoutMs;
    this.queue = [];
    this.recent = new Map();
    this.recentOrder = [];
    this.giftCombos = new Map();
    this.preparing = 0;
    this.generation = 0;
    this.running = false;
    this.idle = Promise.resolve();
    this.idleWaiters = new Set();
    this.cancellation = new AbortController();
    this.activeJob = undefined;
    this.stopPromise = undefined;
    this.disposed = false;
    this.updateConfig(config);
  }

  updateConfig(config = {}) {
    const wasEnabled = this.config?.enabled;
    const messageTypes = { ...this.config?.messageTypes, ...(config.messageTypes || {}) };
    const templates = { ...this.config?.templates, ...(config.templates || {}) };
    const userTemplates = Array.isArray(config.userTemplates) ? config.userTemplates : this.config?.userTemplates;
    this.config = { enabled: false, voice: "zh-CN-XiaoxiaoNeural", rate: 0, volume: 100, maxLength: 100, maxQueueSize: 20, dedupeSeconds: 3, giftDebounceMs: 1500, ...this.config, ...config, messageTypes: { ...DEFAULT_MESSAGE_TYPES, ...messageTypes }, templates: { ...DEFAULT_TEMPLATES, ...templates }, userTemplates: normalizeUserTemplates(userTemplates) };
    this.config.voice = normalizeReadDanmakuVoice(this.config.voice);
    if (wasEnabled && !this.config.enabled) this.stop();
  }

  enqueue(message) {
    if (this.disposed || !this.config.enabled || !this.config.messageTypes?.[message?.type]) return false;
    const user = String(message.nickname || message.user?.nickname || message.user?.name || "观众").trim();
    const userId = publicDouyinId(message);
    if (message.type === "gift") {
      if (message.giftDeltaCount != null && (!Number.isInteger(Number(message.giftDeltaCount)) || !giftIncrement(message))) return false;
      const giftName = String(message.giftName || message.gift?.name || "礼物").trim();
      const giftCount = Math.max(1, Number(message.giftCount || message.gift?.count) || 1);
      return this.enqueueGiftCombo(userId, user, giftName, giftCount);
    }
    const text = String(message.content || message.text || { enter: "进入直播间", like: "点赞了直播间", follow: "关注了主播" }[message.type] || "").replace(/\[[^\]]{1,10}\]/g, "").trim();
    if (!text || text.length > this.config.maxLength) return false;
    return this.enqueueText(this.formatMessage(message.type, { userId, user, text: compressRepeatedText(text) }));
  }

  enqueueGiftCombo(userId, user, giftName, giftCount) {
    if (this.disposed || !this.config.enabled) return false;
    const key = `${userId || user}\u0000${giftName}`;
    const existing = this.giftCombos.get(key);
    if (existing) clearTimeout(existing.timer);
    const combo = { userId, user, giftName, giftCount: Math.max(existing?.giftCount || 0, giftCount) };
    const configuredDelay = Number(this.config.giftDebounceMs);
    combo.timer = setTimeout(() => {
      if (this.giftCombos.get(key) !== combo) return;
      this.giftCombos.delete(key);
      this.enqueueText(this.formatMessage("gift", { userId: combo.userId, user: combo.user, text: "", gift: combo.giftName, count: combo.giftCount }));
      this.notifyIdle();
    }, Number.isFinite(configuredDelay) ? Math.max(0, configuredDelay) : 1500);
    this.giftCombos.set(key, combo);
    return true;
  }

  enqueueText(text) {
    if (this.disposed || !this.config.enabled) return false;
    const cleanedText = sanitizeSpokenText(text);
    if (!cleanedText) return false;
    const key = cleanedText;
    const now = Date.now();
    const dedupeMs = Math.max(0, Number(this.config.dedupeSeconds) || 0) * 1000;
    while (this.recentOrder.length && now - this.recentOrder[0].timestamp >= dedupeMs) {
      const expired = this.recentOrder.shift();
      if (this.recent.get(expired.key) === expired.timestamp) this.recent.delete(expired.key);
    }
    if (this.recent.has(key) && now - this.recent.get(key) < dedupeMs) return false;
    if (this.queue.length >= this.config.maxQueueSize) { this.onStatus({ type: "dropped" }); return false; }
    if (dedupeMs > 0) {
      this.recent.set(key, now);
      this.recentOrder.push({ key, timestamp: now });
      while (this.recentOrder.length > MAX_RECENT_MESSAGES) {
        const oldest = this.recentOrder.shift();
        if (this.recent.get(oldest.key) === oldest.timestamp) this.recent.delete(oldest.key);
      }
    }
    this.queue.push({ text: cleanedText, generation: this.generation, signal: this.cancellation.signal, preparation: undefined });
    this.onStatus({ type: "queued", count: this.queue.length });
    this.schedulePreparation();
    void this.process();
    return true;
  }

  process() {
    if (this.running) return this.idle;
    this.running = true;
    this.idle = (async () => {
      while (this.queue.length && this.config.enabled && !this.disposed) {
        const job = this.queue.shift();
        this.schedulePreparation();
        this.onStatus({ type: "synthesizing" });
        const prepared = await this.prepare(job);
        if (job.generation !== this.generation) continue;
        if (prepared.error) {
          this.onStatus({ type: "error", message: prepared.error?.message || String(prepared.error) });
          continue;
        }
        try {
          if (this.stopPromise) await abortable(() => this.stopPromise, job.signal);
          job.signal.throwIfAborted();
          this.activeJob = job;
          await abortable(() => this.onAudio(prepared.audio, prepared.options), job.signal);
          if (this.activeJob === job) this.activeJob = undefined;
          this.onStatus({ type: "playing" });
          if (this.queue.length && this.config.enabled) await wait(INTER_ITEM_BREATH_MS, job.signal);
        } catch (error) {
          if (!job.signal.aborted) this.onStatus({ type: "error", message: error?.message || String(error) });
        } finally {
          if (this.activeJob === job) this.activeJob = undefined;
        }
      }
    })().catch(error => this.onStatus({ type: "error", message: error?.message || String(error) })).finally(() => {
      this.running = false;
      this.notifyIdle();
    });
    return this.idle;
  }

  whenIdle() {
    return new Promise(resolve => { this.idleWaiters.add(resolve); this.notifyIdle(); });
  }
  notifyIdle() {
    if (this.running || this.queue.length || this.giftCombos.size || this.stopPromise) return;
    for (const resolve of this.idleWaiters) resolve();
    this.idleWaiters.clear();
  }
  preview() {
    if (this.disposed) return false;
    const enabled = this.config.enabled;
    const messageTypes = this.config.messageTypes;
    this.config.enabled = true;
    this.config.messageTypes = { ...messageTypes, chat: true };
    const accepted = this.enqueue({ type: "chat", nickname: "咕咕", content: "这是一条测试音频" });
    this.config.enabled = enabled;
    this.config.messageTypes = messageTypes;
    return accepted;
  }
  formatMessage(type, values) {
    const user = String(values.user || "观众").trim();
    const userId = String(values.userId || "").trim();
    const template = this.config.userTemplates.find(rule => rule.userId === userId)?.templates?.[type] || this.config.templates[type] || DEFAULT_TEMPLATES[type];
    return renderTemplate(template, { user, text: "", gift: "", count: "", ...values });
  }
  stop() {
    this.generation += 1;
    this.cancellation.abort();
    this.cancellation = new AbortController();
    this.queue = [];
    for (const combo of this.giftCombos.values()) clearTimeout(combo.timer);
    this.giftCombos.clear();
    if (this.activeJob) {
      this.activeJob = undefined;
      let stopping;
      try { stopping = this.onStop(); } catch (error) { stopping = Promise.reject(error); }
      const pending = Promise.resolve(stopping)
        .catch(error => this.onStatus({ type: "error", message: error?.message || String(error) }))
        .finally(() => {
          if (this.stopPromise === pending) this.stopPromise = undefined;
          this.notifyIdle();
        });
      this.stopPromise = pending;
    }
    this.notifyIdle();
    return this.stopPromise || Promise.resolve();
  }

  dispose() {
    this.disposed = true;
    this.recent.clear();
    this.recentOrder.length = 0;
    return this.stop();
  }

  prepare(job) {
    if (job.preparation) return job.preparation;
    this.preparing += 1;
    const cancellation = new AbortController();
    const cancel = () => cancellation.abort(job.signal.reason);
    job.signal.addEventListener("abort", cancel, { once: true });
    if (job.signal.aborted) cancel();
    const timer = setTimeout(() => cancellation.abort(new Error("语音合成或准备超时")), this.synthesisTimeoutMs ?? 30000);
    const options = { ...this.config, signal: cancellation.signal };
    job.preparation = abortable(async () => {
      const audio = await this.synthesize(job.text, options);
      cancellation.signal.throwIfAborted();
      return this.prepareAudio(audio, options);
    }, cancellation.signal)
      .then(audio => ({ audio, options: { ...options, signal: job.signal } }))
      .catch(error => ({ error }))
      .finally(() => {
        clearTimeout(timer);
        job.signal.removeEventListener("abort", cancel);
        this.preparing -= 1;
        this.schedulePreparation();
      });
    return job.preparation;
  }

  schedulePreparation() {
    if (this.disposed) return;
    const limit = PREFETCH_LIMIT;
    while (this.preparing < limit) {
      const next = this.queue.slice(0, limit).find(job => !job.preparation);
      if (!next) return;
      this.prepare(next);
    }
  }
}

export function sanitizeSpokenText(value) {
  let result = "";
  let needsSpace = false;
  for (const character of String(value || "").normalize("NFKC")) {
    const readable = /[\p{Script=Han}\p{Script=Latin}\p{Script=Hiragana}\p{Script=Katakana}\p{Number}]/u.test(character) || JAPANESE_TEXT_MARKS.has(character);
    if (readable) {
      if (needsSpace && result) result += " ";
      result += character;
      needsSpace = false;
    } else {
      needsSpace = true;
    }
  }
  return result.trim().replace(/\s+/g, " ");
}

function abortable(operation, signal) {
  let cancel;
  return new Promise((resolve, reject) => {
    cancel = () => reject(signal.reason);
    if (signal.aborted) { cancel(); return; }
    signal.addEventListener("abort", cancel, { once: true });
    Promise.resolve().then(() => { signal.throwIfAborted(); return operation(); }).then(resolve, reject);
  }).finally(() => signal.removeEventListener("abort", cancel));
}

function wait(milliseconds, signal) {
  return new Promise(resolve => {
    const done = () => { clearTimeout(timer); signal.removeEventListener("abort", done); resolve(); };
    const timer = setTimeout(done, milliseconds);
    signal.addEventListener("abort", done, { once: true });
    if (signal.aborted) done();
  });
}

export function compressRepeatedText(text) {
  const chars = Array.from(String(text || ""));
  let result = "";
  for (let index = 0; index < chars.length;) {
    let phrase;
    for (let size = 2; index + size * 2 <= chars.length; size += 1) {
      const candidate = chars.slice(index, index + size).join("");
      if (candidate === chars.slice(index + size, index + size * 2).join("")) {
        phrase = candidate;
        let end = index + size * 2;
        while (candidate === chars.slice(end, end + size).join("")) end += size;
        index = end;
        break;
      }
    }
    if (phrase) {
      result += phrase;
      continue;
    }
    const character = chars[index];
    let end = index + 1;
    while (chars[end] === character) end += 1;
    result += character.repeat(Math.min(2, end - index));
    index = end;
  }
  return result;
}

function normalizeUserTemplates(value) {
  if (!Array.isArray(value)) return [];
  return value.map(rule => ({
    userId: String(rule?.userId || "").trim(),
    templates: Object.fromEntries(USER_TEMPLATE_TYPES.map(type => [type, String(rule?.templates?.[type] ?? DEFAULT_TEMPLATES[type])]))
  })).filter(rule => rule.userId);
}

function publicDouyinId(message = {}) {
  const user = message.user || {};
  return String(
    message.douyinId || message.douyin_id || user.douyinId || user.douyin_id ||
    message.displayId || message.display_id || message.uniqueId || message.unique_id || message.shortId || message.short_id ||
    user.displayId || user.display_id || user.uniqueId || user.unique_id || user.shortId || user.short_id ||
    message.userId || message.user_id || user.userId || user.user_id || ""
  ).trim();
}

function renderTemplate(template, values) {
  return String(template || "").replace(/\{(user|text|gift|count)\}/g, (_, key) => String(values[key] ?? "")).trim();
}
