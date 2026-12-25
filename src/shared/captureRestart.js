export function shouldRestartCapture(status, roomId, captureMode) {
  return !status?.running ||
    String(status.roomId || "") !== String(roomId || "") ||
    (captureMode !== undefined && status.mode !== captureMode);
}
