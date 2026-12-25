// Only the authoritative engine invokes real effects. Display subscribers
// seek animations from timestamps and can never duplicate audio or VTS hits.
export class PrisonGuardEffects {
  constructor({ getState, prepareSound, playSound, stopSound = () => {}, impact, onError = () => {} }) {
    Object.assign(this, { getState, prepareSound, playSound, stopSound, impact, onError });
    this.generation = 0;
    this.lastHitId = null;
    this.prepared = null;
    this.playbacks = new Set();
  }

  prepare(state) {
    const path = state?.config?.guardSoundPath || "";
    if (!state?.enabled || !state.guardAnimation || state.config.guardSoundVolume <= 0) return null;
    if (this.prepared?.path !== path) {
      const promise = Promise.resolve().then(() => this.prepareSound(path)).then(
        value => ({ value }), error => {
          if (this.prepared?.promise === promise) this.prepared = null;
          return { error };
        }
      );
      this.prepared = { path, promise };
    }
    return this.prepared.promise;
  }

  async hit({ id, config }) {
    const generation = this.generation;
    const current = () => generation === this.generation && this.getState()?.enabled && this.getState()?.guardAnimation?.id === id;
    if (!current() || this.lastHitId === id) return;
    this.lastHitId = id;
    // The independent override preserves shared parameter names/reversal while
    // replacing only the bonk module's own strength setting for this one hit.
    if (config.guardVtsEnabled && config.guardVtsStrength > 0) {
      try { this.impact(-1, 45, 1, { flinchRatio: config.guardVtsStrength }); }
      catch (error) { this.onError(error); }
    }
    if (config.guardSoundVolume <= 0) return;
    const prepared = this.prepare({ ...this.getState(), config });
    if (!prepared) return;
    const result = await prepared;
    if (!current()) return;
    if (result.error) { this.onError(result.error); return; }
    const playback = {};
    this.playbacks.add(playback);
    try { await this.playSound({ path: result.value, volume: config.guardSoundVolume }); }
    catch (error) { this.prepared=null;if (current()) this.onError(error); }
    finally { this.playbacks.delete(playback); }
  }

  cancel() {
    this.generation++;
    if (!this.playbacks.size) return;
    this.playbacks.clear();
    try { Promise.resolve(this.stopSound()).catch(error => this.onError(error)); }
    catch (error) { this.onError(error); }
  }
}
