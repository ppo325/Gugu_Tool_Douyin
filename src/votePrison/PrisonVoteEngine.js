import { roomLikeAdvance } from "../shared/roomLikes.js";
import { GiftFlightQueue, randomGiftShowcase } from "../shared/GiftFlightQueue.js";
import { EventEmitter } from "node:events";
import { PRISON_GIFT_IMPACT_MS, PRISON_GIFT_DURATION_MS } from "./prisonGiftAnimationTiming.js";

const TRANSITION_FADE_MS = 250;

const DEFAULTS = {
  giftAnimationEnabled: true,
  giftAnimationRapid: false,
  giftAnimationRegionWidth: 30,
  giftAnimationRegionHeight: 24,
  giftAnimationScale: 1,
  giftAnimationX: 50,
  giftAnimationY: 50,
  giftAnimationVolume: .8,
  jailSoundVolume: 1,
  releaseSoundVolume: 1,
  freeLabel: "放过",
  jailLabel: "关进监狱",
  freeCommand: "放过",
  jailCommand: "关进监狱",
  freeGiftName: "",
  freeGiftId: "",
  freeGiftIcon: "",
  freeGiftVotes: 1,
  jailGiftName: "",
  jailGiftId: "",
  jailGiftIcon: "",
  jailGiftVotes: 1,
  freeLimit: 100,
  jailLimit: 100,
  rescueLikesEnabled: true,
  rescueLikeTarget: 10000,
  sawProgress: 1,
  sawSoundVolume: .55,
  linkOvertime: false,
  sawX: .52,
  sawY: .54,
  sawScale: 1,
  guardEnabled: false,
  guardGiftName: "",
  guardGiftId: "",
  guardGiftIcon: "",
  guardGiftCount: 1,
  guardVtsEnabled: true,
  guardVtsStrength: 1,
  guardSoundPath: "",
  guardSoundVolume: .8,
  guardX: .75,
  guardY: .65,
  guardScale: 1,
  guardHitX: .5,
  guardHitY: .35,
  rescueGiftEnabled: true,
  rescueGiftCount: 1,
  rescueGiftName: "比心兔兔",
  rescueGiftId: "",
  rescueGiftIcon: "",
  rescueGiftIconScale: 1,
  voteGiftIconScale: 1,
  durationMs: 5000,
  animationDelayMs: 1500,
  audioDurationMs: 2208,
  releaseDurationMs: 1488,
  animationSpeed: 1,
  voteAreaScale: 1,
  voteScale: 1,
  resultScale: 1,
  resultImages: {imprisoned:'',free:'',rescued:''},
  barsScale: 1,
  fontFamily: "Microsoft YaHei UI",
  fontColor: "#ffffff",
  fontSize: 32,
  fontPosition: "below",
  fontOutline: true,
  fontOutlineWidth: 2,
  fontOutlineColor: "#17202b",
  fontShadowColor: "#000000",
  autoRelease: true,
  repeatAnimation: true,
  fontOpacity: 1,
  pkBackgroundOpacity: 1,
  barOpacity: 1
};

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function integer(value, fallback, max = 1000000) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.max(1, Math.min(max, Math.floor(parsed))) : fallback;
}

function normalize(value) {
  return text(value).normalize("NFKC").toLocaleLowerCase("zh-CN");
}

function color(value, fallback) {
  const candidate = text(value);
  return /^#[0-9a-f]{6}$/i.test(candidate) ? candidate : fallback;
}

function imageUrl(value) {
  const candidate = text(value);
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

function range(value, fallback, min, max) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
}

