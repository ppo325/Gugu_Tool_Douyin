import {normalizeHeadRing} from './headRing/config.js';
import { normalizeGiftIconRules } from './shared/giftIconRules.js';
import {normalizeInteractionConfig} from './vtsInteraction/interactionConfig.js';
import { normalizeVideoOutput } from './videoOutput/videoOutputConfig.js';
import { normalizeOrbitConfig } from './vtsOrbit/orbitConfig.js';
import {normalizeBonkRules} from './bonk/bonkRules.js';
import { closeSync, fsyncSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeKeySoundFileVolumes, normalizeKeySoundBindings, normalizeKeySoundStopHotkey } from "./keySound/keySoundLibrary.js";
import { DEFAULT_VTS_URL, normalizeVtsUrl } from "./vts/vtsUrl.js";
import { prisonVoteDefaults, sanitizePrisonConfig } from "./votePrison/PrisonVoteEngine.js";
import { normalizeConfigurationPresets, normalizeConfigurationPresetNames } from "./configurationPresets.js";
import { normalizeOvertimeConfig, normalizeOvertimeSession } from "./overtime/overtimeConfig.js";
import { normalizeGiftMenuConfig } from './giftMenu/giftMenuConfig.js';
import { normalizeLikeRankingConfig } from './likeRanking/likeRankingConfig.js';
import { normalizeGiftQueueConfig } from './giftQueue/giftQueueConfig.js';
import { normalizeGiftMediaConfig, migrateGiftMediaCanvas } from "./giftMedia/giftMediaConfig.js";
import { normalizeBackgroundMusic } from "./audio/BackgroundMusic.js";
import { normalizeEditorAngles } from './shared/editorAngles.js';
import { normalizeBrowserSources, normalizeOutputModules, normalizeOutputWindows } from './shared/outputLayers.js';
import { normalizeAchievementPresentation } from './achievements/achievementPresentation.js';

import { normalizeReadDanmakuVoice } from "./readDanmaku/edgeVoices.js";

const CONFIG_FILE = "toolbox-config.json";
const FACTORY_SETTINGS = JSON.parse(readFileSync(new URL("./default-settings.json", import.meta.url), "utf8"));
const USER_TEMPLATE_TYPES = ["chat", "gift", "enter", "like"];
const DEFAULT_UI_COLLAPSE = {
  votePrisonGiftAnimation: false,
  votePrisonDisplay: false,
  votePrisonTypography: false,
  votePrisonAdvanced: false
};
let temporaryFileSequence = 0;

function appDataRoot() {
  const root = process.env.APPDATA;
  if (!root) throw new Error("APPDATA is required for toolbox configuration.");
  return root;
}

export function configDirectory() {
  const root = appDataRoot();
  const directory = join(root, "gugu-live-toolbox");
  mkdirSync(directory, { recursive: true });
  return directory;
}

export function defaultTarget() {
  return {
    points: [
      { x: 0.41, y: 0.33 }, { x: 0.50, y: 0.29 }, { x: 0.59, y: 0.33 },
      { x: 0.64, y: 0.42 }, { x: 0.64, y: 0.55 }, { x: 0.59, y: 0.64 },
      { x: 0.50, y: 0.68 }, { x: 0.41, y: 0.64 }, { x: 0.36, y: 0.55 },
      { x: 0.36, y: 0.42 }
    ]
  };
}

