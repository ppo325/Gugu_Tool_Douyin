import { EventEmitter } from "node:events";
import WebSocket from "ws";

export const SHARED_CAPTURE_PORT = 17901;

export class SharedCaptureClient extends EventEmitter {
  constructor(clientId, { host = "localhost", port = SHARED_CAPTURE_PORT, reconnectMs = 1500, createSocket = url => new WebSocket(url) } = {}) {
    super();
    this.clientId = clientId;
    this.host = host;
    this.port = port;
    this.reconnectMs = reconnectMs;
    this.socket = null;
    this.closed = false;
    this.reconnectTimer = null;
    this.pendingPackets = [];
    this.roomRequest = null;
    this.createSocket = createSocket;
    this.handshakeRecoveryUsed = false;
  }

  connect() {
    this.closed = false;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    if (this.socket && this.socket.readyState <= WebSocket.OPEN) return;
    const socket = this.createSocket(`ws://${this.host}:${this.port}`);
    this.socket = socket;
    socket.on("open", () => {
      if (this.closed || this.socket !== socket) return;
      this.handshakeRecoveryUsed = false;
      this.emit("connected");
      this.sendHello();
      const pendingPackets = this.pendingPackets;
      this.pendingPackets = [];
      for (const packet of pendingPackets) this.send(packet);
    });
    socket.on("message", raw => {
      if (this.closed || this.socket !== socket) return;
      try {
        const packet = JSON.parse(raw.toString());
        if (packet.type === "error" && packet.code === "HELLO_REQUIRED" && this.recoverHandshake()) return;
        this.settleRoomRequest(packet);
        this.emit("packet", packet);
      } catch { this.emit("error", new Error("Shared capture returned invalid JSON.")); }
    });
    socket.on("error", error => { if (!this.closed && this.socket === socket) this.emit("error", error); });
    socket.on("close", () => {
      if (this.closed || this.socket !== socket) return;
      this.socket = null;
      this.emit("disconnected");
      if (!this.closed) this.scheduleReconnect();
    });
  }

  scheduleReconnect() {
    if (this.closed || this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, this.reconnectMs);
    this.reconnectTimer.unref?.();
  }

  send(packet) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(packet));
    } else if (!this.closed) {
      this.pendingPackets.push(packet);
    }
  }

  requestRoom(input, {captureMode} = {}) {
    if (this.roomRequest) this.roomRequest.reject(new Error("A room change is already in progress."));
    return new Promise((resolve, reject) => {
      const roomInput = String(input || "").trim();
      const packet = {type:"connect-room",input:roomInput,...(captureMode === undefined ? {} : {captureMode})};
      this.roomRequest = { resolve, reject, input: roomInput, packet };
      this.send(packet);
    });
  }

  setCaptureMode(captureMode) { this.send({type:"capture-mode",captureMode}); }

  sendHello() {
    this.send({ type: "hello", clientId: this.clientId });
  }

  recoverHandshake() {
    if (this.handshakeRecoveryUsed) return false;
    this.handshakeRecoveryUsed = true;
    this.sendHello();
    if (this.roomRequest) this.send(this.roomRequest.packet);
    return true;
  }

  settleRoomRequest(packet) {
    if (!this.roomRequest) return;
    if (packet.type === "room") {
      const request = this.roomRequest;
      this.roomRequest = null;
      request.resolve({ room: packet.room || "" });
    }
    if (packet.type === "error") {
      const request = this.roomRequest;
      this.roomRequest = null;
      const error = Object.assign(new Error(packet.message || packet.code || "Unable to connect the live room."), { code: packet.code });
      request.reject(error);
    }
  }

  close() {
    this.closed = true;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.send({ type: "disconnect" });
    this.socket?.close();
    this.socket = null;
    this.pendingPackets = [];
    if (this.roomRequest) this.roomRequest.reject(new Error("The capture service was closed."));
    this.roomRequest = null;
  }
}
