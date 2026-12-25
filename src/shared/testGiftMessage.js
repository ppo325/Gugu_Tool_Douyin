import { randomUUID } from "node:crypto";

const testContent = {
  chat: "这是一条测试信息",
  gift: "送出了一个测试礼物",
  enter: "进入了直播间",
  like: "点了一个大大的赞",
  follow: "关注了一个小可爱"
};

export function createTestMessage(type, gift = {}) {
  if (typeof type !== "string" || !Object.hasOwn(testContent, type)) throw new Error("无效的测试类型");
  return {
    type, id: `test-${randomUUID()}`, userId: "gugu-test-user", nickname: "咕咕大王",
    content: testContent[type], timestamp: Date.now(),
    ...(type === "gift" && {
      giftId: String(gift?.id || "douyin-heart"), giftName: String(gift?.name || "测试礼物"),
      giftCount: 1, giftDeltaCount: 1, giftValue: Number(gift?.diamondCount) > 0 ? Number(gift.diamondCount) : 1,
      giftImageUrl: String(gift?.icon || "/assets/heart.png")
    }),
    ...(type === "like" && { likeCount: 1 })
  };
}

export function testHeartMessage(count) {
  const giftCount = Math.max(1, Math.min(999, Math.round(Number(count) || 1)));
  return { type: "gift", id: `test-heart-${Date.now()}`, nickname: "测试礼物", content: "赠送小心心", giftId: "douyin-heart", giftName: "小心心", giftCount, giftValue: 1, giftImageUrl: "/assets/heart.png", timestamp: Date.now() };
}