export function defaultConfig() {
  return {
    backgroundMusic: normalizeBackgroundMusic(),
    vtsOrbit: normalizeOrbitConfig(),
    headRing: normalizeHeadRing(),
    vtsInteraction: normalizeInteractionConfig(),
    roomInput: "",
    captureMode: 'official-page',
    activeModule: "danmaku",
    overlay: { width: 1920, height: 1080, mouseThrough: false, backgroundMouseThrough: false },
    windows: {
      main: { width: 1080, height: 772 },
      zazale: { width: 1280, height: 720 },
      stage: { width: 1280, height: 720 },
      background: { width: 1280, height: 720 }
    },
    danmakuStage: { x: 803, y: 25, width: 443, height: 636 },
    outputModules: normalizeOutputModules(),
    achievementPresentation: normalizeAchievementPresentation(),
    giftMedia: normalizeGiftMediaConfig(),
    giftMenu: normalizeGiftMenuConfig(),
    likeRanking: normalizeLikeRankingConfig(),
    giftIconRules: normalizeGiftIconRules(),
    giftQueue: normalizeGiftQueueConfig(),
    giftQueueProfiles: { landscape: normalizeGiftQueueConfig(), portrait: normalizeGiftQueueConfig() },
    activeConfigurationPreset: 'landscape',
    editorLocks: {},
    editorAngles: {},
    windowLayouts: { landscape: null, portrait: null },
    configurationPresets: { landscape: null, portrait: null },
    configurationPresetNames: normalizeConfigurationPresetNames(),
    uiState: { collapse: { ...DEFAULT_UI_COLLAPSE } },
    rendering: { mode: 'gpu' },
    browserSources: normalizeBrowserSources(),
    videoOutput: normalizeVideoOutput(),
    windowState: { zazaleVisible: true, danmakuVisible: true, stageVisible: true, backgroundVisible: false, stageVisibilityConfigured: true },
    audio: { outputDeviceId: "default" },
    keySound: { volume: 100, fileVolumes: {}, bindings: [], stopHotkey: { accelerator: "", displayHotkey: "未设置快捷键" } },
    readDanmaku: { enabled: false, voice: "zh-CN-XiaoxiaoNeural", rate: 0, volume: 100, maxLength: 100, maxQueueSize: 20, dedupeSeconds: 3, messageTypes: { chat: true, gift: true, enter: false, like: false, follow: false }, templates: { chat: "{user}喵喵到：{text}", gift: "{user}投喂了{count}个{gift}", enter: "{user}蹦蹦跳跳的进入直播间", like: "{user}点了一个巨大的赞", follow: "{user}关注了一个小可爱" }, userTemplates: [] },
    votePrison: sanitizePrisonConfig(prisonVoteDefaults),
    votePrisonPosition: { x: 0.5, y: 0.5 },
    overtime: normalizeOvertimeConfig(),
    overtimeSession: normalizeOvertimeSession(undefined, normalizeOvertimeConfig()),
    impact: {
      vtsCalibrations: {},
      rules: [],
      rulesOnlyGifts: false,
      hitCountMode: 'amount',
      fixedHitCount: 1,
      amountHitMultiplier: 0.2,
      minimumGapMs: 120,
      giftSize: 1,
      throwDuration: 0.95,
      flightSpeed: 1,
      fallSpeed: 1,
      throwAngleMin: -45,
      throwAngleMax: 45,
      spinSpeedMin: 5,
      spinSpeedMax: 10,
      physicsFPS: 60,
      physicsGravity: 1,
      physicsReverse: false,
      physicsHorizontal: 1,
      physicsVertical: 1,
      hitSound: { mode: "default", path: "", volume: 0.8, outputDeviceId: "default" }
    },
    target: defaultTarget(),
    vts: {
      url: DEFAULT_VTS_URL,
      token: "",
      impact: {
        horizontalParameters: ["FaceAngleX", "FaceAngleZ", "FacePositionX"],
        verticalParameters: ["FaceAngleY"],
        flinchRatio: 1,
        returnSpeed: .05,
        reverseX: false,
        reverseY: false
      }
    }
  };
}

function refreshLegacyFactoryRandomSizes(presets) {
  if (!presets || typeof presets !== "object") return presets;
  return Object.fromEntries(Object.entries(presets).map(([key, slot]) => {
    if (!Object.hasOwn(FACTORY_SETTINGS.configurationPresets, key)) return [key, slot];
    const factory = FACTORY_SETTINGS.configurationPresets[key];
    const visual = slot?.config?.danmakuConfig?.visual;
    const profile = visual?.themeVisualSettings?.fullscreenRandom;
    const oldSize = key === "landscape" ? 13 : 11;
    if (slot?.version !== 1 || slot.savedAt !== factory.savedAt ||
        visual?.fullscreenRandomSize !== oldSize || profile?.fullscreenRandomSize !== oldSize) return [key, slot];
    const next = structuredClone(slot);
    const nextVisual = next.config.danmakuConfig.visual;
    const size = factory.config.danmakuConfig.visual.fullscreenRandomSize;
    nextVisual.fullscreenRandomSize = size;
    nextVisual.themeVisualSettings.fullscreenRandom.fullscreenRandomSize = size;
    return [key, next];
  }));
}

