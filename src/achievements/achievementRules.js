export const conditions = Object.freeze({
  menuTotal: '礼物菜单 · 累计增加量',
  menuPeak: '礼物菜单 · 单项最高数值',
  menuTriggers: '礼物菜单 · 指定项触发次数',
  overtime: '加班机 · 剩余时间',
  giftAny: '累计收到任意礼物数量',
  giftCount: '收到指定礼物数量',
  giftScore: '单个观众累计赠礼积分',
  giftValue: '单次赠送总额（抖币）',
  likes: '累计点赞数',
  chat: '累计弹幕条数',
  keyword: '包含指定关键词的弹幕条数',
  follow: '累计关注次数',
  enter: '累计进场次数',
  rescue: '解救成功次数',
  jail: '监禁次数',
  free: '放过次数'
});
export const frames = Object.freeze({ task: '普通进度', goal: '目标', challenge: '挑战' });
export const overtimeUnits = Object.freeze({
  seconds: {label:'秒', seconds:1},
  minutes: {label:'分', seconds:60},
  hours: {label:'小时', seconds:3600},
  days: {label:'天', seconds:86400},
  weeks: {label:'周', seconds:604800},
  months: {label:'月', seconds:2592000},
  years: {label:'年', seconds:31536000}
});

export function overtimeAmount(value) {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) return 0n;
  const text = String(value ?? '');
  return /^\d+$/.test(text) ? BigInt(text) : 0n;
}

export function overtimeThreshold(row) {
  return overtimeAmount(row.threshold) * BigInt(overtimeUnits[row.thresholdUnit ?? 'seconds'].seconds);
}

export function formatOvertimeProgress(seconds, unit = 'seconds') {
  const {label, seconds:factor} = overtimeUnits[unit];
  const count = overtimeAmount(seconds);
  const scale = BigInt(factor);
  const fraction = (count % scale * 100n / scale).toString().padStart(2, '0').replace(/0+$/, '');
  return String(count / scale) + (fraction ? '.' + fraction : '') + ' ' + label;
}

export function durationSeconds(value) {
  const input = String(value ?? '').trim();
  const units = /^(?:(\d+)\s*(?:分钟|分|m))?\s*(?:(\d+)\s*(?:秒|s))?$/iu.exec(input);
  const seconds = /^\d+$/.test(input) ? Number(input) :
    units && (units[1] || units[2]) ? Number(units[1] ?? 0) * 60 + Number(units[2] ?? 0) : NaN;
  if (!Number.isInteger(seconds) || seconds < 5 || seconds > 300) throw Error('停留时间请输入 5 秒至 5 分钟');
  return seconds;
}

const clean = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
function identifier(value) {
  if (typeof value !== 'string' || !/^[a-z0-9-]{1,90}$/i.test(value) ||
      ['constructor', 'prototype'].includes(value)) throw Error('成就或条件的标识无效');
  return value;
}

export function normalizeRule(value) {
  const id = identifier(value?.id), name = clean(value.name, 120).replace(/\s+/gu, ' ');
  if (!name) throw Error('请输入规则名称');
  if (!Array.isArray(value.conditions) || value.conditions.length > 24) throw Error('每条成就最多设置 24 个条件');
  const seen = new Set();
  const rows = value.conditions.map(row => {
    const id = identifier(row?.id);
    if (seen.has(id) || !Object.hasOwn(conditions, row.type)) throw Error('成就条件无效');
    seen.add(id);
    const type = row.type, target = clean(row.target, 120);
    // An old strict integer threshold has the same meaning as the next inclusive one.
    const threshold = type === 'overtime' ? overtimeAmount(row.threshold) :
      Number(row.threshold) + (type === 'giftValue' && row.comparison === 'gt' ? 1 : 0);
    if (threshold < 1 || (type !== 'overtime' && !Number.isSafeInteger(threshold))) throw Error('条件门槛必须是正整数');
    if (['menuTotal', 'menuTriggers', 'giftCount', 'keyword'].includes(type) && !target) throw Error('请选择菜单项、礼物或填写关键词');
    return { id, type, threshold: type === 'overtime' ? String(threshold) : threshold,
      target: type.startsWith('menu') || type === 'giftCount' || type === 'keyword' ? target : '',
      ...(type === 'overtime' && {thresholdUnit:Object.hasOwn(overtimeUnits, row.thresholdUnit) ? row.thresholdUnit : 'seconds'}) };
  });
  const icon = clean(value.icon, 180);
  if (icon && !/^(?:(?:item|block)\/[a-z0-9_]+|upload\/[a-f\d]{64}\.(?:png|jpg|webp|gif))$/.test(icon)) throw Error('成就图标无效');
  return { id, name, description: clean(value.description, 1000), icon, enabled: value.enabled !== false,
    repeat: value.repeat === true, showSender: value.showSender === true,
    frame: Object.hasOwn(frames, value.frame) ? value.frame : 'task', scope: value.scope === 'lifetime' ? 'lifetime' : 'session',
    match: value.match === 'any' ? 'any' : 'all', seconds: durationSeconds(value.seconds ?? 5),
    ...(value.durationUnit === 'minutes' || value.durationUnit === 'seconds' ? {durationUnit:value.durationUnit} : {}),
    conditions: rows };
}
