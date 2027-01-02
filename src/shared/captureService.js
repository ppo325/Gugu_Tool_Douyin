import { EventEmitter } from "node:events";
import WebSocket, { WebSocketServer } from "ws";
import { CaptureManager, normalizeCaptureMode } from "../capture/liveSocketClient.js";
import { DouyinPageCapture } from "../capture/DouyinPageCapture.js";
import { getDouyinLikeGuestSession } from "../capture/douyinPageSession.js";
import { GiftIconLibrary } from "../capture/giftIconLibrary.js";
import { resolveDouyinRoomId } from "../capture/resolveDouyinRoom.js";
import { launchDouyinBrowserLogin, checkCurrentDouyinBrowserLogin, onDouyinLoginChange, switchDouyinBrowserAccount } from "../capture/douyinBrowserLogin.js";
import { acquireRoom, releaseRoom } from "./roomLease.js";
import { shouldRestartCapture } from "./captureRestart.js";
import { SHARED_CAPTURE_PORT } from "./captureClient.js";
import { waitForServerListening } from "./serverLifecycle.js";
import { createTestMessage, testHeartMessage } from "./testGiftMessage.js";
import { SerialTaskQueue } from "./serialTaskQueue.js";

export { SHARED_CAPTURE_PORT };

export class SharedCaptureService extends EventEmitter {
  constructor({ port = SHARED_CAPTURE_PORT, captureMode = "official-page", wantsFans = () => false } = {}) {
    super();
    this.port = port;
    this.wantsFans = wantsFans;
    this.clients = new Map();
    this.lease = null;
    this.capture = null;
    this.wss = null;
    this.roomQueue = new SerialTaskQueue();
    this.roomGeneration = 0;
    this.captureMode = normalizeCaptureMode(captureMode);
  }

  async start() {
    if (this.wss) return this;
    this.roomQueue = new SerialTaskQueue();
    this.roomGeneration += 1;
    const likeCaptureClient = new DouyinPageCapture({sessionFactory:getDouyinLikeGuestSession, likesOnly:true});
    this.capture = new CaptureManager(new GiftIconLibrary(), {likeCaptureClient,pageCaptureClient:new DouyinPageCapture({wantsFans:this.wantsFans})});
    this.capture.on("message", message => this.broadcast({ type: "message", message }));
    this.capture.on("metric", message => this.broadcast({ type: "metric", message }));
    this.capture.on("room-likes", message => this.broadcast({ type: "room-likes", message }));
    this.capture.on("status", status => this.broadcast({ type: "status", status: this.publicStatus(status) }));
    this.wss = new WebSocketServer({ host: "localhost", port: this.port });
    this.wss.on("connection", socket => this.attach(socket));
    await waitForServerListening(this.wss);
    this.unsubscribeLogin = onDouyinLoginChange(result => this.broadcast({type: "login", ...result}));
    const address = this.wss.address();
    if (address && typeof address !== "string") this.port = address.port;
    return this;
  }

  async stop() {
    this.unsubscribeLogin?.();
    this.unsubscribeLogin = undefined;
    this.roomGeneration += 1;
    this.roomQueue.close();
    const capture = this.capture;
    const wss = this.wss;
    for (const socket of this.clients.keys()) socket.close();
    this.clients.clear();
    this.wss = null;
    this.capture = null;
    await closeServer(wss);
    await capture?.stop();
  }

  attach(socket) {
    socket.on("message", raw => void this.handle(socket, raw.toString()));
    socket.on("close", () => this.detach(socket));
    this.send(socket, { type: "status", status: this.publicStatus(this.capture?.getStatus() || idleStatus()) });
  }

  async handle(socket, raw) {
    let packet;
    try { packet = JSON.parse(raw); } catch { return this.send(socket, { type: "error", code: "BAD_PACKET" }); }
    if (packet.type === "hello") {
      const clientId = String(packet.clientId || "").trim();
      if (!clientId) return this.send(socket, { type: "error", code: "CLIENT_REQUIRED" });
      this.clients.set(socket, clientId);
      return this.send(socket, { type: "status", status: this.publicStatus(this.capture?.getStatus() || idleStatus()) });
    }
    const clientId = this.clients.get(socket);
    if (!clientId) return this.send(socket, { type: "error", code: "HELLO_REQUIRED" });
    if (packet.type === "connect-room") return this.connectRoom(socket, clientId, packet.input, packet.captureMode);
    if (packet.type === "capture-mode") {
      try { await this.setCaptureMode(packet.captureMode); }
      catch { return this.send(socket, {type:"error",code:"CAPTURE_MODE_FAILED",message:"切换采集线路失败，请重试"}); }
      return this.send(socket, {type:"capture-mode",captureMode:this.captureMode});
    }
    if (packet.type === "disconnect") return this.roomQueue.enqueue(() => this.disconnectClientNow(clientId));
    if (packet.type === "login") return this.send(socket, { type: "login", ...(await launchDouyinBrowserLogin()) });
    if (packet.type === "login-status") return this.send(socket, { type: "login", ...(await checkCurrentDouyinBrowserLogin()) });
    if (packet.type === "test") {
      try {
        const message = packet.eventType ? createTestMessage(packet.eventType, packet.gift) : testHeartMessage(packet.count);
        if (message.type === "like") {
          this.broadcast({type:"metric",message});
          this.broadcast({type:"room-likes",message:{type:"room-likes",id:message.id,previousTotal:0,total:message.likeCount}});
        }
        return this.broadcast({ type: "message", message });
      } catch (error) { return this.send(socket, { type: "error", code: "BAD_TEST_TYPE", message: error.message }); }
    }
    return this.send(socket, { type: "error", code: "UNKNOWN_COMMAND" });
  }

