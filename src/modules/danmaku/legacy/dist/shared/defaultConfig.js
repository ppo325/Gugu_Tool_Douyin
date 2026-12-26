import {normalizeIIPalette} from '../renderer/assets/randomII.js';
import {normalizeIdentityBadges} from "../renderer/assets/identityBadgeStyle.js";
import {normalizeDualFormBorder} from "../renderer/assets/dualFormBorder.js";
import { normalizeExclusiveMoonBoat } from "../renderer/assets/exclusiveMoonBoat.js";
import { normalizeExclusiveFlower } from "../renderer/assets/exclusiveFlower.js";
import { normalizeExclusiveCrown } from "../renderer/assets/exclusiveCrown.js";
import { guguCloudServiceBaseUrl } from "./cloudService.js";
import { normalizeExclusiveRocket } from "../renderer/assets/exclusiveRocket.js";
import { normalizeExclusiveMoon } from "../renderer/assets/exclusiveMoon.js";
import { normalizeCowboyBorder } from "../renderer/assets/cowboyBorder.js";
import { themeCssDefaults } from "./themeCss.js";
import { createDefaultFullscreenRandomBadgeEffects, createDefaultThemeTextStyles, createDefaultThemeVisualSettings } from "./customThemes.js";
const localHost = "local" + "host";
export const defaultConfig = {
    roomId: "",
    douyinId: "",
    douyinIdHistory: [],
    resolvedRoomId: "",
    socketUrl: `ws://${localHost}:1088/ws`,
    cloudServiceBaseUrl: guguCloudServiceBaseUrl,
    controlScale: 1,
    mouseIgnore: false,
    showOverlay: true,
    messages: {
        chat: true,
        gift: false,
        starGuard: false,
        member: false,
        like: false,
        enter: false,
        follow: false,
        other: false
    },
    visual: {
        fontFamily: "Microsoft YaHei UI",
        fontSize: 18,
        cardWidth: 420,
        opacity: 1,
        avatarOpacity: 1,
        labelOpacity: 1,
        borderOpacity: 1,
        contentOpacity: 1,
        scale: 1,
        gap: 12,
        maxVisible: 8,
        displayDurationEnabled: false,
        displayDurationSeconds: 12,
        fullscreenRandomSize: 18,
        fullscreenRandomHoldSeconds: 1,
        fullscreenRandomMotion: 2,
        fullscreenRandomBadgeEffects: createDefaultFullscreenRandomBadgeEffects(),
        exclusiveRocket: normalizeExclusiveRocket(),
        exclusiveMoon: normalizeExclusiveMoon(),
        exclusiveCrown: normalizeExclusiveCrown(),
        exclusiveMoonBoat: normalizeExclusiveMoonBoat(),
        exclusiveFlower: normalizeExclusiveFlower(),
        dualFormBorder: normalizeDualFormBorder(),
        cowboyBorder: normalizeCowboyBorder(),
        themeEffects: {},
        uiCollapse: {},
        nicknameMode: "full", nicknameLimit: 3,
        giftActionText: "赠送",
        fullscreenRandomShowAvatar: false,
        fullscreenRandomShowConsumeBadge: false,
        randomIIPalette: normalizeIIPalette(),
        identityBadges: normalizeIdentityBadges(),
        badgeSize: 12,
        labelTextPercent: 100,
        avatarSize: 70,
        consumeBadgeSize: 32,
        memberEmojiScale: 400,
        memberEmojiBoxScale: 70,
        showIdentityBadges: true,
        cardSkin: "tier",
        themeTextStyles: createDefaultThemeTextStyles(),
        themeVisualSettings: { ...createDefaultThemeVisualSettings(), christmas: { opacity: 0 } },
        themeCss: themeCssDefaults,
        customThemes: []
    },
    fanTiers: [
        {
            id: "none",
            name: "\u8def\u8fc7",
            minLevel: 0,
            maxLevel: 1,
            accentColor: "#7c8897",
            backgroundColor: "rgba(35, 42, 55, 0.82)",
            borderColor: "rgba(148, 163, 184, 0.35)",
            textColor: "#f8fafc",
            glow: false,
            enableEffects: true,
            animation: "float"
        },
        {
            id: "bronze",
            name: "\u5495\u5495\u56e2",
            minLevel: 2,
            maxLevel: 8,
            accentColor: "#18a999",
            backgroundColor: "rgba(10, 63, 61, 0.82)",
            borderColor: "rgba(45, 212, 191, 0.42)",
            textColor: "#ecfeff",
            glow: false,
            enableEffects: true,
            animation: "float"
        },
        {
            id: "silver",
            name: "\u661f\u5149\u56e2",
            minLevel: 9,
            maxLevel: 15,
            accentColor: "#f59e0b",
            backgroundColor: "rgba(79, 47, 8, 0.86)",
            borderColor: "rgba(251, 191, 36, 0.55)",
            textColor: "#fff7ed",
            glow: true,
            enableEffects: true,
            animation: "slide"
        },
        {
            id: "gold",
            name: "\u95ea\u8000\u8230\u961f",
            minLevel: 16,
            maxLevel: 30,
            accentColor: "#e11d48",
            backgroundColor: "rgba(83, 19, 42, 0.88)",
            borderColor: "rgba(244, 63, 94, 0.62)",
            textColor: "#fff1f2",
            glow: true,
            enableEffects: true,
            animation: "flash"
        }
    ],
    specialUsers: []
};
