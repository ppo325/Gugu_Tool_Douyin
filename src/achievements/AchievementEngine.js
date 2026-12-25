import {normalizeRule, overtimeAmount, overtimeThreshold} from './achievementRules.js';

const max = Number.MAX_SAFE_INTEGER;
const count = value => Number.isFinite(Number(value)) ? Math.min(max, Math.max(0, Math.floor(Number(value)))) : 0;
const blank = () => ({ unlockedAt: null, conditions: {} });
const creditName = value => typeof value === 'string'
  ? [...value.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim()].slice(0, 60).join('') : '';
const sameTarget = (a, b) => a.type === b.type && a.target === b.target;
const reaches = (row, value) => row.type === 'overtime'
  ? overtimeAmount(value) >= overtimeThreshold(row)
  : value >= row.threshold;

export class AchievementEngine {
  constructor({data = {}, now = Date.now, onChange = () => {}, onUnlock = () => {}} = {}) {
    this.rules = new Map((data.rules ?? []).map(rule => [rule.id, normalizeRule(rule)]));
    this.progress = new Map([...this.rules.keys()].map(id => [id, data.progress?.[id] ?? blank()]));
    this.enabled = data.enabled === true;
    this.now = now;
    this.onChange = onChange;
    this.onUnlock = onUnlock;
    this.sessionStartedAt = data.sessionStartedAt ?? now();
    this.completedBatches = new Map();
  }

  getState() {
    return { enabled: this.enabled, rules: [...this.rules.values()], progress: Object.fromEntries(this.progress),
      sessionStartedAt: this.sessionStartedAt };
  }

  setEnabled(enabled) {
    this.enabled = enabled === true;
    this.onChange();
  }

  save(input) {
    const previous = this.rules.get(input?.id);
    const rule = normalizeRule({...input, enabled:input?.enabled ?? previous?.enabled});
    if (!previous && this.rules.size >= 250) throw Error('最多保存 250 条成就');
    const progress = blank();
    if (previous?.scope === rule.scope) {
      const old = this.progress.get(rule.id);
      progress.unlockedAt = old.unlockedAt;
      if (old.completedBy) progress.completedBy = old.completedBy;
      for (const condition of rule.conditions) {
        const match = previous.conditions.find(candidate => candidate.id === condition.id && sameTarget(candidate, condition));
        if (match && Object.hasOwn(old.conditions, condition.id)) {
          const saved = old.conditions[condition.id];
          progress.conditions[condition.id] = condition.type === 'overtime' && overtimeThreshold(condition) !== overtimeThreshold(match)
            ? { value:saved.value } : saved;
        }
      }
      if (rule.repeat && !previous.repeat && old.unlockedAt) restartProgress(progress);
    }
    this.rules.set(rule.id, rule);
    this.progress.set(rule.id, progress);
    this.complete(this.enabled && rule.enabled && !rule.repeat && this.met(rule) ? [rule] : []);
  }

  setRuleEnabled({id, enabled} = {}) {
    const rule = this.rules.get(id);
    if (!rule || typeof enabled !== 'boolean') throw Error('成就或开关状态无效');
    if (rule.enabled !== enabled) this.save({...rule, enabled});
  }

  remove(id) {
    if (!this.rules.delete(id)) return;
    this.progress.delete(id);
    this.onChange();
  }

  startSession() {
    this.sessionStartedAt = this.now();
    for (const rule of this.rules.values()) if (rule.scope === 'session') this.progress.set(rule.id, blank());
    this.onChange();
  }

  unlock(id) {
    const rule = this.rules.get(id);
    if (!rule) throw Error('找不到此成就');
    if (!this.enabled) throw Error('请先开启成就系统');
    if (rule.repeat || !this.progress.get(id).unlockedAt) this.complete([rule]);
  }

  met(rule) {
    if (!rule.conditions.length) return false;
    const {conditions} = this.progress.get(rule.id);
    const test = row => reaches(row, conditions[row.id]?.value ?? 0);
    return rule.match === 'all' ? rule.conditions.every(test) : rule.conditions.some(test);
  }

