// Membership needs affirmative identity evidence, never just an optional
// protobuf object, a matching key name, a nickname, or a profile description.
export function isMemberUser(user, publicBadge) {
  if (!user || typeof user !== "object") return isMemberBadge(publicBadge);
  const active = value => value === true || value === 1 ||
    (typeof value === "string" && /^(?:true|1|yes|y|member|vip|subscriber|active)$/i.test(value.trim()));
  const flags = ["member", "isMember", "is_member", "isVip", "is_vip", "vip", "subscribed", "subscriber", "isSubscriber", "is_subscriber", "isSubscribed", "is_subscribed"];
  if (flags.some(key => active(user[key]))) return true;
  const infoFlags = [...flags, "active", "isActive", "is_active"];
  const infos = [user.subscribe, user.subscribeInfo, user.subscribe_info, user.memberInfo, user.member_info, user.vipInfo, user.vip_info, user.userVipInfo, user.user_vip_info];
  if (infos.some(info => info && typeof info === "object" && infoFlags.some(key => active(info[key])))) return true;
  const privileges = [user.privilege, user.privileges, user.privilegeInfo, user.privilege_info];
  if (privileges.some(info => info && ["member", "vip"].some(key => active(info[key])))) return true;
  const badges = [
    user.badge, user.badges, user.badgeList, user.badge_list, user.BadgeList,
    user.badgeImageList, user.badge_image_list, user.BadgeImageList, user.badgeImageListV2,
    user.badge_image_list_v2, user.newBadgeImageList, user.new_badge_image_list, publicBadge,
  ].flat();
  return badges.some(badge => isMemberBadge(badge) ||
    (badge && typeof badge === "object" && flags.some(key => active(badge[key]))));
}

export function isMemberBadge(badge) {
  // The live subscription badge can carry an icon and an empty name.
  const imageType = badge?.imageType ?? badge?.image_type;
  if (imageType === 59 || imageType === "59") return true;
  const badgeName = value => typeof value === "string" &&
    /^(?:(?:月度|直播间?|超级)?会员|vip|member|subscriber)(?:\s*(?:lv\.?\s*)?\d+)?$/iu.test(value.trim());
  return badgeName(badge) || [badge, badge?.content].some(label => label &&
    ["name", "Name", "title", "text", "displayText", "display_text", "alternativeText", "alternative_text"]
      .some(key => badgeName(label[key])));
}