function mergeConfig(value = {}, previous) {
  const defaults = defaultConfig();
  const overlay = { ...defaults.overlay, ...(value.overlay || {}) };
  for (const key of ['giftMediaAbove', 'giftMediaMouseThrough', 'giftMediaBorderVisible']) delete overlay[key];
  const { giftMediaVisible, ...windowState } = value.windowState || {};
  const windows = normalizeOutputWindows(value.windows, defaults.windows);
  return {
    ...defaults,
    ...value,
    captureMode: value.captureMode === 'legacy-466' ? 'legacy-466' : 'official-page',
    backgroundMusic: normalizeBackgroundMusic(value.backgroundMusic),
    vtsOrbit: normalizeOrbitConfig(value.vtsOrbit),
    headRing: normalizeHeadRing(value.headRing),
    vtsInteraction: normalizeInteractionConfig(value.vtsInteraction,value),
    activeModule: value.windowState ? (value.activeModule === "zazale" ? "vts-orbit" : String(value.activeModule ?? defaults.activeModule)) : defaults.activeModule,
    overlay,
    windows,
    danmakuStage: normalizeDanmakuStage(value.danmakuStage),
    outputModules: normalizeOutputModules(value.outputModules),
    achievementPresentation: normalizeAchievementPresentation(value.achievementPresentation),
    rendering: { mode: 'gpu' },
    browserSources: normalizeBrowserSources(value.browserSources),
    videoOutput: normalizeVideoOutput(value.videoOutput),
    giftMedia: normalizeGiftMediaConfig(migrateGiftMediaCanvas(value.giftMedia, value.windows?.giftMedia, windows.stage)),
    giftMenu: normalizeGiftMenuConfig(value.giftMenu),
    likeRanking: normalizeLikeRankingConfig(value.likeRanking),
    giftIconRules: normalizeGiftIconRules(value.giftIconRules),
    ...normalizeGiftQueueProfiles(value, defaults),
    editorLocks: Object.fromEntries(Object.entries(value.editorLocks || {}).filter(([id,locked]) => /^[\w:-]{1,130}$/.test(id) && typeof locked === 'boolean')),
    editorAngles: normalizeEditorAngles(value.editorAngles),
    windowLayouts: normalizeWindowLayouts(value.windowLayouts),
    configurationPresets: previous && value.configurationPresets === previous.configurationPresets
      ? previous.configurationPresets
      : normalizeConfigurationPresets(refreshLegacyFactoryRandomSizes(value.configurationPresets), value),
    configurationPresetNames: normalizeConfigurationPresetNames(value.configurationPresetNames),
    uiState: normalizeUiState(value.uiState),
    windowState: {
      ...defaults.windowState,
      ...windowState,
      zazaleVisible: Boolean(value.windowState?.zazaleVisible),
      danmakuVisible: Boolean(value.windowState?.danmakuVisible),
      stageVisible: normalizeStageVisible(value.windowState),
      backgroundVisible: windowState.backgroundVisible === true,
      stageVisibilityConfigured: value.windowState?.stageVisibilityConfigured !== false
    },
    audio: {
      ...defaults.audio,
      ...(value.audio || {}),
      outputDeviceId: value.audio?.outputDeviceId || value.impact?.hitSound?.outputDeviceId || defaults.audio.outputDeviceId
    },
    keySound: {
      ...defaults.keySound,
      ...(value.keySound || {}),
      volume: Math.max(0, Math.min(100, Number(value.keySound?.volume ?? defaults.keySound.volume) || 0)),
      bindings: normalizeKeySoundBindings(value.keySound?.bindings),
      fileVolumes: normalizeKeySoundFileVolumes(value.keySound?.fileVolumes),
      stopHotkey: normalizeKeySoundStopHotkey(value.keySound?.stopHotkey)
    },
    readDanmaku: {
      ...defaults.readDanmaku,
      ...(value.readDanmaku || {}),
      voice: normalizeReadDanmakuVoice(value.readDanmaku?.voice ?? defaults.readDanmaku.voice),
      messageTypes: { ...defaults.readDanmaku.messageTypes, ...(value.readDanmaku?.messageTypes || {}) },
      templates: { ...defaults.readDanmaku.templates, ...(value.readDanmaku?.templates || {}) },
      userTemplates: normalizeUserTemplates(value.readDanmaku?.userTemplates, defaults.readDanmaku.templates)
    },
    votePrison: sanitizePrisonConfig(value.votePrison),
    overtime: normalizeOvertimeConfig(value.overtime),
    overtimeSession: normalizeOvertimeSession(value.overtimeSession, normalizeOvertimeConfig(value.overtime)),
    votePrisonPosition: Object.fromEntries(["x", "y"].map(axis => {
      const coordinate = value.votePrisonPosition?.[axis];
      return [axis, Number.isFinite(coordinate) ? Math.max(0, Math.min(1, coordinate)) : 0.5];
    })),
    impact: { ...defaults.impact, ...(value.impact || {}), fallSpeed: Number.isFinite(Number(value.impact?.fallSpeed ?? value.impact?.flightSpeed)) ? Math.max(.1, Math.min(10, Number(value.impact.fallSpeed ?? value.impact.flightSpeed))) : 1, vtsCalibrations: normalizeOrbitConfig({calibrations:value.impact?.vtsCalibrations}).calibrations, rules: normalizeBonkRules(value.impact?.rules), rulesOnlyGifts: value.impact?.rulesOnlyGifts === true, hitCountMode: value.impact?.hitCountMode === 'fixed' ? 'fixed' : 'amount', fixedHitCount: Number.isFinite(Number(value.impact?.fixedHitCount)) ? Math.max(1,Math.min(512,Math.trunc(Number(value.impact.fixedHitCount)))) : 1, hitSound: { ...defaults.impact.hitSound, ...(value.impact?.hitSound || {}) } },
    target: { ...defaults.target, ...(value.target || {}), points: Array.isArray(value.target?.points) && value.target.points.length >= 3 ? value.target.points : defaults.target.points },
    vts: {
      ...defaults.vts,
      ...(value.vts || {}),
      url: normalizeVtsUrl(value.vts?.url, defaults.vts.url),
      impact: { ...defaults.vts.impact, ...(value.vts?.impact || {}) }
    }
  };
}

