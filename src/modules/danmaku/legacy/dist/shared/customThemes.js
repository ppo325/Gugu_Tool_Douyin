export { createDefaultFullscreenRandomBadgeEffects, normalizeFullscreenRandomBadgeEffects, validateFullscreenRandomBadgeEffects, resolveFullscreenRandomBadgeRange } from "../renderer/assets/badgeRangeEffects.js";
import {newSkinNames,randomIIText} from "../renderer/assets/builtInThemeTemplates.js";
export const builtInSkins = ["tier","whiteFox","frostGlass","sakura","cyber","fullscreenRandom","fullscreenRandomII","christmas","transparent",...Object.keys(newSkinNames)];
export const maxCustomThemes = 5;
export const themeVariantLabels = {
    chat: "普通弹幕",
    gift: "礼物",
    memberOpen: "会员开通",
    starGuardOpen: "星守护开通"
};
export const themeElementLabels = {
    avatar: "头像",
    nickname: "昵称",
    badges: "用户标签",
    content: "弹幕正文",
    consumeBadge: "消费等级图",
    giftLabel: "赠送文字",
    giftIcon: "礼物图标",
    giftCount: "礼物数量"
};
const elementKeys = Object.keys(themeElementLabels);
const assetKinds = ["image", "texture", "frame", "decoration", "font"];
const avatarShapes = ["circle", "rounded", "square", "hexagon", "diamond"];
const enterAnimations = [
    "none",
    "float",
    "bounce",
    "slide",
    "flip",
    "flash",
    "swingDrop",
    "springPop",
    "zoomSpin",
    "neonPulse",
    "comet"
];
const updateAnimations = ["bounce", "pulse", "shake", "spin", "flash"];
const exitAnimations = ["fade", "slideUp", "shrink", "flip", "dissolve"];
export const textStyleKeys = ["nickname", "badges", "content", "giftLabel", "giftCount"];
const defaultTextStyle = {
    color: "#f8fafc",
    fontFamily: "Microsoft YaHei UI",
    fontSize: 18,
    fontWeight: 400,
    fontStyle: "normal",
    textDecoration: "none",
    outlineColor: "#000000",
    outlineWidth: 0
};
const lightThemeTextColors = {
    whiteFox: {
        nicknameColor: "#30343a",
        badgesColor: "#30343a",
        contentColor: "#30343a",
        giftLabelColor: "#30343a",
        giftCountColor: "#9a5c00"
    },
    frostGlass: {
        nicknameColor: "#152334",
        badgesColor: "#152334",
        contentColor: "#152334",
        giftLabelColor: "#152334",
        giftCountColor: "#0c6c9b"
    },
    sakura: {
        nicknameColor: "#3a2430",
        badgesColor: "#3a2430",
        contentColor: "#3a2430",
        giftLabelColor: "#3a2430",
        giftCountColor: "#c62865"
    }
};
export function createDefaultTextStyles({ nicknameColor = "#ffffff", badgesColor = "#ffffff", contentColor = "#f8fafc", giftLabelColor = "#f8fafc", giftCountColor = "#f7d777" } = {}) {
    return {
        nickname: { ...defaultTextStyle, color: nicknameColor, fontWeight: 700 },
        badges: { ...defaultTextStyle, color: badgesColor, fontWeight: 700 },
        content: { ...defaultTextStyle, color: contentColor },
        giftLabel: { ...defaultTextStyle, color: giftLabelColor },
        giftCount: { ...defaultTextStyle, color: giftCountColor, fontWeight: 700 }
    };
}
export function createDefaultThemeTextStyles() {
    const profiles = Object.fromEntries(builtInSkins.map((skin) => [skin, createDefaultTextStyles(lightThemeTextColors[skin]) ]));
    for (const [key,style] of Object.entries(randomIIText)) Object.assign(profiles.fullscreenRandomII[key],style);
    return profiles;
}
export function isLegacySharedThemeTextStyle(value) {
    const legacy = createDefaultTextStyles();
    return textStyleKeys.every((key) => Object.entries(legacy[key]).every(([property, expected]) => value?.[key]?.[property] === expected));
}
export { themeVisualSettingKeys } from "../renderer/assets/themeSettings.js";
export function createDefaultThemeVisualSettings() {
    const defaults = {
        opacity: 1,
        avatarOpacity: 1,
        labelOpacity: 1,
        borderOpacity: 1,
        contentOpacity: 1,
        cardWidth: 420,
        scale: 1,
        gap: 12,
        maxVisible: 8,
        displayDurationEnabled: false,
        displayDurationSeconds: 12,
        fullscreenRandomSize: 18,
        fullscreenRandomHoldSeconds: 1,
        nicknameMode: "full", nicknameLimit: 3,
        giftActionText: "赠送",
        fullscreenRandomShowAvatar: false,
        fullscreenRandomShowConsumeBadge: false,
        badgeSize: 12,
        labelTextPercent: 100,
        avatarSize: 70,
        consumeBadgeSize: 32,
        memberEmojiScale: 400
    };
    return Object.fromEntries(builtInSkins.map((skin) => [skin, { ...defaults, opacity: skin === "christmas" ? 0 : defaults.opacity }]));
}
const legacyDefaultElements = {
    avatar: { mode: "grid", column: 1, span: 2, row: 1, x: 0, y: 0, z: 3, hidden: false },
    nickname: { mode: "grid", column: 3, span: 10, row: 1, x: 0, y: 0, z: 2, hidden: false },
    badges: { mode: "grid", column: 3, span: 10, row: 2, x: 0, y: 0, z: 2, hidden: false },
    content: { mode: "grid", column: 3, span: 10, row: 3, x: 0, y: 0, z: 2, hidden: false },
    consumeBadge: { mode: "grid", column: 1, span: 2, row: 2, x: 0, y: 8, z: 5, hidden: false },
    giftLabel: { mode: "grid", column: 3, span: 2, row: 3, x: 0, y: 0, z: 2, hidden: false },
    giftIcon: { mode: "grid", column: 5, span: 3, row: 3, x: 0, y: 0, z: 2, hidden: false },
    giftCount: { mode: "grid", column: 8, span: 3, row: 3, x: 0, y: 0, z: 2, hidden: false }
};
const defaultElements = {
    avatar: { mode: "grid", column: 1, span: 2, row: 1, x: 0, y: 0, z: 3, hidden: false },
    nickname: { mode: "grid", column: 3, span: 3, row: 1, x: 0, y: 0, z: 2, hidden: false },
    badges: { mode: "grid", column: 6, span: 7, row: 1, x: 0, y: 0, z: 2, hidden: false },
    content: { mode: "grid", column: 3, span: 10, row: 2, x: 0, y: 0, z: 2, hidden: false },
    consumeBadge: { mode: "grid", column: 1, span: 2, row: 1, x: 0, y: 0, z: 5, hidden: true },
    giftLabel: { mode: "grid", column: 3, span: 2, row: 2, x: 0, y: 0, z: 2, hidden: false },
    giftIcon: { mode: "grid", column: 5, span: 2, row: 2, x: 0, y: 0, z: 2, hidden: false },
    giftCount: { mode: "grid", column: 7, span: 3, row: 2, x: 0, y: 0, z: 2, hidden: false }
};
const variantColors = {
    chat: {
        backgroundColor: "#16242a",
        backgroundColor2: "#0d151c",
        accentColor: "#59e4d2",
        borderColor: "#59e4d2"
    },
    gift: {
        backgroundColor: "#2c2515",
        backgroundColor2: "#17130c",
        accentColor: "#f7d777",
        borderColor: "#d6b75b"
    },
    memberOpen: {
        backgroundColor: "#112a3b",
        backgroundColor2: "#0c1725",
        accentColor: "#60a5fa",
        borderColor: "#38bdf8"
    },
    starGuardOpen: {
        backgroundColor: "#302338",
        backgroundColor2: "#18111e",
        accentColor: "#f9a8d4",
        borderColor: "#f472b6"
    }
};
function cloneElements() {
    return Object.fromEntries(elementKeys.map((key) => [key, { ...defaultElements[key] }]));
}
export function createDefaultThemeStyle(variant) {
    return {
        ...variantColors[variant],
        textColor: "#f8fafc",
        nicknameColor: "#ffffff",
        textStyles: createDefaultTextStyles(),
        borderWidth: 2,
        radius: 12,
        paddingX: 16,
        paddingY: 14,
        columnGap: 8,
        rowGap: 6,
        minHeight: 92,
        shadowColor: "#000000",
        shadowBlur: 24,
        textureAssetId: "",
        textureOpacity: 0.28,
        materialAssetId: "",
        materialOpacity: 1,
        materialOutsetX: 24,
        materialOutsetY: 16,
        materialOffsetX: 0,
        materialOffsetY: 0,
        materialHideDefaultSurface: false,
        materialOutlineEnabled: false,
        materialOutlineWidth: 4,
        materialOutlineColor: variantColors[variant].borderColor,
        avatarShape: "circle",
        avatarScale: 100,
        avatarBorderColor: variantColors[variant].accentColor,
        avatarBorderWidth: 2,
        avatarDecorationAssetId: "",
        alternateSides: false,
        fontAssetId: "",
        enterAnimation: variant === "gift" ? "springPop" : "float",
        updateAnimation: "bounce",
        exitAnimation: "fade",
        elements: cloneElements()
    };
}
export function createCustomTheme(id, name = "我的主题", now = Date.now()) {
    return {
        schemaVersion: 1,
        id,
        name,
        author: "",
        description: "",
        createdAt: now,
        updatedAt: now,
        assets: [],
        styles: {
            chat: createDefaultThemeStyle("chat"),
            gift: createDefaultThemeStyle("gift"),
            memberOpen: createDefaultThemeStyle("memberOpen"),
            starGuardOpen: createDefaultThemeStyle("starGuardOpen")
        },
        customCss: ""
    };
}
export function isBuiltInSkin(value) {
    return builtInSkins.includes(value);
}
export function customThemeForConfig(config) {
    return config.visual.customThemes.find((theme) => theme.id === config.visual.cardSkin);
}
export function themeVariantForMessage(message) {
    if (message.type !== "gift")
        return "chat";
    const marker = `${message.giftName ?? ""} ${message.content ?? ""}`;
    if (/会员开通|开通会员|月度会员/iu.test(marker))
        return "memberOpen";
    if (/星守护开通|开通星守护/iu.test(marker))
        return "starGuardOpen";
    return "gift";
}
function numberValue(value, min, max, fallback) {
    return typeof value === "number" && Number.isFinite(value)
        ? Math.min(max, Math.max(min, value))
        : fallback;
}
function stringValue(value, fallback, maxLength = 200) {
    return typeof value === "string" ? value.slice(0, maxLength) : fallback;
}
function boolValue(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
}
function enumValue(value, values, fallback) {
    return typeof value === "string" && values.includes(value) ? value : fallback;
}
function normalizeTextStyles(value, fallback) {
    const item = value && typeof value === "object" ? value : {};
    return Object.fromEntries(textStyleKeys.map((key) => {
        const current = item[key] && typeof item[key] === "object" ? item[key] : {};
        const base = fallback[key] ?? defaultTextStyle;
        return [key, {
            color: stringValue(current.color, base.color, 80),
            fontFamily: stringValue(current.fontFamily, base.fontFamily, 200),
            fontSize: numberValue(current.fontSize, 1, 128, base.fontSize),
            fontWeight: current.fontWeight === 700 ? 700 : current.fontWeight === 600 ? 600 : 400,
            fontStyle: enumValue(current.fontStyle, ["normal", "italic"], base.fontStyle),
            textDecoration: enumValue(current.textDecoration, ["none", "underline"], base.textDecoration),
            outlineColor: stringValue(current.outlineColor, base.outlineColor, 80),
            outlineWidth: numberValue(current.outlineWidth, 0, 12, base.outlineWidth)
        }];
    }));
}
function normalizeElement(value, fallback) {
    const item = value && typeof value === "object" ? value : {};
    return {
        mode: item.mode === "absolute" ? "absolute" : "grid",
        column: Math.round(numberValue(item.column, 1, 12, fallback.column) * 10) / 10,
        span: Math.round(numberValue(item.span, 1, 12, fallback.span)),
        row: Math.round(numberValue(item.row, 1, 8, fallback.row) * 10) / 10,
        x: numberValue(item.x, -600, 1200, fallback.x),
        y: numberValue(item.y, -600, 1200, fallback.y),
        z: Math.round(numberValue(item.z, 0, 20, fallback.z)),
        hidden: boolValue(item.hidden, fallback.hidden)
    };
}
function sameLayout(a, b) {
    return (a.mode === b.mode &&
        a.column === b.column &&
        a.span === b.span &&
        a.row === b.row &&
        a.x === b.x &&
        a.y === b.y &&
        a.z === b.z &&
        a.hidden === b.hidden);
}
function normalizeStyle(value, fallback) {
    const item = value && typeof value === "object" ? value : {};
    const rawElements = item.elements && typeof item.elements === "object" ? item.elements : {};
    const elements = Object.fromEntries(elementKeys.map((key) => {
        const normalized = normalizeElement(rawElements[key], fallback.elements[key]);
        return [key, sameLayout(normalized, legacyDefaultElements[key]) ? { ...defaultElements[key] } : normalized];
    }));
    return {
        backgroundColor: stringValue(item.backgroundColor, fallback.backgroundColor, 80),
        backgroundColor2: stringValue(item.backgroundColor2, fallback.backgroundColor2, 80),
        textColor: stringValue(item.textColor, fallback.textColor, 80),
        nicknameColor: stringValue(item.nicknameColor, fallback.nicknameColor, 80),
        textStyles: normalizeTextStyles(item.textStyles, fallback.textStyles),
        accentColor: stringValue(item.accentColor, fallback.accentColor, 80),
        borderColor: stringValue(item.borderColor, fallback.borderColor, 80),
        borderWidth: numberValue(item.borderWidth, 0, 32, fallback.borderWidth),
        radius: numberValue(item.radius, 0, 96, fallback.radius),
        paddingX: numberValue(item.paddingX, 0, 120, fallback.paddingX),
        paddingY: numberValue(item.paddingY, 0, 120, fallback.paddingY),
        columnGap: numberValue(item.columnGap, 0, 64, fallback.columnGap),
        rowGap: numberValue(item.rowGap, 0, 64, fallback.rowGap),
        minHeight: numberValue(item.minHeight, 40, 800, fallback.minHeight),
        shadowColor: stringValue(item.shadowColor, fallback.shadowColor, 80),
        shadowBlur: numberValue(item.shadowBlur, 0, 120, fallback.shadowBlur),
        textureAssetId: stringValue(item.textureAssetId, fallback.textureAssetId, 120),
        textureOpacity: numberValue(item.textureOpacity, 0, 1, fallback.textureOpacity),
        materialAssetId: stringValue(item.materialAssetId, fallback.materialAssetId, 120),
        materialOpacity: numberValue(item.materialOpacity, 0, 1, fallback.materialOpacity),
        materialOutsetX: numberValue(item.materialOutsetX, 0, 400, fallback.materialOutsetX),
        materialOutsetY: numberValue(item.materialOutsetY, 0, 400, fallback.materialOutsetY),
        materialOffsetX: numberValue(item.materialOffsetX, -400, 400, fallback.materialOffsetX),
        materialOffsetY: numberValue(item.materialOffsetY, -400, 400, fallback.materialOffsetY),
        materialHideDefaultSurface: boolValue(item.materialHideDefaultSurface, fallback.materialHideDefaultSurface),
        materialOutlineEnabled: boolValue(item.materialOutlineEnabled, fallback.materialOutlineEnabled),
        materialOutlineWidth: numberValue(item.materialOutlineWidth, 0, 24, fallback.materialOutlineWidth),
        materialOutlineColor: stringValue(item.materialOutlineColor, fallback.materialOutlineColor, 80),
        avatarShape: enumValue(item.avatarShape, avatarShapes, fallback.avatarShape),
        avatarScale: numberValue(item.avatarScale, 25, 300, fallback.avatarScale),
        avatarBorderColor: stringValue(item.avatarBorderColor, fallback.avatarBorderColor, 80),
        avatarBorderWidth: numberValue(item.avatarBorderWidth, 0, 24, fallback.avatarBorderWidth),
        avatarDecorationAssetId: stringValue(item.avatarDecorationAssetId, fallback.avatarDecorationAssetId, 120),
        alternateSides: boolValue(item.alternateSides, fallback.alternateSides),
        fontAssetId: stringValue(item.fontAssetId, fallback.fontAssetId, 120),
        enterAnimation: enumValue(item.enterAnimation, enterAnimations, fallback.enterAnimation),
        updateAnimation: enumValue(item.updateAnimation, updateAnimations, fallback.updateAnimation),
        exitAnimation: enumValue(item.exitAnimation, exitAnimations, fallback.exitAnimation),
        elements
    };
}
function normalizeAsset(value) {
    if (!value || typeof value !== "object")
        return undefined;
    const item = value;
    const id = stringValue(item.id, "", 120).replace(/[^a-z0-9-]/giu, "");
    const fileName = stringValue(item.fileName, "", 180).replace(/[^a-z0-9._-]/giu, "");
    if (!id || !fileName)
        return undefined;
    return {
        id,
        name: stringValue(item.name, fileName, 180),
        fileName,
        mimeType: stringValue(item.mimeType, "application/octet-stream", 100),
        kind: enumValue(item.kind, assetKinds, "image"),
        bytes: Math.round(numberValue(item.bytes, 0, 25 * 1024 * 1024, 0))
    };
}
export function normalizeCustomTheme(value, idOverride) {
    if (!value || typeof value !== "object")
        return undefined;
    const item = value;
    const id = (idOverride ?? stringValue(item.id, "", 120)).replace(/[^a-z0-9-]/giu, "");
    if (!id)
        return undefined;
    const fallback = createCustomTheme(id, stringValue(item.name, "我的主题", 60), numberValue(item.createdAt, 0, Number.MAX_SAFE_INTEGER, Date.now()));
    const rawStyles = item.styles && typeof item.styles === "object" ? item.styles : {};
    const assets = Array.isArray(item.assets)
        ? item.assets.map(normalizeAsset).filter((asset) => Boolean(asset)).slice(0, 100)
        : [];
    return {
        schemaVersion: 1,
        id,
        name: stringValue(item.name, fallback.name, 60).trim() || fallback.name,
        author: stringValue(item.author, "", 60),
        description: stringValue(item.description, "", 300),
        createdAt: numberValue(item.createdAt, 0, Number.MAX_SAFE_INTEGER, fallback.createdAt),
        updatedAt: numberValue(item.updatedAt, 0, Number.MAX_SAFE_INTEGER, Date.now()),
        assets,
        styles: {
            chat: normalizeStyle(rawStyles.chat, fallback.styles.chat),
            gift: normalizeStyle(rawStyles.gift, fallback.styles.gift),
            memberOpen: normalizeStyle(rawStyles.memberOpen, fallback.styles.memberOpen),
            starGuardOpen: normalizeStyle(rawStyles.starGuardOpen, fallback.styles.starGuardOpen)
        },
        customCss: stringValue(item.customCss, "", 100_000)
            .replace(/@import[^;]+;/giu, "")
            .replace(/url\(\s*["']?(?:javascript|file):[^)]+\)/giu, "none")
    };
}
export function normalizeCustomThemes(value) {
    if (!Array.isArray(value))
        return [];
    const seen = new Set();
    const themes = [];
    for (const item of value) {
        const theme = normalizeCustomTheme(item);
        if (!theme || seen.has(theme.id))
            continue;
        seen.add(theme.id);
        themes.push(theme);
        if (themes.length >= maxCustomThemes)
            break;
    }
    return themes;
}
