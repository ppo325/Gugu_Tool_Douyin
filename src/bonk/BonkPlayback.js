// A throw owns one prepared sound and one collision. Only the desktop renderer
// reports collisions; browser captures can never duplicate sound or VTS hits.
export class BonkPlayback {
  constructor({ prepare, broadcast, play, impact, enabled = () => true, onError = () => {}, now = Date.now, maxPending = 512 }) {
    Object.assign(this, { prepare, broadcast, play, impact, enabled, onError, now, maxPending });
    this.pending = new Map();
    this.disposed = false;
    this.generation = 0;
  }

  async dispatch(event, isCurrent = () => true) {
    this.prune();
    if (this.disposed || !this.enabled() || !isCurrent() || this.pending.size >= this.maxPending || this.pending.has(event.id)) return false;
    const generation = this.generation;
    const current = () => !this.disposed && generation === this.generation && this.enabled() && isCurrent();
    const entry = { expires: Infinity, sound: null, current };
    this.pending.set(event.id, entry);
    try { entry.sound = await this.prepare(event); }
    catch (error) { if (current()) this.onError(error); }
    if (!current() || this.pending.get(event.id) !== entry) {
      if (this.pending.get(event.id) === entry) this.pending.delete(event.id);
      return false;
    }
    // The main scheduler has already consumed the inter-gift delay.
    // VTS may wait for an item slot. Start the collision timeout only once its
    // texture is loaded and flying, rather than expiring queued impacts.
    try {
      const started = await this.broadcast({ ...event, delay: 0 });
      if (started === false || !current()) {
        if (this.pending.get(event.id) === entry) this.pending.delete(event.id);
        return false;
      }
    } catch (error) {
      if (this.pending.get(event.id) === entry) this.pending.delete(event.id);
      if (current()) this.onError(error);
      return false;
    }
    entry.expires = this.now() + Math.max(0, Number(event.flightDurationMs) || 0) + 15000;
    return true;
  }

  collide(hit) {
    this.prune();
    const entry = this.pending.get(hit.eventId);
    if (!entry || this.disposed) return false;
    this.pending.delete(hit.eventId);
    if (!entry.current()) return false;
    let started = false;
    const startMotion = () => {
      if (started || !entry.current()) return;
      started = true;
      this.impact(hit);
    };
    if (!entry.sound) startMotion();
    else {
      // WASAPI acknowledges after opening the endpoint and starting playback.
      // Do not await the entire sound or serialize successive impacts.
      try {
        Promise.resolve(this.play(entry.sound, startMotion)).catch(error => {
          startMotion();
          if (entry.current()) this.onError(error);
        });
      } catch (error) { startMotion(); this.onError(error); }
    }
    return true;
  }

  prune() {
    for (const [id, entry] of this.pending) if (entry.expires <= this.now()) this.pending.delete(id);
  }

  cancel() { this.generation++; this.pending.clear(); }

  dispose() { this.disposed = true; this.cancel(); }
}