function normalizeUiState(value = {}) {
  const collapse = value?.collapse && typeof value.collapse === "object" && !Array.isArray(value.collapse) ? value.collapse : {};
  return {
    collapse: {
      ...DEFAULT_UI_COLLAPSE,
      ...Object.fromEntries(Object.entries(collapse).filter(([key, state]) => typeof key === "string" && typeof state === "boolean"))
    }
  };
}

export function normalizeConfig(value = {}, previous) {
  return mergeConfig(value, previous);
}

function normalizeStageVisible(value = {}) {
  const legacyState = value && typeof value === "object" && value.stageVisibilityConfigured === undefined;
  if (legacyState && value.stageVisible === false) return true;
  return Boolean(value.stageVisible ?? (value.zazaleVisible || value.danmakuVisible));
}

function normalizeGiftQueueProfiles(value, defaults) {
  const key = value.activeConfigurationPreset === 'portrait' ? 'portrait' : 'landscape';
  const saved = value.giftQueueProfiles && typeof value.giftQueueProfiles === 'object' ? value.giftQueueProfiles : {};
  const profiles = {
    landscape: normalizeGiftQueueConfig(saved.landscape ?? (key === 'landscape' ? value.giftQueue : defaults.giftQueueProfiles.landscape)),
    portrait: normalizeGiftQueueConfig(saved.portrait ?? (key === 'portrait' ? value.giftQueue : defaults.giftQueueProfiles.portrait))
  };
  const active = normalizeGiftQueueConfig(value.giftQueue ?? profiles[key]);
  profiles[key] = active;
  return { giftQueue: active, giftQueueProfiles: profiles, activeConfigurationPreset: key };
}


function normalizeWindowLayouts(value = {}) {
  return {
    landscape: normalizeWindowLayout(value.landscape),
    portrait: normalizeWindowLayout(value.portrait)
  };
}

