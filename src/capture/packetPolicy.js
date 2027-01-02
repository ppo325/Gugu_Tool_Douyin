import { visibleCaptureError } from './visibleError.js';
import { isLiveSourceDisplayConnected } from './sourceConnection.js';

function session(state, packet) {
  if (packet.type === "status") {
    const status = packet.status || {};
    return {
      ...state,
      connected: isLiveSourceDisplayConnected({ captureConnected: status.connected, captureRunning: status.running, roomId: status.room }),
      captureRunning: Boolean(status.running),
      room: status.room || "",
      owner: status.owner || "",
      clients: status.clients || [],
      error: status.lastError ? visibleCaptureError(status.lastError) : state.error,
      extraInfo: status.extraInfo
    };
  }
  if (packet.type === "room") return { ...state, room: packet.room || "", owner: packet.owner || "", clients: packet.clients || [], connected: packet.room ? state.connected : false, captureRunning: packet.room ? state.captureRunning : false, error: "" };
  if (packet.type === "login") return { ...state,
    login: packet.ok ? "logged-in" : packet.pending ? "waiting" : packet.unknown ? "unconfirmed" : packet.expired ? "expired" : "logged-out",
    loginMessage: packet.message || ""
  };
  if (packet.type === "error" && packet.code !== "HELLO_REQUIRED") return {...state, error:visibleCaptureError(packet.code === "ROOM_CONFLICT" ? `共享采集正在连接直播间 ${packet.roomId}，请先在另一程序取消连接。` : packet.message || packet.code)};
  return state;
}

export const capturePolicy = {
  session,
  likeChannel: 'room-likes',
  advanced: message => message?.total > message?.previousTotal
};