function sanitizeConfig(config = {}) {
  const next = { ...DEFAULTS, ...(config && typeof config === "object" ? config : {}) };
  // Migrate only the former placeholder; explicitly configured gifts remain untouched.
  if (config?.rescueGiftCount === undefined && next.rescueGiftName === "解救" && !text(next.rescueGiftId)) next.rescueGiftName = DEFAULTS.rescueGiftName;
  return {
    giftAnimationEnabled: next.giftAnimationEnabled !== false,
    giftAnimationRapid: next.giftAnimationRapid === true,
    giftAnimationRegionWidth: range(next.giftAnimationRegionWidth,30,0,100),
    giftAnimationRegionHeight: range(next.giftAnimationRegionHeight,24,0,100),
    giftAnimationScale: range(next.giftAnimationScale, DEFAULTS.giftAnimationScale, .1, 5),
    giftAnimationX: range(next.giftAnimationX, DEFAULTS.giftAnimationX, 0, 100),
    giftAnimationY: range(next.giftAnimationY, DEFAULTS.giftAnimationY, 0, 100),
    giftAnimationVolume: range(next.giftAnimationVolume, DEFAULTS.giftAnimationVolume, 0, 1),
    jailSoundVolume: range(next.jailSoundVolume, DEFAULTS.jailSoundVolume, 0, 1),
    releaseSoundVolume: range(next.releaseSoundVolume, DEFAULTS.releaseSoundVolume, 0, 1),
    freeLabel: text(next.freeLabel) || DEFAULTS.freeLabel,
    jailLabel: text(next.jailLabel) || DEFAULTS.jailLabel,
    freeCommand: text(next.freeCommand) || text(next.freeLabel) || DEFAULTS.freeCommand,
    jailCommand: text(next.jailCommand) || text(next.jailLabel) || DEFAULTS.jailCommand,
    freeGiftName: text(next.freeGiftName),
    freeGiftId: text(next.freeGiftId),
    freeGiftIcon: imageUrl(next.freeGiftIcon),
    freeGiftVotes: integer(next.freeGiftVotes, DEFAULTS.freeGiftVotes, 10000),
    jailGiftName: text(next.jailGiftName),
    jailGiftId: text(next.jailGiftId),
    jailGiftIcon: imageUrl(next.jailGiftIcon),
    jailGiftVotes: integer(next.jailGiftVotes, DEFAULTS.jailGiftVotes, 10000),
    freeLimit: integer(next.freeLimit, DEFAULTS.freeLimit),
    jailLimit: integer(next.jailLimit, DEFAULTS.jailLimit),
    rescueLikesEnabled: next.rescueLikesEnabled !== false,
    rescueLikeTarget: integer(next.rescueLikeTarget, DEFAULTS.rescueLikeTarget, 1000000000),
    sawProgress: integer(next.sawProgress, DEFAULTS.sawProgress, 1000000000),
    sawSoundVolume: range(next.sawSoundVolume, DEFAULTS.sawSoundVolume, 0, 1),
    linkOvertime: next.linkOvertime === true,
    sawX: range(next.sawX, DEFAULTS.sawX, 0, 1),
    sawY: range(next.sawY, DEFAULTS.sawY, 0, 1),
    sawScale: range(next.sawScale, DEFAULTS.sawScale, .25, 20),
    guardEnabled: next.guardEnabled === true,
    guardGiftName: text(next.guardGiftName),
    guardGiftId: text(next.guardGiftId),
    guardGiftIcon: imageUrl(next.guardGiftIcon),
    guardGiftCount: integer(next.guardGiftCount, DEFAULTS.guardGiftCount),
    guardVtsEnabled: next.guardVtsEnabled !== false,
    guardVtsStrength: range(next.guardVtsStrength, DEFAULTS.guardVtsStrength, 0, 3),
    guardSoundPath: text(next.guardSoundPath),
    guardSoundVolume: range(next.guardSoundVolume, DEFAULTS.guardSoundVolume, 0, 1),
    guardX: range(next.guardX, DEFAULTS.guardX, 0, 1),
    guardY: range(next.guardY, DEFAULTS.guardY, 0, 1),
    guardScale: range(next.guardScale, DEFAULTS.guardScale, .25, 3),
    guardHitX: range(next.guardHitX, DEFAULTS.guardHitX, 0, 1),
    guardHitY: range(next.guardHitY, DEFAULTS.guardHitY, 0, 1),
    rescueGiftEnabled: next.rescueGiftEnabled !== false,
    rescueGiftCount: integer(next.rescueGiftCount, DEFAULTS.rescueGiftCount),
    rescueGiftName: text(next.rescueGiftName),
    rescueGiftId: text(next.rescueGiftId),
    rescueGiftIcon: imageUrl(next.rescueGiftIcon),
    rescueGiftIconScale: range(next.rescueGiftIconScale, DEFAULTS.rescueGiftIconScale, 0.5, 3),
    voteGiftIconScale: range(next.voteGiftIconScale, DEFAULTS.voteGiftIconScale, 0.5, 3),
    durationMs: integer(next.durationMs, DEFAULTS.durationMs, 3600000),
    animationDelayMs: integer(next.animationDelayMs, DEFAULTS.animationDelayMs, 60000),
    audioDurationMs: integer(next.audioDurationMs, DEFAULTS.audioDurationMs, 3600000),
    releaseDurationMs: integer(next.releaseDurationMs, DEFAULTS.releaseDurationMs, 3600000),
    animationSpeed: Math.max(0.25, Math.min(4, Number(next.animationSpeed) || DEFAULTS.animationSpeed)),
    voteAreaScale: range(next.voteAreaScale, DEFAULTS.voteAreaScale, 0.5, 3),
    voteScale: Math.max(0.5, Math.min(5, Number(next.voteScale) || DEFAULTS.voteScale)),
    resultScale: Math.max(0.5, Math.min(2, Number(next.resultScale) || DEFAULTS.resultScale)),
    resultImages: Object.fromEntries(['imprisoned','free','rescued'].map(key=>[key,text(next.resultImages?.[key])])),
    barsScale: Math.max(0.5, Math.min(3, Number(next.barsScale) || DEFAULTS.barsScale)),
    fontFamily: text(next.fontFamily).replace(/[^a-zA-Z0-9\u4e00-\u9fff _-]/g, "").slice(0, 80) || DEFAULTS.fontFamily,
    fontColor: color(next.fontColor, DEFAULTS.fontColor),
    fontSize: integer(next.fontSize, DEFAULTS.fontSize, 500),
    fontPosition: ["below", "above", "center"].includes(text(next.fontPosition)) ? text(next.fontPosition) : DEFAULTS.fontPosition,
    fontOutline: (config?.fontOutline ?? config?.fontStroke) !== false,
    fontOutlineWidth: range(config?.fontOutlineWidth ?? config?.fontStrokeWidth ?? DEFAULTS.fontOutlineWidth, DEFAULTS.fontOutlineWidth, 0, 8),
    fontOutlineColor: color(config?.fontOutlineColor ?? config?.fontStrokeColor, DEFAULTS.fontOutlineColor),
    fontShadowColor: color(next.fontShadowColor, DEFAULTS.fontShadowColor),
    // The result prompt always ends automatically; only the prison bars remain until rescue.
    autoRelease: true,
    repeatAnimation: next.repeatAnimation !== false,
    fontOpacity: range(next.fontOpacity, DEFAULTS.fontOpacity, 0, 1),
    pkBackgroundOpacity: range(config?.pkBackgroundOpacity ?? next.barOpacity, DEFAULTS.pkBackgroundOpacity, 0, 1),
    barOpacity: range(next.barOpacity, DEFAULTS.barOpacity, 0, 1)
  };
}

