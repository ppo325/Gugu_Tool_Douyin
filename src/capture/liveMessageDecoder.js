import {isMemberUser} from '../parsers/userMembership.js';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import { decodePushFrame, decodeResponse, decodeGiftMessage, decodeChatMessage, decodeEmojiChatMessage, decodeMemberMessage, decodeFansclubMessage, decodeLikeMessage, decodeSocialMessage } from './douyinProtocol.js';
import {collectDouyinEmojiSymbols,splitDouyinEmojiContent,stripDouyinEmojiPlaceholders} from '../shared/douyinEmoji.js';
import {isCompositeEmoji, isDouyinFusionEmoji, memberEmojiCategory} from '../modules/danmaku/legacy/dist/renderer/assets/emojiClassification.js';
let fallbackMessageSequence = 0;
function nextRelayMessageId(message, ordinal = 0, responseCursor = "", frameSequence = "", frameLogId = "") {
  // Message.offset is the stream-level identity. It stays stable when a
  // response is replayed, while msgId/cursor/payload can be reused by rapid
  // single-gift bursts.
  const offset = normalizeIdentifier(message?.offset);
  if (offset && offset !== "0") return `offset-${offset}`;

  // If an older response omits offset, use the push frame identity plus the
  // position in that frame. This preserves real repeated gifts while still
  // filtering an exact frame replay.
  const sequence = normalizeIdentifier(frameSequence);
  const logId = normalizeIdentifier(frameLogId);
  const frameId = sequence || logId ? `${sequence}-${logId}` : "";
  if (frameId) {
    const upstreamId = normalizeIdentifier(message?.msgId);
    return `frame-${frameId}-${ordinal}-${upstreamId || messagePayloadFingerprint(message?.payload)}`;
  }

  // Last-resort upstream identity for old servers that provide neither
  // offset nor a frame id.
  const upstreamId = normalizeIdentifier(message?.msgId);
  if (upstreamId && upstreamId !== "0") return `msg-${upstreamId}`;
  fallbackMessageSequence += 1;
  return `${Date.now()}-${fallbackMessageSequence}`;
}
function messagePayloadFingerprint(payload) {
  const bytes = payload instanceof Uint8Array ? payload : new Uint8Array(payload || []);
  let hash = 2166136261;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
  return (hash >>> 0).toString(16);
}
function parseKnownMessage(method, payload, id, currentLiveInfo = {}) {
  try {
    if (method === "WebcastGiftMessage") return giftToLiveMessage(decodeGiftMessage(payload), id, currentLiveInfo);
    if (method === "WebcastChatMessage") {
      const message = decodeChatMessage(payload);
      return chatToLiveMessage(message, method, id);
    }
    if (method === "WebcastEmojiChatMessage") {
      const message = decodeEmojiChatMessage(payload);
      const event = userMessage("chat", method, id, message.user, "", {}, message.publicAreaCommon?.userLabel);
      const rich = richEmojiContent(message.emojiContent, "", message) ??
        plainEmojiContent(textToPlain(message.emojiContent));
      return { ...event, ...rich };
    }
    if (method === "WebcastMemberMessage") {
      const message = decodeMemberMessage(payload);
      const openMessage = memberOpenToLiveMessage(message, method, id);
      if (openMessage) return openMessage;
      return userMessage("enter", method, id, message.user, "\u8FDB\u5165\u76F4\u64AD\u95F4");
    }
    if (method === "WebcastFansclubMessage") {
      return fansclubOpenToLiveMessage(decodeFansclubMessage(payload), method, id);
    }
    if (method === "WebcastLikeMessage") {
      const message = decodeLikeMessage(payload);
      const user = message.user;
      const userId = [user?.id, user?.secUid, publicDouyinId(user)].map(normalizeIdentifier)
        .find(value => value && value !== "0");
      const viewer = userId && !user?.isAnonymous;
      return userMessage("like", method, id, message.user, "\u70B9\u4E86\u4E00\u4E2A\u5927\u5927\u7684\u8D5E~", {
        userId: viewer ? userId : undefined,
        nickname: viewer ? realUserName(user) || publicDouyinId(user) || "" : "",
        likeBatchId: stableIdentifier(message.common?.msgId),
        likeLiveRoomId: stableIdentifier(currentLiveInfo.roomId) ?? stableIdentifier(message.common?.roomId),
        likeAttribution: viewer ? "viewer" : "room",
        likeCount: Math.max(0, Math.floor(Number(message.count) || 0)),
        likeTotalCount: message.total === undefined ? undefined : Number(message.total)
      });
    }
    if (method === "WebcastSocialMessage") {
      const message = decodeSocialMessage(payload);
      if (isShareSocialMessage(message) && !isFollowSocialMessage(message)) return void 0;
      return userMessage("follow", method, id, message.user, "\u5173\u6CE8\u4E86\u4E3B\u64AD");
    }
  } catch {
    return void 0;
  }
  return void 0;
}
function userIdentity(user, publicBadge) {
  const text = collectStrings(user).join(" ");
  return {
    member: isMemberUser(user, publicBadge),
    guard: /starGuard|star_guard|guard|\u661f\u5b88\u62a4/iu.test(text)
  };
}
function userTemplateId(user, nickname) {
  return user?.displayId || user?.uniqueId || user?.shortId || user?.id || user?.secUid || nickname;
}
function publicDouyinId(user) {
  const value = user?.displayId || user?.display_id || user?.uniqueId || user?.unique_id;
  return value === undefined || value === null || String(value).trim() === "" ? undefined : String(value).trim();
}
function userMessage(type, rawType, id, user, content, extras = {}, publicBadge) {
  const nickname = userName(user);
  const identity = userIdentity(user, publicBadge);
  return {
    id,
    type,
    rawType,
    userId: user?.id || user?.secUid || nickname,
    stableViewerId: user?.id || user?.secUid || publicDouyinId(user),
    douyinId: publicDouyinId(user),
    nickname,
    avatarUrl: user?.avatarThumb?.urlList?.[0],
    fanBadgeName: user?.fansClub?.data?.clubName,
    fanBadgeLevel: user?.fansClub?.data?.level,
    consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
    consumeBadgeImageUrl: consumeBadgeImage(user),
    member: identity.member,
    guard: identity.guard,
    content,
    timestamp: Date.now(),
    ...extras
  };
}
function chatToLiveMessage(message, rawType, id) {
  const rich = richEmojiContent(message.rtfContentV2, message.content) ??
    richEmojiContent(message.rtfContent, message.content) ??
    plainEmojiContent(message.content || textToPlain(message.rtfContentV2) || textToPlain(message.rtfContent));
  return userMessage("chat", rawType, id, message.user, rich.content, rich, message.publicAreaCommon?.userLabel);
}
function giftToLiveMessage(message, id, liveInfo) {
  if (!isGiftForCurrentAnchor(message, liveInfo)) return void 0;
  const user = message.user;
  const gift = message.gift;
  const giftName = gift?.name || gift?.describe || "\u793C\u7269";
  // Batch quantity may live in count/comboCount while repeatCount is still 1.
  // They describe the same gift sequence: take its largest valid quantity,
  // never multiply them or use room/account totals as per-message quantities.
  const quantities = [message.repeatCount, message.comboCount, message.count].map(Number)
    .filter(value => Number.isSafeInteger(value) && value > 0);
  const count = Math.max(1, ...quantities);
  const nickname = realUserName(user);
  if (!nickname) return void 0;
  const consumeBadgeUrl = consumeBadgeImage(user);
  const giftImageUrl = usableGiftImageUrl(gift?.image?.urlList?.[0] || gift?.icon?.urlList?.[0], consumeBadgeUrl);
  const identity = userIdentity(user);
  // The relay id identifies the actual transport frame. The decoded Common.msgId
  // is not guaranteed to be unique for rapid single gifts, so it must not replace
  // the frame identity used by downstream deduplication.
  const eventId = normalizeIdentifier(id) || normalizeIdentifier(message.common?.msgId);
  const comboId = normalizeIdentifier(message.groupId);
  // Combo gifts may omit numeric zero on the wire. Only infer an active
  // lifecycle for combo-capable gifts; ordinary gifts remain independent.
  const repeatEnd = message.repeatEnd ?? (gift?.combo === true ? 0 : void 0);
  return {
    id: eventId || comboId || id,
    type: "gift",
    rawType: "WebcastGiftMessage",
    roomId: normalizeIdentifier(message.common?.roomId || liveInfo?.roomId) || void 0,
    userId: userTemplateId(user, nickname),
    stableViewerId: user?.id || user?.secUid || publicDouyinId(user),
    douyinId: publicDouyinId(user),
    nickname,
    avatarUrl: user?.avatarThumb?.urlList?.[0],
    fanBadgeName: user?.fansClub?.data?.clubName,
    fanBadgeLevel: user?.fansClub?.data?.level,
    consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
    consumeBadgeImageUrl: consumeBadgeUrl,
    member: identity.member,
    guard: identity.guard,
    content: `${nickname} \u9001\u51FA ${giftName} x${count}`,
    giftId: gift?.id || message.giftId,
    giftName,
    giftCount: count,
    giftValue: gift?.diamondCount,
    giftImageUrl,
    giftEventId: eventId || void 0,
    giftComboId: comboId || void 0,
    giftRepeatEnd: repeatEnd === void 0 ? void 0 : Number(repeatEnd) !== 0,
    timestamp: Date.now()
  };
}
function isGiftForCurrentAnchor(message, liveInfo) {
  const liveRoomId = normalizeIdentifier(liveInfo?.roomId);
  const messageRoomId = normalizeIdentifier(message.common?.roomId);
  if (liveRoomId && messageRoomId && liveRoomId !== messageRoomId) return false;
  return true;
}
function isShareSocialMessage(message) {
  const shareType = normalizeIdentifier(message.shareType);
  if (shareType && shareType !== "0") return true;
  if (message.shareTarget?.trim()) return true;
  return /\u5206\u4eab|\u8f6c\u53d1|share|repost/iu.test(collectStrings(message).join(" "));
}
function isFollowSocialMessage(message) {
  const followCount = normalizeIdentifier(message.followCount);
  return Boolean(followCount && followCount !== "0");
}
function stableIdentifier(value) {
  const id = normalizeIdentifier(value);
  return id && id !== "0" ? id : undefined;
}
function normalizeIdentifier(value) {
  return value === void 0 || value === null ? "" : String(value).trim();
}
function memberOpenToLiveMessage(message, rawType, id) {
  const text = joinTextValues(
    message.actionDescription,
    message.popStr,
    textToPlain(message.anchorDisplayText)
  );
  if (isTechnicalEffectText(text)) return void 0;
  if (!/会员|月度会员|vip|member|subscribe/iu.test(text) || !isOpenActionText(text)) return void 0;
  return openGiftMessage(rawType, id, message.user, text || "\u5F00\u901A\u4F1A\u5458", "\u4F1A\u5458\u5F00\u901A");
}
function fansclubOpenToLiveMessage(message, rawType, id) {
  const text = joinTextValues(
    message.content,
    message.upgradePrivilege?.content,
    message.upgradePrivilege?.description
  );
  if (isTechnicalEffectText(text)) return void 0;
  const isStarGuard = /星守护|star[\s_-]*guard/iu.test(text) && isSubscriptionActionText(text);
  if (!isStarGuard) return void 0;
  return openGiftMessage(rawType, id, message.user, text || "\u5F00\u901A\u661F\u5B88\u62A4", "\u661F\u5B88\u62A4\u5F00\u901A");
}
function openGiftMessage(rawType, id, user, content, giftName) {
  const nickname = realUserName(user);
  if (!nickname) return void 0;
  const identity = userIdentity(user);
  return {
    id,
    type: "gift",
    rawType,
    userId: userTemplateId(user, nickname),
    stableViewerId: user?.id || user?.secUid || publicDouyinId(user),
    douyinId: publicDouyinId(user),
    nickname,
    avatarUrl: user?.avatarThumb?.urlList?.[0],
    fanBadgeName: user?.fansClub?.data?.clubName,
    fanBadgeLevel: user?.fansClub?.data?.level,
    consumeLevel: Number(user?.consumeDiamondLevel || user?.payGrade?.level || 0) || void 0,
    consumeBadgeImageUrl: consumeBadgeImage(user),
    member: identity.member || giftName === "\u4F1A\u5458\u5F00\u901A",
    guard: identity.guard || giftName === "\u661F\u5B88\u62A4\u5F00\u901A",
    content,
    giftName,
    giftCount: 1,
    timestamp: Date.now()
  };
}
function isOpenActionText(text) {
  return /开通|续费|订阅|购买|加入|升级|点亮|open|opened|renew|subscribe|subscribed|upgrade/iu.test(text);
}
function isSubscriptionActionText(text) {
  return /开通|续费|订阅|购买|加入|点亮|open|opened|renew|subscribe|subscribed/iu.test(text) &&
    !/等级升级|升级.*(?:特权|粉丝团|灯牌)|(?:特权|粉丝团|灯牌).*升级|level\s*upgrade|upgrade.*(?:privilege|fans?\s*club|badge)/iu.test(text);
}
function isTechnicalEffectText(text) {
  return /\{\\?0:user\}|https?:\/\/|#[0-9a-f]{6}|tplv-obj\.image|subscribe_enter_effect|enter_effect_config|pico_enter_effect/iu.test(
    text
  );
}
function joinTextValues(...values) {
  return values.map((value) => value?.trim()).filter(Boolean).join(" ");
}
function textToPlain(text) {
  if (!text) return "";
  return joinTextValues(
    text.defaultPattern,
    ...(text.pieces ?? []).map(
      (piece) => joinTextValues(
        piece.stringValue,
        piece.patternRefValue?.defaultPattern,
        piece.userValue?.user?.nickname,
        piece.userValue?.user?.desensitizedNickname
      )
    )
  );
}
function isBracketedImageLabel(value) {
  const input = value.trim();
  if (!input || !/^[［\[]/u.test(input)) return false;
  let depth = 0;
  for (const char of input) {
    if (char === '[' || char === '［') depth++;
    else if (char === ']' || char === '］') {
      if (--depth < 0) return false;
    } else if (!depth && char.trim()) return false;
  }
  return depth === 0;
}

// Dedicated stickers sometimes omit pack labels. Never infer their size from sender badges.
function dedicatedStickerCategory(message, sources, labels) {
  const context = [message.emojiContent?.defaultPattern, message.defaultContent, ...labels].filter(Boolean);
  if (context.some(value => /嘉年华|合成表情|组合表情|融合表情/u.test(value))) return;
  const pack = context.map(alt => memberEmojiCategory({alt})).find(Boolean);
  if (pack) return pack;
  if (labels.some(label => label && !['表情','[表情]','［表情］'].includes(label.trim()))) return;
  if (context.some(value => /[一-龥]/u.test(value.replaceAll('表情','')))) return;
  if (sources.some(value => /^(?:https:[/][/]lf[0-9]+-webcastcdn-tos[.]douyinstatic[.]com[/]obj[/])?webcast[/][0-9]+[.]png(?:[?#]|$)/iu.test(value))) return 'subscriber-sticker';
}

function richEmojiContent(text, fallbackContent = "", sticker) {
  const pieces = (text?.pieces ?? []).map((piece) => {
    const image = piece.imageValue?.image;
    const src = image?.urlList?.find((url) => /^https?:\/\//iu.test(url));
    if (src) {
      const sources = [image.uri, ...image.urlList];
      const fusion = sources.some(isDouyinFusionEmoji);
      const alt = normalizeEmojiAlt(piece.stringValue || piece.patternRefValue?.defaultPattern ||
        image.content?.alternativeText || image.content?.name);
      const displayLabel = alt && !/^\[(?:表情|合成表情|会员表情|星守护表情)\]$/u.test(alt) ? alt.slice(1, -1) : '';
      const metadataLabels = [image.content?.alternativeText, image.content?.name, piece.patternRefValue?.defaultPattern];
      const displayedCategory = memberEmojiCategory({ src, alt });
      const memberCategory = displayedCategory ||
        metadataLabels.map(label => memberEmojiCategory({ alt: label })).find(Boolean) ||
        sources.map(source => memberEmojiCategory({ src: source })).find(Boolean);
      // Fusion markers override category, while the legacy width heuristic
      // must never reclassify artwork from an explicitly paid emoji pack.
      const composite = fusion || isCompositeEmoji({ src, alt }) ||
        metadataLabels.some(label => isCompositeEmoji({ alt: label })) ||
        (!memberCategory && isLegacyCompositeEmoji(alt, image));
      const category = displayedCategory || composite ? undefined : memberCategory ||
        (sticker && dedicatedStickerCategory(sticker, sources, [alt, ...metadataLabels]));
      return {
        type: "emoji", src, fusion, displayLabel, category,
        alt: alt || (fusion ? "[合成表情]" : "[表情]"),
        composite
      };
    }
    return { type: "text", text: piece.stringValue || piece.patternRefValue?.defaultPattern ||
      piece.userValue?.user?.nickname || piece.userValue?.user?.desensitizedNickname || "" };
  });
  if (!pieces.some((piece) => piece.type === "emoji")) return void 0;

  const pattern = text.defaultPattern || "";
  const references = [...pattern.matchAll(/\\?\{(\d+)(?::[^{}]*)?\}/gu)];
  const resolvedTemplate = references.length && references.every(match => pieces[Number(match[1])]);
  const imageTemplate = resolvedTemplate && references.every(match => pieces[Number(match[1])].type === 'emoji') &&
    (!pattern.replace(/\\?\{\d+(?::[^{}]*)?\}/gu, '').trim() || isBracketedImageLabel(pattern));
  let contentParts = pieces;
  if (imageTemplate) {
    contentParts = references.map(match => pieces[Number(match[1])]);
  } else if (resolvedTemplate) {
    contentParts = [];
    let cursor = 0;
    for (const match of references) {
      if (match.index > cursor) contentParts.push({ type: "text", text: pattern.slice(cursor, match.index) });
      contentParts.push(pieces[Number(match[1])]);
      cursor = match.index + match[0].length;
    }
    if (cursor < pattern.length) contentParts.push({ type: "text", text: pattern.slice(cursor) });
  }

  contentParts = contentParts.filter(part => part.type !== "text" || part.text);
  // Fusion RTF already contains the final text and the resolved images.
  // Chat.content is the old representation with the original ingredients.
  if (!contentParts.some(part => part.fusion)) {
    contentParts = collapseLegacyCompositeParts(contentParts);
    const imageOnly = imageTemplate || (!pattern.trim() && pieces.every(part => part.type === 'emoji'));
    if (fallbackContent && fallbackContent !== pattern && !(imageOnly && isBracketedImageLabel(fallbackContent))) {
      const images = contentParts.filter(part => part.type === "emoji");
      const authoredText = contentParts.some(part => part.type === "text" && part.text.trim());
      contentParts = placeRichEmojiInBody(fallbackContent, images, !authoredText);
    }
  }
  contentParts = contentParts.flatMap(part => part.type === "text"
    ? plainEmojiParts(part.text)
    : [{ type: "emoji", src: part.src, alt: part.alt, ...(part.composite ? { composite: true } : part.category ? { category: part.category } : {}) }]
  );
  const emojiImageItems = contentParts.filter((part) => part.type === "emoji").map(({ src, alt, composite, category }) => ({ src, alt, ...(composite ? { composite: true } : category ? { category } : {}) }));
  return {
    content: contentParts.filter((part) => part.type === "text").map((part) => part.text).join(""),
    contentParts, emojiImageItems, emojiImages: emojiImageItems.map((item) => item.src), emojiSymbols: []
  };
}
function isLegacyCompositeEmoji(alt, image) {
  return /合成|组合|融合|复合|拼接|compound|composite|combined|combine|merged|merge|mix(?:ed)?/iu.test(
    [alt, image.content?.name, image.content?.alternativeText, image.uri].filter(Boolean).join(" ")
  ) || (image.imageType === undefined && alt === "[表情]" && Number(image.height) > 0 &&
    Number(image.width) / Number(image.height) >= 1.8);
}
function collapseLegacyCompositeParts(parts) {
  const output = [];
  for (const part of parts) {
    // The legacy RTF representation emits two component slots, then the
    // combined asset. Each combined asset only replaces its own two slots.
    const previous = output.slice(-2);
    const hasComponents = previous.length === 2 && previous.every(item => item.type === "emoji" && !item.composite);
    if (part.type === "emoji" && hasComponents && part.composite) {
      output.splice(-2, 2, { ...part, composite: true, componentLabels: previous.map(item => item.alt).join("") });
    } else {
      output.push(part);
    }
  }
  return output;
}

function placeRichEmojiInBody(body, images, usePlainMetadata = false) {
  const slots = images.map(part => ({
    part,
    used: false,
    labels: part.componentLabels ? [part.componentLabels + part.alt, part.componentLabels, part.alt]
      : [part.alt, ...(usePlainMetadata && part.displayLabel ? [part.displayLabel] : [])]
  }));
  const parts = [];
  let remaining = body;
  while (remaining) {
    let best;
    for (const slot of slots) {
      for (const label of slot.labels) {
        const at = remaining.indexOf(label);
        if (at < 0 || (label === slot.part.displayLabel && slot.used)) continue;
        if (!best || at < best.at || (at === best.at && (label.length > best.label.length ||
            (label.length === best.label.length && best.slot.used && !slot.used)))) {
          best = { at, label, slot };
        }
      }
    }
    if (!best) break;
    if (best.at) parts.push({ type: "text", text: remaining.slice(0, best.at) });
    parts.push(best.slot.part);
    best.slot.used = true;
    remaining = remaining.slice(best.at + best.label.length);
  }
  if (remaining) parts.push({ type: "text", text: remaining });
  parts.push(...slots.filter(slot => !slot.used).map(slot => slot.part));
  return parts;
}
function plainEmojiParts(content) {
  return splitDouyinEmojiContent(content).map(part => part.type === "text" ? part : {
    type: "emoji", src: part.placeholder, alt: part.placeholder
  });
}
function plainEmojiContent(rawContent) {
  const parts = plainEmojiParts(rawContent);
  const emojiImageItems = parts.filter(part => part.type === "emoji").map(({src, alt}) => ({src, alt}));
  return {
    content: emojiImageItems.length ? stripDouyinEmojiPlaceholders(rawContent) : rawContent,
    contentParts: emojiImageItems.length ? parts : undefined,
    emojiImageItems,
    emojiImages: [],
    emojiSymbols: collectDouyinEmojiSymbols(rawContent)
  };
}
function normalizeEmojiAlt(value) {
  const clean = value?.trim();
  if (!clean) return void 0;
  const match = clean.match(/\[[^\]]{1,16}\]/u);
  if (match) return match[0];
  return clean.startsWith("[") && clean.endsWith("]") ? clean : `[${clean.replace(/^\[|\]$/gu, "")}]`;
}

function collectStrings(value, output = [], depth = 0) {
  if (depth > 5 || value === void 0 || value === null || output.length > 80) return output;
  if (typeof value === "string") {
    if (value.trim()) output.push(value.trim());
    return output;
  }
  if (typeof value === "number" || typeof value === "boolean") return output;
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, output, depth + 1);
    return output;
  }
  if (typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, output, depth + 1);
  }
  return output;
}
function userName(user) {
  return user?.nickname || user?.desensitizedNickname || "\u533F\u540D\u7528\u6237";
}
function realUserName(user) {
  return user?.nickname || user?.desensitizedNickname || "";
}
function firstImageUrl(...images) {
  for (const image of images) {
    const url = image?.urlList?.find((item) => /^https?:\/\//iu.test(item));
    if (url) return url;
  }
  return void 0;
}
function consumeBadgeImage(user) {
  return firstImageUrl(
    user?.payGrade?.newImIconWithLevel,
    user?.payGrade?.imIconWithLevel,
    user?.payGrade?.newLiveIcon,
    user?.payGrade?.liveIcon,
    user?.payGrade?.icon,
    user?.payGrade?.gradeIconList?.[0]?.icon
  );
}
function usableGiftImageUrl(giftImageUrl, consumeBadgeImageUrl) {
  if (giftImageUrl && consumeBadgeImageUrl && giftImageUrl === consumeBadgeImageUrl) return void 0;
  return giftImageUrl;
}

export { parseKnownMessage, giftToLiveMessage, chatToLiveMessage, userMessage, isMemberUser, nextRelayMessageId, messagePayloadFingerprint, isGiftForCurrentAnchor, realUserName, consumeBadgeImage, usableGiftImageUrl };
export {decodeGiftMessage} from "./douyinProtocol.js";

function likeRelayId(message, index, frame) {
  // A response offset alone does not uniquely identify a like batch.
  const sequence = stableIdentifier(frame.seqId);
  const logId = stableIdentifier(frame.logId);
  if (sequence || logId) return nextRelayMessageId({...message, offset:undefined}, index, undefined, sequence, logId);
  const marker = stableIdentifier(message.msgId) ?? stableIdentifier(message.offset);
  if (!marker) return nextRelayMessageId(message, index);
  return "like-" + marker + "-" + index;
}

export function decodeLiveFrame(bytes, liveInfo = {}, {likesOnly = false} = {}) {
  if(bytes.byteLength > 16 * 1024 * 1024)throw Error('直播消息帧过大');
  const frame=decodePushFrame(new Uint8Array(bytes));
  if(!frame.payload)return {messages:[],methods:[]};
  const zipped=frame.headersList?.compress_type==='gzip'||frame.payloadEncoding==='gzip'||(frame.payload[0]===31&&frame.payload[1]===139);
  const payload=zipped?gunzipSync(frame.payload,{maxOutputLength:16*1024*1024}):frame.payload;
  const response=decodeResponse(payload),messages=[],methods=[];
  for(const [index,message]of (response.messages||[]).entries()){
    methods.push(message.method || '');
    if (!message.payload || (likesOnly && message.method !== "WebcastLikeMessage")) continue;
    const id = message.method === "WebcastLikeMessage"
      ? likeRelayId(message, index, frame)
      : nextRelayMessageId(message,index,response.cursor,frame.seqId,frame.logId);
    const parsed=parseKnownMessage(message.method||'',message.payload,id,liveInfo);
    if (!parsed) continue;
    if (parsed.type === "like" && !parsed.likeBatchId) {
      const digest = createHash("sha256").update(message.payload).digest("base64url");
      parsed.id += "-" + digest;
    }
    messages.push({message:parsed,raw:{method:message.method,msgId:message.msgId}});
  }
  return {messages,methods};
}
