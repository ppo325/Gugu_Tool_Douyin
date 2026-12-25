import {isMemberEmoji} from '../src/modules/danmaku/legacy/dist/renderer/assets/emojiClassification.js';
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Exercise the shipped protobuf decoder and converter, not a parallel parser.
import * as runtime from "../src/capture/liveMessageDecoder.js";

function varint(value) {
  let number = BigInt(value);
  const bytes = [];
  do { bytes.push(Number(number & 127n) | (number > 127n ? 128 : 0)); number >>= 7n; } while (number);
  return Buffer.from(bytes);
}
function field(number, value) {
  const body = typeof value === "string" ? Buffer.from(value) : value;
  return Buffer.concat([varint(number * 8 + 2), varint(body.length), body]);
}
function varintField(number, value) {
  return Buffer.concat([varint(number * 8), varint(value)]);
}
const picture = "https://example.com/guard.webp";
function imagePiece(src = picture, alt = "[星守护表情]") {
  return Buffer.concat([field(11, alt), field(25, field(1, field(1, src)))]);
}
function compositeImagePiece(src, alt = "[表情]", name = "compound_emoji", width = 256, height = 256) {
  const image = Buffer.concat([
    field(1, src),
    varintField(3, height),
    varintField(4, width),
    field(8, field(1, name))
  ]);
  return Buffer.concat([field(11, alt), field(25, field(1, image))]);
}
function emojiMessage(pattern, pieces, badgeType) {
  const text = Buffer.concat([field(2, pattern), ...pieces.map(piece => field(4, piece))]);
  const user = [field(3, "测试观众")];
  if (typeof badgeType === "number") user.push(field(61, varintField(6, badgeType)));
  if (typeof badgeType === "string") user.push(field(61, field(8, field(4, badgeType))));
  const payload = Buffer.concat([field(2, Buffer.concat(user)), field(4, text)]);
  return JSON.parse(JSON.stringify(runtime.parseKnownMessage("WebcastEmojiChatMessage", new Uint8Array(payload), "emoji-1")));
}
function chatMessage(content, pattern, pieces) {
  const text = Buffer.concat([field(2, pattern), ...pieces.map(piece => field(4, piece))]);
  const payload = Buffer.concat([field(2, field(3, "守护观众")), field(3, content), field(41, text)]);
  return JSON.parse(JSON.stringify(runtime.parseKnownMessage("WebcastChatMessage", new Uint8Array(payload), "chat-wire")));
}

test("guard emoji decodes image instead of displaying its template prefix", () => {
  const message = emojiMessage("{0:image}", [imagePiece()]);
  assert.equal(message.content, "");
  assert.deepEqual(message.contentParts, [{ type: "emoji", src: picture, alt: "[星守护表情]" }]);
});

test('dedicated numeric sticker size follows the image regardless of sender badges', () => {
  const src = 'https://lf3-webcastcdn-tos.douyinstatic.com/obj/webcast/123456789.png';
  const image = field(25, field(1, field(1, src)));
  for (const badge of [undefined, 59, '星守护']) {
    const message = emojiMessage('{0:image}', [image], badge);
    for (const part of [message.contentParts[0], message.emojiImageItems[0]]) assert.equal(isMemberEmoji(part), true);
    for (const label of ['[嘉年华加油]', '[普通表情]']) {
      assert.equal(isMemberEmoji(emojiMessage('{0:image}', [imagePiece(src,label)], badge).contentParts[0]),false);
    }
    assert.equal(isMemberEmoji(emojiMessage('[嘉年华_{0:image}]', [image], badge).contentParts[0]),false);
    assert.equal(isMemberEmoji(chatMessage('', '{0:image}', [image]).contentParts[0]),false);
  }
  const regular = emojiMessage("{0:image}", [imagePiece(src, "[嘉年华加油]")], "星守护");
  assert.equal(regular.contentParts[0].category, undefined);
  const fusion = emojiMessage("{0:image}", [fusionPiece(src)], 59);
  assert.equal(fusion.contentParts[0].composite, true);
  assert.equal(fusion.contentParts[0].category, undefined);
});

test("rich emoji keeps text, punctuation and image order without duplicating the template", () => {
  const message = emojiMessage("{0:string}{1:image}{2:string}", [
    field(11, "你好，[不是表情]！"), imagePiece(), field(11, " Welcome 日本語。")
  ]);
  assert.equal(message.content, "你好，[不是表情]！ Welcome 日本語。");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "你好，[不是表情]！" },
    { type: "emoji", src: picture, alt: "[星守护表情]" },
    { type: "text", text: " Welcome 日本語。" }
  ]);
});

