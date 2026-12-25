import { EventEmitter } from "node:events";

export class CaptureProxy extends EventEmitter {
  constructor(liveHub) {
    super();
    this.liveHub = liveHub;
    this.onMessage = message => this.emit("message", message);
    this.onStatus = () => this.emit("status", this.getStatus());
    liveHub.on("message", this.onMessage);
    liveHub.on("status", this.onStatus);
  }

  start() { return this.getStatus(); }
  stop() { return this.getStatus(); }
  updateConfig() { return this.getStatus(); }

  getStatus() {
    const status = this.liveHub.getStatus();
    return { running: Boolean(status.connected), roomId: status.roomId || "", lastError: status.error || "", ...(status.extraInfo ? { extraInfo: status.extraInfo } : {}) };
  }

  dispose() {
    this.liveHub.off("message", this.onMessage);
    this.liveHub.off("status", this.onStatus);
  }
}
