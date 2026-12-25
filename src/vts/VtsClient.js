import WebSocket from "ws";
import { KarasubonkImpactController } from "./KarasubonkImpact.js";
import { normalizeVtsUrl } from "./vtsUrl.js";
import { nextRetryDelay } from "../shared/retryBackoff.js";

const API_NAME = "VTubeStudioPublicAPI";
const API_VERSION = "1.0";

export class VtsClient {
  constructor({ onState = () => {}, onToken = () => {}, pluginIcon = "", createSocket = url => new WebSocket(url) } = {}) {
    this.stateListener = onState;
    this.onToken = onToken;
    this.pluginIcon = pluginIcon;
    this.socket = undefined;
    this.settings = undefined;
    this.requestNo = 0;
    this.stopped = false;
    this.parameterRanges = {};
    this.impactController = new KarasubonkImpactController({
      send: frame => this.send("InjectParameterDataRequest", frame),
      returnSpeed: .05
    });
    this.createSocket = createSocket;
    this.connectionGeneration = 0;
    this.reconnectTimer = undefined;
    this.reconnectAttempt = 0;
    this.freshTokenRequested = false;
    this.pendingRequests = new Map();
  }

  start(settings) {
    this.stopped = false;
    this.updateConfig(settings);
  }

  updateConfig(settings = {}) {
    const next = { ...settings, url: normalizeVtsUrl(settings.url) };
    const current = this.settings;
    if (current && current.url !== next.url) {
      next.token = "";
      this.onToken("");
    }
    this.settings = next;
    this.impactController.setReturnSpeed(next.impact?.returnSpeed);
    if (current?.url === next.url && current?.token === next.token) return;
    this.connect(next.url);
  }

  stop() {
    this.stopped = true;
    this.rejectPendingRequests('VTube Studio 连接已关闭');
    this.connectionGeneration += 1;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
    this.reconnectAttempt = 0;
    const socket = this.socket;
    this.socket = undefined;
    this.stopImpact();
    socket?.close();
  }

  impact(direction, angle, weight, parameterConfig) {
    if (!this.isAuthorized()) return false;
    return this.impactController.add({
      direction,
      angle,
      weight,
      impact: this.settings?.impact,
      ranges: this.parameterRanges,
      parameterConfig
    });
  }

  connect(url) {
    const generation = ++this.connectionGeneration;
    this.rejectPendingRequests('VTube Studio 连接已断开，正在重新连接');
    const previous = this.socket;
    this.socket = undefined;
    this.stopImpact();
    this.parameterRanges = {};
    previous?.close();
    this.setState({ status: "connecting" });
    let socket;
    try {
      socket = this.createSocket(url);
    } catch (error) {
      this.setState({ status: "disconnected" });
      this.scheduleReconnect(url, generation);
      return;
    }
    this.socket = socket;
    socket.once("open", () => {
      if (this.socket !== socket || this.stopped || generation !== this.connectionGeneration) return;
      this.reconnectAttempt = 0;
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = undefined;
      this.setState({ status: "authorizing" });
      this.freshTokenRequested = false;
      const token = String(this.settings?.token || "").trim();
      this.send(token ? "AuthenticationRequest" : "AuthenticationTokenRequest", this.identity(token));
    });
    socket.on("message", data => this.receive(socket, data));
    socket.once("error", () => this.reportDisconnected(socket, generation));
    socket.once("close", () => this.reportDisconnected(socket, generation));
  }