test("repeated image pieces remain repeated, and escaped template markers do not leak", () => {
  const message = emojiMessage("\\{0:image}\\{1:image}", [imagePiece(), imagePiece()]);
  assert.equal(message.content, "");
  assert.equal(message.contentParts.length, 2);
  assert.ok(message.contentParts.every(part => part.type === "emoji" && part.src === picture));
});

test("ordinary chat rich text follows the same typed-image path", () => {
  const message = JSON.parse(JSON.stringify(runtime.chatToLiveMessage({
    content: "{0:image}",
    rtfContentV2: { defaultPattern: "{0:image}", pieces: [{ imageValue: { image: { urlList: [picture] } }, stringValue: "[星守护表情]" }] }
  }, "WebcastChatMessage", "chat-1")));
  assert.equal(message.content, "");
  assert.deepEqual(message.contentParts, [{ type: "emoji", src: picture, alt: "[星守护表情]" }]);
});

test("paid emoji classification survives display captions, opaque CDN URLs and wide artwork", () => {
  const alternate = "https://example.com/webcast/member_emoji/123.webp";
  const pieces = [
    { stringValue: "[笑一个]", imageValue: { image: { urlList: [picture], content: { alternativeText: "直播会员专属表情" } } } },
    { stringValue: "[表情]", imageValue: { image: { urlList: [picture], uri: "webcast/star_guard_emoji/wide", width: 192, height: 64 } } },
    { stringValue: "[雀跃]", imageValue: { image: { urlList: [picture, alternate] } } }
  ];
  const message = runtime.chatToLiveMessage({
    rtfContentV2: { defaultPattern: "{0:image}{1:image}{2:image}", pieces }
  }, "WebcastChatMessage", "paid-images");
  assert.deepEqual(message.contentParts.map(item => [item.alt, item.category, item.composite]), [
    ["[笑一个]", "member", undefined], ["[表情]", "star-guard", undefined], ["[雀跃]", "member", undefined]
  ]);
  assert.deepEqual(message.emojiImageItems.map(item => item.category), ["member", "star-guard", "member"]);
});

test("a fusion namespace wins even with paid image metadata, and a member can send a regular image", () => {
  const message = runtime.chatToLiveMessage({ user: { isMember: true }, rtfContentV2: {
    defaultPattern: "{0:image}{1:image}",
    pieces: [
      { imageValue: { image: { urlList: [picture], uri: "webcast/fusion_emoji/12", content: { name: "会员表情" } } } },
      { imageValue: { image: { urlList: [picture], content: { name: "嘉年华加油！" } } } }
    ]
  } }, "WebcastChatMessage", "regular-and-fusion");
  assert.equal(message.contentParts[0].composite, true);
  assert.equal(message.contentParts[0].category, undefined);
  assert.equal(message.contentParts[1].composite, undefined);
  assert.equal(message.contentParts[1].category, undefined);
});

test("plain chat preserves literal symbols and ordinary basic emoji", () => {
  const plain = runtime.chatToLiveMessage({ content: "你好 {0:image} [自定义文字] +1" }, "WebcastChatMessage", "plain");
  assert.equal(plain.content, "你好 {0:image} [自定义文字] +1");
  const basic = JSON.parse(JSON.stringify(runtime.chatToLiveMessage({ content: "你好[捂脸]" }, "WebcastChatMessage", "basic")));
  assert.equal(basic.content, "你好");
  assert.deepEqual(basic.contentParts, [{ type: "text", text: "你好" }, { type: "emoji", src: "[捂脸]", alt: "[捂脸]" }]);
});

test("image-only metadata cannot discard the ordinary chat body", () => {
  const message = JSON.parse(JSON.stringify(runtime.chatToLiveMessage({
    content: "前面[星守护表情]后面",
    rtfContentV2: { defaultPattern: "{0:image}", pieces: [{ imageValue: { image: { urlList: [picture] } }, stringValue: "[星守护表情]" }] }
  }, "WebcastChatMessage", "mixed-body")));
  assert.equal(message.content, "前面后面");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "前面" }, { type: "emoji", src: picture, alt: "[星守护表情]" }, { type: "text", text: "后面" }
  ]);
});

test("rich text also expands basic emoji without removing unknown bracket text", () => {
  const message = emojiMessage("{0:string}{1:image}", [field(11, "你好[捂脸][普通备注]"), imagePiece()]);
  assert.equal(message.content, "你好[普通备注]");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "你好" }, { type: "emoji", src: "[捂脸]", alt: "[捂脸]" },
    { type: "text", text: "[普通备注]" }, { type: "emoji", src: picture, alt: "[星守护表情]" }
  ]);
});

