import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { createConfigSaveQueue } from '../configSaveQueue.js';
import { GiftEventGate, giftEventIdentity, giftIncrement } from '../shared/giftConsumption.js';
import { GiftIncrementTracker } from '../capture/giftIncrementTracker.js';
import { AchievementEngine } from './AchievementEngine.js';
import { normalizeRule } from './achievementRules.js';
import { roomLikeAdvance } from '../shared/roomLikes.js';

const slideMs = 600;
const slots = 5;
const signatureKind = {gift:'赠礼', likes:'点赞', chat:'弹幕', follow:'关注', enter:'进场'};
const viewerName = message => {
  const nickname = message?.nickname;
  return typeof nickname === 'string' && nickname !== '匿名用户' && nickname.trim() ? nickname : message?.douyinId;
};
const viewerId = message => [message?.userId, message?.douyinId, message?.secUid]
  .map(value => ['string', 'number', 'bigint'].includes(typeof value) ? String(value).trim() : '')
  .find(value => value && value !== '0' && value.length <= 200);

export class AchievementRuntime {
  active = [];
  pending = [];
  giftGate = new GiftEventGate();
  legacyGiftTracker = new GiftIncrementTracker();
  menuGifts = new WeakMap();
  error = '';
  writable = true;

  constructor({file, defaults = {}, assets, publish, publishToasts, sound}) {
    Object.assign(this, {file, assets, publish, publishToasts, sound});
    this.saves = createConfigSaveQueue({delayMs: 300, write: () => {
      try {
        const temp = this.file + '.tmp';
        writeFileSync(temp, JSON.stringify(this.engine.getState()));
        renameSync(temp, this.file);
        if (this.error) { this.error = ''; this.notify(); }
      } catch (error) {
        this.error = '成就进度保存失败：' + error.message;
        this.notify();
        return false;
      }
      return true;
    }});
    const create = data => new AchievementEngine({
      data, onChange: () => {
        this.saves.enqueue(true);
        this.notifySoon();
      },
      onUnlock: (rule, sender, kind) => {
        if (!rule.repeat) this.saves.flush();
        this.enqueue(rule, sender, kind);
      }
    });
    try {
      const fresh = !existsSync(file);
      const data = fresh ? defaults : JSON.parse(readFileSync(file, 'utf8'));
      if (!data || typeof data !== 'object' || Array.isArray(data) ||
          ('rules' in data && (!Array.isArray(data.rules) || data.rules.length > 250)) ||
          (data.rules ?? []).some(rule => {
            const record = data.progress?.[rule.id];
            return record && (!record.conditions || typeof record.conditions !== 'object' ||
              Object.entries(record.conditions).some(([id, row]) => {
                if (typeof row?.value === 'string' && rule.conditions?.some(entry => entry.id === id && entry.type === 'overtime')) {
                  return !/^\d+$/.test(row.value);
                }
                if (row?.scores !== undefined && (!row.scores || typeof row.scores !== 'object' || Array.isArray(row.scores) ||
                    Object.entries(row.scores).some(([key, score]) => !key.startsWith('viewer:') || !Number.isSafeInteger(score) || score < 0))) {
                  return true;
                }
                return !Number.isSafeInteger(row?.value) || row.value < 0;
              }));
          })) throw Error('invalid data');
      this.engine = create(data);
      if (fresh && data.rules?.length) this.saves.enqueue(true);
    } catch {
      this.writable = false;
      this.error = '成就记录读取失败，原文件已保留。请备份并检查 achievements.json。';
      this.engine = create({});
    }
  }

  state() { return {...this.engine.getState(), error: this.error}; }
  notify() { this.publish(this.state()); }

  notifySoon() {
    if (this.notification) return;
    this.notification = setTimeout(() => {
      this.notification = undefined;
      this.notify();
    }, 100);
    this.notification.unref?.();
  }

