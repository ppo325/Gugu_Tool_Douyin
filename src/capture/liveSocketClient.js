import { EventEmitter } from "node:events";
import { parseLiveMessage } from "../parsers/parseLiveMessage.js";
import { DouyinPageCapture } from "./DouyinPageCapture.js";
import { liveMessageDedupeKey } from "./liveMessageDedupe.js";
import { GiftIncrementTracker } from "../shared/giftIncrementTracker.js";
import { normalizeGiftMessage } from "./normalizeGiftMessage.js";
import { Legacy466Capture } from "./Legacy466Capture.js";

export const normalizeCaptureMode = value => value === "legacy-466" ? "legacy-466" : "official-page";

const defaultMessageSwitches = {
  chat: true, gift: true, starGuard: true, member: true,
  like: true, enter: true, follow: true, other: true
};
const validLikeCount = value => {
  const count = Number(value);
  return Number.isSafeInteger(count) && count > 0 ? count : 0;
};

export class CaptureManager extends EventEmitter {
  giftIconLibrary;
  pageCaptureClient;
  recentMessageKeys = new Map();
  giftIncrementTracker = new GiftIncrementTracker();
  likeCooldowns = new Map();
  likeRoomId = "";
  likeRoomTotal = undefined;
  likeCaptureActive = false;
  seenLikeBatches = new Set();
  lastDedupeCleanupAt = 0;
  lastLikeCleanupAt = 0;
  messageSwitches = { ...defaultMessageSwitches };
  status = { running: false, mode: "idle", roomId: "", socketUrl: "", connected: false };

  constructor(giftIconLibrary, {pageCaptureClient = new DouyinPageCapture(), legacyCaptureClient = new Legacy466Capture(), likeCaptureClient} = {}) {
    super();
    this.giftIconLibrary = giftIconLibrary;
    this.pageCaptureClient = pageCaptureClient;
    this.legacyCaptureClient = legacyCaptureClient;
    this.likeCaptureClient = likeCaptureClient;
    this.generation = 0;
    likeCaptureClient?.on("message", (message, raw) => {
      if (this.likeCaptureActive && message.type === "like") this.handleParsed(raw, message, {guest:true});
    });
    for (const [mode, client] of [["official-page", pageCaptureClient], ["legacy-466", legacyCaptureClient]]) {
    const active = () => this.status.running && this.activeClient === client;
    const label = mode === "legacy-466" ? "4.6.6 备用" : "网页采集";
    client.on("message", (message, raw) => { if (active()) this.handleParsed(raw, message); });
    client.on("error", error => {
      if (!active()) return;
      this.status.connected = false;
      this.status.lastError = `${label}：${error.message}`;
      this.emitStatus();
    });
    client.on("status", captureStatus => {
      if (!active()) return;
      this.status = {
        ...this.status,
        connected: Boolean(captureStatus.connected),
        extraInfo: captureStatus,
        lastError: ["error", "account-conflict"].includes(captureStatus.state)
          ? `${label}：${captureStatus.text}`
          : this.status.lastError?.startsWith(`${label}：`) ? undefined : this.status.lastError
      };
      this.emitStatus();
    });
    }
  }

  getStatus() { return { ...this.status }; }

  start(config) {
    const stopping = this.stop();
    const generation = ++this.generation;
    this.messageSwitches = { ...defaultMessageSwitches, ...(config.messages ?? {}) };
    const roomId = String(config.roomId ?? "").trim();
    if (!roomId) {
      this.status = { running: false, mode: "idle", roomId: "", socketUrl: "", connected: false, lastError: "请先输入抖音号" };
      this.emitStatus();
      return;
    }
    const mode = normalizeCaptureMode(config.captureMode);
    this.activeClient = mode === "legacy-466" ? this.legacyCaptureClient : this.pageCaptureClient;
    this.status = { running: true, mode, roomId, socketUrl: "", connected: false };
    this.emitStatus();
    const begin = () => {
      if (generation !== this.generation || !this.status.running) return;
      const startup = this.activeClient.start(roomId);
      if (generation === this.generation) this.syncGuestLikes();
      return startup;
    };
    // Preserve the synchronous official-page startup while awaiting asynchronous
    // backup shutdown before a different route can own the room.
    if (stopping?.then) return stopping.then(begin);
    return begin();
  }

