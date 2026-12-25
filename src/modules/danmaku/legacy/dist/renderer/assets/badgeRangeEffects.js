import { normalizeHeartbeatSettings } from "./heartbeatSettings.js";

export const obfuscatedBorderFields = [
    ["obfuscatedSize", "乱码大小", 8, 40, 16],
    ["obfuscatedGap", "与弹幕底框间距", 2, 40, 8],
];

function normalizeBadgeMotion(item, heartbeat, obfuscated, base = {}) {
    return {
        ...normalizeHeartbeatSettings({ ...base, ...item }, heartbeat),
        ...Object.fromEntries(obfuscatedBorderFields.map(([key, , min, max, fallback]) => [
            key, clampFullscreenBadgeNumber(item[key], min, max, base[key] ?? fallback),
        ])),
        obfuscatedEnabled: typeof item.obfuscatedEnabled === "boolean"
            ? item.obfuscatedEnabled : base.obfuscatedEnabled ?? obfuscated
    };
}
const fullscreenRandomBadgeRangeDefaults = {
    level0to1: [0, 1],
    level2to8: [2, 6],
    level9to15: [7, 9],
    level16to30: [10, 15],
    upperLevel16to30: [16, 30]
};
export const fullscreenRandomBadgeRangeKeys = Object.keys(fullscreenRandomBadgeRangeDefaults);
export function createDefaultFullscreenRandomBadgeEffects() {
    return {
        level0to1: { name: "金色外圈", enabled: true, mode: "gold", width: 2, color: "#f6c453", colorEnd: "#ed659d", speed: 0, minLevel: 0, maxLevel: 1, ...normalizeBadgeMotion({}, false, false) },
        level2to8: { name: "金色外圈", enabled: true, mode: "gold", width: 2, color: "#f6c453", colorEnd: "#ed659d", speed: 0, minLevel: 2, maxLevel: 6, ...normalizeBadgeMotion({}, false, false) },
        level9to15: { name: "彩色动态渐变框", enabled: true, mode: "gradient", width: 2, color: "#f6c453", colorEnd: "#ed659d", speed: 1.8, minLevel: 7, maxLevel: 9, ...normalizeBadgeMotion({}, false, false) },
        level16to30: { name: "彩色动态渐变框", enabled: true, mode: "gradient", width: 2, color: "#f6c453", colorEnd: "#ed659d", speed: 2.4, minLevel: 10, maxLevel: 15, ...normalizeBadgeMotion({}, true, false) },
        upperLevel16to30: { name: "黑白乱码框", enabled: true, mode: "gradient", width: 2, color: "#f6c453", colorEnd: "#ed659d", speed: 2.4, minLevel: 16, maxLevel: 30, ...normalizeBadgeMotion({}, false, true) }
    };
}
function nonNegativeInteger(value) {
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
}
function clampFullscreenBadgeNumber(value, min, max, fallback) {
    return typeof value === "number" && Number.isFinite(value)
        ? Math.min(max, Math.max(min, value))
        : fallback;
}
export function validateFullscreenRandomBadgeEffects(value) {
    if(!value || !Object.keys(value).length)return {valid:false,message:"至少保留一个等级区间。"};
    const ranges = Object.keys(value || {}).map((key) => {
        const item = value?.[key];
        return { key, minLevel: nonNegativeInteger(item?.minLevel), maxLevel: nonNegativeInteger(item?.maxLevel) };
    });
    for (const range of ranges) {
        if (range.minLevel === undefined || range.maxLevel === undefined)
            return { valid: false, message: "灯牌等级必须是非负整数。" };
        if (range.minLevel > range.maxLevel)
            return { valid: false, message: "灯牌起始等级不能大于结束等级。" };
    }
    ranges.sort((a,b) => a.minLevel - b.minLevel);
    for (let index = 1; index < ranges.length; index++) {
        if (ranges[index].minLevel <= ranges[index-1].maxLevel)
            return { valid:false, message:"灯牌等级区间不能重叠。" };
    }
    return { valid: true, message: "" };
}
export function normalizeFullscreenRandomBadgeEffects(value, fallback = createDefaultFullscreenRandomBadgeEffects()) {
    const raw = value && typeof value === "object" ? value : {};
    const defaults = createDefaultFullscreenRandomBadgeEffects();
    const legacyKeys = {
        level0to1: "level1to9",
        level2to8: "level1to9",
        level9to15: "level10to15",
        level16to30: "level16to99"
    };
    const custom = Object.keys(raw).filter(key => /^custom_[a-z0-9_-]{1,100}$/i.test(key));
    const normalized = Object.fromEntries((custom.length ? custom : fullscreenRandomBadgeRangeKeys).map((key) => {
        const item = raw[key] && typeof raw[key] === "object"
            ? raw[key]
            : raw[legacyKeys[key]] && typeof raw[legacyKeys[key]] === "object"
                ? raw[legacyKeys[key]]
                : {};
        const base = fallback[key] ?? defaults[key] ?? defaults.level0to1;
        const mode = ["gold","gradient","duo","cycle","swap"].includes(item.mode) ? item.mode : base.mode;
        const [defaultMin, defaultMax] = fullscreenRandomBadgeRangeDefaults[key] ?? [0,0];
        return [key, {
            name: typeof item.name === "string" && item.name.trim() ? item.name.trim().slice(0, 80) : base.name,
            enabled: typeof item.enabled === "boolean" ? item.enabled : base.enabled,
            mode,
            width: clampFullscreenBadgeNumber(item.width, 0, 12, base.width),
            color: typeof item.color === "string" && /^#[0-9a-f]{6}$/iu.test(item.color) ? item.color : base.color,
            colorEnd: typeof item.colorEnd === "string" && /^#[0-9a-f]{6}$/iu.test(item.colorEnd) ? item.colorEnd : base.colorEnd ?? "#ed659d",
            speed: clampFullscreenBadgeNumber(item.speed, mode === "gold" ? 0 : 0.5, 12, mode !== "gold" ? base.speed || 1.8 : base.speed),
            minLevel: nonNegativeInteger(item.minLevel) ?? defaultMin,
            maxLevel: nonNegativeInteger(item.maxLevel) ?? defaultMax,
            ...normalizeBadgeMotion(item, base.heartbeatEnabled, base.obfuscatedEnabled, base)
        }];
    }));
    if (custom.length) return validateFullscreenRandomBadgeEffects(normalized).valid ? normalized : fallback;
    if (!raw.upperLevel16to30) {
        const former = normalized.level16to30;
        if (former.minLevel === 10 && former.maxLevel === 30) former.maxLevel = 15;
        const added = normalized.upperLevel16to30;
        const other = fullscreenRandomBadgeRangeKeys.filter(key => key !== "upperLevel16to30").map(key => normalized[key]);
        if (other.some(range => range.minLevel <= added.maxLevel && added.minLevel <= range.maxLevel)) {
            const next = Math.max(...other.map(range => range.maxLevel)) + 1;
            Object.assign(added, { minLevel: next, maxLevel: Math.min(next + 14, Number.MAX_SAFE_INTEGER), enabled: false });
        }
    }
    if (!validateFullscreenRandomBadgeEffects(normalized).valid) {
        return Object.fromEntries(fullscreenRandomBadgeRangeKeys.map((key) => [
            key,
            { ...normalized[key], minLevel: fallback[key]?.minLevel ?? fullscreenRandomBadgeRangeDefaults[key][0], maxLevel: fallback[key]?.maxLevel ?? fullscreenRandomBadgeRangeDefaults[key][1] }
        ]));
    }
    return normalized;
}
export function resolveFullscreenRandomBadgeRange(level, effects, { normalized = false } = {}) {
    const numericLevel = Number(level);
    if (!Number.isSafeInteger(numericLevel) || numericLevel < 0)
        return null;
    const ranges = normalized ? effects : normalizeFullscreenRandomBadgeEffects(effects);
    return Object.keys(ranges).find((key) => numericLevel >= ranges[key].minLevel && numericLevel <= ranges[key].maxLevel) ?? null;
}

