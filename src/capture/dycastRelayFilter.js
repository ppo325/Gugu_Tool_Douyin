export function isRelayableLiveMessage(message, raw) {
  if (!isLiveMessageEvent(message)) return false;
  const rawType = `${message.rawType ?? ""} ${rawMethodOf(raw)}`.toLowerCase();
  if (isTechnicalEffectText(`${message.content ?? ""} ${message.giftName ?? ""}`)) return false;
  if (message.type === "follow") return rawType.includes("social") || rawType.includes("follow");
  if (message.type === "gift") {
    const giftName = message.giftName ?? "";
    return rawType.includes("gift") || Boolean(message.giftId) || Boolean(message.giftImageUrl) || Boolean(giftName);
  }
  return ["chat", "like", "enter", "member", "starGuard", "other"].includes(message.type);
}

function isLiveMessageEvent(value) {
  if (!value || typeof value !== "object") return false;
  return typeof value.id === "string" &&
    typeof value.type === "string" &&
    typeof value.nickname === "string" &&
    typeof value.content === "string" &&
    typeof value.timestamp === "number";
}

function rawMethodOf(raw) {
  if (!raw || typeof raw !== "object") return "";
  const method = raw.method ?? raw.rawType;
  if (typeof method === "string") return method;
  return raw.raw && typeof raw.raw === "object" ? rawMethodOf(raw.raw) : "";
}

function isTechnicalEffectText(text) {
  return /\{\\?0:user\}|https?:\/\/|#[0-9a-f]{6}|tplv-obj\.image|subscribe_enter_effect|enter_effect_config|pico_enter_effect/iu.test(text);
}