  stop() {
    this.generation++;
    this.stopGuestLikes();
    this.resetMessageState();
    const active = this.activeClient;
    this.activeClient = undefined;
    const stopping = active ? active.stop() : undefined;
    if (stopping?.then) {
      const pending = this.stopping ? Promise.all([this.stopping, stopping]) : Promise.resolve(stopping);
      this.stopping = pending;
      pending.finally(() => { if (this.stopping === pending) this.stopping = undefined; }).catch(() => {});
    }
    this.status = { ...this.status, running: false, mode: "idle", connected: false };
    this.emitStatus();
    return this.stopping;
  }

  syncGuestLikes() {
    if (!this.likeCaptureClient) return;
    if (!this.status.running || this.activeClient !== this.pageCaptureClient || !this.messageSwitches.like) {
      this.stopGuestLikes();
    } else if (!this.likeCaptureActive) {
      this.likeCaptureActive = true;
      this.likeCaptureClient.start(this.status.roomId);
    }
  }

  stopGuestLikes() {
    if (!this.likeCaptureActive) return;
    this.likeCaptureActive = false;
    this.likeCaptureClient.stop();
  }

  inject(raw) { this.handleRaw(raw); }

  updateConfig(config) {
    const roomId = String(config.roomId ?? "").trim();
    const roomChanged = this.status.roomId !== roomId;
    this.messageSwitches = { ...defaultMessageSwitches, ...(config.messages ?? {}) };
    const captureMode = normalizeCaptureMode(config.captureMode ?? this.status.mode);
    if ((roomChanged || this.status.mode !== captureMode) && this.status.running) {
      return this.start({...config,captureMode});
    }
    this.syncGuestLikes();
  }

  retryExtraInfo(config) {
    this.messageSwitches = { ...defaultMessageSwitches, ...(config.messages ?? {}) };
    if (this.status.running && this.status.roomId) {
      if (config.captureMode && this.status.mode !== normalizeCaptureMode(config.captureMode)) return this.start({...config,roomId:this.status.roomId});
      this.syncGuestLikes();
      if (this.likeCaptureActive && this.likeCaptureClient.paused) this.likeCaptureClient.restart(this.status.roomId);
      const result = this.activeClient?.restart(this.status.roomId);
      if (result?.then) return result.then(() => this.getStatus());
    }
    return this.getStatus();
  }

  handleRaw(raw) {
    const parsed = parseLiveMessage(raw);
    this.handleParsed(raw, this.giftIconLibrary?.enrich(parsed) ?? parsed);
  }

  handleParsed(raw, parsed, {guest = false} = {}) {
    if (!this.messageSwitches[parsed.type]) return;
    if (parsed.type === "like") {
      if (!this.acceptLikeBatch(raw, parsed, guest)) return;
    } else if (isAnonymousMessage(raw, parsed) || this.isDuplicateMessage(parsed)) return;
    if (this.isLikeCoolingDown(parsed)) return;
    const message = normalizeGiftMessage(parsed, this.giftIncrementTracker);
    this.giftIconLibrary?.learnFromMessage(message);
    this.emit("message", message);
  }

