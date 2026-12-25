import { EventEmitter } from 'node:events';
import { GiftEventGate, giftIncrement, giftEventIdentity } from '../shared/giftConsumption.js';
import { GiftFlightQueue, randomGiftShowcase } from '../shared/GiftFlightQueue.js';
import { GIFT_ANIMATION_IMPACT_MS, GIFT_ANIMATION_DURATION_MS } from '../overtime/giftAnimationTiming.js';
import { normalizeGiftQueueConfig, sortGiftQueueEntries, newGiftQueueId, mergeQueueViewer, coinValue, safeGiftQueueImage } from './giftQueueConfig.js';

export class GiftQueueModule extends EventEmitter {
  constructor({ liveHub, config, enabled = false, now = Date.now, createId = newGiftQueueId, giftLookup = () => undefined } = {}) {
    super();
    Object.assign(this, { liveHub, now, createId, giftLookup, enabled: enabled === true });
    this.config = normalizeGiftQueueConfig(config);
    this.gate = new GiftEventGate();
    this.sequence = this.config.entries.reduce((maximum, entry) => Math.max(maximum, entry.sequence + 1), 0);
    this.revision = 0;
    this.disposed = false;
    this.hiddenEntries = new Set();
    this.flights = new GiftFlightQueue({
      now, impactMs: GIFT_ANIMATION_IMPACT_MS, durationMs: GIFT_ANIMATION_DURATION_MS,
      rapid: () => this.config.giftAnimation.rapid,
      enabled: () => this.enabled && this.config.giftAnimation.enabled,
      onStart: job => {
        const { centerX: x, centerY: y, regionWidth: width, regionHeight: height, side } = this.config.giftAnimation;
        job.showcase = randomGiftShowcase({ x, y, width, height });
        job.side = side;
      },
      onImpact: job => this.hiddenEntries.delete(job.id),
      onChange: () => this.publish()
    });
    this.onMessage = message => this.consume(message);
    liveHub?.on('message', this.onMessage);
  }

  getConfig() { return this.config; }
  getState() {
    const now = this.now(), sampledAt = Date.now();
    return {
      enabled: this.enabled, revision: this.revision, pendingCount: this.hiddenEntries.size,
      entries: sortGiftQueueEntries(this.config.entries.filter(entry => !this.hiddenEntries.has(entry.id))),
      giftAnimations: this.flights.active.map(({ id, showcase, side, giftIcon, quantity, startedAt }) => ({
        id, showcase, side, giftIcon, quantity, elapsedMs: Math.max(0, now - startedAt), sampledAt
      }))
    };
  }

  cancelFlights() {
    this.flights.cancel();
    this.hiddenEntries.clear();
  }

  setConfig(value, { publish = true } = {}) {
    const next = normalizeGiftQueueConfig(value);
    this.config = next;
    if (!next.giftAnimation.enabled) this.cancelFlights();
    else if (this.flights.active.length || this.flights.pending.length) {
      const ids = new Set(next.entries.map(entry => entry.id));
      for (const id of this.hiddenEntries) if (!ids.has(id)) this.hiddenEntries.delete(id);
      this.flights.remove(job => !ids.has(job.id));
    }
    this.sequence = next.entries.reduce((maximum, entry) => Math.max(maximum, entry.sequence + 1), this.sequence);
    if (publish) this.publish();
    else this.revision++;
    return this.config;
  }

  setEnabled(value, { publish = true } = {}) {
    const enabled = value === true;
    if (enabled === this.enabled) return this.getState();
    this.enabled = enabled;
    if (!enabled) this.cancelFlights();
    if (publish) this.publish();
    else this.revision++;
    return this.getState();
  }

  consume(message) {
    if (this.disposed || !this.enabled || message?.type !== 'gift') return this.getState();
    const quantity = giftIncrement(message);
    if (!quantity || !this.gate.accept(message)) return this.getState();
    const giftId = String(message.giftId ?? '');
    const giftName = String(message.giftName ?? '');
    const rule = this.config.rules.find(item => item.giftId ? item.giftId === giftId : item.giftName === giftName);
    if (!rule) return this.getState();
    const catalog = this.giftLookup(giftId || rule.giftId, giftName || rule.giftName);
    const price = coinValue(message.giftValue) || coinValue(message.diamondCount)
      || coinValue(catalog?.diamondCount)
      || coinValue(rule.diamondCount);
    if (!price) return this.getState();
    const entry = {
      id: this.createId(), eventId: giftEventIdentity(message), totalValue: String(price * BigInt(quantity)),
      userId: String(message.userId || message.secUid || message.douyinId || ''),
      nickname: String(message.nickname ?? message.userId ?? message.douyinId ?? '神秘观众'),
      avatarUrl: String(message.avatarUrl ?? ''),
      sequence: this.sequence++, receivedAt: Number(message.timestamp) || this.now()
    };
    const previous = entry.userId && this.config.entries.find(item => item.userId === entry.userId);
    const entries = previous
      ? this.config.entries.map(item => item === previous ? mergeQueueViewer(item, entry) : item)
      : [...this.config.entries, entry];
    this.config = { ...this.config, entries };
    const animation = this.config.giftAnimation;
    if (!previous && animation.enabled && price >= coinValue(animation.minDiamonds)) {
      this.hiddenEntries.add(entry.id);
      const giftIcon = [message.giftImageUrl, rule.giftIcon, catalog?.icon].map(safeGiftQueueImage).find(Boolean) || '';
      this.flights.enqueue({ id: entry.id, quantity, giftIcon });
    }
    this.publish(true);
    return this.getState();
  }

  completeCurrent() {
    const current = this.getState().entries[0];
    if (!current) return { removedId: '', entries: this.getState().entries };
    return this.removeEntry(current.id);
  }

  removeEntry(id) {
    const entryId = String(id ?? '');
    const entry = this.config.entries.find(item => item.id === entryId);
    if (!entry) return { removedId: '', entries: this.getState().entries };
    this.config = { ...this.config, entries: this.config.entries.filter(item => item.id !== entryId) };
    this.hiddenEntries.delete(entryId);
    if (this.flights.active.length || this.flights.pending.length) this.flights.remove(job => job.id === entryId);
    this.publish(true);
    return { removedId: entryId, entries: this.getState().entries };
  }

  clear() {
    const removedCount = this.config.entries.length;
    if (removedCount) {
      this.config = { ...this.config, entries: [] };
      this.cancelFlights();
      this.publish(true);
    }
    return { removedCount, entries: this.getState().entries };
  }

  publish(entriesChanged = false) {
    this.revision++;
    this.emit('change', this.getState(), entriesChanged);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelFlights();
    this.liveHub?.off('message', this.onMessage);
    this.removeAllListeners();
  }
}