  action(action, value) {
    if (!this.writable && !['preview','preview-draft'].includes(action)) throw Error(this.error);
    if (action === 'enable') {
      this.engine.setEnabled(value);
      if (!value) {
        this.active = [];
        this.pending = [];
        this.tick();
      }
    } else if (action === 'save') this.engine.save(value);
    else if (action === 'enable-rule') this.engine.setRuleEnabled(value);
    else if (action === 'remove') this.engine.remove(value);
    else if (action === 'unlock') this.engine.unlock(value);
    else if (action === 'new-session') this.engine.startSession();
    else if (action === 'preview' || action === 'preview-draft') {
      const rule = action === 'preview-draft' ? normalizeRule(value) : this.engine.rules.get(value);
      if (!rule) throw Error('请先保存成就');
      if (this.pending.length >= 25) throw Error('请等待当前成就通知播完');
      const condition = rule.conditions[0]?.type ?? this.engine.rules.get(rule.id)?.conditions[0]?.type;
      const kind = condition === 'keyword' ? 'chat' : /^(gift|menu)/.test(condition ?? '') ? 'gift' : condition;
      this.enqueue(rule, rule.showSender ? '咕咕大王' : '', kind);
    } else throw Error('无效成就操作');
    if (this.saves.flush() === false) throw Error(this.error);
    return this.state();
  }

  consume(event) {
    if (this.writable) this.engine.consume(event);
  }

  consumeGiftOutcome(event, source) {
    if (String(source?.id ?? '').startsWith('test-')) return;
    this.consume({...event, sender:viewerName(source), senderKind:'gift',
      batchId:source?.giftBatchId || (source && giftEventIdentity(source))});
  }

  menuEffect(effect, source) {
    const delta = Number(effect.delta);
    const entry = {type:'menu', id:effect.ruleId, delta};
    if (delta < 0) this.consume(entry);
    if (source && delta > 0 && !effect.test) this.menuGifts.set(source, entry);
  }

  capture(packet, catalog) {
    const message = packet.message;
    if (!message || String(message.id ?? '').startsWith('test-')) return;
    const {type} = message;
    if (packet.type === 'room-likes' && type === 'room-likes') {
      const count = roomLikeAdvance(message);
      if (count) this.consume({type:'likes', count, sender:message.viewer});
      return;
    }
    if (packet.type !== 'message' || !this.engine.enabled) return;
    if (['chat', 'enter', 'follow'].includes(type)) this.consume({type, content:message.content, sender:viewerName(message)});
    if (type !== 'gift') return;
    const count = giftIncrement(message);
    if (count && !this.giftGate.accept(message)) return;
    const legacyBatch = {};
    if (!message.giftBatchId) this.legacyGiftTracker.calculate(message, undefined, legacyBatch);
    if (!count) return;
    const id = String(message.giftId ?? '');
    const unitValue = Number(message.giftValue ?? message.diamondCount) || Number(catalog?.get(id)?.diamondCount) || 0;
    this.consume({
      type:'gift', id, name:message.giftName, count, menu:this.menuGifts.get(message),
      amount:unitValue * Math.max(count, Number(message.giftCount) || 0),
      score:unitValue * count, viewerId:viewerId(message), sender:viewerName(message),
      batchId:message.giftBatchId || legacyBatch.id || giftEventIdentity(message)
    });
  }

  enqueue(rule, sender, kind) {
    const {frame, icon, seconds} = rule;
    const name = rule.description.replace(/\s+/gu, ' ');
    const signature = sender ? (signatureKind[kind] ?? '达成') + '：' + sender : '';
    this.pending.push({id:randomUUID(), frame, name, icon, seconds, signature, ...this.assets.text(frame, name + signature)});
    this.tick();
  }

  tick() {
    clearTimeout(this.timer);
    const now = Date.now();
    this.active = this.active.filter(toast => toast.end > now);
    for (const toast of this.active) {
      if (!toast.outPlayed && now >= toast.out) {
        toast.outPlayed = true;
        this.sound('out');
      }
    }
    for (let slot = 0; slot < slots && this.pending.length; slot++) {
      if (this.active.some(toast => toast.slot === slot)) continue;
      const toast = this.pending.shift();
      const out = now + slideMs + toast.seconds * 1000;
      this.active.push({...toast, slot, start:now, out, end:out + slideMs, outPlayed:false});
      this.sound('in');
      if (toast.frame === 'challenge') this.sound('challenge_complete');
    }
    this.publishToasts({toasts:this.active.map(({outPlayed, ...toast}) => toast)});
    if (this.active.length) {
      const next = Math.min(...this.active.map(toast => toast.outPlayed ? toast.end : toast.out));
      this.timer = setTimeout(() => this.tick(), Math.max(1, next - now));
      this.timer.unref?.();
    }
  }

  close() {
    clearTimeout(this.timer);
    clearTimeout(this.notification);
    this.saves.flush();
  }
}
