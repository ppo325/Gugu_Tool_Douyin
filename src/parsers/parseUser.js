import { isMemberBadge, isMemberUser } from "./userMembership.js";
import { collectStringsByKey, containsText, findFirstStringByKey, findFirstUrlByKey, firstNumber, firstString, firstTruthy, firstUrl, readPath } from "./objectPath.js";
export function parseUser(raw) {
    const douyinId = firstString(raw, [
        "user.displayId", "user.display_id", "user.uniqueId", "user.unique_id",
        "payload.user.displayId", "payload.user.display_id", "payload.user.uniqueId", "payload.user.unique_id",
        "parsed.user.displayId", "parsed.user.uniqueId", "data.user.displayId", "data.user.uniqueId",
        "User.displayId", "User.uniqueId", "douyinId", "displayId", "display_id", "uniqueId", "unique_id"
    ]) || undefined;
    const userId = firstString(raw, [
        "user.displayId",
        "user.display_id",
        "user.uniqueId",
        "user.unique_id",
        "displayId",
        "display_id",
        "uniqueId",
        "unique_id",
        "user.shortId",
        "user.short_id",
        "shortId",
        "short_id",
        "user.userId",
        "user.user_id",
        "user.secUid",
        "user.sec_uid",
        "user.id",
        "user.Id",
        "User.id",
        "User.Id",
        "payload.user.id",
        "payload.user.Id",
        "parsed.user.id",
        "data.user.id",
        "userId",
        "user_id",
        "secUid",
        "sec_uid"
    ]) || findFirstStringByKey(raw, ["displayId", "uniqueId", "shortId", "userId", "secUid", "id"], ["user"]);
    const nickname = firstString(raw, [
        "user.nickname",
        "user.Nickname",
        "User.nickname",
        "User.Nickname",
        "payload.user.nickname",
        "payload.user.Nickname",
        "parsed.user.nickname",
        "parsed.user.Nickname",
        "data.user.nickname",
        "data.user.Nickname",
        "user.name",
        "User.name",
        "User.Name",
        "payload.user.name",
        "parsed.user.name",
        "data.user.name",
        "nickname",
        "Nickname",
        "user.nickName",
        "user.nick_name",
        "user.displayName",
        "user.display_name"
    ]) || findFirstStringByKey(raw, ["nickname", "nickName", "displayName"], ["user"]) || "匿名观众";
    const avatarUrl = firstUrl(raw, [
        "user.avatarThumb.urlList.0",
        "user.avatarThumb.url_list.0",
        "user.avatar_thumb.url_list.0",
        "user.avatarMedium.urlList.0",
        "user.avatar_medium.url_list.0",
        "user.avatarLarge.urlList.0",
        "user.avatar_large.url_list.0",
        "user.avatar.urlList.0",
        "user.avatar.url_list.0",
        "user.avatar",
        "user.avatarUrl",
        "user.avatar_url",
        "User.AvatarThumb.urlList.0",
        "User.AvatarThumb.url_list.0",
        "payload.user.avatarThumb.urlList.0",
        "payload.user.avatarThumb.url_list.0",
        "payload.user.avatar_thumb.url_list.0",
        "payload.user.avatar",
        "parsed.user.avatarThumb.urlList.0",
        "parsed.user.avatar_thumb.url_list.0",
        "data.user.avatarThumb.urlList.0",
        "data.user.avatar_thumb.url_list.0",
        "avatarUrl",
        "avatar_url",
        "avatar"
    ]) ?? findFirstUrlByKey(raw, ["avatar"]);
    const fanBadgeName = firstString(raw, [
        "user.fanTicketClub.name",
        "user.fansClub.data.clubName",
        "user.fansClub.data.club_name",
        "user.FansClub.Data.ClubName",
        "user.badge.name",
        "payload.user.fansClub.data.clubName",
        "parsed.user.fansClub.data.clubName",
        "data.user.fansClub.data.clubName",
        "fanBadgeName",
        "fansClubName"
    ]);
    const fanBadgeLevel = firstNumber(raw, [
        "user.fanTicketClub.level",
        "user.fansClub.data.level",
        "user.FansClub.Data.Level",
        "user.fansClub.level",
        "user.FansClub.Level",
        "user.badge.level",
        "user.badges.0.level",
        "user.badgeList.0.level",
        "user.badge_list.0.level",
        "payload.user.fansClub.data.level",
        "parsed.user.fansClub.data.level",
        "data.user.fansClub.data.level",
        "fanBadgeLevel",
        "fansClubLevel"
    ]);
    const consumeLevel = firstNumber(raw, [
        "user.consumeDiamondLevel",
        "user.consume_diamond_level",
        "user.payGrade.level",
        "user.pay_grade.level",
        "payload.user.consumeDiamondLevel",
        "payload.user.payGrade.level",
        "parsed.user.consumeDiamondLevel",
        "parsed.user.payGrade.level",
        "data.user.consumeDiamondLevel",
        "data.user.payGrade.level",
        "consumeDiamondLevel",
        "consumeLevel",
        "payGrade.level"
    ]);
    const consumeBadgeImageUrl = firstUrl(raw, [
        "user.payGrade.newImIconWithLevel.urlList.0",
        "user.payGrade.imIconWithLevel.urlList.0",
        "user.payGrade.newLiveIcon.urlList.0",
        "user.payGrade.liveIcon.urlList.0",
        "user.payGrade.icon.urlList.0",
        "user.payGrade.gradeIconList.0.icon.urlList.0",
        "user.pay_grade.new_im_icon_with_level.url_list.0",
        "user.pay_grade.im_icon_with_level.url_list.0",
        "user.pay_grade.new_live_icon.url_list.0",
        "user.pay_grade.live_icon.url_list.0",
        "user.pay_grade.icon.url_list.0",
        "payload.user.payGrade.newImIconWithLevel.urlList.0",
        "payload.user.payGrade.imIconWithLevel.urlList.0",
        "payload.user.payGrade.icon.urlList.0",
        "parsed.user.payGrade.newImIconWithLevel.urlList.0",
        "parsed.user.payGrade.imIconWithLevel.urlList.0",
        "parsed.user.payGrade.icon.urlList.0",
        "data.user.payGrade.newImIconWithLevel.urlList.0",
        "data.user.payGrade.imIconWithLevel.urlList.0",
        "data.user.payGrade.icon.urlList.0",
        "consumeBadgeImageUrl"
    ]) ?? findFirstUrlByKey(raw, ["payGrade.imIcon", "payGrade.liveIcon", "payGrade.icon"]);
    const badgeText = firstString(raw, [
        "user.badge.name",
        "user.badges.0.name",
        "user.badgeList.0.name",
        "user.badge_list.0.name",
        "user.BadgeList.0.Name",
        "payload.user.badgeList.0.name",
        "parsed.user.badgeList.0.name",
        "data.user.badgeList.0.name"
    ]);
    const allUserBadgeText = collectStringsByKey(raw, ["name", "displayText", "display_text", "text", "title", "description", "describe"], ["user"]).join(" ");
    const member = [raw?.user, raw?.User, raw?.payload?.user, raw?.payload?.User, raw?.parsed?.user, raw?.parsed?.User, raw?.data?.user, raw?.data?.User, raw].some(user => isMemberUser(user)) ||
        [raw, raw?.payload, raw?.parsed, raw?.data].some(message => isMemberBadge(
            message?.publicAreaCommon?.userLabel ?? message?.public_area_common?.user_label
        ));
    const guard = firstTruthy(raw, [
        "user.guard",
        "user.isStar",
        "user.is_star",
        "user.starGuard",
        "user.star_guard",
        "user.isStarGuard",
        "user.is_star_guard",
        "user.privilege.guard",
        "user.privileges.guard",
        "user.privilege.starGuard",
        "user.badge.guard",
        "payload.user.guard",
        "payload.user.starGuard",
        "parsed.user.guard",
        "data.user.guard",
        "guard",
        "starGuard",
        "isStarGuard"
    ]) ||
        /starGuard|star_guard|guard|\u661f\u5b88\u62a4/iu.test(badgeText) ||
        /starGuard|star_guard|guard|\u661f\u5b88\u62a4/iu.test(allUserBadgeText) ||
        userObjectContains(raw, ["starGuard", "star_guard", "guard", "\u661f\u5b88\u62a4"]);
    return {
        douyinId,
        userId: userId || nickname,
        nickname,
        avatarUrl,
        fanBadgeName: fanBadgeName || undefined,
        fanBadgeLevel,
        consumeLevel,
        consumeBadgeImageUrl,
        member,
        guard
    };
}
function userObjectContains(raw, terms) {
    return [
        "user",
        "User",
        "payload.user",
        "payload.User",
        "parsed.user",
        "parsed.User",
        "data.user",
        "data.User"
    ].some((path) => containsText(readPath(raw, [path]), terms));
}