  consume(event) {
    if (!this.enabled) return;
    const unlocked = [];
    let dirty = false;
    for (const rule of this.rules.values()) {
      const progress = this.progress.get(rule.id);
      if (!rule.enabled || (progress.unlockedAt && !rule.repeat)) continue;
      const alreadyTriggered = this.completedBatches.get(event.batchId)?.has(rule.id);
      let changed = false;
      for (const row of rule.conditions) {
        const previous = progress.conditions[row.id] ?? { value: 0 };
        const next = advance(row, previous, event, rule.repeat, alreadyTriggered);
        if (next === previous) continue;
        progress.conditions[row.id] = next;
        changed = true;
      }
      if (changed) {
        dirty = true;
        if (!alreadyTriggered && this.met(rule)) unlocked.push(rule);
      }
    }
    if (dirty) this.complete(unlocked, event.sender, event.batchId, event.senderKind ?? event.type);
  }

  complete(rules, sender, batchId, senderKind) {
    const name = creditName(sender);
    const pending = rules.filter(rule => rule.repeat || !this.progress.get(rule.id).unlockedAt);
    for (const rule of pending) {
      const progress = this.progress.get(rule.id);
      progress.unlockedAt = this.now();
      if (rule.showSender && name) progress.completedBy = name;
      else delete progress.completedBy;
      if (rule.repeat) {
        restartProgress(progress);
        if (batchId) {
          if (!this.completedBatches.has(batchId)) {
            this.completedBatches.set(batchId, new Set());
            if (this.completedBatches.size > 10000) this.completedBatches.delete(this.completedBatches.keys().next().value);
          }
          this.completedBatches.get(batchId).add(rule.id);
        }
      }
    }
    this.onChange();
    for (const rule of pending) this.onUnlock(rule, rule.showSender ? name : '', senderKind);
  }
}

function restartProgress(progress) {
  const next = {};
  for (const [id, row] of Object.entries(progress.conditions)) {
    // Retain live levels for edge detection after triggering. Additive progress
    // and completed donation amounts belong to the round that just ended.
    if (row.outstanding || row.above !== undefined) next[id] = {...row, value:0};
  }
  progress.conditions = next;
}

function advance(row, previous, event, repeat, alreadyTriggered) {
  const {type, target} = row;
  if (alreadyTriggered && type !== 'menuPeak' && type !== 'overtime') return previous;
  let value = previous.value;
  const menu = event.type === 'menu' ? event : event.menu;
  if (type.startsWith('menu') && menu && (!target || target === menu.id)) {
    if (type === 'menuTotal') value += count(menu.delta);
    if (type === 'menuTriggers' && menu.delta > 0) value += 1;
    if (type === 'menuPeak') {
      // Start from zero per condition. Only gift-backed increments add to
      // the tracked outstanding count. Manual completions can reduce it.
      const outstanding = {...previous.outstanding};
      const before = outstanding[menu.id] ?? 0;
      const balance = count(before + menu.delta);
      if (balance) outstanding[menu.id] = balance;
      else delete outstanding[menu.id];
      if (!alreadyTriggered && (!repeat || !reaches(row, before))) value = Math.max(value, balance);
      if (balance !== before) return {value, outstanding};
    }
  } else if (type === 'overtime' && event.type === 'overtime') {
    const current = overtimeAmount(event.seconds);
    const peak = overtimeAmount(value);
    const above = current >= overtimeThreshold(row);
    if (current > peak && (!repeat || (!alreadyTriggered && !previous.above))) value = String(current);
    if (repeat) return value === previous.value && above === previous.above ? previous : {value, above};
    return value === previous.value ? previous : {value};
  } else if (type === 'giftScore' && event.type === 'gift') {
    const delta = count(event.score);
    if (!event.viewerId || !delta) return previous;
    const scores = previous.scores ?? {};
    // Prefix platform IDs so an input can never be an object prototype key.
    const key = 'viewer:' + event.viewerId;
    const total = count((scores[key] ?? 0) + delta);
    if (total === scores[key]) return previous;
    scores[key] = total;
    return {value:Math.max(value, total), scores};
  } else if (type === 'giftAny' && event.type === 'gift') value += count(event.count);
  else if (type === 'giftValue' && event.type === 'gift') value = Math.max(value, count(event.amount));
  else if (type === 'giftCount' && event.type === 'gift' && (target === event.id || target === 'name:' + event.name)) value += count(event.count);
  else if (type === 'keyword' && event.type === 'chat' && String(event.content).includes(target)) value += 1;
  else if (type === event.type && ['likes', 'chat', 'follow', 'enter', 'rescue', 'jail', 'free'].includes(type)) value += count(event.count ?? 1);
  value = count(value);
  return value === previous.value ? previous : {value};
}
