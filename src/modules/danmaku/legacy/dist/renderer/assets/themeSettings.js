import {normalizeIIPalette} from './randomII.js';
import {normalizeIdentityBadges} from './identityBadgeStyle.js';
import {normalizeDualFormBorder} from "./dualFormBorder.js";
import {normalizeCowboyBorder} from "./cowboyBorder.js";
import {normalizeThemeEffects} from './themeEffects.js';
import { normalizeExclusiveMoonBoat } from "./exclusiveMoonBoat.js";
import { normalizeExclusiveFlower } from "./exclusiveFlower.js";
import { normalizeExclusiveCrown } from "./exclusiveCrown.js";
import { normalizeExclusiveRocket } from "./exclusiveRocket.js";
import { normalizeExclusiveMoon } from "./exclusiveMoon.js";
// Only the seven appearance groups belong to a theme. 专属用户 and UI folds stay global.
export const themeVisualSettingKeys = [
  "opacity", "avatarOpacity", "labelOpacity", "borderOpacity", "contentOpacity",
  "cardWidth", "scale", "gap", "maxVisible", "displayDurationEnabled",
  "displayDurationSeconds", "fullscreenRandomSize", "fullscreenRandomHoldSeconds", "fullscreenRandomMotion",
  "nicknameMode", "nicknameLimit", "giftActionText", "fullscreenRandomShowAvatar", "fullscreenRandomShowConsumeBadge",
  "badgeSize", "labelTextPercent", "avatarSize", "consumeBadgeSize", "memberEmojiScale"
];

const appearance = value => Object.fromEntries(themeVisualSettingKeys
  .filter(key => value?.[key] !== undefined).map(key => [key, value[key]]));

export function updateThemeVisual(visual, patch = {}, defaults = {}) {
  const active = visual.cardSkin ?? defaults.cardSkin ?? "tier";
  const selected = patch.cardSkin ?? active;
  const base = appearance(defaults);
  const profiles = Object.fromEntries(Object.entries(visual.themeVisualSettings ?? {})
    .map(([skin, profile]) => [skin, skin === "christmas" ? appearance(profile) : { ...base, ...appearance(profile) }]));
  // Current values are authoritative for older files whose active profile was stale.
  profiles[active] = { ...base, ...profiles[active], ...appearance(visual) };
  const initial = selected === "christmas" ? { ...profiles.fullscreenRandom, opacity: 0 } : {};
  const target = { ...base, ...initial, ...profiles[selected], ...appearance(patch) };
  profiles[selected] = target;
  return {
    ...visual,
    fullscreenRandomBadgeEffects: visual.fullscreenRandomBadgeEffects
      ?? visual.themeVisualSettings?.fullscreenRandom?.fullscreenRandomBadgeEffects,
    ...target,
    ...patch,
    randomIIPalette: normalizeIIPalette({...visual.randomIIPalette,...patch.randomIIPalette}),
    themeEffects: normalizeThemeEffects({...visual.themeEffects,...patch.themeEffects}),
    exclusiveRocket: normalizeExclusiveRocket({ ...visual.exclusiveRocket, ...patch.exclusiveRocket }),
    exclusiveMoon: normalizeExclusiveMoon({ ...visual.exclusiveMoon, ...patch.exclusiveMoon }),
    exclusiveCrown: normalizeExclusiveCrown({ ...visual.exclusiveCrown, ...patch.exclusiveCrown }),
    exclusiveMoonBoat: normalizeExclusiveMoonBoat({ ...visual.exclusiveMoonBoat, ...patch.exclusiveMoonBoat }),
    exclusiveFlower: normalizeExclusiveFlower({ ...visual.exclusiveFlower, ...patch.exclusiveFlower }),
    dualFormBorder: normalizeDualFormBorder({ ...visual.dualFormBorder, ...patch.dualFormBorder }),
    cowboyBorder: normalizeCowboyBorder({ ...visual.cowboyBorder, ...patch.cowboyBorder }),
    identityBadges: normalizeIdentityBadges({...visual.identityBadges,...patch.identityBadges}),
    themeVisualSettings: profiles
  };
}
