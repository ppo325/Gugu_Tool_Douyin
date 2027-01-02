import { randomUUID } from 'node:crypto';

const REPLAY_WINDOW_MS = 8000;

export class GiftIncrementTracker {
  counts = new Map();
  singleCounts = new Map();
  completed = new Map();
  activeGroups = new Map();
  activeUpdatedAt = new Map();
  batchIds = new Map();

  calculate(gift = {}, now = Date.now(), batch = {}) {
    this.cleanup(now);
    const count = positiveCount(gift.giftCount ?? gift.count);
    const rawComboId = text(gift.giftComboId ?? gift.comboId ?? gift.combo_id ?? gift.sequenceId);
    const comboId = rawComboId === "0" ? "" : rawComboId;
    const repeatEnd = normalizeRepeatEnd(gift.giftRepeatEnd ?? gift.repeatEnd);
    const viewer = text(gift.userId ?? gift.nickname ?? gift.user?.id ?? gift.user?.nickname);
    const scope = `${text(gift.roomId)}\u0000${viewer}\u0000${text(gift.giftId ?? gift.giftName)}`;
    const ungroupedKey = `${scope}\u0000`;
    let key = `${ungroupedKey}${comboId}`;
    const active = this.activeGroups.get(scope);
    // Missing/zero group ids still have a start/end lifecycle. A partially
    // omitted id can only be matched when one active group makes it unambiguous.
    if (comboId && !this.counts.has(key) && active?.size === 1 && active.has(ungroupedKey)) {
      this.counts.set(key, this.counts.get(ungroupedKey));
      this.counts.delete(ungroupedKey);
      this.activeUpdatedAt.set(key, this.activeUpdatedAt.get(ungroupedKey));
      this.activeUpdatedAt.delete(ungroupedKey);
      this.batchIds.set(key, this.batchIds.get(ungroupedKey));
      this.batchIds.delete(ungroupedKey);
      active.delete(ungroupedKey);
      active.add(key);
      this.completed.delete(key);
    } else if (!comboId && repeatEnd === true && active?.size === 1) {
      key = active.values().next().value;
    }
    const previous = this.counts.get(key) ?? 0;
    const singleState = this.singleCounts.get(key);
    const singleCount = comboId && singleState && now - singleState.at < REPLAY_WINDOW_MS ? singleState.count : 0;
    if (repeatEnd === false && count === 1 && !this.counts.has(key)) this.completed.delete(key);
    const finished = key !== ungroupedKey ? this.completed.get(key) : undefined;

    // Final-only batches have no preceding cumulative lifecycle. Reusing their
    // group is not proof of replay; only the same transport frame is.
    if (repeatEnd === true && (count > 1 || finished?.finalOnly) && !previous && !singleCount && (!finished || finished.finalOnly)) {
      const id = text(gift.id ?? gift.eventId ?? gift.giftEventId);
      if (id && finished?.id === id) return 0;
      this.finish(key, count, now);
      this.completed.set(key, { count, at: now, finalOnly: true, id });
      return count;
    }

    if (finished && now - finished.at < REPLAY_WINDOW_MS && (finished.count === count || (repeatEnd === true && count <= 1))) return 0;

    // Dycast can send a terminal count=1 frame after the real combo quantity.
    if (repeatEnd === true && count <= 1 && previous > 0) {
      this.finish(key, previous, now);
      return 0;
    }

    // A final count of one is an independent click even if Douyin reuses a group id.
    if ((!comboId && repeatEnd === undefined) || (count <= 1 && repeatEnd !== false)) {
      if (key && count <= 1 && repeatEnd !== false) {
        if (comboId) batch.id = randomUUID();
        this.singleCounts.set(key, { count: singleCount + count, at: now, id:batch.id });
      }
      return count;
    }

    if (count <= previous) {
      if (repeatEnd === true) this.finish(key, count, now);
      else if (previous) this.activeUpdatedAt.set(key, now);
      return 0;
    }

    const delta = count - Math.max(previous, singleCount);
    if (delta <= 0) {
      if (repeatEnd === true) this.finish(key, count, now);
      return 0;
    }
    batch.id = this.batchIds.get(key) ?? (singleCount ? singleState.id : undefined) ?? randomUUID();
    if (repeatEnd === true) this.finish(key, count, now);
    else {
      this.batchIds.set(key, batch.id);
      this.trackActive(key, count, scope, now);
    }
    return delta;
  }

  reset() {
    this.counts.clear();
    this.singleCounts.clear();
    this.completed.clear();
    this.activeGroups.clear();
    this.activeUpdatedAt.clear();
    this.batchIds.clear();
  }

  cleanup(now = Date.now()) {
    for (const [key, at] of this.activeUpdatedAt) {
      if (now - at >= REPLAY_WINDOW_MS) {
        this.counts.delete(key);
        this.activeUpdatedAt.delete(key);
        this.batchIds.delete(key);
        const scope = key.slice(0, key.lastIndexOf("\u0000"));
        const active = this.activeGroups.get(scope);
        active?.delete(key);
        if (!active?.size) this.activeGroups.delete(scope);
      }
    }
    for (const [key, value] of this.singleCounts) {
      if (now - value.at >= REPLAY_WINDOW_MS) this.singleCounts.delete(key);
    }
    for (const [key, value] of this.completed) {
      if (now - value.at >= REPLAY_WINDOW_MS) this.completed.delete(key);
    }
  }

  finish(key, count, at) {
    this.counts.delete(key);
    this.activeUpdatedAt.delete(key);
    this.batchIds.delete(key);
    this.singleCounts.delete(key);
    this.completed.set(key, { count, at });
    const scope = key.slice(0, key.lastIndexOf("\u0000"));
    const active = this.activeGroups.get(scope);
    active?.delete(key);
    if (!active?.size) this.activeGroups.delete(scope);
  }

  trackActive(key, count, scope, now) {
    this.counts.set(key, count);
    this.activeUpdatedAt.set(key, now);
    if (!this.activeGroups.has(scope)) this.activeGroups.set(scope, new Set());
    this.activeGroups.get(scope).add(key);
  }
}

function text(value) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function positiveCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.max(1, Math.floor(number)) : 1;
}

function normalizeRepeatEnd(value) {
  if (value === undefined || value === null || value === "") return undefined;
  return !["0", "false"].includes(String(value).trim().toLowerCase());
}
