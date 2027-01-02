import { normalizeBrowserSources, normalizeOutputModules, normalizeOutputWindows } from './shared/outputLayers.js';
import { normalizeVideoOutput } from './videoOutput/videoOutputConfig.js';
import { normalizeAchievementLayout } from './achievements/achievementPresentation.js';
import { migrateGiftMediaCanvas } from './giftMedia/giftMediaConfig.js';
import { repairFactoryGiftMenu } from './giftMenu/giftMenuConfig.js';

const KEYS = ["landscape", "portrait"];
export const configurationPresetVersion = 2;
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const CONFIG_SECTIONS = ["windows", "windowState", "overlay", "outputModules", "audio", "keySound", "readDanmaku", "votePrison", "votePrisonPosition", "impact", "target", "vts", "danmakuConfig"];
const secretKey = key => {
  const normalized = String(key).replace(/[\s_-]/g, "").toLowerCase();
  return ["token", "cookie", "cookies", "password", "sessionid", "sidtt", "accesstoken", "refreshtoken", "authorization", "credential", "credentials", "login_token", "login_cookie", "douyinlogin", "douyincookie", "browsercookie", "browsersession"].includes(String(key).toLowerCase())
    || ["token", "cookie", "cookies", "password", "sessionid", "sidtt", "accesstoken", "refreshtoken", "authorization", "credential", "credentials", "login_token", "login_cookie", "douyinlogin", "douyincookie", "browsercookie", "browsersession"].includes(normalized)
    || /(cookie|token|password|credential|authorization|secret)/i.test(String(key))
    || /douyin.*login|login.*douyin/i.test(String(key));
};
function stripSecrets(value) {
  if (Array.isArray(value)) return value.map(stripSecrets);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !secretKey(key)).map(([key, item]) => [key, stripSecrets(item)]));
}

export function isCompleteConfiguration(value, { preset = false } = {}) {
  return isObject(value)
    && typeof value.roomInput === "string" && typeof value.activeModule === "string"
    && CONFIG_SECTIONS.every(key => (preset && ['impact','target'].includes(key)) || isObject(value[key]))
    && (preset ? ["stage"] : ["main", "stage"]).every(key => Number.isFinite(value.windows[key]?.width) && value.windows[key].width > 0 && Number.isFinite(value.windows[key]?.height) && value.windows[key].height > 0)
    && (Array.isArray(value.outputModules.order) || [value.outputModules.foreground, value.outputModules.background].every(Array.isArray)) && isObject(value.outputModules.enabled)
    && Array.isArray(value.keySound.bindings) && Array.isArray(value.readDanmaku.userTemplates)
    && isObject(value.danmakuConfig.messages) && isObject(value.danmakuConfig.visual)
    && Array.isArray(value.danmakuConfig.fanTiers) && Array.isArray(value.danmakuConfig.specialUsers)
    && Array.isArray(value.danmakuConfig.visual.customThemes)
    && ["themeTextStyles", "themeVisualSettings", "themeCss"].every(key => isObject(value.danmakuConfig.visual[key]))
    && typeof value.danmakuConfig.visual.cardSkin === "string"
    && Number.isFinite(value.danmakuConfig.visual.maxVisible)
    && ["x", "y", "width", "height"].every(key => Number.isFinite(value.danmakuStage?.[key]))
    && value.danmakuStage.width > 0 && value.danmakuStage.height > 0
    && isObject(value.readDanmaku.templates) && isObject(value.readDanmaku.messageTypes)
    && (preset || (isObject(value.impact.hitSound) && isObject(value.vts.impact)
    && Array.isArray(value.target.points) && value.target.points.length >= 3));
}

function assertKey(key) {
  if (!KEYS.includes(key)) throw new Error("无效的配置方案。");
}

// Never snapshot the bank itself: a save must have constant rather than recursive size.
const exclusiveVisualSettings = ['exclusiveRocket', 'exclusiveMoon', 'exclusiveCrown',
  'exclusiveMoonBoat', 'exclusiveFlower', 'dualFormBorder', 'cowboyBorder'];
const formerlySharedVisualSettings = ['fullscreenRandomBadgeEffects', 'identityBadges', 'themeEffects'];

