import { impactDelayMs } from "../overlay/karasubonkThrow.js";
import { giftIncrement } from "../shared/giftConsumption.js";

export function createBonkEvents(gift, settings, batchCount, mode) {
  const value = Math.max(0, Number(gift.giftValue) || 0);
  const count = giftIncrement(gift);
  if (!count) return [];
  const multiplier = Math.max(0, Number(settings.amountHitMultiplier) || 0);
  const fixed = Math.max(1, Math.min(512, Math.trunc(Number(settings.fixedHitCount) || 1)));
  const hits = settings.hitCountMode === 'fixed' ? count * fixed : value * count * multiplier;
  const stackGift = mode === 'bonk-orbit' && gift.type === 'gift';
  const amount = stackGift ? 1 : Math.min(512, Math.max(1, Number.isFinite(hits) ? Math.ceil(hits) : 512));
  const gap = Math.max(0, Number(settings.minimumGapMs) || 0);
  const flightSpeed = Math.max(.1, Math.min(10, Number(settings.flightSpeed) || 1));
  const flightDurationMs = Math.round(Math.max(.25, Number(settings.throwDuration) || 1) * 1000 / flightSpeed);
  const fallSpeed=Math.max(.1,Math.min(10,Number(settings.fallSpeed??settings.flightSpeed)||1));
  const fallDurationMs=Math.round(Math.max(.25,Number(settings.throwDuration)||1)*1000/fallSpeed);
  return Array.from({ length: amount }, (_, index) => ({
    id: `${gift.id || gift.giftId || gift.giftName || "gift"}-${Date.now()}-${index}`,
    image: gift.giftImageUrl,
    giftId:gift.giftId,
    ...(stackGift && { orbitGiftCount: batchCount ?? count, orbitGiftTest: String(gift.id ?? "").startsWith("test-") }),
    giftBatchValue: Math.max(0, Number(gift.giftValue ?? gift.diamondCount) || 0) * (batchCount ?? count),
    sender:{userId:gift.userId,douyinId:gift.douyinId,nickname:gift.nickname,avatarUrl:gift.avatarUrl,giftValue:gift.giftValue},
    giftName: gift.giftName || "礼物",
    weight: impactWeight(value * count),
    scale: Math.max(0.1, Number(settings.giftSize) || 1),
    flightDurationMs,
    fallDurationMs,
    impactDelayMs: impactDelayMs(flightDurationMs),
    delay: index * gap
  }));
}

function impactWeight(totalValue) {
  if (totalValue >= 100) return 1;
  if (totalValue >= 10) return 0.6;
  return 0.2;
}
