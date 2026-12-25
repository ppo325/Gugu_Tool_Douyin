// The collector owns combo arithmetic. Consumers only use its positive increment
// and the transport identity; alternate gift/group ids are not another counter.
export function giftIncrement(message = {}) {
  const count = Number(message.giftDeltaCount ?? message.giftCount ?? 1);
  return Number.isFinite(count) && count >= 1 ? Math.floor(count) : 0;
}

export function giftEventIdentity(message = {}) {
  return String(message.id ?? message.eventId ?? message.giftEventId ?? "").trim();
}

export class GiftEventGate {
  #seen = new Set();

  accept(message) {
    if (!giftIncrement(message)) return false;
    const id = giftEventIdentity(message);
    if (!id) return true;
    if (this.#seen.has(id)) return false;
    this.#seen.add(id);
    if (this.#seen.size > 10000) this.#seen.delete(this.#seen.values().next().value);
    return true;
  }

  reset() { this.#seen.clear(); }
}