function modelSettings({headRing,vtsOrbit,vtsInteraction,impact,target,vts}){
  return structuredClone({headRing,vtsOrbit,vtsInteraction,impact,target,vts});
}
function snapshotConfig(config) {
  const { configurationPresets, configurationPresetNames, windowLayouts, rendering, achievementPresentation,
    giftQueue, giftQueueProfiles, activeConfigurationPreset, headRing, vtsOrbit, vtsInteraction, impact, target, vts, ...snapshot } = config;
  const settings = stripSecrets(snapshot);
  settings.vts={}; // Retain the old section marker only.
  const mediaCanvas = settings.windows.giftMedia;
  settings.windows = normalizeOutputWindows(settings.windows);
  if (mediaCanvas) settings.giftMedia = migrateGiftMediaCanvas(settings.giftMedia, mediaCanvas, settings.windows.stage);
  delete settings.windows.main;
  settings.outputModules = normalizeOutputModules(settings.outputModules);
  if (settings.browserSources) settings.browserSources = normalizeBrowserSources(settings.browserSources);
  if (settings.videoOutput) settings.videoOutput = normalizeVideoOutput(settings.videoOutput);
  for (const key of ['giftMediaAbove','giftMediaMouseThrough','giftMediaBorderVisible']) delete settings.overlay[key];
  delete settings.windowState.giftMediaVisible;
  settings.achievementPresentation = normalizeAchievementLayout(achievementPresentation);
  delete settings.editorLocks?.achievements;
  settings.danmakuConfig.specialUsers = [];
  for (const key of exclusiveVisualSettings) delete settings.danmakuConfig.visual[key];
  return settings;
}

function upgradePreset(config, current) {
  const next = structuredClone(config);
  next.achievementPresentation = normalizeAchievementLayout(next.achievementPresentation ?? current.achievementPresentation);
  next.giftMenu = repairFactoryGiftMenu(next.giftMenu);
  const { danmakuConfig } = next;
  const active = current.danmakuConfig;
  if (active) {
    if (!danmakuConfig.fanTiers.length) danmakuConfig.fanTiers = structuredClone(active.fanTiers ?? []);
    for (const key of formerlySharedVisualSettings) {
      danmakuConfig.visual[key] ??= structuredClone(active.visual?.[key]);
    }
    for (const [skin, profile] of Object.entries(danmakuConfig.visual.themeVisualSettings)) {
      if (isObject(profile)) {
        profile.fullscreenRandomBadgeEffects ??= structuredClone(active.visual?.themeVisualSettings?.[skin]?.fullscreenRandomBadgeEffects);
      }
    }
  }
  return next;
}

function restoreSharedModuleSettings(settings, current) {
  return {
    ...settings,
    outputModules:{...settings.outputModules,enabled:{...settings.outputModules?.enabled,statistics:current?.outputModules?.enabled?.statistics===true}},
    achievementPresentation:{...current?.achievementPresentation, ...normalizeAchievementLayout(settings.achievementPresentation ?? current?.achievementPresentation)},
    editorLocks:{...settings.editorLocks, ...(current?.editorLocks?.achievements !== undefined &&
      {achievements:current.editorLocks.achievements})}
  };
}

function restoreGlobalDanmakuSettings(settings, config) {
  const current = config?.danmakuConfig;
  const currentVisual = current?.visual;
  if (!isObject(settings.danmakuConfig)) return settings;
  return {
    ...settings,
    danmakuConfig: {
      ...settings.danmakuConfig,
      specialUsers: structuredClone(Array.isArray(current?.specialUsers) ? current.specialUsers : []),
      visual: {
        ...settings.danmakuConfig.visual,
        ...Object.fromEntries(exclusiveVisualSettings
          .filter(key => currentVisual?.[key] !== undefined)
          .map(key => [key, structuredClone(currentVisual[key])]))
      }
    }
  };
}

export function normalizeConfigurationPresetNames(value) {
  return Object.fromEntries(KEYS.map((key, index) => [key,
    (typeof value?.[key] === "string" ? value[key].trim().slice(0, 40) : "") || ["配置一", "配置二"][index]
  ]));
}

export function normalizeConfigurationPresets(value, current = {}) {
  return Object.fromEntries(KEYS.map(key => {
    const slot = value?.[key];
    return [key, [1, configurationPresetVersion].includes(slot?.version) && isCompleteConfiguration(slot.config, { preset: true })
      ? { version: configurationPresetVersion, savedAt: typeof slot.savedAt === "string" ? slot.savedAt : "",
          config: snapshotConfig(slot.version === 1 ? upgradePreset(slot.config, current) : slot.config) }
      : null];
  }));
}

