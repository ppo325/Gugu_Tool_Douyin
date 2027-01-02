import { GiftFlightQueue, randomGiftShowcase } from "../shared/GiftFlightQueue.js";
import { EventEmitter } from "node:events";
import { GiftEventGate, giftEventIdentity } from "../shared/giftConsumption.js";
import { roomLikeAdvance } from "../shared/roomLikes.js";
import { normalizeOvertimeConfig, normalizeOvertimeSession, validateOvertimeConfig } from "./overtimeConfig.js";
import { OVERTIME_SCALE, overtimeDecimal, formatOvertimeDecimal } from "./decimal.js";
import { MAX_OVERTIME_PROBABILITY, OVERTIME_TIME_UNITS, RANDOM_FIXED_DEFAULTS } from "./time.js";
import { randomIntegerBetween } from "./randomInteger.js";
import { GIFT_ANIMATION_DURATION_MS, GIFT_ANIMATION_IMPACT_MS } from "../shared/giftAnimationTiming.js";

function count(value) {
  if (typeof value === "number" && !Number.isSafeInteger(value)) return 0n;
  const raw = typeof value === "bigint" || typeof value === "number" || typeof value === "string" ? String(value).trim() : "";
  return /^\d+$/.test(raw) ? BigInt(raw) : 0n;
}

const ceilRatio = (value, divisor) => (value + divisor - 1n) / divisor;

function scaleBatch(amount, factor, quantity, divide) {
  if (!amount || !quantity) return amount;
  if (factor === OVERTIME_SCALE) return ceilRatio(amount, OVERTIME_SCALE) * OVERTIME_SCALE;
  let numerator = divide ? OVERTIME_SCALE : factor;
  let denominator = divide ? factor : OVERTIME_SCALE;
  let a = numerator, b = denominator;
  while (b) [a, b] = [b, a % b];
  numerator /= a;
  denominator /= a;

  if (numerator < denominator) {
    const seconds = ceilRatio(amount, OVERTIME_SCALE);
    // After at most n/(d-n) rounds, (d/n)^rounds is at least 2.
    // Once the exact result lies below one second, the rounded answer is one.
    const roundsToHalve = ceilRatio(numerator, denominator - numerator);
    if (quantity >= roundsToHalve * BigInt(seconds.toString(2).length)) return OVERTIME_SCALE;
  }
  return ceilRatio(amount * numerator ** quantity, OVERTIME_SCALE * denominator ** quantity) * OVERTIME_SCALE;
}

export class OvertimeModule extends EventEmitter {
  #liveHub;
  #config;
  #enabled;
  #now;
  #randomInteger;
  #remaining = 0n;
  #likes = 0n;
  #status = "idle";
  #history = [];
  #sequence = 0n;
  #timer = null;
  #lastNow = 0;
  #fractionMs = 0;
  #disposed = false;
  #pendingPublish = false;
  #giftGate = new GiftEventGate();
  #likeIds = new Set();
  #countdownBlocked = false;
  #giftLookup;
  #flights;
  get #animation() { return this.#flights.active[0] || null; }
  #animationSequence = 0;