  async connectRoom(socket, clientId, input, captureMode) {
    return this.roomQueue.enqueue(() => this.connectRoomNow(socket, clientId, input, captureMode));
  }

  async connectRoomNow(socket, clientId, input, captureMode) {
    if (this.accountSwitchPromise) return this.send(socket, {type: "error", code: "ACCOUNT_SWITCHING", message: "正在切换账号，请完成后再连接直播间"});
    const generation = this.roomGeneration;
    try {
      const resolved = await resolveDouyinRoomId(String(input || ""));
      if (generation !== this.roomGeneration) return;
      const acquired = acquireRoom(this.lease, clientId, resolved.roomId);
      if (!acquired.ok) return this.send(socket, { type: "error", ...acquired });
      this.lease = acquired.lease;
      const selectedMode = captureMode === undefined ? this.captureMode : normalizeCaptureMode(captureMode);
      const status = this.capture?.getStatus() || idleStatus();
      this.captureMode = selectedMode;
      if (shouldRestartCapture(status, resolved.roomId, selectedMode)) {
        await this.capture?.start(this.captureConfig(resolved.roomId));
      } else if (["account-conflict", "verification", "error"].includes(status.extraInfo?.state)) {
        await this.capture.retryExtraInfo(this.captureConfig(resolved.roomId));
      }
      if (generation !== this.roomGeneration) return;
      this.broadcast({ type: "room", room: this.lease.roomId, owner: this.lease.owner, clients: this.lease.clients });
    } catch (error) {
      this.send(socket, { type: "error", code: "CONNECT_FAILED", message: error instanceof Error ? error.message : String(error) });
    }
  }

  captureConfig(roomId) {
    return {roomId,captureMode:this.captureMode,messages:{chat:true,gift:true,starGuard:true,member:true,like:true,enter:true,follow:true,other:true}};
  }

  setCaptureMode(captureMode) {
    const selectedMode = normalizeCaptureMode(captureMode);
    return this.roomQueue.enqueue(async () => {
      if (this.captureMode === selectedMode) return this.captureMode;
      this.captureMode = selectedMode;
      if (this.lease && !this.accountSwitchPromise) await this.capture?.start(this.captureConfig(this.lease.roomId));
      this.broadcast({type:"status",status:this.publicStatus(this.capture?.getStatus() || idleStatus())});
      return this.captureMode;
    });
  }

  disconnectClient(clientId) {
    return this.roomQueue.enqueue(() => this.disconnectClientNow(clientId));
  }

  switchAccount() {
    if (this.accountSwitchPromise) return this.accountSwitchPromise;
    this.roomGeneration++;
    this.accountSwitchPromise = this.roomQueue.enqueue(async () => {
      await this.capture?.stop();
      this.lease = null;
      this.broadcast({type: "room", room: "", owner: "", clients: []});
      this.broadcast({type: "login", ok: false, pending: true, message: "正在清理原账号登录状态"});
      try {
        const result = await switchDouyinBrowserAccount();
        this.broadcast({type: "login", ...result});
        return result;
      } catch (error) {
        this.broadcast({type: "login", ok: false, message: "切换账号失败，请重试"});
        throw error;
      }
    }).finally(() => { this.accountSwitchPromise = undefined; });
    return this.accountSwitchPromise;
  }

  async disconnectClientNow(clientId) {
    this.lease = releaseRoom(this.lease, clientId);
    if (!this.lease) await this.capture?.stop();
    this.broadcast({ type: "room", room: this.lease?.roomId || "", owner: this.lease?.owner || "", clients: this.lease?.clients || [] });
  }

  detach(socket) {
    const clientId = this.clients.get(socket);
    this.clients.delete(socket);
    if (clientId) this.disconnectClient(clientId);
  }

  publicStatus(status) {
    return { ...status, captureMode:this.captureMode, room: this.lease?.roomId || "", owner: this.lease?.owner || "", clients: this.lease?.clients || [] };
  }

  broadcast(packet) {
    if (!this.clients.size) {
      this.emit("packet", packet);
      return;
    }
    const text = JSON.stringify(packet);
    for (const socket of this.clients.keys()) if (socket.readyState === WebSocket.OPEN) socket.send(text);
    this.emit("packet", packet);
  }

  send(socket, packet) {
    if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(packet));
  }
}

function idleStatus() { return { running: false, mode: "idle", roomId: "", socketUrl: "", connected: false }; }

function closeServer(server) {
  if (!server) return Promise.resolve();
  return new Promise(resolve => {
    try { server.close(() => resolve()); }
    catch { resolve(); }
  });
}