export function saveConfigurationPreset(config, key) {
  assertKey(key);
  if (!isCompleteConfiguration(config)) throw new Error("软件配置尚未加载完整，请稍后保存。");
  const giftQueueProfiles = structuredClone(config.giftQueueProfiles || { landscape: config.giftQueue, portrait: config.giftQueue });
  giftQueueProfiles[key] = structuredClone(config.giftQueue);
  return {
    ...config,
    giftQueueProfiles,
    configurationPresets: {
      ...normalizeConfigurationPresets(config.configurationPresets, config),
      [key]: { version: configurationPresetVersion, savedAt: new Date().toISOString(), config: snapshotConfig(config) }
    }
  };
}

export function resolveConfigurationPreset(config, key) {
  assertKey(key);
  const normalized = normalizeConfigurationPresets(config.configurationPresets, config);
  const preset = normalized[key];
  if (preset) {
    const settings = restoreSharedModuleSettings(restoreGlobalDanmakuSettings(structuredClone(preset.config), config), config);
    return {
      ...settings,
      ...restoreGiftQueueProfile(config, key),
      windows: { ...settings.windows, main: structuredClone(config.windows.main) },
      // Rendering compatibility belongs to this computer, independently of scene presets.
      rendering: structuredClone(config.rendering || { mode: "gpu" }),
      browserSources: normalizeBrowserSources(settings.browserSources ?? config.browserSources),
      videoOutput: structuredClone(settings.videoOutput ?? config.videoOutput),
      ...modelSettings(config),
      configurationPresets: normalized,
      configurationPresetNames: normalizeConfigurationPresetNames(config.configurationPresetNames),
      windowLayouts: structuredClone(config.windowLayouts)
    };
  }
  const layout = config.windowLayouts?.[key];
  if (!layout?.stage) throw new Error("此配置方案尚未保存。");
  // Old slots are explicitly labeled in the UI; do not invent full settings for them.
  return {
    ...restoreSharedModuleSettings({
    ...structuredClone(config),
    windows: normalizeOutputWindows({ ...config.windows, background: layout.background ?? config.windows.background, stage: structuredClone(layout.stage) }),
    danmakuStage: structuredClone(layout.danmakuStage),
    ...(layout.outputModules ? { outputModules: structuredClone(layout.outputModules) } : {})
    }, config),
    ...restoreGiftQueueProfile(config, key)
  };
}

function restoreGiftQueueProfile(config, key) {
  const profiles = structuredClone(config.giftQueueProfiles || { landscape: config.giftQueue, portrait: config.giftQueue });
  if (config.activeConfigurationPreset === 'landscape' || config.activeConfigurationPreset === 'portrait') {
    profiles[config.activeConfigurationPreset] = structuredClone(config.giftQueue);
  }
  const selected = profiles[key] ?? config.giftQueue;
  profiles[key] = structuredClone(selected);
  return { activeConfigurationPreset: key, giftQueueProfiles: profiles, giftQueue: structuredClone(selected) };
}

export function resolveDefaultConfiguration(config, fallback = null) {
  const normalized = normalizeConfigurationPresets(config?.configurationPresets, config);
  const preset = normalized.landscape;
  if (!preset) return fallback === null ? null : structuredClone(fallback);
  const settings = restoreSharedModuleSettings(restoreGlobalDanmakuSettings(structuredClone(preset.config), config), config);
  return {
    ...settings,
    ...restoreGiftQueueProfile(config, 'landscape'),
    windows: { ...settings.windows, main: structuredClone(config.windows.main) },
    rendering: structuredClone(config?.rendering || { mode: "gpu" }),
    browserSources: normalizeBrowserSources(settings.browserSources ?? config?.browserSources),
    videoOutput: structuredClone(settings.videoOutput ?? config?.videoOutput),
    ...modelSettings(config),
    configurationPresets: normalized,
    configurationPresetNames: normalizeConfigurationPresetNames(config.configurationPresetNames),
    windowLayouts: structuredClone(config?.windowLayouts || { landscape: null, portrait: null })
  };
}
