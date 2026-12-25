export function visibleCaptureError(error) {
  const message = String(error || "");
  return message.includes("普通弹幕桥接器") ? "" : message;
}