test("metadata-only image keeps an unlabelled chat body before the picture", () => {
  const message = JSON.parse(JSON.stringify(runtime.chatToLiveMessage({
    content: "这是真实留言 +1",
    rtfContentV2: { pieces: [{ imageValue: { image: { urlList: [picture] } }, stringValue: "[星守护表情]" }] }
  }, "WebcastChatMessage", "body-without-label")));
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "这是真实留言 +1" }, { type: "emoji", src: picture, alt: "[星守护表情]" }
  ]);
});

test("ordinary chat resolves the RTF template without losing punctuation", () => {
  const message = chatMessage("你好，[星守护表情]！", "{0:string}，{1:image}！", [field(11, "你好"), imagePiece()]);
  assert.equal(message.content, "你好，！");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "你好，" },
    { type: "emoji", src: picture, alt: "[星守护表情]" }, { type: "text", text: "！" }
  ]);
});

test("literal braces in chat text cannot select an RTF piece", () => {
  const message = chatMessage("{0:image}[星守护表情]", "{0:string}{1:image}", [field(11, "{0:image}"), imagePiece()]);
  assert.equal(message.content, "{0:image}");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "{0:image}" }, { type: "emoji", src: picture, alt: "[星守护表情]" }
  ]);
});

test("template image order can differ from its underlying piece order", () => {
  const other = "https://example.com/member-b.webp";
  const message = chatMessage("[会员B]中[会员A]", "{1:image}中{0:image}", [imagePiece(picture, "[会员A]"), imagePiece(other, "[会员B]")]);
  assert.deepEqual(message.contentParts, [
    { type: "emoji", src: other, alt: "[会员B]" }, { type: "text", text: "中" },
    { type: "emoji", src: picture, alt: "[会员A]" }
  ]);
});

test("empty optional string does not mask its pattern-reference text", () => {
  const message = emojiMessage("{0:string}{1:image}", [
    Buffer.concat([field(11, ""), field(24, field(2, "保留这句！"))]), imagePiece()
  ]);
  assert.equal(message.content, "保留这句！");
  assert.equal(message.contentParts[0].text, "保留这句！");
});

test("image template whitespace cannot override the actual chat body", () => {
  const message = chatMessage("前面[星守护表情]后面", "{0:image} ", [imagePiece()]);
  assert.equal(message.content, "前面后面");
});

test("body punctuation survives incomplete RTF without a template", () => {
  const message = chatMessage("你好，[星守护表情]！", "", [field(11, "你好"), imagePiece()]);
  assert.equal(message.content, "你好，！");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "你好，" }, { type: "emoji", src: picture, alt: "[星守护表情]" },
    { type: "text", text: "！" }
  ]);
});

test("ordinary chat can reference one image repeatedly", () => {
  const message = chatMessage("[星守护表情][星守护表情]", "{0:image}{0:image}", [imagePiece()]);
  assert.equal(message.content, "");
  assert.equal(message.contentParts.length, 2);
  assert.ok(message.contentParts.every(part => part.type === "emoji"));
});

test("image-only chat order does not depend on template punctuation", () => {
  const other = "https://example.com/member-b.webp";
  const message = chatMessage("[会员B][会员A]", "{1:image}{0:image}", [imagePiece(picture, "[会员A]"), imagePiece(other, "[会员B]")]);
  assert.deepEqual(message.contentParts.map(part => part.src), [other, picture]);
});

test("composite emoji keeps only the final merged image", () => {
  const first = "https://example.com/component-a.webp";
  const second = "https://example.com/component-b.webp";
  const merged = "https://example.com/composite.webp";
  const message = chatMessage("[组件A][组件B][合成表情]", "{0:image}{1:image}{2:image}", [
    imagePiece(first, "[组件A]"),
    imagePiece(second, "[组件B]"),
    imagePiece(merged, "[合成表情]")
  ]);
  assert.deepEqual(message.contentParts, [{ type: "emoji", src: merged, alt: "[合成表情]", composite: true }]);
});

test("composite emoji metadata keeps only the merged output when its alt text is generic", () => {
  const first = "https://example.com/component-a.webp";
  const second = "https://example.com/component-b.webp";
  const merged = "https://example.com/merged-generic.webp";
  const message = chatMessage("[组件A][组件B][表情]", "{0:image}{1:image}{2:image}", [
    imagePiece(first, "[组件A]"),
    imagePiece(second, "[组件B]"),
    compositeImagePiece(merged)
  ]);
  assert.deepEqual(message.contentParts, [{ type: "emoji", src: merged, alt: "[表情]", composite: true }]);
});

