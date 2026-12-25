export function shouldUpdateRoomInput({ isFocused, hasPendingRequest }) {
  return !isFocused && !hasPendingRequest;
}

export function roomInputForSave(value) {
  return String(value || "").trim();
}