  receive(socket, raw) {
    if (this.socket !== socket) return;
    let message;
    try { message = JSON.parse(raw.toString()); } catch { return; }
    // Event frames can carry the subscription request ID. They never settle a request.
    if (message.messageType === 'ModelClickedEvent') { this.onModelClick?.(message.data); return; }
    if (message.messageType === 'ItemEvent') return;
    const pending = this.pendingRequests.get(message.requestID);
    if (pending) {
      this.pendingRequests.delete(message.requestID);
      clearTimeout(pending.timer);
      if (message.messageType === 'APIError') pending.reject(Object.assign(new Error(String(message.data?.message || 'VTS 请求失败')), {code: message.data?.errorID}));
      else pending.resolve(message.data || {});
      return;
    }
    // A timed-out item operation may reply later; it cannot revoke shared auth.
    if(String(message.requestID||'').startsWith('gugu-request-'))return;
    if (this.impactController.onResponse(message.requestID)) return;
    if (message.messageType === "APIError") {
      this.setState({ status: "error", message: String(message.data?.message || "VTube Studio rejected the request.") });
      return;
    }
    if (message.messageType === "AuthenticationTokenResponse") {
      const token = String(message.data?.authenticationToken || "").trim();
      if (!token) return this.setState({ status: "unauthorized" });
      this.settings = { ...this.settings, token };
      this.onToken(token);
      this.setState({ status: "authorizing" });
      this.send("AuthenticationRequest", this.identity(token));
      return;
    }
    if (message.messageType === "AuthenticationResponse") {
      const authenticated = Boolean(message.data?.authenticated);
      if (authenticated) {
        this.setState({ status: "connected" });
        this.send("InputParameterListRequest", {});
        return;
      }
      const hasSavedToken = Boolean(String(this.settings?.token || "").trim());
      if (hasSavedToken && !this.freshTokenRequested) {
        this.freshTokenRequested = true;
        this.settings = { ...this.settings, token: "" };
        this.onToken("");
        this.setState({ status: "authorizing", message: "VTube Studio 令牌已失效，正在重新申请连接。" });
        this.send("AuthenticationTokenRequest", this.identity());
      } else {
        this.setState({ status: "unauthorized" });
      }
      return;
    }
    if (message.messageType === "InputParameterListResponse") this.parameterRanges = parameterRanges(message.data);
  }

  reportDisconnected(socket, generation) {
    if (this.socket !== socket || generation !== this.connectionGeneration) return;
    this.rejectPendingRequests('VTube Studio 连接已断开');
    this.socket = undefined;
    this.stopImpact();
    if (!this.stopped) {
      this.setState({ status: "disconnected" });
      this.scheduleReconnect(this.settings?.url, generation);
    }
  }

  scheduleReconnect(url, generation) {
    if (this.stopped || !url || generation !== this.connectionGeneration || this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      if (this.stopped || generation !== this.connectionGeneration || this.settings?.url !== url) return;
      this.connect(url);
    }, nextRetryDelay(this.reconnectAttempt++));
  }

  isAuthorized() { return this.socket?.readyState === WebSocket.OPEN && this.lastStatus === "connected"; }

  stopImpact() {
    this.impactController.stop();
  }

  request(messageType, data = {}, {timeoutMs = 10000} = {}) {
    if (!this.isAuthorized()) return Promise.reject(new Error('VTube Studio 尚未连接或授权'));
    const requestID = `gugu-request-${++this.requestNo}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pendingRequests.delete(requestID);
        reject(new Error(`VTS 请求超时：${messageType}`));
      }, Math.max(20, Math.min(180000, Number(timeoutMs) || 10000)));
      this.pendingRequests.set(requestID, {resolve, reject, timer});
      try {
        this.socket.send(JSON.stringify({apiName: API_NAME, apiVersion: API_VERSION, requestID, messageType, data}));
      } catch (error) {
        clearTimeout(timer);
        this.pendingRequests.delete(requestID);
        reject(error);
      }
    });
  }

  rejectPendingRequests(message) {
    for (const pending of this.pendingRequests.values()) {
      clearTimeout(pending.timer);
      pending.reject(new Error(message));
    }
    this.pendingRequests.clear();
  }

  send(messageType, data) {
    if (this.socket?.readyState !== WebSocket.OPEN) return undefined;
    const requestID = `gugu-zazale-${++this.requestNo}`;
    this.socket.send(JSON.stringify({ apiName: API_NAME, apiVersion: API_VERSION, requestID, messageType, data }));
    return requestID;
  }

  identity(authenticationToken) {
    return {
      pluginName: "咕咕的砸砸乐",
      pluginDeveloper: "Oni_Soup",
      pluginIcon: this.pluginIcon,
      ...(authenticationToken ? { authenticationToken } : {})
    };
  }

  setState(update) {
    this.lastStatus = update.status;
    this.stateListener(update);
  }
}

function parameterRanges(data = {}) {
  return [...(data.defaultParameters || []), ...(data.customParameters || [])].reduce((ranges, parameter) => {
    const id = String(parameter?.name || parameter?.parameterName || parameter?.id || "").trim();
    if (!id) return ranges;
    const min = Number(parameter?.min);
    const max = Number(parameter?.max);
    if (Number.isFinite(min) && Number.isFinite(max)) ranges[id] = { min, max };
    return ranges;
  }, {});
}