test("an untyped third image does not delete the previous two emoji", () => {
  const first = "https://example.com/component-a.webp";
  const second = "https://example.com/component-b.webp";
  const merged = "https://example.com/final.webp";
  const message = chatMessage("[组件A][组件B][表情]", "{0:image}{1:image}{2:image}", [
    imagePiece(first, "[组件A]"),
    imagePiece(second, "[组件B]"),
    imagePiece(merged, "[表情]")
  ]);
  assert.deepEqual(message.contentParts.map(part => part.src), [first, second, merged]);
  assert.ok(message.emojiImageItems.every(item => !item.composite));
});

test('single square composite preserves its protocol type without relying on its label or URL',()=>{
  const src='https://example.com/opaque-asset.webp';
  for(const message of [chatMessage('[表情]','{0:image}',[compositeImagePiece(src)]),emojiMessage('{0:image}',[compositeImagePiece(src)])]){
    assert.equal(message.contentParts[0].composite,true);
    assert.equal(message.emojiImageItems[0].composite,true);
    assert.equal(message.contentParts[0].src,src);
  }
});

test('wide composite metadata remains typed and does not change membership flags',()=>{
  const src='https://example.com/opaque-wide.webp',message=chatMessage('[表情]','{0:image}',[compositeImagePiece(src,'[表情]','',300,100)]);
  assert.equal(message.contentParts[0].composite,true);
  const ordinary=emojiMessage('{0:image}',[imagePiece()]);
  assert.equal(ordinary.contentParts[0].composite,undefined);
});

test("adjacent composites consume their own two components and retain neighboring emoji", () => {
  const src = name => `https://example.com/${name}.webp`;
  const message = chatMessage("[独立][组件甲][组件乙][表情][组件丙][组件丁][表情][星守护表情]", "{0:image}{1:image}{2:image}{3:image}{4:image}{5:image}{6:image}{7:image}", [
    imagePiece(src("separate"), "[独立]"),
    imagePiece(src("left-a"), "[组件甲]"), imagePiece(src("right-a"), "[组件乙]"), compositeImagePiece(src("merged-a")),
    imagePiece(src("left-b"), "[组件丙]"), imagePiece(src("right-b"), "[组件丁]"), compositeImagePiece(src("merged-b")),
    imagePiece()
  ]);
  assert.deepEqual(message.contentParts.map(part => [part.src, Boolean(part.composite)]), [
    [src("separate"), false], [src("merged-a"), true], [src("merged-b"), true], [picture, false]
  ]);
  assert.deepEqual(message.emojiImages, [src("separate"), src("merged-a"), src("merged-b"), picture]);
});

test("body text keeps its original order when the final image only exists in rich metadata", () => {
  const merged = "https://example.com/merged-mixed.webp";
  const pieces = [imagePiece("https://example.com/a.webp", "[组件甲]"), imagePiece("https://example.com/b.webp", "[组件乙]"), compositeImagePiece(merged)];
  const message = chatMessage("前面[组件甲][组件乙]，再来[组件甲][组件乙]结束", "{0:image}{1:image}{2:image}{0:image}{1:image}{2:image}", pieces);
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "前面" }, { type: "emoji", src: merged, alt: "[表情]", composite: true },
    { type: "text", text: "，再来" }, { type: "emoji", src: merged, alt: "[表情]", composite: true },
    { type: "text", text: "结束" }
  ]);
  assert.equal(message.content, "前面，再来结束");
});

test("only template references determine which rich images are displayed", () => {
  const merged = "https://example.com/only-referenced.webp";
  const message = chatMessage("你好[表情]！", "你好{2:image}！", [
    imagePiece("https://example.com/a.webp", "[组件甲]"), imagePiece("https://example.com/b.webp", "[组件乙]"), compositeImagePiece(merged)
  ]);
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "你好" }, { type: "emoji", src: merged, alt: "[表情]", composite: true }, { type: "text", text: "！" }
  ]);
});

test("without explicit composite metadata, unrelated square emoji are kept", () => {
  const src = name => `https://example.com/${name}.webp`;
  const message = emojiMessage("{0:image}{1:image}{2:image}", [
    imagePiece(src("member-a"), "[会员甲]"), imagePiece(src("member-b"), "[会员乙]"), imagePiece(src("member-c"), "[会员丙]")
  ]);
  assert.deepEqual(message.contentParts.map(part => part.src), [src("member-a"), src("member-b"), src("member-c")]);
});