function normalizeWindowLayout(value) {
  if (!value || typeof value !== "object") return null;
  const stage = normalizeWindowBounds(value.stage || value.zazale || value.danmaku);
  if (!stage) return null;
  const layout = { stage, ...(value.background && { background: { ...value.background, width:stage.width,height:stage.height } }), danmaku: stage, zazale: stage, danmakuStage: normalizeDanmakuStage(value.danmakuStage) };
  const target = normalizeLayoutTarget(value.target);
  if (target) layout.target = target;
  if (value.outputModules && typeof value.outputModules === "object") layout.outputModules = normalizeOutputModules(value.outputModules);
  return layout;
}

function normalizeLayoutTarget(value) {
  if (!Array.isArray(value?.points) || value.points.length < 3) return null;
  const points = value.points.map(point => ({ x: clampLayoutPoint(point?.x), y: clampLayoutPoint(point?.y) }));
  return { points };
}

function clampLayoutPoint(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(.02, Math.min(.98, number)) : .5;
}

function normalizeDanmakuStage(value) {
  const position = { x: Number(value?.x), y: Number(value?.y) };
  return {
    x: Number.isFinite(position.x) ? position.x : 0,
    y: Number.isFinite(position.y) ? position.y : 0,
    width: Math.max(160, Number(value?.width) || 1280),
    height: Math.max(120, Number(value?.height) || 720)
  };
}

function normalizeWindowBounds(value) {
  if (!value || typeof value !== "object") return null;
  const bounds = { x: Number(value.x), y: Number(value.y), width: Number(value.width), height: Number(value.height) };
  return Number.isFinite(bounds.x) && Number.isFinite(bounds.y) && bounds.width > 0 && bounds.height > 0 ? bounds : null;
}

function normalizeUserTemplates(value, templates) {
  if (!Array.isArray(value)) return [];
  return value.filter(rule => String(rule?.userId || "").trim()).map((rule, index) => {
    const userId = String(rule.userId).trim();
    return {
      id: String(rule.id || `user-template-${index}-${userId}`),
      userId,
      templates: Object.fromEntries(USER_TEMPLATE_TYPES.map(type => [type, String(rule?.templates?.[type] ?? templates[type])]))
    };
  });
}

function factoryConfig() {
  return mergeConfig(structuredClone(FACTORY_SETTINGS));
}

export function loadConfig() {
  const file = join(configDirectory(), CONFIG_FILE);
  let serialized;
  try {
    serialized = readFileSync(file, "utf8");
  } catch (error) {
    // A missing, locked, or permission-denied file is not proof of corruption.
    // Keep the original untouched so a transient filesystem problem cannot
    // destroy the user's last known configuration.
    return factoryConfig();
  }

  try {
    return mergeConfig(JSON.parse(serialized));
  } catch {
    // Only a file that was successfully read but cannot be parsed/normalized
    // is considered corrupt. Preserve it for diagnosis before using defaults.
    try {
      renameSync(file, `${file}.broken-${Date.now()}-${process.pid}-${++temporaryFileSequence}`);
    } catch { /* never replace or delete an unreadable/locked config */ }
    return factoryConfig();
  }
}

export function saveConfig(value) {
  const config = mergeConfig(value);
  const directory = configDirectory();
  const file = join(directory, CONFIG_FILE);
  const temporary = `${file}.${process.pid}.${Date.now()}.${++temporaryFileSequence}.tmp`;
  let descriptor;
  try {
    descriptor = openSync(temporary, "wx", 0o600);
    writeFileSync(descriptor, `${JSON.stringify(config, null, 2)}\n`, "utf8");
    fsyncSync(descriptor);
    closeSync(descriptor);
    descriptor = undefined;
    renameSync(temporary, file);
  } finally {
    if (descriptor !== undefined) {
      try { closeSync(descriptor); } catch { /* best effort cleanup */ }
    }
    try { rmSync(temporary, { force: true }); } catch { /* best effort cleanup */ }
  }
  return config;
}

// Kept as an explicit shutdown hook so callers do not need to know that saves are synchronous.
export function flushConfig() {}