export class PrisonVoteEngine extends EventEmitter {
  #config;
  #running = false;
  #outcome = null;
  #barsVisible = false;
  #freeVotes = 0;
  #jailVotes = 0;
  #startedAt = 0;
  #triggeredAt = 0;
  #lastResult = null;
  #releaseAnimation = null;
  #releaseStartedAt = 0;
  #transition = null;
  #rescueLikes = 0;
  #rescueGifts = 0;
  #guardGiftProgress = 0;
  #guardAnimation = null;
  #sawAnimation = null;
  #interactionSerial = 0;
  #guardHitTimer;
  #guardEndTimer;
  #events = new Set();
  #eventOrder = [];
  #releaseTimer;
  #paused = false;
  #pausedAt = 0;
  #resumeRunning = false;
  #disposed = false;
  #flights;
  get #giftAnimation(){ return this.#flights.active[0] || null; }
  get #giftQueue(){ return this.#flights.pending; }
  #pendingResult = null;
  #pendingGuard = false;

  constructor(config = {}) {
    super();
    this.#config = sanitizeConfig(config);
    this.#flights=new GiftFlightQueue({impactMs:PRISON_GIFT_IMPACT_MS,durationMs:PRISON_GIFT_DURATION_MS,rapid:()=>this.#config.giftAnimationRapid,enabled:()=>!this.#disposed&&!this.#paused&&this.#config.giftAnimationEnabled,valid:job=>this.#validGiftJob(job),
      readyAt:job=>["rescue","guard"].includes(job.kind)&&this.#transition?.type==="imprisoned"?this.#transition.fadeInStartsAt:0,
      onStart:job=>{const c=this.#config;job.showcase=randomGiftShowcase({x:c.giftAnimationX,y:c.giftAnimationY,width:c.giftAnimationRegionWidth,height:c.giftAnimationRegionHeight});},
      onImpact:(job,defer=true)=>this.#applyGiftJob(job,defer),onFinish:job=>this.#finishGiftJob(job),onChange:()=>{if(!this.#disposed)this.#changed();}});
  }

  getConfig() {
    return structuredClone(this.#config);
  }

  setConfig(config) {
    const next = sanitizeConfig(config);
    if (JSON.stringify(next) === JSON.stringify(this.#config)) return this.getConfig();
    const disableAnimation = this.#config.giftAnimationEnabled && !next.giftAnimationEnabled;
    const changedGiftRule = ["freeGiftId", "freeGiftName", "jailGiftId", "jailGiftName", "rescueGiftId", "rescueGiftName", "rescueGiftEnabled"]
      .some(key => next[key] !== this.#config[key]);
    if (changedGiftRule) this.#cancelGiftAnimations();
    const changedGuardRule = next.guardGiftId !== this.#config.guardGiftId || normalize(next.guardGiftName) !== normalize(this.#config.guardGiftName) || next.guardGiftCount !== this.#config.guardGiftCount || next.guardEnabled !== this.#config.guardEnabled;
    if (changedGuardRule) {
      this.#cancelGuard();
      this.#guardGiftProgress = 0;
      this.#flights.remove(job=>job.kind==="guard");
      for(const job of [...this.#flights.active,...this.#giftQueue]){job.guard=false;job.callGuard=false;}
    }
    if (!next.rescueLikesEnabled) this.#sawAnimation = null;
    if (next.rescueGiftId !== this.#config.rescueGiftId || normalize(next.rescueGiftName) !== normalize(this.#config.rescueGiftName)) this.#rescueGifts = 0;
    this.#config = next;
    if (disableAnimation) this.#settleGiftQueue();
    else this.#advanceGiftQueue();
    if (!this.#checkRescueComplete()) this.#changed();
    return this.getConfig();
  }

  start(fadeInStartedAt = null) {
    if (this.#disposed) return this.getState();
    this.#resetInteractions();
    this.#clearReleaseTimer();
    this.#running = true;
    this.#outcome = null;
    this.#barsVisible = false;
    this.#freeVotes = 0;
    this.#jailVotes = 0;
    this.#rescueLikes = 0;
    this.#rescueGifts = 0;
    this.#startedAt = fadeInStartedAt ?? Date.now();
    this.#transition = fadeInStartedAt === null ? null : { type: "round", startedAt: fadeInStartedAt };
    this.#triggeredAt = 0;
    this.#releaseStartedAt = 0;
    this.#lastResult = null;
    this.#releaseAnimation = null;
    this.#paused = false;
    this.#flights.paused = false;
    this.#resumeRunning = false;
    this.#events.clear();
    this.#eventOrder = [];
    this.#changed();
    return this.getState();
  }

  pause() {
    if (this.#disposed || this.#paused) return this.getState();
    this.#cancelGuard();
    this.#flights.pause();
    this.#sawAnimation = null;
    this.#paused = true;
    this.#pausedAt = Date.now();
    this.#resumeRunning = this.#running;
    this.#running = false;
    if (this.#releaseTimer) {
      clearTimeout(this.#releaseTimer.id);
      this.#releaseTimer.remaining = Math.max(0, this.#releaseTimer.deadline - Date.now());
    }
    this.#changed();
    return this.getState();
  }

  resume() {
    if (this.#disposed || !this.#paused) return this.getState();
    const elapsed = Date.now() - this.#pausedAt;
    if (this.#outcome || this.#barsVisible) this.#triggeredAt += elapsed;
    if (this.#releaseAnimation) this.#releaseStartedAt += elapsed;

    if (this.#transition) {
      for (const key of ["startedAt", "animationStartsAt", "animationEndsAt", "fadeInStartsAt"]) {
        if (Number.isFinite(this.#transition[key])) this.#transition[key] += elapsed;
      }
    }
    this.#paused = false;
    this.#flights.paused = false;
    this.#running = this.#resumeRunning;
    this.#resumeRunning = false;
    if (this.#releaseTimer) this.#scheduleRelease(this.#releaseTimer.callback, this.#releaseTimer.remaining);
    this.#flights.resume(elapsed);
    if (this.#pendingGuard) this.#requestGuard();
    if (!this.#checkRescueComplete()) this.#changed();
    if (this.#pendingResult) {
      const result = this.#pendingResult;
      this.#pendingResult = null;
      this.emit("result", ...result);
    }
    return this.getState();
  }

  dispose() {
    this.#resetInteractions();
    this.#clearReleaseTimer();
    this.#disposed = true;
    this.#running = false;
    this.removeAllListeners();
  }

  end() {
    this.#pendingResult = null;
    this.#cancelGuard();
    this.#cancelGiftAnimations();
    this.#sawAnimation = null;
    this.#running = false;
    this.#resumeRunning = false;
    this.#clearReleaseTimer();
    this.#changed();
    return this.getState();
  }

  reset() {
    this.#resetInteractions();
    this.#clearReleaseTimer();
    this.#running = false;
    this.#resumeRunning = false;
    this.#paused = false;
    this.#flights.paused = false;
    this.#outcome = null;
    this.#barsVisible = false;
    this.#freeVotes = 0;
    this.#jailVotes = 0;
    this.#rescueLikes = 0;
    this.#rescueGifts = 0;
    this.#startedAt = 0;
    this.#triggeredAt = 0;
    this.#releaseStartedAt = 0;
    this.#transition = null;
    this.#lastResult = null;
    this.#releaseAnimation = null;
    this.#events.clear();
    this.#eventOrder = [];
    this.#changed();
    return this.getState();
  }

  ingestChat(message = {}) {
    if (this.#disposed || this.#paused) return { accepted: false, reason: "not-running" };
    if (this.#outcome) return { accepted: false, reason: "finished" };
    if (!this.#running) return { accepted: false, reason: "not-running" };
    const eventId = text(message.id || message.eventId);
    if (eventId && this.#events.has(eventId)) return { accepted: false, reason: "duplicate" };
    const command = normalize(message.content);
    const type = command === normalize(this.#config.freeCommand) ? "free" : command === normalize(this.#config.jailCommand) ? "imprisoned" : "";
    if (!type) return { accepted: false, reason: "unmatched" };
    if (eventId) this.#rememberEvent(eventId);
    if (type === "free") this.#freeVotes += 1;
    else this.#jailVotes += 1;
    const votes = type === "free" ? this.#freeVotes : this.#jailVotes;
    const limit = type === "free" ? this.#config.freeLimit : this.#config.jailLimit;
    if (votes >= limit) {
      this.#trigger(type);
      return { accepted: true, result: type, votes };
    }
    this.#changed();
    return { accepted: true, votes };
  }

  ingestGift(message = {}, { deduplicated = false } = {}) {
    if (this.#disposed || this.#paused) return { accepted: false, reason: "not-running" };
    if (this.#releaseAnimation) return { accepted: false, reason: "releasing" };
    const eventId = text(message.id || message.eventId);
    if (!deduplicated && eventId && this.#events.has(eventId)) return { accepted: false, reason: "duplicate" };
    const giftId = text(String(message.giftId ?? ""));
    const giftName = normalize(message.giftName);
    const rawCount = Number(message.giftDeltaCount ?? message.giftCount ?? 1);
    if (!Number.isFinite(rawCount) || rawCount < 1) return { accepted: false, reason: "no-increment" };
    const count = integer(rawCount, 1);
    if (this.#barsVisible) {
      const rescueMatches = this.#config.rescueGiftId
        ? giftId === this.#config.rescueGiftId
        : this.#config.rescueGiftName && giftName === normalize(this.#config.rescueGiftName);
      const rescue = this.#config.rescueGiftEnabled && rescueMatches;
      const guardMatches = this.#config.guardGiftId
        ? giftId === this.#config.guardGiftId
        : this.#config.guardGiftName && giftName === normalize(this.#config.guardGiftName);
      const guard = this.#config.guardEnabled && guardMatches;
      if (!rescue && !guard) return { accepted: false, reason: "not-rescue-gift" };
      if (!deduplicated && eventId) this.#rememberEvent(eventId);
      if (this.#config.giftAnimationEnabled) {
        const kind = rescue ? "rescue" : "guard";
        this.#enqueueGift({ kind, quantity: count, guard, giftIcon: imageUrl(message.giftImageUrl) || this.#config[kind + "GiftIcon"], giftName: this.#config[kind + "GiftName"] || text(message.giftName), source:message });
        return { accepted: true, queued: true, rescueGifts: this.#rescueGifts, guardGiftProgress: this.#guardGiftProgress };
      }
      return this.#applyRescueGift(count, rescue, guard, null, message);
    }
    if (!this.#running) return { accepted: false, reason: "not-running" };
    const type = this.#giftType(giftId, giftName);
    if (!type) return { accepted: false, reason: "unmatched-gift" };
    if (!deduplicated && eventId) this.#rememberEvent(eventId);
    const addedVotes = count * (type === "free" ? this.#config.freeGiftVotes : this.#config.jailGiftVotes);
    if (this.#config.giftAnimationEnabled) {
      const kind = type === "free" ? "free" : "jail";
      this.#enqueueGift({ kind, quantity: count, addedVotes, giftIcon: imageUrl(message.giftImageUrl) || this.#config[`${kind}GiftIcon`], giftName: this.#config[`${kind}GiftName`] || text(message.giftName) });
      return { accepted: true, queued: true, addedVotes, votes: type === "free" ? this.#freeVotes : this.#jailVotes };
    }
      return this.#applyVoteGift(type, addedVotes, message);
  }

  #applyVoteGift(type, addedVotes, source) {
    if (type === "free") this.#freeVotes += addedVotes;
    else this.#jailVotes += addedVotes;
    const votes = type === "free" ? this.#freeVotes : this.#jailVotes;
    const limit = type === "free" ? this.#config.freeLimit : this.#config.jailLimit;
    if (votes >= limit) {
      this.#trigger(type, source);
      return { accepted: true, result: type, addedVotes, votes };
    }
    this.#changed();
    return { accepted: true, addedVotes, votes };
  }

  #applyRescueGift(count, rescue, guard, deferredJob = null, source) {
    if (rescue) {
      this.#rescueGifts = Math.min(this.#rescueGifts + count, Number.MAX_SAFE_INTEGER);
      if (this.#checkRescueComplete(source)) return { accepted: true, result: "rescued" };
    }
    if (guard) {
      const total = this.#guardGiftProgress + count;
      this.#guardGiftProgress = total % this.#config.guardGiftCount;
      if (total >= this.#config.guardGiftCount) {
        if (deferredJob) deferredJob.callGuard = true;
        else this.#requestGuard();
      }
    }
    this.#changed();
    return { accepted: true, rescueGifts: this.#rescueGifts, guardGiftProgress: this.#guardGiftProgress };
  }

  manualTrigger(type) {
    if (!new Set(["free", "imprisoned"]).has(type)) throw new TypeError("未知的监狱投票结果");
    if (this.#disposed || this.#paused || this.#releaseAnimation) return this.getState();
    if (!this.#config.repeatAnimation && (this.#lastResult === type || (type === "imprisoned" && this.#barsVisible))) return this.getState();
    this.#cancelGiftAnimations();
    this.#trigger(type);
    return this.getState();
  }

  release() {
    if (this.#disposed || this.#paused || !this.#barsVisible || this.#releaseAnimation) return this.getState();
    this.#cancelGiftAnimations();
    this.#beginRescueSuccess("released");
    return this.getState();
  }

  ingestLike(message = {}) {
    if (this.#disposed || this.#paused || !this.#barsVisible || this.#releaseAnimation || !this.#config.rescueLikesEnabled) return { accepted: false, reason: "not-rescuing" };
    const count = message.type === "room-likes" ? roomLikeAdvance(message) : Number(message.likeCount);
    if (!Number.isFinite(count) || count < 1) return { accepted: false, reason: "no-increment" };
    const eventId = text(message.id || message.eventId);
    if (eventId && this.#events.has(eventId)) return { accepted: false, reason: "duplicate" };
    if (eventId) this.#rememberEvent(eventId);
    if (this.#guardPending()) return { accepted: false, reason: "guard-active" };
    this.#sawAnimation = { id: `saw-${++this.#interactionSerial}`, startedAt: Date.now() };
    this.#rescueLikes = Math.min(this.#rescueLikes + Math.floor(count), Number.MAX_SAFE_INTEGER);
    const rescued = this.#checkRescueComplete();
    if (!rescued) this.#changed();
    return { accepted: true, ...(rescued ? { result: "rescued" } : {}), rescueLikes: this.#rescueLikes };
  }

  saw() {
    if (this.#disposed || this.#paused || !this.#barsVisible || this.#releaseAnimation || !this.#config.rescueLikesEnabled) return this.getState();
    if (this.#guardPending()) return this.getState();
    this.#sawAnimation = { id: `saw-${++this.#interactionSerial}`, startedAt: Date.now() };
    this.#rescueLikes = Math.min(Number.MAX_SAFE_INTEGER, this.#rescueLikes + this.#config.sawProgress);
    if (!this.#checkRescueComplete()) this.#changed();
    return this.getState();
  }

  cancelInteractions() {
    this.#cancelGuard();
    this.#cancelGiftAnimations();
    this.#sawAnimation = null;
    this.#changed();
    return this.getState();
  }

  #requestGuard() {
    if (this.#paused) { this.#pendingGuard = true; return; }
    this.#pendingGuard = false;
    if (!this.#guardAnimation && this.#barsVisible && !this.#releaseAnimation && this.#config.guardEnabled) this.#beginGuard();
  }

  #beginGuard() {
    const startedAt = Date.now();
    const id = `guard-${++this.#interactionSerial}`;
    this.#guardAnimation = { id, startedAt, hitAt: startedAt + 1650, endsAt: startedAt + 3650, hit: false };
    this.#guardHitTimer = setTimeout(() => {
      if (this.#disposed || this.#paused || this.#guardAnimation?.id !== id) return;
      this.#guardAnimation.hit = true;
      this.#rescueLikes = 0;
      this.#changed();
      if (this.#guardAnimation?.id === id) this.emit("guard-hit", { id, config: this.getConfig() });
    }, 1650);
    this.#guardEndTimer = setTimeout(() => {
      if (this.#guardAnimation?.id !== id) return;
      this.#guardAnimation = null;
      this.#changed();
    }, 3650);
  }

  #cancelGuard() {
    this.#pendingGuard = false;
    clearTimeout(this.#guardHitTimer);
    clearTimeout(this.#guardEndTimer);
    this.#guardHitTimer = undefined;
    this.#guardEndTimer = undefined;
    const animation = this.#guardAnimation;
    this.#guardAnimation = null;
    if (animation) this.emit("guard-cancel", { id: animation.id });
  }

  #resetInteractions(keepGiftTail = false) {
    this.#pendingResult = null;
    this.#cancelGuard();
    this.#cancelGiftAnimations(keepGiftTail);
    this.#sawAnimation = null;
    this.#guardGiftProgress = 0;
  }

  #checkRescueComplete(source) {
    if (this.#disposed || this.#paused || !this.#barsVisible || this.#releaseAnimation) return false;
    if (!(this.#config.rescueLikesEnabled && !this.#guardPending() && this.#rescueLikes >= this.#config.rescueLikeTarget) &&
        !(this.#config.rescueGiftEnabled && this.#rescueGifts >= this.#config.rescueGiftCount)) return false;
    this.#beginRescueSuccess("rescued", source);
    return true;
  }

  #beginRescueSuccess(type, source) {
    this.#resetInteractions(true);
    this.#clearReleaseTimer();
    this.#outcome = null;
    this.#barsVisible = true;
    this.#running = false;
    this.#freeVotes = 0;
    this.#jailVotes = 0;
    this.#lastResult = type;
    this.#releaseAnimation = "up";
    this.#releaseStartedAt = Date.now();
    this.#transition = this.#makeTransition(type, this.#releaseStartedAt, Math.max(3000, this.#config.releaseDurationMs));
    this.#changed();
    this.emit("result", { type, message: "解救成功" }, source);
    // The success hold and bar release share a start, after the rescue area exits.
    this.#scheduleRelease(() => this.#finishReleaseAnimation(), this.#transition.fadeInStartsAt - Date.now());
  }

  getState() {
    const sampledAt = this.#paused ? this.#pausedAt : Date.now();
    const gift = this.#giftAnimation;
    return {
      config: this.getConfig(),
      running: this.#running,
      paused: this.#paused,
      pausedAt: this.#pausedAt,
      outcome: this.#outcome,
      barsVisible: this.#barsVisible,
      freeVotes: this.#freeVotes,
      jailVotes: this.#jailVotes,
      freeLimit: this.#config.freeLimit,
      jailLimit: this.#config.jailLimit,
      startedAt: this.#startedAt,
      triggeredAt: this.#triggeredAt,
      lastResult: this.#lastResult,
      releaseAnimation: this.#releaseAnimation,
      releaseStartedAt: this.#releaseStartedAt,
      transitionFadeMs: TRANSITION_FADE_MS,
      transition: this.#transition ? { ...this.#transition } : null,
      rescueLikes: this.#rescueLikes,
      rescueGifts: this.#rescueGifts,
      guardGiftProgress: this.#guardGiftProgress,
      guardAnimation: this.#guardAnimation ? { ...this.#guardAnimation } : null,
      sawAnimation: this.#sawAnimation ? { ...this.#sawAnimation } : null,
      giftAnimation: gift ? { id: gift.id, kind: gift.kind, giftIcon: gift.giftIcon, giftName: gift.giftName, quantity: gift.quantity, showcase: gift.showcase, startedAt: gift.startedAt, elapsedMs: Math.max(0, sampledAt - gift.startedAt), sampledAt } : null,
      giftAnimations: this.#flights.active.map(gift=>({id:gift.id,kind:gift.kind,giftIcon:gift.giftIcon,giftName:gift.giftName,quantity:gift.quantity,showcase:gift.showcase,startedAt:gift.startedAt,elapsedMs:Math.max(0,sampledAt-gift.startedAt),sampledAt})),
      giftAnimationQueue: this.#giftQueue.length,
      rescuePhase: this.#releaseAnimation ? "success" : this.#barsVisible ? "imprisoned" : "",
      rescueSuccessDurationMs: 3000,
      message: this.#releaseAnimation ? "解救成功" : this.#outcome === "free" ? "你被放过了" : this.#outcome === "imprisoned" ? "你被关进监狱了" : "",
      animationDelayMs: this.#outcome === "imprisoned" ? this.#config.animationDelayMs : 0,
      displayMs: this.#outcome === "imprisoned" ? this.#config.audioDurationMs : undefined,
      audioDurationMs: this.#outcome === "imprisoned" ? this.#config.audioDurationMs : undefined,
      releaseDurationMs: this.#config.releaseDurationMs
    };
  }

  #trigger(type, source) {
    this.#resetInteractions(true);
    this.#clearReleaseTimer();
    this.#running = false;
    this.#resumeRunning = false;
    this.#outcome = type;
    this.#barsVisible = type === "imprisoned";
    this.#releaseAnimation = null;
    // Settling queued gifts during pause must use the same frozen clock as resume.
    this.#triggeredAt = this.#paused ? this.#pausedAt : Date.now();
    this.#releaseStartedAt = 0;
    this.#rescueLikes = 0;
    this.#rescueGifts = 0;
    this.#lastResult = type;
    this.#transition = this.#makeTransition(type, this.#triggeredAt, type === "imprisoned" ? this.#config.audioDurationMs : this.#config.durationMs);
    this.#changed();
    const result = { type, message: type === "free" ? "你被放过了" : "你被关进监狱了" };
    // Main intentionally ignores result audio while the module is disabled.
    if (this.#paused) this.#pendingResult = [result, source];
    else this.emit("result", result, source);
    if (type === "imprisoned") {
      this.#scheduleRelease(() => this.#releaseMessage(), this.#transition.animationEndsAt - (this.#paused ? this.#pausedAt : Date.now()));
    } else if (type === "free") {
      this.#scheduleRelease(() => this.#finishReleaseAnimation(), this.#transition.fadeInStartsAt - (this.#paused ? this.#pausedAt : Date.now()));
    }
  }

  #makeTransition(type, startedAt, duration) {
    const animationStartsAt = startedAt + TRANSITION_FADE_MS + (type === "imprisoned" ? this.#config.animationDelayMs : 0);
    const animationEndsAt = animationStartsAt + duration;
    return {
      type, startedAt, animationStartsAt, animationEndsAt,
      fadeInStartsAt: animationEndsAt + TRANSITION_FADE_MS,
      animationSpeed: this.#config.animationSpeed,
      releaseDurationMs: this.#config.releaseDurationMs,
      autoRelease: this.#config.autoRelease
    };
  }

  #releaseMessage() {
    this.#releaseTimer = undefined;
    if (this.#outcome !== "imprisoned") return;
    this.#outcome = null;
    this.#running = false;
    this.#lastResult = "released";
    this.#changed();
  }

  #finishReleaseAnimation() {
    this.#releaseTimer = undefined;
    this.#releaseAnimation = null;
    this.#barsVisible = false;
    this.start(this.#transition.fadeInStartsAt);
  }

  #rememberEvent(eventId) {
    this.#events.add(eventId);
    this.#eventOrder.push(eventId);
    if (this.#eventOrder.length > 10000) this.#events.delete(this.#eventOrder.shift());
  }

  #guardPending() {
    return this.#pendingGuard || this.#flights.active.some(job=>job.callGuard && this.#validGiftJob(job)) || this.#guardAnimation !== null;
  }

  #giftType(giftId, giftName) {
    const freeId = this.#config.freeGiftId && giftId === this.#config.freeGiftId;
    const freeName = this.#config.freeGiftName && giftName === normalize(this.#config.freeGiftName);
    if (freeId || freeName) return "free";
    const jailId = this.#config.jailGiftId && giftId === this.#config.jailGiftId;
    const jailName = this.#config.jailGiftName && giftName === normalize(this.#config.jailGiftName);
    return jailId || jailName ? "imprisoned" : "";
  }

  #enqueueGift(job) {
    this.#flights.enqueue({ ...job, id: `gift-${++this.#interactionSerial}`, hit: false });
    this.#changed();
  }

  #validGiftJob(job) {
    if (this.#disposed || this.#releaseAnimation) return false;
    if (job.kind === "guard") return this.#barsVisible && job.guard && this.#config.guardEnabled;
    return job.kind === "rescue" ? this.#barsVisible : !this.#barsVisible && !this.#outcome && (this.#running || this.#resumeRunning);
  }

  #applyGiftJob(job, deferGuard = false) {
    if (!this.#validGiftJob(job)) return;
    if (job.kind === "rescue" || job.kind === "guard") this.#applyRescueGift(job.quantity, job.kind === "rescue", job.guard && this.#config.guardEnabled, deferGuard ? job : null, job.source);
    else this.#applyVoteGift(job.kind === "free" ? "free" : "imprisoned", job.addedVotes, job.source);
  }

  #finishGiftJob(job) {
    const callGuard = job.callGuard;
    job.callGuard = false;
    if (callGuard && job.guard && this.#config.guardEnabled && this.#validGiftJob(job)) this.#requestGuard();
  }

  #advanceGiftQueue() { this.#flights.advance(); }

  #cancelGiftAnimations(keepTail = false) { this.#flights.cancel(keepTail); }

  #settleGiftQueue() { this.#flights.settle(); }

  #clearReleaseTimer() {
    if (this.#releaseTimer) clearTimeout(this.#releaseTimer.id);
    this.#releaseTimer = undefined;
  }

  #scheduleRelease(callback, remaining) {
    this.#clearReleaseTimer();
    if (this.#disposed) return;
    this.#releaseTimer = { callback, remaining, deadline: Date.now() + remaining };
    if (!this.#paused) this.#releaseTimer.id = setTimeout(callback, remaining);
  }

  #changed() {
    this.emit("change", this.getState());
  }
}

export { DEFAULTS as prisonVoteDefaults, sanitizeConfig as sanitizePrisonConfig };
