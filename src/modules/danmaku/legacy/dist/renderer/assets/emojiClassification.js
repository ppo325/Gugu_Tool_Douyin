// The namespace is present in Douyin's image URL and RTF image URI.
export function isDouyinFusionEmoji(source) {
  return typeof source === "string" && /(?:^|\/)fusion_emoji\//iu.test(source.split(/[?#]/u, 1)[0]);
}

// Collector metadata is authoritative. Labels/URL names also cover older relays
// that omit typed metadata; a remote image alone is not proof of membership.
export function isCompositeEmoji({composite,src,alt}={}){
  if(composite===true || isDouyinFusionEmoji(src))return true;
  return /合成表情|组合表情|融合表情|复合表情|拼接表情|compound[_-]?emoji|composite|combined[_-]?emoji|merged[_-]?emoji/iu.test(`${alt||''} ${src||''}`);
}

export function memberEmojiCategory({ src, alt, category } = {}) {
  if (category === 'member' || category === 'star-guard' || category === 'subscriber-sticker') return category;
  const label = String(alt || '').trim().replace(/^[\[［]|[\]］]$/gu, '').trim();
  if (/^星守护(?:专属|专享)?表情(?:包)?(?:$|[：:·\s])/u.test(label)) return 'star-guard';
  if (/^(?:直播)?(?:专属)?会员(?:专属|专享)?表情(?:包)?(?:$|[：:·\s])/u.test(label)) return 'member';
  const path = String(src || '').split(/[?#]/u, 1)[0];
  if (/(?:^|\/)star[_-]?guard[_-]emoji\//iu.test(path)) return 'star-guard';
  if (/(?:^|\/)(?:member|vip)[_-]emoji\//iu.test(path)) return 'member';
}

export function isMemberEmoji(part = {}) {
  return !isCompositeEmoji(part) && Boolean(memberEmojiCategory(part));
}
