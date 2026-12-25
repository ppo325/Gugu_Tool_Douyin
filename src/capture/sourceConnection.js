export function isLiveSourceConnected({ captureConnected = false } = {}) {
  return Boolean(captureConnected);
}

// A running capture keeps the same room session while its local socket reconnects.
// Keep the output live during that transient state; an explicit stop clears running.
export function isLiveSourceDisplayConnected({ captureConnected = false, captureRunning = false, roomId = "" } = {}) {
  return Boolean(captureConnected || (captureRunning && String(roomId).trim()));
}