// The renderer replaces settings on edit. Avoid re-normalizing every incoming message.
const badgeCache = new WeakMap();
export function renderedRanges(raw) {
    if (!raw || typeof raw !== "object") return createDefaultFullscreenRandomBadgeEffects();
    if (!badgeCache.has(raw)) badgeCache.set(raw, normalizeFullscreenRandomBadgeEffects(raw));
    return badgeCache.get(raw);
}

export function extendRanges(items, id) {
    const entries = Object.entries(items).sort((a,b) => a[1].minLevel-b[1].minLevel);
    const result = {...items};
    let start = 0;
    for (const [,item] of entries) {
        if (start < item.minLevel) {
            result[id] = {...item, minLevel:start, maxLevel:item.minLevel-1};
            return result;
        }
        start = item.maxLevel+1;
    }
    const [key, widest] = entries.reduce((a,b) => a[1].maxLevel-a[1].minLevel >= b[1].maxLevel-b[1].minLevel ? a:b);
    if (widest.minLevel < widest.maxLevel) {
        start = widest.minLevel + Math.ceil((widest.maxLevel-widest.minLevel)/2);
        result[key] = {...widest, maxLevel:start-1};
    }
    result[id] = {...widest,minLevel:start,maxLevel:Math.max(start,widest.maxLevel)};
    return result;
}