  acceptLikeBatch(raw, message, guest) {
    const roomId = message.likeLiveRoomId || this.likeRoomId || this.status.roomId;
    if (guest && this.likeRoomId && roomId !== this.likeRoomId && this.likeRoomId !== this.status.roomId) return false;
    if (roomId !== this.likeRoomId) {
      this.likeRoomId = roomId;
      this.likeRoomTotal = undefined;
      this.seenLikeBatches.clear();
    }
    const key = message.likeBatchId ? "message:" + message.likeBatchId : message.id;
    const replay = key && this.seenLikeBatches.has(key);
    if (key && !replay) {
      this.seenLikeBatches.add(key);
      if (this.seenLikeBatches.size > 10000) this.seenLikeBatches.delete(this.seenLikeBatches.values().next().value);
    }
    const count = validLikeCount(message.likeCount);
    // The guest connection can add a personal batch only with a shared protocol ID.
    const viewer = (!guest || message.likeBatchId) && (message.likeAttribution === "viewer" ||
      (message.userId && message.userId !== "0" && message.likeAttribution !== "room" && !isAnonymousMessage(raw, message)));
    const total = Number(message.likeTotalCount);
    if (Number.isSafeInteger(total) && total >= 0 && (this.likeRoomTotal === undefined || total > this.likeRoomTotal)) {
      const previousTotal = this.likeRoomTotal ?? total;
      this.likeRoomTotal = total;
      // A larger advance gives no reliable position for the named batch inside it.
      const name = !replay && viewer && count && count === total - previousTotal ? message.nickname : undefined;
      this.emit("room-likes", { type:"room-likes", id:roomId + ":" + total, previousTotal, total, viewer:name || undefined });
    }
    if (replay || !viewer || !count) return false;
    this.emit("metric", message);
    return true;
  }

  isDuplicateMessage(message) {
    const now = Date.now();
    if (now - this.lastDedupeCleanupAt >= 30000) {
      for (const [key, seenAt] of this.recentMessageKeys) if (now - seenAt > 30000) this.recentMessageKeys.delete(key);
      this.lastDedupeCleanupAt = now;
    }
    const key = liveMessageDedupeKey(message);
    if (now - (this.recentMessageKeys.get(key) ?? 0) < 8000) return true;
    this.recentMessageKeys.set(key, now);
    return false;
  }

  isLikeCoolingDown(message) {
    if (message.type !== "like") return false;
    const now = Date.now();
    if (now - this.lastLikeCleanupAt >= 120000) {
      for (const [key, seenAt] of this.likeCooldowns) if (now - seenAt > 120000) this.likeCooldowns.delete(key);
      this.lastLikeCleanupAt = now;
    }
    const userKey = message.userId || message.nickname || "unknown";
    const seenAt = this.likeCooldowns.get(userKey) ?? 0;
    if (now - seenAt < 120000) return true;
    this.likeCooldowns.set(userKey, now);
    return false;
  }

  resetMessageState() {
    this.recentMessageKeys.clear();
    this.likeCooldowns.clear();
    this.giftIncrementTracker.reset();
    this.likeRoomId = "";
    this.likeRoomTotal = undefined;
    this.seenLikeBatches.clear();
    this.lastDedupeCleanupAt = 0;
    this.lastLikeCleanupAt = 0;
  }

  emitStatus() { this.emit("status", this.getStatus()); }
}

function isAnonymousMessage(raw, message) {
  const nickname = String(message.nickname ?? "").trim();
  const giftName = String(message.giftName ?? "").trim();
  const content = String(message.content ?? "").trim();
  const displayText = `${nickname} ${message.userId ?? ""} ${content} ${giftName}`.toLowerCase();
  if (["匿名观众", "匿名用户", "鍖垮悕瑙備紬", "鍖垮悕鐢ㄦ埛", "anonymous"].some(term => displayText.includes(term.toLowerCase()))) return true;
  if (hasAnonymousFlag(raw) || message.type !== "gift") return hasAnonymousFlag(raw);
  if (content.includes("匿名用户 送出") || content.includes("匿名用户 赠送")) return true;
  return !message.userId && !message.avatarUrl && (!message.giftId && !message.giftImageUrl) && /送出|赠送/u.test(content);
}

function hasAnonymousFlag(value, seen = new Set(), depth = 0) {
  if (depth > 6 || value === undefined || value === null || typeof value !== "object" || seen.has(value)) return false;
  seen.add(value);
  if (Array.isArray(value)) return value.some(item => hasAnonymousFlag(item, seen, depth + 1));
  for (const [key, nested] of Object.entries(value)) {
    const anonymous = key.toLowerCase().includes("anonymous");
    if (anonymous && (nested === true || nested === 1 || ["true", "1", "yes"].includes(String(nested).trim().toLowerCase()))) return true;
    if (hasAnonymousFlag(nested, seen, depth + 1)) return true;
  }
  return false;
}
