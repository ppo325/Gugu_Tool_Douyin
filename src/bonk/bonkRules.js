import { createBonkEvents } from './eventAdapter.js';
import { giftIncrement } from '../shared/giftConsumption.js';
import { roomLikeAdvance } from '../shared/roomLikes.js';

export const DEFAULT_BONK_RULE_IMAGE = '/overlay/vote-prison-assets/images/gift-heart.png';
const TYPES = new Set(['gift', 'follow', 'like', 'chat', 'enter']);
const text = (value, limit = 512) => typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, limit) : '';
const integer = (value, fallback, min, max) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Math.trunc(Number(value)))) : fallback;

/** At most 128 rules; identities are stable across normalization and duplicate IDs are repaired. */
export function normalizeBonkRules(value) {
  const used = new Set();
  return (Array.isArray(value) ? value : []).filter(rule => rule && typeof rule === 'object' && !Array.isArray(rule)).slice(0, 128).map((rule, index) => {
    const base = text(rule.id, 128) || `bonk-rule-${index + 1}`;
    let id = base, suffix = 1;
    while (used.has(id)) id = `${base}-${++suffix}`;
    used.add(id);
    return {
      id, name: text(rule.name, 128), enabled: rule.enabled !== false,
      type: TYPES.has(rule.type) ? rule.type : 'gift', giftId: text(rule.giftId, 128), giftName: text(rule.giftName),
      image: text(rule.image, 4096), hitCount: integer(rule.hitCount, 1, 1, 512),
      likeThreshold: integer(rule.likeThreshold, 100, 1, 1e9), chatMode: rule.chatMode === 'keyword' ? 'keyword' : 'any',
      keyword: text(rule.keyword), cooldownMs: integer(rule.cooldownMs, 0, 0, 3600000)
    };
  });
}

function matches(rule, message, type) {
  if (!rule.enabled || rule.type !== type) return false;
  if (rule.type === 'gift') return rule.giftId ? rule.giftId === text(message.giftId, 128) : Boolean(rule.giftName) && rule.giftName === text(message.giftName);
  if (rule.type === 'chat' && rule.chatMode === 'keyword') return Boolean(rule.keyword) && String(message.content ?? '').includes(rule.keyword);
  return true;
}

function likeIncrement(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? BigInt(Math.floor(value)) : 0n;
  const input = text(value, 129);
  return /^\d{1,128}$/.test(input) ? BigInt(input) : 0n;
}

/** Caller supplies deduplicated collector gifts and room-like checkpoints.
 * imageResolver maps persisted application asset paths to shared renderer URLs.
 */
export class BonkRuleEngine {
  #signature = '';
  #cooldowns = new Map();
  #likes = 0n;
  constructor({ now = Date.now, imageResolver = value => value } = {}) {
    this.now = now;
    this.imageResolver = imageResolver;
  }
  reset() { this.#signature = ''; this.#cooldowns.clear(); this.#likes = 0n; }
  resolveRule(message, settings) {
    const rules = normalizeBonkRules(settings.rules);
    const signature = JSON.stringify(rules);
    if (this.#signature !== signature) {
      this.#cooldowns.clear(); this.#likes = 0n; this.#signature = signature;
    }
    const type = message.type === 'room-likes' ? 'like' : message.type;
    const rule = rules.find(entry => matches(entry, message, type));
    if (!rule) return null;
    let quantity = type === 'gift' ? giftIncrement(message) : 1;
    if (type === 'like') {
      const threshold = BigInt(rule.likeThreshold);
      const count = message.type === 'room-likes' ? roomLikeAdvance(message) : message.likeCount;
      const total = this.#likes + likeIncrement(count);
      const triggers = total / threshold;
      this.#likes = total % threshold;
      quantity = Number(triggers > 512n ? 512n : triggers);
    }
    if (!quantity) return false;
    const now = this.now();
    const last = this.#cooldowns.get(rule.id);
    if (last !== undefined && now - last < rule.cooldownMs) return false;
    this.#cooldowns.set(rule.id, now);
    let image = '';
    if (rule.image) {
      try { image = this.imageResolver(rule.image, rule, message) || ''; } catch { /* Missing custom asset uses the event default. */ }
    }
    const gift = {
      ...message, giftDeltaCount: Math.min(512, quantity), giftCount: Math.min(512, quantity),
      giftImageUrl: image || (message.type === 'gift' ? message.giftImageUrl : '') || DEFAULT_BONK_RULE_IMAGE,
      giftName: message.giftName || rule.name || ({ follow: '关注', enter: '进场', like: '点赞', chat: '弹幕' }[type])
    };
    return { gift, rule, quantity };
  }

  process(message = {}, settings = {}, mode) {
    const match = this.resolveRule(message, settings);
    if (match === false) return [];
    if (!match) return message.type === 'gift' && settings.rulesOnlyGifts !== true ? createBonkEvents(message, settings, undefined, mode) : [];
    const { gift, rule, quantity } = match;
    return createBonkEvents(gift, { ...settings, hitCountMode: 'fixed', fixedHitCount: rule.hitCount }, quantity, mode);
  }
}
