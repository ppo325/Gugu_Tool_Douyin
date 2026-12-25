// Read physical state without consuming Z or relying on OS key-repeat speed.
export class PrisonSawHold {
  constructor({ eligible, readKey, stroke, onError = () => {}, now = Date.now, schedule = setTimeout, clear = clearTimeout }) {
    Object.assign(this, { eligible, readKey, stroke, onError, now, schedule, clear });
    this.armed = false;
    this.lastStroke = -Infinity;
    this.generation = 0;
  }

  update() {
    if (this.disposed || !this.eligible()) { this.stop(); return; }
    if (!this.reading && !this.timer) void this.poll();
  }

  async poll() {
    if (this.reading || this.disposed || !this.eligible()) { if (!this.eligible()) this.stop(); return; }
    this.clear(this.timer); this.timer = undefined;
    this.reading = true;
    const generation = this.generation;
    let delay = 40;
    try {
      const { pressed } = await this.readKey();
      if (generation !== this.generation || this.disposed || !this.eligible()) return;
      this.reportedError = false;
      if (!pressed) { this.armed = true; this.lastStroke = -Infinity; }
      else if (this.armed && this.now() - this.lastStroke >= 200) {
        this.lastStroke = this.now();
        this.stroke();
      }
    } catch (error) {
      this.armed = false; delay = 1000;
      if (!this.reportedError && !this.disposed) { this.reportedError = true; this.onError(error); }
    } finally {
      this.reading = false;
      if (!this.disposed && this.eligible()) {
        this.timer = this.schedule(() => { this.timer = undefined; void this.poll(); }, generation === this.generation ? delay : 40);
        this.timer?.unref?.();
      }
    }
  }

  stop() {
    this.clear(this.timer); this.timer = undefined;
    this.armed = false; this.lastStroke = -Infinity; this.generation++;
  }

  dispose() { this.disposed = true; this.stop(); }
}
