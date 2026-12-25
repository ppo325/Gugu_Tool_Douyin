export function isRoomConflict(currentRoomId, candidateRoomId) {
  return Boolean(currentRoomId && candidateRoomId && currentRoomId !== candidateRoomId);
}

export function createPublicLiveStatus({ roomId = "", connected = false, login = "unknown", error = "" } = {}) {
  return { roomId, connected: Boolean(connected), login, error };
}
