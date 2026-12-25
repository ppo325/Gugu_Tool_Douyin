const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const cleanText = (value, max = 200) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
const number = (value, fallback, min, max) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;
const color = (value, fallback) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
const validId = value => typeof value === 'string' && /^[\w:-]{1,130}$/.test(value) && !['__proto__', 'prototype', 'constructor'].includes(value);
export const safeGiftQueueImage = value => typeof value === 'string' && /^(https?:\/\/|data:image\/(?:png|webp|jpeg|gif|svg\+xml)[;,]|\/(?!\/))/i.test(value) ? value.slice(0, 8192) : '';

export const newGiftQueueId = () => globalThis.crypto.randomUUID();

export function defaultGiftQueueConfig() {
  return {
    rules: [],
    entries: [],
    displayCount: 8,
    showAvatar: true,
    layout: { x: 0.05, y: 0.08, width: 520, scale: 1 },
    title: { text: '排队列表', fontFamily: 'Microsoft YaHei UI', fontSize: 28, color: '#f1f1f2', strokeColor: '#000000', strokeWidth: 2 },
    giftAnimation: { enabled: false, rapid: false, volume: 1, minDiamonds: '0', scale: 1, centerX: 50, centerY: 50, regionWidth: 30, regionHeight: 24, side: 'left' },
    spacing: { rowGap: 12, avatarSize: 40, identityGap: 8 },
    textStyle: { fontFamily: 'Microsoft YaHei UI', fontSize: 24, color: '#f1f1f2', strokeColor: '#000000', strokeWidth: 2 }
  };
}

export function coinValue(value) {
  if (typeof value === 'bigint') return value >= 0n ? value : 0n;
  if (typeof value === 'number') return Number.isSafeInteger(value) && value >= 0 ? BigInt(value) : 0n;
  return typeof value === 'string' && /^\d{1,50}$/.test(value) ? BigInt(value) : 0n;
}

const coinFormat = new Intl.NumberFormat('zh-CN');
export function formatGiftQueueCoins(value) {
  return coinFormat.format(coinValue(value)) + ' 抖币';
}

function normalizeRule(value) {
  return {
    id: validId(value?.id) ? value.id : newGiftQueueId(),
    giftId: cleanText(value?.giftId, 100),
    giftName: cleanText(value?.giftName, 100),
    giftIcon: safeGiftQueueImage(value?.giftIcon),
    diamondCount: String(coinValue(value?.diamondCount))
  };
}

function normalizeEntry(value, index) {
  return {
    id: validId(value?.id) ? value.id : newGiftQueueId(),
    eventId: cleanText(value?.eventId, 200),
    totalValue: String(coinValue(value?.totalValue)),
    userId: cleanText(value?.userId, 200),
    nickname: cleanText(value?.nickname, 100) || '神秘观众',
    avatarUrl: safeGiftQueueImage(value?.avatarUrl),
    sequence: Number.isSafeInteger(value?.sequence) && value.sequence >= 0 ? value.sequence : index,
    receivedAt: Number.isFinite(Number(value?.receivedAt)) ? Number(value.receivedAt) : Date.now()
  };
}

export function mergeQueueViewer(previous, incoming) {
  return {
    ...previous, eventId: incoming.eventId,
    totalValue: String(coinValue(previous.totalValue) + coinValue(incoming.totalValue)),
    nickname: incoming.nickname, avatarUrl: incoming.avatarUrl || previous.avatarUrl
  };
}

function normalizeTextStyle(style, defaults) {
  style = object(style);
  return {
    fontFamily: cleanText(style.fontFamily, 200) || defaults.fontFamily,
    fontSize: number(style.fontSize, defaults.fontSize, 8, 160),
    color: color(style.color, defaults.color),
    strokeColor: color(style.strokeColor, defaults.strokeColor),
    strokeWidth: number(style.strokeWidth, defaults.strokeWidth, 0, 12)
  };
}

