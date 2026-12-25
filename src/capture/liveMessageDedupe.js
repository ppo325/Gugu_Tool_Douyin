export function liveMessageDedupeKey(message) {
  if (message.type === "follow") {
    const viewer = String(message.userId || message.nickname || "unknown").trim();
    return `follow:${viewer}`;
  }
  return `id:${message.type}:${message.id}`;
}
