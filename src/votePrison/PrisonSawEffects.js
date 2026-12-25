// One main-process sound per accepted stroke; output subscribers only draw.
export class PrisonSawEffects {
  constructor({ prepareSound, playSound, stopSound = () => {}, onError = () => {}, now = Date.now }) {
    Object.assign(this, { prepareSound, playSound, stopSound, onError, now });
    this.generation = 0; this.lastPlayedAt = -Infinity;
  }

  update(state) {
    const active = !this.disposed && state?.enabled && !state.paused && state.barsVisible && !state.releaseAnimation && state.config?.rescueLikesEnabled !== false;
    if (!active || state.config.sawSoundVolume <= 0) { this.cancel(); return; }
    if (!this.prepared) this.prepared = Promise.resolve().then(() => this.prepareSound()).then(path => ({ path }), error => {this.prepared=null;return { error };});
    const animation = state.sawAnimation;
    if (!animation || animation.id === this.lastId) return;
    this.lastId = animation.id;
    const generation = this.generation, volume = state.config.sawSoundVolume ?? .55;
    void this.prepared.then(async result => {
      if (this.disposed || generation !== this.generation || this.lastId !== animation.id || this.now() - animation.startedAt > 400 || this.now() - this.lastPlayedAt < 160) return;
      if (result.error) { this.onError(result.error); return; }
      this.lastPlayedAt = this.now(); this.playing = true;
      try { await this.playSound({ path: result.path, volume }); }
      catch (error) { this.prepared=null;if (generation === this.generation) this.onError(error); }
      finally { if (generation === this.generation) this.playing = false; }
    });
  }

  cancel() {
    this.generation++; this.lastId = null;
    if (this.playing) {
      this.playing = false;
      try { Promise.resolve(this.stopSound()).catch(this.onError); } catch (error) { this.onError(error); }
    }
  }

  dispose() { this.disposed = true; this.cancel(); }
}
