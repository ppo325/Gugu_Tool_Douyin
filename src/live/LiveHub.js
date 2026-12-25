import { EventEmitter } from "node:events";
import { createPublicLiveStatus, isRoomConflict } from "./liveStatus.js";

const messageConfig = {
  chat: true,
  gift: true,
  starGuard: true,
  member: true,
  like: true,
  enter: true,
  follow: true,
  other: true
};

export class LiveHub extends EventEmitter {
  constructor({ capture, resolveRoom, launchLogin, checkLogin }) {
    super();
    this.capture = capture;
    this.resolveRoom = resolveRoom;
    this.launchLogin = launchLogin;
    this.checkLogin = checkLogin;
    this.state = { roomId: "", connected: false, login: "unknown", error: "" };
    this.ready = this.refreshLogin();

    capture.on("message", message => this.emit("message", message));
    capture.on("status", status => {
      this.state = { ...this.state, connected: Boolean(status.running), error: status.lastError || "" };
      this.emit("status", this.getStatus());
    });
  }

  async connect(input) {
    const resolved = await this.resolveRoom(String(input || "").trim());
    if (isRoomConflict(this.state.roomId, resolved.roomId)) {
      const error = Object.assign(new Error("A different live room is already connected"), { code: "ROOM_CONFLICT" });
      this.state = { ...this.state, error: error.message };
      this.emit("status", this.getStatus());
      throw error;
    }
    if (!this.state.roomId) {
      this.state = { ...this.state, roomId: resolved.roomId, error: "" };
      await this.capture.start({ roomId: resolved.roomId, messages: messageConfig });
    }
    this.state = { ...this.state, connected: Boolean(this.capture.getStatus().running) };
    this.emit("status", this.getStatus());
    return this.getStatus();
  }

  async disconnect() {
    await this.capture.stop();
    this.state = { ...this.state, roomId: "", connected: false, error: "" };
    this.emit("status", this.getStatus());
    return this.getStatus();
  }

  async login() {
    this.state = { ...this.state, login: "waiting", error: "" };
    this.emit("status", this.getStatus());
    const result = await this.launchLogin();
    this.state = { ...this.state, login: result.ok ? "logged-in" : "logged-out", error: result.message || "" };
    this.emit("status", this.getStatus());
    return result;
  }

  getStatus() {
    return createPublicLiveStatus(this.state);
  }

  async refreshLogin() {
    try {
      const result = await this.checkLogin();
      this.state = { ...this.state, login: result.ok ? "logged-in" : "logged-out", error: result.message || "" };
    } catch (error) {
      this.state = { ...this.state, login: "logged-out", error: error instanceof Error ? error.message : String(error) };
    }
    this.emit("status", this.getStatus());
    return this.getStatus();
  }
}
