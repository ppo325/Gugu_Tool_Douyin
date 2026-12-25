import {normalizeDualFormState} from './dualFormBorder.js';
function cleanId(value) {
    return typeof value === "string" ? value.trim() : "";
}

export const defaultEntryMediaCooldown = 30;
export function normalizeEntryMediaCooldown(value) {
    if (!Number.isFinite(value)) return defaultEntryMediaCooldown;
    return Math.round(Math.min(1440, Math.max(0, value)) * 10) / 10;
}

const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:'';
export function personalColors(item) {
    return {
        randomBadgeMode: ['duo','cycle','swap'].includes(item?.randomBadgeMode)?item.randomBadgeMode:'gold',
        randomBadgeColorEnd: hex(item?.randomBadgeColorEnd)||'#ed659d',
        randomBadgeSpeed: Number.isFinite(item?.randomBadgeSpeed)?Math.max(.5,Math.min(12,item.randomBadgeSpeed)):2.4,
        angelColor: hex(item?.angelColor),
        devilColor: hex(item?.devilColor)
    };
}
export function personalBadge(user,level) {
    if(!user?.randomBadgeEnabled||!hex(user.randomBadgeColor))return level;
    const {randomBadgeMode:mode,randomBadgeColorEnd:colorEnd,randomBadgeSpeed:speed}=personalColors(user);
    return {...level,enabled:true,width:level?.width||2,mode,color:user.randomBadgeColor,colorEnd,speed,
        obfuscatedEnabled:false,heartbeatEnabled:mode!=='gold'&&level?.heartbeatEnabled===true};
}
export function personalDualColors(user,global) {
    if(!user?.angelColor&&!user?.devilColor)return global;
    return {...global,angelColor:hex(user.angelColor)||global?.angelColor,devilColor:hex(user.devilColor)||global?.devilColor};
}
export function normalizeSpecialUsers(value) {
    if (!Array.isArray(value)) return [];
    return value.map((item) => ({
        id: cleanId(item?.id),
        match: cleanId(item?.match),
        label: typeof item?.label === "string" ? item.label.slice(0, 80) : "专属",
        color: /^#[0-9a-f]{6}$/iu.test(item?.color ?? "") ? item.color : "#f59e0b",
        entryMediaRuleId: cleanId(item?.entryMediaRuleId).slice(0, 100),
        entryMediaCooldown: normalizeEntryMediaCooldown(item?.entryMediaCooldown),
        rocketEnabled: item?.rocketEnabled === true,
        moonEnabled: item?.moonEnabled === true,
        crownEnabled: item?.crownEnabled === true,
        moonBoatEnabled: item?.moonBoatEnabled === true,
    flowerEnabled: item?.flowerEnabled === true,
        dualFormEnabled: item?.dualFormEnabled === true,
        cowboyEnabled: item?.cowboyEnabled === true,
        dualFormState: normalizeDualFormState(item?.dualFormState),
        gradientEnabled: item?.gradientEnabled === true,
        ...personalColors(item),
        randomBadgeEnabled: item?.randomBadgeEnabled === true && /^#[0-9a-f]{6}$/iu.test(item?.randomBadgeColor ?? ""),
        randomBadgeColor: /^#[0-9a-f]{6}$/iu.test(item?.randomBadgeColor ?? "") ? item.randomBadgeColor : "#f6c453"
    }));
}

export function findSpecialUser(message, rules) {
    const douyinId = cleanId(message?.douyinId);
    if (!douyinId) return undefined;
    return Array.isArray(rules) ? rules.find((item) => cleanId(item?.match) === douyinId) : undefined;
}

export function specialUserBadgeOverride(message, rules) {
    const user = findSpecialUser(message, rules);
    return user?.randomBadgeEnabled === true && /^#[0-9a-f]{6}$/iu.test(user.randomBadgeColor ?? "")
        ? user.randomBadgeColor : undefined;
}