  constructor({ liveHub, config, session, enabled = false, now = () => performance.now(), randomInteger = randomIntegerBetween, giftLookup = () => undefined }) {
    super();
    this.#liveHub = liveHub;
    this.#config = normalizeOvertimeConfig(config);
    this.#enabled = enabled === true;
    this.#now = now;
    this.#randomInteger = randomInteger;
    this.#giftLookup = giftLookup;
    this.#flights = new GiftFlightQueue({now:()=>this.#now(),impactMs:GIFT_ANIMATION_IMPACT_MS,durationMs:GIFT_ANIMATION_DURATION_MS,rapid:()=>this.#config.giftAnimation.rapid,
      onStart:job=>{job.id=`overtime-gift-${++this.#animationSequence}`;const a=this.#config.giftAnimation;job.showcase=randomGiftShowcase({x:a.centerX,y:a.centerY,width:a.regionWidth,height:a.regionHeight});},
      onImpact:job=>{this.#sync();this.#runJob(job);},onChange:()=>this.#publish()});
    this.#loadSession(session);
    liveHub.on("message", this.#onMessage);
    liveHub.on("room-likes", this.#onMessage);
  }

  getState() {
    // Keep persistence reads exact without reentering main's snapshot listener.
    // In particular a read that stops the timer at zero must still notify output.
    if (this.#sync() && !this.#pendingPublish) {
      this.#pendingPublish = true;
      queueMicrotask(() => {
        if (this.#pendingPublish && !this.#disposed) this.#publish();
      });
    }
    return this.#snapshot();
  }

  getSession() {
    const { remainingSeconds, status, likesProgress, history } = this.getState();
    return { remainingSeconds, status, likesProgress, history };
  }

  setConfig(config) {
    if (this.#disposed) return this.getState();
    const next = validateOvertimeConfig(config);
    this.#sync();
    if (JSON.stringify([next.giftRules, next.likeRule, next.giftAnimation.enabled, next.giftAnimation.minDiamonds]) !== JSON.stringify([this.#config.giftRules, this.#config.likeRule, this.#config.giftAnimation.enabled, this.#config.giftAnimation.minDiamonds])) this.#clearJobs(true);
    // Presentation-only prefix edits must not discard earned like progress.
    if (["enabled", "threshold", "operation", "value", "unit", "factorMin", "factorMax", ...Object.keys(RANDOM_FIXED_DEFAULTS)]
      .some(key => next.likeRule[key] !== this.#config.likeRule[key])) this.#likes = 0n;
    if (this.#status === "idle" && next.initialSeconds !== this.#config.initialSeconds) {
      this.#setRemaining(overtimeDecimal(next.initialSeconds));
    }
    // Changing the configured initial time must not replace the active round.
    this.#config = next;
    this.#flights.advance();
    this.#history = this.#history.slice(0, next.display.historyCount);
    return this.#publish();
  }

  setEnabled(enabled) {
    if (this.#disposed || this.#enabled === (enabled === true)) return this.getState();
    this.#sync();
    if (enabled !== true) this.#clearJobs(true);
    this.#enabled = enabled === true;
    if (!this.#enabled && this.#status === "running") this.#pause();
    return this.#publish();
  }

  restoreSession(session) {
    if (this.#disposed) return this.getState();
    this.#clearJobs(false);
    this.#loadSession(session);
    return this.#publish();
  }

  setCountdownBlocked(blocked) {
    const next = blocked === true;
    if (this.#disposed || next === this.#countdownBlocked) return this.getState();
    this.#sync();
    this.#countdownBlocked = next;
    this.#lastNow = this.#now();
    return this.#publish();
  }

  // Statistics is another live trigger. Never settle gifts that are still flying.
  adjustFromStatistics(seconds) {
    if (this.#disposed || !this.#enabled) return;
    if (!Number.isSafeInteger(seconds)) throw Error('统计联动时间超出可用范围');
    this.#sync();
    this.#setRemaining(this.#remaining + BigInt(seconds) * OVERTIME_SCALE);
    this.#record('数据统计 ' + (seconds > 0 ? '+' : '') + seconds + ' 秒');
    return this.#publish();
  }

  // The restart command resets to idle; starting the new round is manual.
  action(action, value) {
    if (this.#disposed) return this.getState();
    this.#sync();
    switch (action) {
      case "restart":
        this.#clearJobs(false);
        this.#stopTimer();
        this.#remaining = overtimeDecimal(this.#config.initialSeconds);
        this.#likes = 0n;
        this.#history = [];
        this.#fractionMs = 0;
        this.#status = this.#remaining === 0n ? "finished" : "idle";
        break;
      case "start": case "resume": this.#start(); break;
      case "pause": this.#clearJobs(true); this.#pause(); break;
      case "add": case "subtract": case "set": {
        const seconds = overtimeDecimal(value, "手动时间（秒）");
        this.#clearJobs(true);
        const next = action === "set" ? seconds : action === "add" ? this.#remaining + seconds : this.#remaining - seconds;
        this.#setRemaining(next);
        if (action === "set") this.#fractionMs = 0;
        this.#record(`手动${action === "set" ? "设置" : action === "add" ? "增加" : "减少"} ${formatOvertimeDecimal(seconds)}秒`);
        break;
      }
      case "testRule": {
        const rule = this.#config.giftRules.find(rule => rule.id === String(value));
        if (!rule) throw new Error("未找到要测试的礼物规则");
        if (this.#enabled && rule.enabled && (this.#status === "running" || this.#status === "finished" && this.#config.resumeOnGift)) this.#acceptGift(rule, 1n, `测试（改变当前轮次）：${rule.giftName || rule.giftId}`, { nickname: "咕咕大王", avatarUrl: "/assets/zazale-plugin-icon.ico" });
        break;
      }
      case "testLike":
        if (this.#enabled && this.#status === "running") this.#acceptLikes(overtimeDecimal(value, "模拟点赞数"), "测试点赞（改变当前轮次）");
        break;
      default: throw new Error("未知的加班机操作");
    }
    // Manual commands publish once, including elapsed seconds settled above.
    return this.#publish();
  }

  dispose() {
    if (this.#disposed) return;
    this.#sync();
    this.#clearJobs(true);
    this.#pause();
    this.#disposed = true;
    this.#pendingPublish = false;
    this.#enabled = false;
    this.#stopTimer();
    this.#liveHub.off("message", this.#onMessage);
    this.#liveHub.off("room-likes", this.#onMessage);
    this.#giftGate.reset();
    this.#likeIds.clear();
    this.removeAllListeners();
  }

  #onMessage = message => {
    if (this.#disposed || !["gift", "room-likes"].includes(message?.type)) return;
    const ticked = this.#sync();
    const active = this.#enabled && this.#status === "running";
    const giftEligible = this.#enabled && (this.#status === "running" || this.#status === "finished");
    let changed = false;
    if (message.type === "gift") {
      const quantity = count(message.giftDeltaCount ?? message.giftCount ?? 1);
      // Gate even when paused/disabled/finished, but do exact count arithmetic
      // ourselves: the shared gate's Number helper is only a transport filter.
      if (quantity && this.#giftGate.accept({ ...message, giftDeltaCount: 1 })) {
        const rule = this.#matchGift(message);
        if (rule) {
          if (!rule.giftIcon && typeof message.giftImageUrl === "string" && message.giftImageUrl.trim()) {
            rule.giftIcon = message.giftImageUrl.trim();
            changed = true;
          }
          if (giftEligible) {
            // Shared capture already flattens parseUser/userMessage into
            // message.nickname. Do not stringify an arbitrary nested object.
            const nickname = typeof message.nickname === "string" ? message.nickname.replace(/[\u0000-\u001f\u007f]/g, " ").trim() : "";
            this.#acceptGift(rule, quantity, `${nickname || "观众"} 送出 ${rule.giftName || rule.giftId}`, message);
            changed = true;
          }
        }
      }
    } else {
      const quantity = BigInt(roomLikeAdvance(message));
      const id = giftEventIdentity(message);
      if (quantity && (!id || !this.#likeIds.has(id))) {
        if (id) {
          this.#likeIds.add(id);
          if (this.#likeIds.size > 10000) this.#likeIds.delete(this.#likeIds.values().next().value);
        }
        if (active) changed = this.#acceptLikes(quantity * OVERTIME_SCALE, "点赞");
      }
    }
    if (changed || ticked) this.#publish();
  };

  #matchGift(message) {
    const id = String(message.giftId ?? "").trim();
    const name = String(message.giftName ?? "").trim();
    const rules = this.#config.giftRules.filter(rule => rule.enabled);
    return (id && rules.find(rule => rule.giftId === id)) ||
      rules.find(rule => name && rule.giftName === name && (!id || !rule.giftId));
  }

  #acceptGift(rule, quantity, label, message) {
    const catalog = this.#giftLookup(rule.giftId, rule.giftName);
    const price = value => {
      if (value === undefined || value === null || value === "") return null;
      try { return overtimeDecimal(value, "单件礼物价格"); } catch { return null; }
    };
    const diamonds = price(message.giftValue) ?? price(catalog?.diamondCount);
    const minimum = overtimeDecimal(this.#config.giftAnimation.minDiamonds);
    const animated = this.#config.giftAnimation.enabled && (minimum === 0n || (diamonds !== null && diamonds >= minimum));
    const snapshot = structuredClone(rule);
    const giftIcon = message.giftImageUrl || snapshot.giftIcon || catalog?.icon || "";
    this.#flights.enqueue({ type: "gift", rule: snapshot, quantity, label, animated, giftIcon, source:message });
  }

  #acceptLikes(quantity, label) {
    if (!quantity || !this.#config.likeRule.enabled) return false;
    this.#flights.enqueue({ type: "like", rule: structuredClone(this.#config.likeRule), quantity, label, animated:false });
    return true;
  }

  #runJob(job) {
    if (job.type === "like") this.#ingestLikes(job.quantity, job.label, job.rule);
    else {
      const resume = this.#enabled && this.#status === "finished" && this.#config.resumeOnGift;
      if (this.#status !== "finished" || resume) {
        const previous = this.#remaining;
        if (this.#applyRule(job.rule, job.quantity, job.label) && this.#remaining !== previous) {
          this.emit("gift-credited", formatOvertimeDecimal(this.#remaining), job.source);
        }
        if (resume && this.#remaining > 0n) this.#start();
      }
    }
  }

  #clearJobs(apply) {
    if (apply) this.#flights.settle(); else this.#flights.cancel();
  }

  #ingestLikes(quantity, label, rule = this.#config.likeRule) {
    if (!quantity || !rule.enabled) return false;
    const total = this.#likes + quantity;
    const threshold = overtimeDecimal(rule.threshold);
    const triggers = total / threshold;
    // A resource failure pauses the round, but must not consume its progress.
    if (triggers && !this.#applyRule(rule, triggers, label)) return true;
    this.#likes = total % threshold;
    return true;
  }

  #sampleDecimal(min, max, minimumDigits = 0) {
    const digits = Math.max(minimumDigits, min.split(".")[1]?.length || 0, max.split(".")[1]?.length || 0);
    const step = OVERTIME_SCALE / 10n ** BigInt(digits);
    const lower = overtimeDecimal(min, "随机最小值", { signed: true }) / step;
    const upper = overtimeDecimal(max, "随机最大值", { signed: true }) / step;
    if (lower >= 0n || upper <= 0n) return this.#randomInteger(lower, upper) * step;
    // Reserve half the equally likely outcomes for each direction. Within
    // either half, every nonzero amount on that side has the same weight.
    const negativeCount = -lower;
    const sideSize = negativeCount * upper;
    const roll = this.#randomInteger(0n, 2n * sideSize - 1n);
    const amount = roll < sideSize ? lower + roll / upper : 1n + (roll - sideSize) / negativeCount;
    return amount * step;
  }

  #sampleFixedIncrease(rule) {
    return this.#randomInteger(0n, MAX_OVERTIME_PROBABILITY - 1n) < overtimeDecimal(rule.fixedAddProbability);
  }

  #applyRule(rule, quantity, label) {
    let next = this.#remaining;
    const value = overtimeDecimal(rule.value);
    const timeUnit = OVERTIME_TIME_UNITS[rule.unit];
    let drawn, fixedOutcome;
    try {
      switch (rule.operation) {
        case "add": next += value * timeUnit.seconds * quantity; break;
        case "subtract": next -= value * timeUnit.seconds * quantity; break;
        case "multiply": case "divide": next = scaleBatch(next, value, quantity, rule.operation === "divide"); break;
        case "randomMultiply": case "randomDivide":
          drawn = this.#sampleDecimal(rule.factorMin, rule.factorMax, 2);
          next = scaleBatch(next, drawn, quantity, rule.operation === "randomDivide");
          break;
        case "clear": next = 0n; break;
        case "random":
          drawn = this.#sampleDecimal(rule.randomMin, rule.randomMax);
          next += drawn * timeUnit.seconds * quantity;
          break;
        case "randomFixed": {
          const increase = this.#sampleFixedIncrease(rule);
          const amount = overtimeDecimal(increase ? rule.fixedAdd : rule.fixedSubtract);
          const unit = OVERTIME_TIME_UNITS[increase ? rule.fixedAddUnit : rule.fixedSubtractUnit];
          const delta = amount * unit.seconds * quantity;
          next += increase ? delta : -delta;
          fixedOutcome = { increase, amount, unit };
          break;
        }
      }
    } catch (cause) {
      if (!(cause instanceof RangeError) && !["random", "randomFixed", "randomMultiply", "randomDivide"].includes(rule.operation)) throw cause;
      // Compute before committing either time or likes; never retry this batch.
      this.#pause();
      const message = cause instanceof RangeError
        ? "加班机计算超出可用资源，已暂停并保留原时间和点赞进度。请手动调整时间或重置本轮。"
        : "加班机随机抽取失败，已暂停并保留原时间和点赞进度。请稍后手动继续。";
      this.emit("operation-error", new Error(message, { cause }));
      return false;
    }
    const previous = this.#remaining;
    this.#setRemaining(next);
    const actualDelta = this.#remaining - previous;
    const changeText = (unit = OVERTIME_TIME_UNITS.seconds) => {
      const magnitude = actualDelta < 0n ? -actualDelta : actualDelta;
      return actualDelta === 0n ? "时间不变" :
        `${actualDelta > 0n ? "增加" : "减少"}${formatOvertimeDecimal(magnitude / unit.seconds)}${unit.name}`;
    };
    if (fixedOutcome) {
      const { increase, amount, unit } = fixedOutcome;
      const change = changeText(next >= 0n ? unit : undefined);
      this.#record(`${label} ×${quantity}，随机增减固定值：抽中${increase ? "增加" : "减少"}${formatOvertimeDecimal(amount)}${unit.name}，${change}`);
      return true;
    }
    const change = changeText(actualDelta % (timeUnit.seconds * OVERTIME_SCALE) === 0n ? timeUnit : undefined);
    const operand = formatOvertimeDecimal(drawn ?? value);
    const operation = {
      add: change, subtract: change, clear: `清零，${change}`,
      random: `随机抽取${operand}${timeUnit.name}，${changeText()}${next < 0n ? "（剩余时间不足，扣至 0）" : ""}`,
      multiply: `乘以${operand}，${change}`, divide: `除以${operand}，${change}`,
      randomMultiply: `随机乘以${operand}，${change}`, randomDivide: `随机除以${operand}，${change}`
    }[rule.operation];
    this.#record(`${label} ×${quantity}，${operation}`);
    return true;
  }

  #setRemaining(value) {
    this.#remaining = value > 0n ? value : 0n;
    if (!this.#remaining) {
      this.#status = "finished";
      this.#fractionMs = 0;
      this.#stopTimer();
    } else if (this.#status === "finished") this.#status = "paused";
  }

  #record(text) {
    this.#history.unshift({ id: `overtime-${++this.#sequence}`, text });
    this.#history.length = Math.min(this.#history.length, this.#config.display.historyCount);
  }

  #loadSession(session) {
    this.#stopTimer();
    const saved = normalizeOvertimeSession(session, this.#config);
    this.#remaining = overtimeDecimal(saved.remainingSeconds);
    this.#likes = overtimeDecimal(saved.likesProgress);
    this.#history = saved.history;
    for (const entry of this.#history) {
      const match = /^overtime-(\d+)$/.exec(entry.id);
      if (match && BigInt(match[1]) > this.#sequence) this.#sequence = BigInt(match[1]);
    }
    this.#status = saved.status === "running" ? "paused" : saved.status;
    this.#fractionMs = 0;
  }

  #start() {
    if (!this.#enabled || this.#status === "running" || this.#status === "finished") return;
    if (!this.#remaining) { this.#setRemaining(0n); return; }
    this.#status = "running";
    this.#lastNow = this.#now();
    this.#timer = setInterval(() => { if (this.#sync()) this.#publish(); }, 250);
    this.#timer.unref?.();
  }

  #pause() {
    if (this.#status === "running") this.#status = "paused";
    this.#stopTimer();
  }

  #stopTimer() {
    if (this.#timer !== null) clearInterval(this.#timer);
    this.#timer = null;
  }

  #sync() {
    if (this.#disposed || this.#status !== "running" || this.#countdownBlocked) return false;
    const now = this.#now();
    const elapsed = this.#fractionMs + Math.max(0, now - this.#lastNow);
    this.#lastNow = Math.max(this.#lastNow, now);
    const seconds = Math.floor(elapsed / 1000);
    this.#fractionMs = elapsed % 1000;
    if (this.#remaining % OVERTIME_SCALE && BigInt(Math.floor(elapsed * 1000)) >= this.#remaining) {
      this.#setRemaining(0n);
      return true;
    }
    if (!seconds) return false;
    this.#setRemaining(this.#remaining - BigInt(seconds) * OVERTIME_SCALE);
    return true;
  }

  #snapshot() {
    const animation = this.#animation;
    const presentation = a => ({
      id: a.id, ruleId: a.rule.id, giftId: a.rule.giftId, giftName: a.rule.giftName,
      giftIcon: a.giftIcon, quantity: String(a.quantity), showcase: a.showcase,
      sender: { nickname: a.source?.nickname || '', avatarUrl: a.source?.avatarUrl || '' },
      elapsedMs: Math.max(0, this.#now() - a.startedAt), sampledAt: Date.now()
    });
    return {
      config: structuredClone(this.#config), enabled: this.#enabled,
      remainingSeconds: formatOvertimeDecimal(this.#remaining), status: this.#status,
      countdownBlocked: this.#countdownBlocked,
      giftAnimation: animation ? presentation(animation) : null,
      giftAnimations: this.#flights.active.map(presentation),
      likesProgress: formatOvertimeDecimal(this.#likes), history: this.#history.map(entry => ({ ...entry }))
    };
  }

  #publish() {
    this.#pendingPublish = false;
    const state = this.#snapshot();
    this.emit("change", state);
    return state;
  }
}
