export function normalizeGiftMessage(message, tracker) {
  if (message?.type !== "gift") return message;
  const batch = {};
  const giftDeltaCount = tracker.calculate(message, undefined, batch);
  return {
    ...message,
    giftDeltaCount,
    ...(batch.id && {giftBatchId: batch.id})
  };
}
