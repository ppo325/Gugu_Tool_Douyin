export function isVisibleLiveMessage(message, config) {
  const type = String(message?.type || "");
  if (!type || type === "other") return false;
  return config?.messages?.[type] !== false;
}
