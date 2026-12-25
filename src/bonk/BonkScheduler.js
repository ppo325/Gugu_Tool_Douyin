export class BonkScheduler {
  constructor({ maxPending = 512, setTimer = setTimeout, clearTimer = clearTimeout } = {}) {
    this.maxPending = Math.max(1, maxPending);
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;
    this.pending = new Map();
    this.generation = 0;
    this.disposed = false;
    this.nextId = 0;
  }

  schedule(delay, callback) {
    if (this.disposed || this.pending.size >= this.maxPending) return false;
    const generation = this.generation;
    const id = ++this.nextId;
    const timer = this.setTimer(() => {
      this.pending.delete(id);
      if (!this.disposed && generation === this.generation) callback(() => generation === this.generation && !this.disposed);
    }, Math.max(0, Number(delay) || 0));
    this.pending.set(id, timer);
    return true;
  }

  cancel() {
    this.generation += 1;
    for (const timer of this.pending.values()) this.clearTimer(timer);
    this.pending.clear();
  }

  dispose() { this.disposed = true; this.cancel(); }
}
