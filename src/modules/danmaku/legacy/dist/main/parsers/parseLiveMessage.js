import { collectDouyinEmojiNames, collectDouyinEmojiSymbols, splitDouyinEmojiContent, stripDouyinEmojiPlaceholders } from "../../shared/douyinEmoji.js";
import { douyinEmojiAssetFromPlaceholder } from "../../shared/douyinEmojiAssets.js";
import { firstString } from "./objectPath.js";
import { parseGift } from "./parseGift.js";
import { parseUser } from "./parseUser.js";
function methodOf(raw) {
    return firstString(raw, ["method", "Method", "payload.method", "common.method", "messageType", "event"], "other");
}
function openEventText(raw) {
    const paths = [
        "content",
        "Content",
        "text",
        "Text",
        "actionDescription",
        "action_description",
        "popStr",
        "pop_str",
        "payload.content",
        "payload.text",
        "payload.actionDescription",
        "parsed.content",
        "parsed.text",
        "data.content",
        "data.text",
        "common.displayText",
        "common.display_text",
        "displayText",
        "display_text",
        "upgradePrivilege.content",
        "upgradePrivilege.description",
        "upgrade_privilege.content",
        "upgrade_privilege.description",
        "payload.upgradePrivilege.content",
        "payload.upgradePrivilege.description"
    ];
    return [...new Set(paths.map((path) => firstString(raw, [path])).filter(Boolean))].join(" ");
}
function isOpenActionText(text) {
    return /开通|续费|订阅|购买|加入|升级|点亮|open|opened|renew|subscribe|subscribed|upgrade/iu.test(text);
}
function isSubscriptionActionText(text) {
    return /开通|续费|订阅|购买|加入|点亮|open|opened|renew|subscribe|subscribed/iu.test(text) &&
        !/等级升级|升级.*(?:特权|粉丝团|灯牌)|(?:特权|粉丝团|灯牌).*升级|level\s*upgrade|upgrade.*(?:privilege|fans?\s*club|badge)/iu.test(text);
}
function isTechnicalEffectText(text) {
    return /\{\\?0:user\}|https?:\/\/|#[0-9a-f]{6}|tplv-obj\.image|subscribe_enter_effect|enter_effect_config|pico_enter_effect/iu.test(text);
}
function isShareSocialMessage(raw) {
    const normalized = methodOf(raw).toLowerCase();
    if (!normalized.includes("social"))
        return false;
    const shareMarker = firstString(raw, [
        "shareType",
        "share_type",
        "shareTarget",
        "share_target",
        "payload.shareType",
        "payload.share_type",
        "payload.shareTarget",
        "payload.share_target",
        "data.shareType",
        "data.share_type",
        "data.shareTarget",
        "data.share_target"
    ]);
    const cleanMarker = shareMarker.trim();
    if (cleanMarker && cleanMarker !== "0")
        return true;
    const socialText = `${openEventText(raw)} ${firstString(raw, [
        "action",
        "payload.action",
        "data.action",
        "common.describe",
        "common.description"
    ])}`;
    return /\u5206\u4eab|\u8f6c\u53d1|share|repost/iu.test(socialText);
}
function openEventGift(raw) {
    const normalized = methodOf(raw).toLowerCase();
    if (!/member|subscribe|vip|fansclub|guard|privilege/iu.test(normalized))
        return undefined;
    const text = openEventText(raw);
    if (isTechnicalEffectText(text))
        return undefined;
    const memberMethod = normalized.includes("subscribe") || normalized.includes("vip");
    const memberText = /会员|月度会员|vip|member|subscribe/iu.test(text);
    if ((memberMethod && (!text || isOpenActionText(text))) || (memberText && isOpenActionText(text))) {
        return {
            content: text || "开通会员",
            giftName: "会员开通",
            giftCount: 1
        };
    }
    const starGuardMethod = normalized.includes("starguard") || normalized.includes("star_guard");
    const starGuardText = /星守护|star[\s_-]*guard/iu.test(text);
    if ((starGuardMethod && (!text || isSubscriptionActionText(text))) ||
        (starGuardText && isSubscriptionActionText(text))) {
        return {
            content: text || "开通星守护",
            giftName: "星守护开通",
            giftCount: 1
        };
    }
    return undefined;
}
function inferType(raw) {
    if (openEventGift(raw))
        return "gift";
    const method = methodOf(raw);
    const normalized = method.toLowerCase();
    switch (normalized) {
        case "webcastchatmessage":
        case "webcastemojichatmessage":
        case "chatmessage":
        case "emojichatmessage":
            return "chat";
        case "webcastgiftmessage":
            return "gift";
        case "webcastlikemessage":
            return "like";
        case "webcastmembermessage":
            return "enter";
        case "webcastsocialmessage":
            return isShareSocialMessage(raw) ? "other" : "follow";
        case "webcastfansclubmessage":
            return "other";
        case "webcastroomuserseqmessage":
        case "webcastroomrankmessage":
        case "webcastroomstatsmessage":
        case "webcastcontrolmessage":
        case "webcastroomdatasyncmessage":
            return "other";
    }
    if (normalized.includes("gift"))
        return "gift";
    if (normalized.includes("like"))
        return "like";
    if (normalized.includes("enter") || normalized.includes("join") || normalized.includes("member")) {
        return "enter";
    }
    if (normalized.includes("follow"))
        return "follow";
    if (normalized.includes("social"))
        return isShareSocialMessage(raw) ? "other" : "follow";
    if (normalized.includes("subscribe") || normalized.includes("vip"))
        return "other";
    if (normalized.includes("guard") ||
        normalized.includes("fansclub") ||
        normalized.includes("privilege")) {
        return "other";
    }
    return "other";
}
function displayContent(raw, type) {
    const openGift = openEventGift(raw);
    if (openGift)
        return openGift.content;
    const explicit = firstString(raw, [
        "content",
        "Content",
        "text",
        "Text",
        "payload.content",
        "payload.text",
        "parsed.content",
        "data.content",
        "common.displayText",
        "common.display_text",
        "displayText",
        "display_text",
        "message",
        "Message"
    ]);
    if (explicit && explicit !== "0:user")
        return explicit;
    if (type === "gift") {
        const gift = parseGift(raw);
        return gift.giftName ? `\u9001\u51fa ${gift.giftName}` : "\u9001\u51fa\u793c\u7269";
    }
    if (type === "like")
        return "\u70b9\u4e86\u4e00\u4e2a\u5927\u5927\u7684\u8d5e~";
    if (type === "enter")
        return "\u8fdb\u5165\u76f4\u64ad\u95f4";
    if (type === "follow")
        return "\u5173\u6ce8\u4e86\u4e3b\u64ad";
    return "";
}
function collectEmojiImages(raw) {
    const urls = new Set();
    const seen = new Set();
    const addUrl = (value) => {
        if (typeof value === "string" && /^https?:\/\//iu.test(value)) {
            urls.add(value);
        }
    };
    const addFirstUrl = (value) => {
        if (!Array.isArray(value))
            return false;
        const firstUrl = value.find((item) => typeof item === "string" && /^https?:\/\//iu.test(item));
        if (firstUrl) {
            urls.add(firstUrl);
            return true;
        }
        return false;
    };
    function visit(value, trail, depth) {
        if (depth > 8 || value === undefined || value === null || seen.has(value))
            return;
        if (typeof value === "object")
            seen.add(value);
        const trailText = trail.join(".").toLowerCase();
        const looksLikeEmoji = trailText.includes("emoji") ||
            trailText.includes("emoticon") ||
            trailText.includes("sticker") ||
            trailText.includes("rtfcontent") ||
            trailText.includes("rtf_content");
        const blockedImage = trailText.includes("avatar") ||
            trailText.includes("badge") ||
            trailText.includes("fansclub") ||
            trailText.includes("fans_club") ||
            trailText.includes("gift") ||
            trailText.includes("medal") ||
            trailText.includes("background");
        if (typeof value === "string") {
            if (looksLikeEmoji && !blockedImage)
                addUrl(value);
            return;
        }
        if (Array.isArray(value)) {
            value.forEach((item, index) => visit(item, [...trail, String(index)], depth + 1));
            return;
        }
        if (value && typeof value === "object") {
            const record = value;
            if (looksLikeEmoji && !blockedImage && (addFirstUrl(record.urlList) || addFirstUrl(record.url_list))) {
                return;
            }
            for (const [key, nested] of Object.entries(value)) {
                visit(nested, [...trail, key], depth + 1);
            }
        }
    }
    visit(raw, [], 0);
    return [...urls].slice(0, 4);
}
function stripEmojiPlaceholders(content, emojiImages, emojiSymbols, emojiNames = []) {
    if (!emojiImages.length && !emojiSymbols.length && !emojiNames.length)
        return content;
    return stripDouyinEmojiPlaceholders(content, emojiImages.length > 0);
}
function contentPartsFromText(rawContent, emojiImageItems) {
    const parts = splitDouyinEmojiContent(rawContent);
    if (!parts.some((part) => part.type === "emoji"))
        return undefined;
    let emojiIndex = 0;
    return parts.map((part) => {
        if (part.type === "text")
            return part;
        if (douyinEmojiAssetFromPlaceholder(part.placeholder)) {
            return {
                type: "emoji",
                src: part.placeholder,
                alt: part.placeholder
            };
        }
        const item = emojiImageItems.find((emoji) => emoji.alt === part.placeholder) ?? emojiImageItems[emojiIndex];
        emojiIndex += 1;
        return {
            type: "emoji",
            src: item?.src ?? part.placeholder,
            alt: item?.alt ?? part.placeholder
        };
    });
}
export function parseLiveMessage(raw) {
    const type = inferType(raw);
    const emojiImages = type === "chat" ? collectEmojiImages(raw) : [];
    const rawContent = displayContent(raw, type);
    const emojiNames = type === "chat" ? collectDouyinEmojiNames(rawContent) : [];
    const emojiImageItems = emojiImages.length
        ? emojiImages.map((src) => ({ src }))
        : emojiNames.map((name) => {
            const alt = `[${name}]`;
            return { src: alt, alt };
        });
    const emojiSymbols = type === "chat" ? collectDouyinEmojiSymbols(rawContent) : [];
    const content = stripEmojiPlaceholders(rawContent, emojiImages, emojiSymbols, emojiNames);
    const contentParts = type === "chat" ? contentPartsFromText(rawContent, emojiImageItems) : undefined;
    const user = parseUser(raw);
    const openGift = type === "gift" ? openEventGift(raw) : undefined;
    const gift = type === "gift" ? { ...parseGift(raw), ...openGift } : {};
    const method = methodOf(raw);
    return {
        id: firstString(raw, [
            "id",
            "Id",
            "msgId",
            "msg_id",
            "common.msgId",
            "common.msg_id",
            "payload.id"
        ]) || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        type,
        rawType: method,
        userId: user.userId,
        douyinId: user.douyinId,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        fanBadgeName: user.fanBadgeName,
        fanBadgeLevel: user.fanBadgeLevel,
        consumeLevel: user.consumeLevel,
        consumeBadgeImageUrl: user.consumeBadgeImageUrl,
        guard: user.guard,
        member: user.member,
        emojiImages,
        emojiImageItems,
        contentParts,
        emojiSymbols,
        content,
        timestamp: Date.now(),
        ...gift
    };
}