export function validateGiftQueueConfig(value = {}) {
  const defaults = defaultGiftQueueConfig();
  value = object(value);
  const rules = (Array.isArray(value.rules) ? value.rules : []).slice(0, 500).map(normalizeRule);
  const ruleIds = new Set();
  const giftIds = new Set();
  const giftNames = new Set();
  for (const rule of rules) {
    if (!rule.giftId && !rule.giftName) throw Error('请选择排队礼物');
    if (ruleIds.has(rule.id)) throw Error('礼物规则标识重复');
    ruleIds.add(rule.id);
    if (rule.giftId && giftIds.has(rule.giftId) || rule.giftName && giftNames.has(rule.giftName)) throw Error('这件礼物已经添加到排队规则');
    if (rule.giftId) giftIds.add(rule.giftId);
    if (rule.giftName) giftNames.add(rule.giftName);
  }
  const originalEntries = (Array.isArray(value.entries) ? value.entries : []).map(normalizeEntry);
  const viewers = new Map();
  for (const entry of originalEntries.sort((a, b) => a.sequence - b.sequence)) {
    const key = entry.userId ? 'user:' + entry.userId : 'entry:' + entry.id;
    const previous = viewers.get(key);
    viewers.set(key, previous ? mergeQueueViewer(previous, entry) : entry);
  }
  const entries = [...viewers.values()];
  if (new Set(entries.map(entry => entry.id)).size !== entries.length) throw Error('队列项标识重复');
  const layout = object(value.layout), spacing = object(value.spacing);
  const title = object(value.title), animation = object(value.giftAnimation), defaultsAnimation = defaults.giftAnimation;
  return {
    rules,
    entries,
    displayCount: Math.round(number(value.displayCount, defaults.displayCount, 1, 100)),
    showAvatar: value.showAvatar !== false,
    layout: {
      x: number(layout.x, defaults.layout.x, -1, 1),
      y: number(layout.y, defaults.layout.y, 0, 1),
      width: number(layout.width, defaults.layout.width, 160, 3840),
      scale: number(layout.scale, defaults.layout.scale, 0.1, 5)
    },
    spacing: {
      rowGap: number(spacing.rowGap, defaults.spacing.rowGap, 0, 120),
      avatarSize: number(spacing.avatarSize, defaults.spacing.avatarSize, 16, 160),
      identityGap: number(spacing.identityGap, defaults.spacing.identityGap, 0, 80)
    },
    textStyle: normalizeTextStyle(value.textStyle, defaults.textStyle),
    title: { ...normalizeTextStyle(title, defaults.title), text: cleanText(title.text ?? defaults.title.text, 120) },
    giftAnimation: {
      enabled: animation.enabled === true,
      rapid: animation.rapid === true,
      volume: number(animation.volume, defaultsAnimation.volume, 0, 1),
      minDiamonds: String(coinValue(animation.minDiamonds)),
      scale: number(animation.scale, defaultsAnimation.scale, .1, 5),
      centerX: number(animation.centerX, defaultsAnimation.centerX, 0, 100),
      centerY: number(animation.centerY, defaultsAnimation.centerY, 0, 100),
      regionWidth: number(animation.regionWidth, defaultsAnimation.regionWidth, 0, 100),
      regionHeight: number(animation.regionHeight, defaultsAnimation.regionHeight, 0, 100),
      side: animation.side === 'right' ? 'right' : 'left'
    }
  };
}

export function normalizeGiftQueueConfig(value = {}) {
  return validateGiftQueueConfig(value);
}

export function mergeGiftQueueConfig(previous, patch) {
  const base = normalizeGiftQueueConfig(previous);
  patch = object(patch);
  return validateGiftQueueConfig({
    ...base,
    ...patch,
    layout: { ...base.layout, ...object(patch.layout) },
    spacing: { ...base.spacing, ...object(patch.spacing) },
    textStyle: { ...base.textStyle, ...object(patch.textStyle) },
    title: { ...base.title, ...object(patch.title) },
    giftAnimation: { ...base.giftAnimation, ...object(patch.giftAnimation) }
  });
}

export function mergeGiftQueueConfigWithRuntimeEntries(previous, patch) {
  const current = normalizeGiftQueueConfig(previous);
  return mergeGiftQueueConfig(current, { ...object(patch), entries: current.entries });
}

export function sortGiftQueueEntries(entries) {
  return entries.map(entry => ({ entry, value: coinValue(entry.totalValue) }))
    .sort((left, right) => left.value === right.value ? left.entry.sequence - right.entry.sequence : left.value > right.value ? -1 : 1)
    .map(item => item.entry);
}
