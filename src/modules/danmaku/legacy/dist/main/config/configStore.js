import {normalizeIdentityBadges} from '../../renderer/assets/identityBadgeStyle.js';
import {normalizeDualFormBorder} from "../../renderer/assets/dualFormBorder.js";
import { normalizeExclusiveMoonBoat } from "../../renderer/assets/exclusiveMoonBoat.js";
import { normalizeExclusiveFlower } from "../../renderer/assets/exclusiveFlower.js";
import { normalizeExclusiveCrown } from "../../renderer/assets/exclusiveCrown.js";
import { refreshBuiltInThemeCss } from "../../renderer/assets/builtInThemeTemplates.js";
import Store from "electron-store";
import { defaultConfig } from "../../shared/defaultConfig.js";
import { builtInSkins, isBuiltInSkin, normalizeCustomThemes, createDefaultTextStyles, createDefaultThemeTextStyles, createDefaultThemeVisualSettings, normalizeFullscreenRandomBadgeEffects, isLegacySharedThemeTextStyle, themeVisualSettingKeys, textStyleKeys } from "../../shared/customThemes.js";
import { themeCssDefaults } from "../../shared/themeCss.js";
import { normalizeSpecialUsers } from "../../renderer/assets/specialUsers.js";
import { normalizeExclusiveRocket } from "../../renderer/assets/exclusiveRocket.js";
import { normalizeExclusiveMoon } from "../../renderer/assets/exclusiveMoon.js";
import { normalizeCowboyBorder } from "../../renderer/assets/cowboyBorder.js";
import { updateThemeVisual } from "../../renderer/assets/themeSettings.js";
function migrateThemeCss(savedThemeCss) {
    const merged = refreshBuiltInThemeCss({
        ...themeCssDefaults,
        ...savedThemeCss
    });
    if (!merged.fullscreenRandom?.includes("--fullscreen-random-bg-rgb")) {
        merged.fullscreenRandom = themeCssDefaults.fullscreenRandom;
    }
    return merged;
}
function clampNumber(value, min, max, fallback) {
    if (!Number.isFinite(value))
        return fallback;
    return Math.min(max, Math.max(min, value));
}
function sanitizeText(value, fallback = "") {
    return typeof value === "string" ? value.trim() : fallback;
}
function sanitizeCloudServiceBaseUrl(value) {
    const clean = sanitizeText(value);
    if (!clean ||
        clean.includes("workers.dev") ||
        clean.includes("tcloudbase.com") ||
        clean.includes("service.tcloudbase.com")) {
        return defaultConfig.cloudServiceBaseUrl;
    }
    return clean;
}
function sanitizeHistory(value) {
    if (!Array.isArray(value))
        return [];
    const seen = new Set();
    const history = [];
    for (const item of value) {
        const text = sanitizeText(item);
        if (!text || seen.has(text))
            continue;
        seen.add(text);
        history.push(text);
        if (history.length >= 12)
            break;
    }
    return history;
}
function migrateOpacity(value) {
    return Math.abs(value - 0.88) < 0.0001 ? 1 : value;
}
function sanitizeTextStyles(value, fallback = createDefaultTextStyles()) {
    const rawTextStyles = value && typeof value === "object" ? value : {};
    return Object.fromEntries(textStyleKeys.map((key) => {
        const item = rawTextStyles[key] && typeof rawTextStyles[key] === "object" ? rawTextStyles[key] : {};
        const base = fallback[key];
        return [key, {
            color: typeof item.color === "string" ? item.color.slice(0, 80) : base.color,
            fontFamily: typeof item.fontFamily === "string" ? item.fontFamily.slice(0, 160) : base.fontFamily,
            fontSize: clampNumber(item.fontSize, 1, 128, base.fontSize),
            fontWeight: item.fontWeight === 700 ? 700 : item.fontWeight === 600 ? 600 : 400,
            fontStyle: item.fontStyle === "italic" ? "italic" : "normal",
            textDecoration: item.textDecoration === "underline" ? "underline" : "none",
            outlineColor: typeof item.outlineColor === "string" ? item.outlineColor.slice(0, 80) : base.outlineColor,
            outlineWidth: clampNumber(item.outlineWidth, 0, 12, base.outlineWidth)
        }];
    }));
}
function sanitizeFullscreenRandomBadgeEffects(value, fallback) {
    return normalizeFullscreenRandomBadgeEffects(value, fallback);
}
function sanitizeSpecialUsers(value) {
    return normalizeSpecialUsers(value);
}
function sanitizeUiCollapse(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return {};
    return Object.fromEntries(Object.entries(value)
        .filter(([key, state]) => typeof key === "string" && key.length <= 160 && typeof state === "boolean")
        .slice(0, 256));
}
function sanitizeThemeVisualSettings(value, fallback) {
    const raw = value && typeof value === "object" ? value : {};
    return {
        opacity: clampNumber(migrateOpacity(raw.opacity), 0, 1, fallback.opacity),
        avatarOpacity: clampNumber(raw.avatarOpacity, 0, 1, fallback.avatarOpacity),
        labelOpacity: clampNumber(raw.labelOpacity, 0, 1, fallback.labelOpacity),
        borderOpacity: clampNumber(raw.borderOpacity, 0, 1, fallback.borderOpacity),
        contentOpacity: clampNumber(raw.contentOpacity, 0, 1, fallback.contentOpacity),
        cardWidth: clampNumber(raw.cardWidth, 100, 1200, fallback.cardWidth),
        scale: clampNumber(raw.scale, 0.01, 6, fallback.scale),
        gap: clampNumber(raw.gap, 1, 128, fallback.gap),
        maxVisible: Math.round(clampNumber(raw.maxVisible, 1, 40, fallback.maxVisible)),
        displayDurationEnabled: typeof raw.displayDurationEnabled === "boolean" ? raw.displayDurationEnabled : fallback.displayDurationEnabled,
        displayDurationSeconds: Math.round(clampNumber(raw.displayDurationSeconds, 1, Infinity, fallback.displayDurationSeconds)),
        fullscreenRandomSize: clampNumber(raw.fullscreenRandomSize, 1, 128, fallback.fullscreenRandomSize),
        fullscreenRandomHoldSeconds: Number(clampNumber(raw.fullscreenRandomHoldSeconds, 0.2, Infinity, fallback.fullscreenRandomHoldSeconds).toFixed(1)),
        fullscreenRandomMotion: clampNumber(raw.fullscreenRandomMotion, 0, 12, fallback.fullscreenRandomMotion),
        nicknameMode: ["hidden","limit"].includes(raw.nicknameMode) ? raw.nicknameMode : "full",
        nicknameLimit: Math.round(clampNumber(raw.nicknameLimit, 1, 999, 3)),
        giftActionText: typeof raw.giftActionText === "string" ? raw.giftActionText.slice(0, 80) : fallback.giftActionText,
        fullscreenRandomShowAvatar: typeof raw.fullscreenRandomShowAvatar === "boolean" ? raw.fullscreenRandomShowAvatar : fallback.fullscreenRandomShowAvatar,
        fullscreenRandomShowConsumeBadge: typeof raw.fullscreenRandomShowConsumeBadge === "boolean" ? raw.fullscreenRandomShowConsumeBadge : fallback.fullscreenRandomShowConsumeBadge,
        badgeSize: clampNumber(raw.badgeSize, 1, 64, fallback.badgeSize),
        labelTextPercent: clampNumber(raw.labelTextPercent, 0, 150, fallback.labelTextPercent),
        avatarSize: clampNumber(raw.avatarSize, 32, 160, fallback.avatarSize),
        consumeBadgeSize: clampNumber(raw.consumeBadgeSize, 10, 160, fallback.consumeBadgeSize),
        memberEmojiScale: clampNumber(raw.memberEmojiScale, 100, 800, fallback.memberEmojiScale)
    };
}
function sanitizeVisual(visual, hasSavedThemeTextStyles = Boolean(visual?.themeTextStyles && typeof visual.themeTextStyles === "object")) {
    visual = updateThemeVisual(visual, {}, defaultConfig.visual);
    const current = { ...visual };
    delete current.labelTextSize;
    delete current.enableEffects;
    delete current.animationType;
    delete current.customCss;
    const customThemes = normalizeCustomThemes(visual.customThemes);
    const themeKeys = [...builtInSkins, ...customThemes.map((theme) => theme.id)];
    const legacyTextStyles = sanitizeTextStyles(visual.textStyles);
    const rawThemeTextStyles = hasSavedThemeTextStyles && visual.themeTextStyles && typeof visual.themeTextStyles === "object" ? visual.themeTextStyles : {};
    const defaultThemeTextStyles = createDefaultThemeTextStyles();
    const themeTextStyles = Object.fromEntries(themeKeys.map((skin) => {
        const fallback = hasSavedThemeTextStyles ? (defaultThemeTextStyles[skin] ?? createDefaultTextStyles()) : legacyTextStyles;
        if (skin === "fullscreenRandomII" && !rawThemeTextStyles[skin]) return [skin, defaultThemeTextStyles[skin]];
        const textStyles = sanitizeTextStyles(rawThemeTextStyles[skin], fallback);
        const shouldRestoreLightThemeDefaults = ["whiteFox", "frostGlass", "sakura"].includes(skin) && isLegacySharedThemeTextStyle(textStyles);
        return [skin, shouldRestoreLightThemeDefaults ? defaultThemeTextStyles[skin] : textStyles];
    }));
    const hasSavedThemeVisualSettings = Boolean(visual.themeVisualSettings && typeof visual.themeVisualSettings === "object");
    const defaultThemeVisualSettings = createDefaultThemeVisualSettings();
    const legacyThemeVisualSettings = {
        ...defaultThemeVisualSettings.tier,
        ...Object.fromEntries(themeVisualSettingKeys.map((key) => [key, visual[key]]))
    };
    const themeVisualSettings = Object.fromEntries(themeKeys.map((skin) => [
        skin,
        sanitizeThemeVisualSettings(
            visual.themeVisualSettings?.[skin],
            hasSavedThemeVisualSettings ? (defaultThemeVisualSettings[skin] ?? defaultThemeVisualSettings.tier) : legacyThemeVisualSettings
        )
    ]));
    delete current.textStyles;
    const cardSkin = isBuiltInSkin(visual.cardSkin) || customThemes.some((theme) => theme.id === visual.cardSkin)
        ? visual.cardSkin
        : defaultConfig.visual.cardSkin;
    return {
        ...current,
        uiCollapse: sanitizeUiCollapse(visual.uiCollapse),
        fontSize: clampNumber(visual.fontSize, 1, 128, defaultConfig.visual.fontSize),
        cardWidth: clampNumber(visual.cardWidth, 100, 1200, defaultConfig.visual.cardWidth),
        opacity: clampNumber(migrateOpacity(visual.opacity), 0, 1, defaultConfig.visual.opacity),
        avatarOpacity: clampNumber(visual.avatarOpacity, 0, 1, defaultConfig.visual.avatarOpacity),
        labelOpacity: clampNumber(visual.labelOpacity, 0, 1, defaultConfig.visual.labelOpacity),
        borderOpacity: clampNumber(visual.borderOpacity, 0, 1, defaultConfig.visual.borderOpacity),
        transparentOutline: typeof visual.transparentOutline === "boolean"
            ? visual.transparentOutline
            : defaultConfig.visual.transparentOutline,
        contentOpacity: clampNumber(visual.contentOpacity, 0, 1, defaultConfig.visual.contentOpacity),
        scale: clampNumber(visual.scale, 0.01, 6, defaultConfig.visual.scale),
        gap: clampNumber(visual.gap, 1, 128, defaultConfig.visual.gap),
        maxVisible: Math.round(clampNumber(visual.maxVisible, 1, 40, defaultConfig.visual.maxVisible)),
        displayDurationEnabled: typeof visual.displayDurationEnabled === "boolean"
            ? visual.displayDurationEnabled
            : defaultConfig.visual.displayDurationEnabled,
        displayDurationSeconds: Math.round(clampNumber(visual.displayDurationSeconds, 1, Infinity, defaultConfig.visual.displayDurationSeconds)),
        fullscreenRandomSize: clampNumber(visual.fullscreenRandomSize, 1, 128, defaultConfig.visual.fullscreenRandomSize),
        fullscreenRandomHoldSeconds: Number(clampNumber(visual.fullscreenRandomHoldSeconds, 0.2, Infinity, defaultConfig.visual.fullscreenRandomHoldSeconds).toFixed(1)),
        fullscreenRandomMotion: clampNumber(visual.fullscreenRandomMotion, 0, 12, defaultConfig.visual.fullscreenRandomMotion),
        fullscreenRandomBadgeEffects: sanitizeFullscreenRandomBadgeEffects(visual.fullscreenRandomBadgeEffects ?? themeVisualSettings[cardSkin]?.fullscreenRandomBadgeEffects, defaultConfig.visual.fullscreenRandomBadgeEffects),
        exclusiveRocket: normalizeExclusiveRocket(visual.exclusiveRocket),
        exclusiveMoon: normalizeExclusiveMoon(visual.exclusiveMoon),
        exclusiveCrown: normalizeExclusiveCrown(visual.exclusiveCrown),
        exclusiveMoonBoat: normalizeExclusiveMoonBoat(visual.exclusiveMoonBoat),
        exclusiveFlower: normalizeExclusiveFlower(visual.exclusiveFlower),
        dualFormBorder: normalizeDualFormBorder(visual.dualFormBorder),
        cowboyBorder: normalizeCowboyBorder(visual.cowboyBorder),
        identityBadges:normalizeIdentityBadges(visual.identityBadges),
        nicknameMode: ["hidden","limit"].includes(visual.nicknameMode) ? visual.nicknameMode : "full",
        nicknameLimit: Math.round(clampNumber(visual.nicknameLimit, 1, 999, 3)),
        giftActionText: typeof visual.giftActionText === "string" ? visual.giftActionText.slice(0, 80) : defaultConfig.visual.giftActionText,
        fullscreenRandomShowAvatar: typeof visual.fullscreenRandomShowAvatar === "boolean" ? visual.fullscreenRandomShowAvatar : defaultConfig.visual.fullscreenRandomShowAvatar,
        fullscreenRandomShowConsumeBadge: typeof visual.fullscreenRandomShowConsumeBadge === "boolean" ? visual.fullscreenRandomShowConsumeBadge : defaultConfig.visual.fullscreenRandomShowConsumeBadge,
        badgeSize: clampNumber(visual.badgeSize, 1, 64, defaultConfig.visual.badgeSize),
        labelTextPercent: clampNumber(visual.labelTextPercent, 0, 150, defaultConfig.visual.labelTextPercent),
        avatarSize: clampNumber(visual.avatarSize, 32, 160, defaultConfig.visual.avatarSize),
        consumeBadgeSize: clampNumber(visual.consumeBadgeSize, 10, 160, defaultConfig.visual.consumeBadgeSize),
        memberEmojiScale: clampNumber(visual.memberEmojiScale, 100, 800, defaultConfig.visual.memberEmojiScale),
        memberEmojiBoxScale: defaultConfig.visual.memberEmojiBoxScale,
        cardSkin,
        themeTextStyles,
        themeVisualSettings,
        customThemes
    };
}
function sanitizeMessages(messages) {
    return {
        ...defaultConfig.messages,
        ...messages,
        starGuard: false,
        member: false,
        other: false
    };
}
const store = new Store({
    name: "gugu-danmaku",
    defaults: {
        config: defaultConfig
    }
});
export function loadConfig() {
    const saved = store.get("config");
    const savedVisual = store.get("config.visual") ?? {};
    const migrated = {
        ...defaultConfig,
        ...saved,
        roomId: sanitizeText(store.get("config.roomId")),
        douyinId: sanitizeText(store.get("config.douyinId"), sanitizeText(store.get("config.roomId"))),
        douyinIdHistory: sanitizeHistory(store.get("config.douyinIdHistory")),
        resolvedRoomId: sanitizeText(store.get("config.resolvedRoomId")),
        cloudServiceBaseUrl: sanitizeCloudServiceBaseUrl(store.get("config.cloudServiceBaseUrl")),
        controlScale: clampNumber(store.get("config.controlScale"), 0.7, 1.25, defaultConfig.controlScale),
        messages: sanitizeMessages(store.get("config.messages")),
        visual: {
            ...defaultConfig.visual,
            ...savedVisual,
            themeCss: migrateThemeCss(savedVisual.themeCss)
        }
    };
    delete migrated.gift;
    if (!migrated.douyinId && migrated.roomId) {
        migrated.douyinId = migrated.roomId;
    }
    if (migrated.douyinId && !migrated.douyinIdHistory.includes(migrated.douyinId)) {
        migrated.douyinIdHistory = [migrated.douyinId, ...migrated.douyinIdHistory].slice(0, 12);
    }
    if (migrated.socketUrl.includes(":8888")) {
        migrated.socketUrl = defaultConfig.socketUrl;
    }
    migrated.messages = sanitizeMessages(migrated.messages);
    migrated.specialUsers = sanitizeSpecialUsers(migrated.specialUsers);
    migrated.visual = sanitizeVisual(migrated.visual, Boolean(savedVisual.themeTextStyles && typeof savedVisual.themeTextStyles === "object"));
    store.set("config", migrated);
    return migrated;
}
export function saveConfig(config) {
    store.set("config", {
        ...config,
        roomId: sanitizeText(config.roomId),
        douyinId: sanitizeText(config.douyinId),
        douyinIdHistory: sanitizeHistory(config.douyinIdHistory),
        resolvedRoomId: sanitizeText(config.resolvedRoomId),
        cloudServiceBaseUrl: sanitizeCloudServiceBaseUrl(config.cloudServiceBaseUrl),
        controlScale: clampNumber(config.controlScale, 0.7, 1.25, defaultConfig.controlScale),
        messages: sanitizeMessages(config.messages),
        specialUsers: sanitizeSpecialUsers(config.specialUsers),
        visual: sanitizeVisual({
            ...defaultConfig.visual,
            ...config.visual,
            themeCss: migrateThemeCss(config.visual.themeCss)
        }, Boolean(config.visual.themeTextStyles && typeof config.visual.themeTextStyles === "object"))
    });
    return loadConfig();
}
export function loadOverlayWindowBounds() {
    const bounds = store.get("overlayWindowBounds");
    if (!bounds)
        return undefined;
    if (!Number.isFinite(bounds.x) ||
        !Number.isFinite(bounds.y) ||
        !Number.isFinite(bounds.width) ||
        !Number.isFinite(bounds.height)) {
        return undefined;
    }
    if (bounds.width < 360 || bounds.height < 240)
        return undefined;
    return bounds;
}
export function saveOverlayWindowBounds(bounds) {
    store.set("overlayWindowBounds", bounds);
}
