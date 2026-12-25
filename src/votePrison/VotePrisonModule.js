import { EventEmitter } from "node:events";
import { PrisonVoteEngine } from "./PrisonVoteEngine.js";
import { GiftEventGate, giftIncrement } from "../shared/giftConsumption.js";

export class VotePrisonModule extends EventEmitter {
  #engine;
  #liveHub;
  #enabled;
  #disposed = false;
  #seen = new Set();
  #giftGate = new GiftEventGate();
  #onMessage = message => {
    if (!this.#enabled || !["chat", "gift", "room-likes"].includes(message?.type)) return;
    if (message.type === "gift") {
      if (!this.#giftGate.accept(message)) return;
      const event = { ...message, giftCount: giftIncrement(message) };
      this.#engine.ingestGift(event, { deduplicated: true });
      return;
    }
    const id = String(message.id ?? message.eventId ?? "").trim();
    const key = id ? `${message.type}:${id}` : "";
    if (key && this.#seen.has(key)) return;
    if (key) {
      this.#remember(key);
    }
    const event = {
      ...message,
      id: key
    };
    if (message.type === "chat") this.#engine.ingestChat(event);
    else this.#engine.ingestLike(event);
  };

  constructor({ liveHub, config = {}, enabled = false }) {
    super();
    this.#liveHub = liveHub;
    this.#enabled = enabled === true;
    this.#engine = new PrisonVoteEngine(config);
    if (!this.#enabled) this.#engine.pause();
    this.#engine.on("change", () => this.emit("change", this.getState()));
    this.#engine.on("result", (result, source) => this.emit("result", result, source));
    this.#engine.on("guard-hit", event => this.emit("guard-hit", event));
    this.#engine.on("guard-cancel", event => this.emit("guard-cancel", event));
    this.#liveHub.on("message", this.#onMessage);
    this.#liveHub.on("room-likes", this.#onMessage);
  }

  getState() { return { ...this.#engine.getState(), enabled: this.#enabled }; }
  setConfig(config) { return this.#engine.setConfig(config); }
  cancelInteractions() {
    this.emit("cancel-audio");
    return this.#engine.cancelInteractions();
  }

  saw() {
    if (!this.#enabled || this.#disposed) return this.getState();
    return this.#engine.saw();
  }

  setEnabled(enabled) {
    const next = enabled === true;
    if (this.#disposed || this.#enabled === next) return;
    this.#enabled = next;
    if (next) this.#engine.resume();
    else {
      this.emit("cancel-audio");
      this.#engine.pause();
    }
  }

  start() {
    if (!this.#enabled || this.#disposed) return this.getState();
    this.emit("cancel-audio");
    return this.#engine.start();
  }

  end() {
    this.emit("cancel-audio");
    return this.#engine.end();
  }

  reset() {
    this.emit("cancel-audio");
    this.#engine.reset();
    if (!this.#enabled) this.#engine.pause();
    return this.getState();
  }

  release() {
    if (!this.#enabled || this.#disposed) return this.getState();
    return this.#engine.release();
  }

  manualTrigger(type) {
    if (!this.#enabled || this.#disposed) return this.getState();
    return this.#engine.manualTrigger(type);
  }

  dispose() {
    if (this.#disposed) return;
    this.emit("cancel-audio");
    this.#disposed = true;
    this.#enabled = false;
    this.#liveHub.off("message", this.#onMessage);
    this.#liveHub.off("room-likes", this.#onMessage);
    this.#engine.dispose();
    this.#seen.clear();
    this.#giftGate.reset();
    this.removeAllListeners();
  }

  #remember(key) {
    this.#seen.add(key);
    if (this.#seen.size > 10000) this.#seen.delete(this.#seen.values().next().value);
  }
}