function fusionPiece(src, uri = "webcast/fusion_emoji/result") {
  // Same RTF fields as the live chat: a 26×26 image, type 65 and no text label.
  return Buffer.concat([varintField(1, 15), field(25, field(1, Buffer.concat([
    field(1, src), field(2, uri), varintField(3, 26), varintField(4, 26), varintField(6, 65), field(8, Buffer.alloc(0))
  ])))]);
}

test("live fusion RTF is authoritative over the two legacy component placeholders", () => {
  const src = "https://p11-webcast.douyinpic.com/img/webcast/fusion_emoji/result.webp";
  const message = chatMessage("我的[做鬼脸][好开心]", "{0:string}{1:image}", [field(11, "我的"), fusionPiece(src)]);
  assert.equal(message.content, "我的");
  assert.deepEqual(message.contentParts, [
    { type: "text", text: "我的" }, { type: "emoji", src, alt: "[合成表情]", composite: true }
  ]);
  assert.deepEqual(message.emojiImageItems, [{ src, alt: "[合成表情]", composite: true }]);
  assert.deepEqual(message.emojiImages, [src]);
});

test("two live fusion results preserve inline Chinese, repetitions and unrelated emoji", () => {
  const first = "https://p11-webcast.douyinpic.com/img/webcast/fusion_emoji/one.webp";
  const second = "https://p3-webcast.douyinpic.com/img/webcast/fusion_emoji/two.webp";
  const message = chatMessage(
    "前[捂脸][笑哭][做鬼脸][好开心]中[发怒][害羞][发怒][害羞]后[星守护表情]",
    "{0:string}{1:image}{2:string}{3:image}{3:image}{4:string}{5:image}",
    [field(11,"前[捂脸][笑哭]"), fusionPiece(first, ""), field(11,"中"), fusionPiece(second), field(11,"后"), imagePiece()]
  );
  assert.equal(message.content, "前中后");
  assert.deepEqual(message.contentParts.map(p => p.type === "text" ? p.text : p.src),
    ["前", "[捂脸]", "[笑哭]", first, "中", second, second, "后", picture]);
  assert.deepEqual(message.emojiImageItems.filter(p => p.composite).map(p => p.src), [first, second, second]);
});

test("native fusion after two referenced standalone images does not consume those images", () => {
  const first = "https://example.com/standalone-a.webp", second = "https://example.com/standalone-b.webp";
  const fusion = "https://example.com/opaque.webp";
  const message = chatMessage("[独立甲][独立乙][做鬼脸][好开心]", "{0:image}{1:image}{2:image}", [
    imagePiece(first, "[独立甲]"), imagePiece(second, "[独立乙]"), fusionPiece(fusion)
  ]);
  assert.deepEqual(message.contentParts.map(p => p.src), [first, second, fusion]);
  assert.equal(message.contentParts[2].composite, true);
});

test('repeated image captions are replaced by their corresponding assets and genuine text survives', () => {
  const label = '嘉年华加油！', asset = 'https://example.test/opaque-banner.webp';
  const image = { imageValue: { image: { urlList: [asset], content: { name: label } } } };
  const payload = {
    content: label.repeat(3),
    rtfContentV2: { defaultPattern: '{0:image}{1:image}{2:image}', pieces: [image, image, image] }
  };
  const result = runtime.chatToLiveMessage(payload, 'WebcastChatMessage', 'banner');
  assert.equal(result.content, '');
  assert.deepEqual(result.contentParts.map(part => part.type), ['emoji', 'emoji', 'emoji']);
  const withText = runtime.chatToLiveMessage({
    ...payload, content: label + '[' + label + ']',
    rtfContentV2: { defaultPattern: '{0:string}{1:image}', pieces: [{ stringValue: label }, image] }
  }, 'WebcastChatMessage', 'banner+text');
  assert.equal(withText.content, label);
});

test('one rendered image inside the platform bracket template has no caption or wrapper glyphs', () => {
  const image = { imageValue: { image: { urlList: [picture] } }, stringValue: "[拿下！]" };
  for (const defaultPattern of ["{0:image}", "[嘉年华_{0:image}]"]) {
    const message = runtime.chatToLiveMessage({
      content: "[嘉年华_[拿下！]]",
      rtfContentV2: { defaultPattern, pieces: [image] }
    }, "WebcastChatMessage", "image-frame");
    assert.equal(message.content, "");
    assert.deepEqual(message.contentParts.map(part => [part.type, part.src]), [["emoji", picture]]);
  }
});
