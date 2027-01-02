import {installUpdates} from './updates/controller.js';
import {forModel,textureKey,stripKey,ringGeometry,pitchAngles,minimumResolution,maximumResolution,decodedBudget} from './headRing/config.js';
import {HeadRing} from './headRing/HeadRing.js';
import { applyLoginRoomSuggestion } from './capture/douyinOwnLiveRoom.js';
import {AnnouncementService} from './announcements/AnnouncementService.js';
import { AchievementAssets } from './achievements/AchievementAssets.js';
import { AchievementRuntime } from './achievements/AchievementRuntime.js';
import { OUTPUT_ROLES, OUTPUT_MODULES, normalizeOutputGroups, outputRoleForModule } from './shared/outputLayers.js';
import {GpuVideoOutput} from './videoOutput/GpuVideoOutput.js';
import {normalizeVideoOutput,NDI_RUNTIME_URL,VIDEO_ROLES} from './videoOutput/videoOutputConfig.js';
import {GiftMenuEffects} from './giftMenu/GiftMenuEffects.js';
import {reportStartupProgress} from './runtime/startupProgress.js';
import {LikeRankingModule} from './likeRanking/LikeRankingModule.js';
import {LikeRankingStore} from './likeRanking/LikeRankingStore.js';
import {mergeLikeRankingConfig} from './likeRanking/likeRankingConfig.js';
import { giftIconModules } from './shared/giftIconRules.js';
import {connectStatistics} from './statistics/connect.js';
import {GiftQueueModule} from './giftQueue/GiftQueueModule.js';
import {mergeGiftQueueConfigWithRuntimeEntries} from './giftQueue/giftQueueConfig.js';
import {DEFAULT_MENU_SOUNDS,DEFAULT_ORBIT_SOUNDS} from './nativeAudio/interactionSounds.js';
import {GiftMenuModule} from './giftMenu/GiftMenuModule.js';
import {GiftMenuCountStore} from './giftMenu/GiftMenuCountStore.js';
import {MENU_COUNT_TRIGGERS,validateGiftMenuConfig} from './giftMenu/giftMenuConfig.js';
import { app, BrowserWindow, dialog, globalShortcut, ipcMain, nativeImage, net, protocol, screen, session, shell } from "electron";
import { EventEmitter } from "node:events";
import { randomUUID } from "node:crypto";
import { basename, dirname, extname, join } from "node:path";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadConfig, normalizeConfig, saveConfig, configDirectory } from "./config.js";
import { createConfigSaveQueue } from "./configSaveQueue.js";
import { saveConfigurationPreset, resolveConfigurationPreset } from "./configurationPresets.js";
import { createConfigurationTransfer } from "./configurationTransfer.js";
import { resolvePrisonGiftIcons } from "./votePrison/prisonGiftIcons.js";
import { configureStoragePaths } from "./appPaths.js";
import { SharedCaptureService, SHARED_CAPTURE_PORT } from "./shared/captureService.js";
import { SharedCaptureClient } from "./shared/captureClient.js";
import { createTestMessage } from "./shared/testGiftMessage.js";
import { startOwnedCaptureService } from "./shared/startOwnedCaptureService.js";
import { clearManagedDouyinBrowserData, closeManagedDouyinBrowser, ensureDouyinLoginOnStartup, setDouyinLoginParent } from "./capture/douyinBrowserLogin.js";
import { externalApplicationSchemes, installDouyinExternalProtocolBlocker } from "./capture/douyinNavigation.js";
import { BonkRuleEngine } from './bonk/bonkRules.js';
import { BonkScheduler } from "./bonk/BonkScheduler.js";
import { BonkPlayback } from "./bonk/BonkPlayback.js";
import {VtsInteractionModule} from './vtsInteraction/VtsInteractionModule.js';
import {mergeInteractionConfig} from './vtsInteraction/interactionConfig.js';
import { BonkGiftDedupe } from "./bonk/giftDedupe.js";
import { OverlayServer } from "./overlay/overlayServer.js";
import { shouldReportRuntimeError } from "./runtime/shutdownErrors.js";
import { createOwnedResourceShutdown } from "./runtime/shutdownLifecycle.js";
import { initialWindowVisibility } from "./runtime/windowVisibility.js";
import { defaultOverlayInteraction } from "./runtime/overlayInteraction.js";
import { resolveWindowBounds } from "./runtime/windowBounds.js";
import {importManagedImage} from './runtime/managedImages.js';
import { configureWindowsGpuSandboxCompatibility } from "./runtime/windowsGpuSandboxCompatibility.js";
import { appTitle, appUserModelId } from "./appInfo.js";
import { UnifiedOutputWindow } from "./modules/outputStage/UnifiedOutputWindow.js";
import {RemoteOutputWindow} from './modules/outputStage/RemoteOutputWindow.js';
import { setMediaLayout } from './giftMedia/giftMediaLayout.js';
import { setBannerLayout } from './giftMedia/giftMediaBanner.js';
import { getOnlineUsageStatus } from "./modules/danmaku/legacy/dist/main/telemetry/onlineUsageClient.js";
import { setCloudServiceBaseUrl, resolveCloudServiceUrl } from "./modules/danmaku/legacy/dist/main/telemetry/cloudServiceRuntime.js";
import { registerThemeProtocol } from "./modules/danmaku/legacy/dist/main/theme/themeProtocol.js";
import { registerEmojiProtocol } from "./modules/danmaku/legacy/dist/main/theme/emojiProtocol.js";
import { getRemoteSponsorMessages } from "./modules/danmaku/legacy/dist/main/telemetry/remoteContentClient.js";
import { capturePolicy } from './capture/packetPolicy.js';
import { createCaptureRouter } from './live/createCaptureRouter.js';
import { bindAchievementEvents } from './live/bindAchievementEvents.js';
import { visibleCaptureError } from "./capture/visibleError.js";
import { VtsClient } from "./vts/VtsClient.js";
import {OrbitAssets} from './vtsOrbit/OrbitAssets.js';
import {paintOrbitAsset} from './vtsOrbit/orbitAssetPainter.js';
import {OrbitAudio} from './vtsOrbit/OrbitAudio.js';
import {validateOrbitShortcut} from './vtsOrbit/orbitShortcuts.js';
import { EDGE_CHINESE_VOICES, normalizeReadDanmakuVoice, ReadDanmakuService } from "./readDanmaku/ReadDanmakuService.js";
import { synthesizeEdgeSpeech } from "./readDanmaku/EdgeSpeechSynthesis.js";
import ffmpegStatic from "ffmpeg-static";
import { FfmpegDecoder } from "./keySound/FfmpegDecoder.js";
import { KeySoundService } from "./keySound/KeySoundService.js";
import { keySoundFileKey, keySoundPlaybackVolume, findAudioFiles, SUPPORTED_AUDIO_EXTENSIONS } from "./keySound/keySoundLibrary.js";
import { NativeAudioHost } from "./nativeAudio/NativeAudioHost.js";
import { BackgroundMusic, musicHotkeyCode, validateBackgroundMusicConfig } from './audio/BackgroundMusic.js';
import { AudioSourceDecoder } from "./nativeAudio/AudioSourceDecoder.js";
import { DEFAULT_GUARD_SOUND, DEFAULT_SAW_SOUND, DEFAULT_BONK_SOUNDS, DEFAULT_OVERTIME_SOUNDS, DEFAULT_PRISON_GIFT_SOUNDS, resolveBonkSound, decodeInteractionSound } from "./nativeAudio/interactionSounds.js";
import { VotePrisonModule } from "./votePrison/VotePrisonModule.js";
import { PrisonGuardEffects } from "./votePrison/PrisonGuardEffects.js";
import { PrisonGiftEffects } from "./votePrison/PrisonGiftEffects.js";
import { PrisonSawEffects } from './votePrison/PrisonSawEffects.js';
import { PrisonSawHold } from './votePrison/PrisonSawHold.js';
import { OvertimeModule } from "./overtime/OvertimeModule.js";
import { OvertimeGiftEffects } from "./overtime/OvertimeGiftEffects.js";
import { validateOvertimeConfig } from "./overtime/overtimeConfig.js";
import { GiftCatalog } from "./gifts/GiftCatalog.js";
import { GiftMediaModule } from './giftMedia/GiftMediaModule.js';
import { MediaLibrary } from './giftMedia/MediaLibrary.js';
import { warmMediaRules } from './giftMedia/mediaWarmup.js';
import { giftMediaFiles } from './giftMedia/giftMediaConfig.js';
import { MediaHotkeys } from './giftMedia/MediaHotkeys.js';
import { existsSync } from 'node:fs';
import { fetchDouyinGiftCatalog } from "./gifts/douyinGiftCatalog.js";
import { resolveDouyinRoomId } from "./capture/resolveDouyinRoom.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"]);
let mainWindow;
let loginRoomGeneration = 0;
let handledLoginRoom = "";
let announcements;
let startupInitialized=false, startupRendererReady=false;
function finishStartup(){if(startupInitialized&&startupRendererReady&&mainWindow?.isVisible())reportStartupProgress(100,'启动完成');}
const outputWindows = {};
const outputFields = {
  foreground: {bounds:'stage', visible:'stageVisible', mouse:'mouseThrough', title:'前景输出'},
  background: {bounds:'background', visible:'backgroundVisible', mouse:'backgroundMouseThrough', title:'后景输出'}
};
let resizingOutputCanvas = false;
let config;
let service;
let client;
let overlay;
let liveHub;
let danmakuModule;
let DanmakuModule;
let vtsClient, headRing;
let vtsInteraction,orbitAssets,orbitAudio,orbitClearHotkey='';
let readDanmaku;
let keySoundService;
let nativeAudio;
let backgroundMusic;
let audioSourceDecoder;
let votePrison;
let prisonGuardEffects;
let prisonGiftEffects;
let prisonSawEffects;
let prisonSawHold;
let prisonSawTyping = false;
let overtime;
let overtimeGiftEffects;
let giftQueueEffects;
let giftCatalog;
let giftMenu,giftMenuStore,giftMenuHotkeys,giftMenuEffects;
let statisticsLink;
let giftQueue;
let giftMenuCountSignature="",giftMenuCountsWritable=true;
let likeRanking,likeRankingStore,likeRankingWritable=true;
let giftMedia;
let mediaLibrary;
const mediaImports = new Map();
let mediaWarmupTimer,mediaWarmupController,mediaWarmupPaused=false;
let mediaHotkeys;
let overtimeCheckpointAt = 0;
let overtimeCheckpointSignature = "";
let votePrisonAudioTimer;
let votePrisonAudioGeneration = 0;
let votePrisonAudioActive = false;
const bonkScheduler = new BonkScheduler();
const bonkGiftDedupe = new BonkGiftDedupe();
const bonkRuleEngine=new BonkRuleEngine({imageResolver:managedImageUrl});
const bonkSoundPreparations = new Map();
const bonkPlayback = new BonkPlayback({
  prepare: prepareBonkSound,
  broadcast: event => vtsInteraction?.dispatch(event) ?? false,
  play: (sound, onStarted) => nativeAudio.play({ ...sound, volume: config.impact?.hitSound?.volume ?? .8, playbackGroup: "bonk", deviceId: config.audio?.outputDeviceId || "default", onStarted }),
  impact: ({ direction, angle, weight, isCurrent }) => {if(!isCurrent||isCurrent())vtsClient?.impact(direction, angle, weight);},
  enabled: () => !isShuttingDown && config?.vtsInteraction?.enabled === true && ['bonk','bonk-orbit'].includes(config.vtsInteraction.mode),
  onError: error => setKeySoundStatus(`砸砸乐无法执行：${error instanceof Error ? error.message : String(error)}`)
});
let isShuttingDown = false;
let videoOutput;
let achievements;
let unbindAchievements;
let shutdownStarted = false;
let shutdownComplete = false;
let activeModule = "";
let snapshotSequence = 0;
let applyingConfigurationPreset = false;
let pendingGiftCatalogConnect;
let configurationApplyGeneration=0;
let configurationFilePending = false;
let state = { serviceOnline: false, connected: false, captureRunning: false, room: "", owner: "", clients: [], error: "", overtimeError: "", login: "checking", loginMessage: "", mouseThrough: defaultOverlayInteraction().mouseThrough, overlayVisible: false, danmakuMouseThrough: defaultOverlayInteraction().mouseThrough, danmakuOverlayVisible: false, danmakuMoveMode: false, vts: "disconnected", extraInfo: undefined, keySoundStatus: "按键音效待命" };
const configSaveQueue = createConfigSaveQueue({ write: value => saveConfig(value) });
const shutdownOwnedResources = createOwnedResourceShutdown([
  () => announcements?.stop(),
  () => unbindAchievements?.(),
  () => achievements?.close(),
  () => videoOutput?.dispose(),
  () => likeRanking?.dispose(),
  () => statisticsLink?.close(),
  () => giftQueue?.dispose(),
  () => likeRankingWritable&&likeRankingStore?.flush(),
  () => giftMenuHotkeys?.dispose(),
  () => giftMenuEffects?.dispose(),
  () => {giftMenu?.setEnabled(false);giftMenu?.dispose();},
  () => giftMenuCountsWritable&&giftMenuStore?.flush(),
  () => mediaHotkeys?.dispose(),
  () => giftMedia?.dispose(),
  () => {clearTimeout(mediaWarmupTimer);mediaWarmupController?.abort();for(const request of mediaImports.values())request.abort();},
  () => prisonSawHold?.dispose(),
  () => prisonSawEffects?.dispose(),
  () => prisonGiftEffects?.dispose(),
  () => overtimeGiftEffects?.dispose(),
  () => giftQueueEffects?.dispose(),
  () => giftCatalog?.dispose(),
  () => overtime?.dispose(),
  () => votePrison?.dispose(),
  () => bonkScheduler.dispose(),
  () => bonkPlayback.dispose(),
  () => danmakuModule?.dispose(),
  () => Promise.all(Object.values(outputWindows).map(output => output.dispose())),
  async () => {if(orbitClearHotkey)globalShortcut.unregister(orbitClearHotkey);await orbitAudio?.clear();await vtsInteraction?.stop();orbitAssets?.clear();},
  () => headRing?.reset(),
  () => vtsClient?.stop(),
  () => readDanmaku?.dispose(),
  () => keySoundService?.dispose(),
  async () => { await backgroundMusic?.dispose(); await nativeAudio?.dispose(); },
  () => client?.close(),
  () => service?.stop(),
  () => overlay?.stop(),
  () => closeManagedDouyinBrowser()
], error => console.error("Toolbox shutdown cleanup failed:", error));

app.setName(appTitle);
app.setAppUserModelId(appUserModelId);
configureWindowsGpuSandboxCompatibility({ appendSwitch: name => app.commandLine.appendSwitch(name) });
app.setPath("userData", configDirectory());
configureStoragePaths();
protocol.registerSchemesAsPrivileged([{ scheme: "theme", privileges: { standard: true, secure: true, supportFetchAPI: true } }, { scheme: "gugu-theme", privileges: { standard: true, secure: true, supportFetchAPI: true } }, { scheme: "emoji", privileges: { standard: true, secure: true, supportFetchAPI: true } }, ...externalApplicationSchemes.map(scheme => ({scheme, privileges: {standard: true}}))]);
app.on('session-created', browserSession => installDouyinExternalProtocolBlocker(browserSession));
const hasSingleInstanceLock = app.requestSingleInstanceLock();

function setError(error) {
  if (error?.code === "HELLO_REQUIRED") return;
  state.error = visibleCaptureError(error instanceof Error ? error.message : error);
  publish();
}

function setOvertimeError(error) {
  state.overtimeError = String(error?.message || error);
  publish();
}

function reportRuntimeError(error) {
  if (!shouldReportRuntimeError(isShuttingDown)) return;
  console.error("Toolbox runtime error:", error);
  setError(error);
}

process.on("uncaughtException", reportRuntimeError);
process.on("unhandledRejection", reportRuntimeError);

if (!hasSingleInstanceLock) {
  app.whenReady().then(() => {
    dialog.showMessageBoxSync({ type: "info", title: appTitle, message: "您已经开了一个咕咕の百宝箱啦！", buttons: ["知道了"] });
    reportStartupProgress(100,'百宝箱已打开');
    app.quit();
  });
} else {
  app.on("second-instance", () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(async () => {
  reportStartupProgress(87,'正在读取配置');
  installDouyinExternalProtocolBlocker(session.defaultSession);
  config = loadConfig();
  config = saveConfig({ ...config, readDanmaku: { ...config.readDanmaku, voice: normalizeReadDanmakuVoice(config.readDanmaku?.voice) } });
  activeModule = config.activeModule;
  initializeGiftCatalog();
  const keySoundDecoder = new FfmpegDecoder({ ffmpegPath: keySoundFfmpegPath(), cacheDirectory: join(configDirectory(), "key-sound-cache") });
  audioSourceDecoder = new AudioSourceDecoder({ decoder: keySoundDecoder, directory: join(configDirectory(), "native-audio-input") });
  nativeAudio = new NativeAudioHost({ executablePath: nativeAudioHostPath(), onStatus: setKeySoundStatus, onPlaybackStarted: handleNativeAudioStarted });
  backgroundMusic = new BackgroundMusic({config:config.backgroundMusic,send:accelerator=>nativeAudio.sendHotkey(musicHotkeyCode(accelerator)),onChange:()=>publish(),onError:error=>{state.backgroundMusicStatus=`背景音乐联动失败：${error.message||error}`;publish();}});
  keySoundService = new KeySoundService({
    globalShortcut,
    decode: inputPath => keySoundDecoder.decode(inputPath),
    onPlay: (payload, { isCurrent } = {}) => playNativeKeySound(payload, isCurrent),
    onStop: () => nativeAudio?.stop("key-sound", 250),
    onStatus: setKeySoundStatus,
    getPlaybackOptions: () => ({ volume: config.keySound?.volume ?? 100, fileVolumes:config.keySound?.fileVolumes, outputDeviceId: config.audio?.outputDeviceId || "default" })
  });
  const keySoundBindings = keySoundService.updateBindings(config.keySound.bindings, config.keySound.stopHotkey);
  if (!keySoundBindings.ok) setKeySoundStatus(keySoundBindings.message);
  readDanmaku = new ReadDanmakuService({ config: config.readDanmaku,
    synthesize: synthesizeEdgeSpeech,
    prepareAudio: audio => audioSourceDecoder.decodeBuffer(audio), onStop: () => nativeAudio?.stop("read-danmaku", 250), onAudio: async (path, options) => {
    await ensureNativeAudio();
    options.signal?.throwIfAborted?.();
    await nativeAudio.play({ path, volume: Number(options.volume) / 100, deviceId: config.audio?.outputDeviceId || "default", playbackGroup: "read-danmaku" });
  }, onStatus: readDanmakuStatus => { state = { ...state, readDanmakuStatus }; publish(); } });
  setCloudServiceBaseUrl(config.cloudServiceBaseUrl);
  registerThemeProtocol();
  registerEmojiProtocol();
  state.mouseThrough = Boolean(config.overlay.mouseThrough);
  state = { ...state, overlayVisible: Boolean(config.windowState.stageVisible), danmakuOverlayVisible: Boolean(config.windowState.stageVisible) };
  ({ DanmakuModule } = await import("./modules/danmaku/DanmakuModule.js"));
  liveHub = new EventEmitter();
  liveHub.getStatus = () => ({ roomId: state.room, connected: state.connected, error: state.error, login: state.login, ok: state.login === "logged-in", pending: state.login === "checking" || state.login === "waiting", message: state.loginMessage, extraInfo: state.extraInfo });
  danmakuModule = new DanmakuModule({
    liveHub,
    sourceDirectory: __dirname,
    getToolboxConfig: () => config,
    saveToolboxConfig: patch => { config = persistConfig({ ...config, ...patch }); return config; },
    login: beginDouyinLogin,
    loginStatus: () => liveHub.getStatus(),
    onOverlayStateChange: () => undefined
  });
  votePrison = new VotePrisonModule({ liveHub, config: config.votePrison, enabled: config.outputModules.enabled["vote-prison"] });
  prisonGiftEffects = new PrisonGiftEffects({
    prepareSounds: async () => {
      const sounds = await Promise.all(Object.entries(DEFAULT_PRISON_GIFT_SOUNDS).map(async ([name, source]) => [name, await decodeInteractionSound(source, audioSourceDecoder)]));
      if (!isShuttingDown) await ensureNativeAudio();
      return Object.fromEntries(sounds);
    },
    playSound: sound => nativeAudio.play({ ...sound, overlap: true, playbackGroup: 'prison-gift', deviceId: config.audio?.outputDeviceId || 'default' }),
    stopSound: () => nativeAudio?.stop('prison-gift', 20),
    setVolume: volume => nativeAudio?.setVolume('prison-gift', volume),
    onError: error => { if (!isShuttingDown) setKeySoundStatus(`监狱礼物动画音效无法播放：${error.message || error}`); }
  });
  prisonGuardEffects = new PrisonGuardEffects({
    getState: () => !isShuttingDown && !applyingConfigurationPreset ? votePrison?.getState() : null,
    prepareSound: async source => {
      const path = await decodeInteractionSound(source || DEFAULT_GUARD_SOUND, audioSourceDecoder);
      if (!isShuttingDown) await ensureNativeAudio();
      return path;
    },
    playSound: sound => nativeAudio.play({ ...sound, loop: false, playbackGroup: "prison-guard", deviceId: config.audio?.outputDeviceId || "default" }),
    stopSound: () => nativeAudio?.stop("prison-guard"),
    impact: (...values) => vtsClient?.impact(...values),
    onError: error => { if (!isShuttingDown) setKeySoundStatus(`狱警联动失败：${error instanceof Error ? error.message : String(error)}`); }
  });
  votePrison.on("change", voteState => {
    prisonGiftEffects.update(applyingConfigurationPreset || isShuttingDown ? null : voteState);
    prisonGuardEffects.prepare(voteState);
    syncPrisonOvertime(voteState);
    prisonSawHold?.update();
    prisonSawEffects?.update(applyingConfigurationPreset || isShuttingDown ? null : voteState);
    state = { ...state, votePrison: voteState };
    overlay?.updatePrisonState(prisonStateWithGiftIcons(voteState));
    publish();
  });
  votePrison.on("result", playVotePrisonResult);
  votePrison.on("cancel-audio", stopVotePrisonAudio);
  votePrison.on("cancel-audio", () => prisonGiftEffects.cancel());
  votePrison.on("cancel-audio", () => prisonGuardEffects.cancel());
  votePrison.on("guard-cancel", () => prisonGuardEffects.cancel());
  votePrison.on("guard-hit", event => { void prisonGuardEffects.hit(event); });
  prisonGiftEffects.update(votePrison.getState());
  overtime = new OvertimeModule({ liveHub, config: config.overtime, session: config.overtimeSession, enabled: config.outputModules.enabled.overtime,
    giftLookup: (id, name) => {
      const entries = giftCatalog?.entries;
      return id ? entries?.get(String(id)) : [...(entries?.values() || [])].find(entry => entry.name === name);
    }
  });
  config = persistConfig({ ...config, overtimeSession: overtime.getSession() });
  overtime.on("change", updateOvertimeState);
  overtime.on("operation-error", setOvertimeError);
  const createTotemAudio = (playbackGroup, label, lazy = false) => new OvertimeGiftEffects({
    lazy,
    prepareSounds: async () => {
      const sounds = await Promise.all(Object.entries(DEFAULT_OVERTIME_SOUNDS).map(async ([name, source]) => [name, await decodeInteractionSound(source, audioSourceDecoder)]));
      if (!isShuttingDown) await ensureNativeAudio();
      return Object.fromEntries(sounds);
    },
    playSound: sound => nativeAudio.play({ ...sound, overlap: true, playbackGroup, deviceId: config.audio?.outputDeviceId || 'default' }),
    stopSound: () => nativeAudio?.stop(playbackGroup, 20),
    setVolume: volume => nativeAudio?.setVolume(playbackGroup, volume),
    onError: error => { if (!isShuttingDown) setKeySoundStatus(`${label}动画音效无法播放：${error.message || error}`); }
  });
  overtimeGiftEffects = createTotemAudio('overtime-gift', '加班机');
  giftQueueEffects = createTotemAudio('gift-queue-flight', '礼物排队', true);
  prisonSawEffects = new PrisonSawEffects({
    prepareSound: async () => {
      const path = await decodeInteractionSound(DEFAULT_SAW_SOUND, audioSourceDecoder);
      if (!isShuttingDown) await ensureNativeAudio();
      return path;
    },
    playSound: sound => nativeAudio.play({ ...sound, playbackGroup: 'prison-saw', deviceId: config.audio?.outputDeviceId || 'default' }),
    stopSound: () => nativeAudio?.stop('prison-saw', 30),
    onError: error => setKeySoundStatus(`锯子音效无法播放：${error.message || error}`)
  });
  prisonSawHold = new PrisonSawHold({
    eligible: canUsePrisonSaw,
    readKey: () => nativeAudio.keyState(),
    stroke: () => votePrison.saw(),
    onError: error => setKeySoundStatus(`锯子快捷键不可用：${error.message || error}`)
  });
  syncPrisonOvertime();
  prisonSawHold.update();
  const requestedOutputPort = Number(app.commandLine.getSwitchValue('gugu-output-port'));
  overlay = await new OverlayServer({
    ...(Number.isInteger(requestedOutputPort) && requestedOutputPort > 0 && requestedOutputPort <= 65535 && {port:requestedOutputPort}),
    danmakuUrl: await danmakuModule.browserOverlayUrl(),
    onTargetChange: target => applyTargetFromBrowser(target),
    onDanmakuRect: rectangle => applyDanmakuRectFromBrowser(rectangle),
    onVotePosition: position => mergeAndSave({ votePrisonPosition: position }),
    onVoteScale: scale => mergeAndSave({ votePrison: { voteAreaScale: scale } }),
    onPrisonGuardLayout: layout => mergeAndSave({ votePrison: layout }),
    onPrisonSawLayout: layout => mergeAndSave({ votePrison: layout }),
    onOvertimeLayout: layout => {
      if (layout.countdownLayout && config.editorLocks['overtime-time']) throw Error('请先解锁倒计时');
      return mergeAndSave({ overtime: layout });
    },
    onGiftFlightRegion: ({module,x,y,width,height}) => {
      const giftAnimation = { centerX:x, centerY:y, regionWidth:width, regionHeight:height };
      if (module === 'overtime') return mergeAndSave({ overtime: { giftAnimation } });
      if (module === 'gift-queue') return mergeAndSave({ giftQueue: { giftAnimation } });
      return mergeAndSave({ votePrison: { giftAnimationX:x, giftAnimationY:y, giftAnimationRegionWidth:width, giftAnimationRegionHeight:height } });
    },
    onGiftMenuLayout:layout=>{if(config.editorLocks['gift-menu'])throw Error('请先解锁菜单');return mergeAndSave({giftMenu:{layout}});},
    onLikeRankingLayout:layout=>{if(config.editorLocks['like-ranking'])throw Error('请先解锁点赞榜');return mergeAndSave({likeRanking:{layout}});},
    onGiftQueueLayout:layout=>{if(config.editorLocks['gift-queue'])throw Error('请先解锁礼物排队');return mergeAndSave({giftQueue:{layout}});},
    onAchievementLayout:layout => {
      if (config.editorLocks.achievements) throw Error('请先解锁成就通知');
      saveAchievementPresentation(layout);
    },
    mediaDirectories:[join(configDirectory(),'gift-media'),join(configDirectory(),'images')],
    onEditorLock:({id,locked})=>mergeAndSave({editorLocks:{...config.editorLocks,[id]:locked}}),
    onEditorAngle:({id,angle})=>{
      if(config.editorLocks[id])throw Error('请先解锁再旋转');
      return mergeAndSave({editorAngles:{...config.editorAngles,[id]:angle}});
    },
    onEditorMode:(enabled,role)=>outputWindows[role]?.setDanmakuMoveMode(enabled),
    onGiftMediaLayout:(id,layout)=>{
      if(id==='__banner__'){
        if(config.editorLocks['gift-media-banner'])throw Error('宣传栏已锁定');
        return mergeAndSave({giftMedia:{...config.giftMedia,banner:{...config.giftMedia.banner,layout:setBannerLayout(layout,config.windows.stage)}}});
      }
      if(config.editorLocks['gift-media:'+id])throw Error('媒体已锁定');
      if(!config.giftMedia.rules.some(rule=>rule.id===id&&rule.video))throw Error('媒体规则不存在');
      return mergeAndSave({giftMedia:{...config.giftMedia,rules:config.giftMedia.rules.map(rule=>{
        if(rule.id!==id)return rule;
        const value=setMediaLayout(rule,layout,config.windows.stage);
        return {...rule,layout:value};
      })}});
    }
  }).start();
  for (const role of OUTPUT_ROLES) overlay.browserSources.setEnabled(role, config.browserSources[role]);
  overlay.updatePrisonState(prisonStateWithGiftIcons(votePrison.getState()));
  overlay.updateOvertimeState(overtime.getState());
  mediaLibrary = new MediaLibrary({directory:join(configDirectory(),'gift-media'),ffmpegPath:keySoundFfmpegPath()});
  giftMedia = new GiftMediaModule({liveHub,config:config.giftMedia,enabled:config.outputModules.enabled['gift-media'],
    getSpecialUsers:()=>isShuttingDown||applyingConfigurationPreset?[]:config.danmakuConfig?.specialUsers,
    beginPlayback:()=>backgroundMusic.begin('giftMedia'),
    prepare:async rule=>{
      for(const path of [rule.video?.path,rule.video?.audioPath,rule.audio?.path].filter(Boolean))if(!existsSync(path))throw Error('媒体文件不存在，请重新选择：'+path);
      if(rule.video?.audioPath||rule.audio?.path)await ensureNativeAudio();
      return rule;
    },
    playSound:sound=>nativeAudio.play({...sound,deviceId:config.audio?.outputDeviceId||'default'}),
    setSoundVolume:(group,volume)=>nativeAudio.setVolume(group,volume),
    stopSound:(group,fadeOutMs=0)=>group?nativeAudio?.stop(group,fadeOutMs):Promise.all(['gift-media-video','gift-media-audio'].map(name=>nativeAudio?.stop(name)))
  });
  giftMedia.on('rule-options',options=>mainWindow?.webContents.send('gift-media:entry-rule-options',options));
  giftMedia.on('change',value=>{
    overlay?.updateGiftMediaState(value);mainWindow?.webContents.send('gift-media:state',value);
    if(value.current||value.preparing)mediaWarmupController?.abort();else queueMediaWarmup();
  });
  queueMediaWarmup();
  mediaHotkeys=new MediaHotkeys({readKeys:keys=>nativeAudio.keyState(keys),trigger:id=>{if(!isShuttingDown&&!applyingConfigurationPreset)giftMedia.trigger(id);},onError:error=>{giftMedia.error=error.message||String(error);}});
  mediaHotkeys.setRules(config.giftMedia.rules,config.outputModules.enabled['gift-media'],false);
  overlay.updateGiftMediaState(giftMedia.getState());
  giftMenuStore=new GiftMenuCountStore({filePath:join(configDirectory(),'gift-menu-counts.json')});
  let menuCounts={},menuLoadError='';
  try{menuCounts=await giftMenuStore.load();}catch(error){giftMenuCountsWritable=false;menuLoadError='礼物菜单计数读取失败，原文件已保留：'+error.message;}
  giftMenu=new GiftMenuModule({liveHub,config:config.giftMenu,counts:menuCounts,deadlines:giftMenuStore.deadlines,enabled:config.outputModules.enabled['gift-menu']});
  giftMenu.error=menuLoadError;giftMenuCountSignature=JSON.stringify([menuCounts,giftMenuStore.deadlines]);
  giftMenu.on('change',value=>{
    overlay.updateGiftMenuState(value);mainWindow?.webContents.send('gift-menu:state',value);
    const counts=giftMenu.getCounts(),deadlines=giftMenu.getDeadlines(),signature=JSON.stringify([counts,deadlines]);
    if(giftMenuCountsWritable&&signature!==giftMenuCountSignature){giftMenuCountSignature=signature;void giftMenuStore.save(counts,deadlines).then(()=>{if(giftMenu.error.startsWith('数量保存失败')){giftMenu.error='';overlay.updateGiftMenuState(giftMenu.getState());mainWindow?.webContents.send('gift-menu:state',giftMenu.getState());}}).catch(error=>{giftMenuCountSignature='';giftMenu.error='数量保存失败：'+error.message;overlay.updateGiftMenuState(giftMenu.getState());mainWindow?.webContents.send('gift-menu:state',giftMenu.getState());});}
  });
  giftQueue = new GiftQueueModule({ liveHub, config: config.giftQueue, enabled: config.outputModules.enabled['gift-queue'],
    giftLookup: (id, name) => giftCatalog?.entries.get(String(id)) ||
      (!id && [...(giftCatalog?.entries.values() || [])].find(entry => entry.name === name)) });
  giftQueue.on('change',notifyGiftQueue);
  notifyGiftQueue(giftQueue.getState());
  giftMenuEffects=new GiftMenuEffects({
    prepareSound:async name=>{const path=await decodeInteractionSound(DEFAULT_MENU_SOUNDS[name],audioSourceDecoder);if(!isShuttingDown)await ensureNativeAudio();return path;},
    playSound:sound=>nativeAudio.play({...sound,playbackGroup:'gift-menu',deviceId:config.audio?.outputDeviceId||'default'}),
    stopSound:()=>nativeAudio?.stop('gift-menu',20),
    getOptions:()=>({enabled:!isShuttingDown&&!applyingConfigurationPreset&&giftMenu.enabled,volume:config.giftMenu.feedback.volume}),
    onError:error=>setKeySoundStatus('礼物菜单音效无法播放：'+(error.message||error))
  });
  giftMenu.on('effect', effect => {
    overlay.broadcast('gift-menu-effect', effect);
    if (effect.animationOnly) return;
    giftMenuEffects.play(effect);
  });
  giftMenuHotkeys=new MediaHotkeys({readKeys:keys=>nativeAudio.keyState(keys),trigger:id=>{if(!isShuttingDown&&!applyingConfigurationPreset)giftMenu.decrement(id);},onError:error=>{giftMenu.error='菜单快捷键不可用：'+error.message;overlay.updateGiftMenuState(giftMenu.getState());mainWindow?.webContents.send('gift-menu:state',giftMenu.getState());}});
  syncGiftMenuKeys();overlay.updateGiftMenuState(giftMenu.getState());
  initializeAchievements();
  liveHub.setMaxListeners?.(Math.max(liveHub.getMaxListeners(),16));
  overlay.statisticsImages=join(configDirectory(),'statistics-images');
  statisticsLink=connectStatistics({
    overlay,controller:()=>mainWindow,hub:liveHub,file:join(configDirectory(),'statistics.json'),
    catalog:()=>giftCatalog?.entries,paused:()=>isShuttingDown||applyingConfigurationPreset,
    services:{
      media:(id,count)=>giftMedia.trigger(id,count,{source:'statistics'}),
      unlock:id=>achievements.action('unlock',id),
      time:seconds=>{
        if(!config.outputModules.enabled.overtime)throw Error('请先开启加班机');
        overtime.adjustFromStatistics(seconds);
        config=persistConfig({...config,overtimeSession:overtime.getSession()});
      },
      sound:async volume=>{
        if(!volume)return;
        const path=await decodeInteractionSound(DEFAULT_MENU_SOUNDS.increase,audioSourceDecoder);
        if(isShuttingDown)return;
        await ensureNativeAudio();
        await nativeAudio.play({path,volume,loop:false,overlap:true,playbackGroup:'statistics',deviceId:config.audio?.outputDeviceId||'default'});
      }
    }
  });
  statisticsLink.statistics.sync(config.outputModules.enabled.statistics,config.activeConfigurationPreset);
  likeRankingStore=new LikeRankingStore({filePath:join(configDirectory(),'like-ranking-counts.json'),
    onError:error=>{if(likeRanking){likeRanking.error='点赞榜保存失败：'+error.message;notifyLikeRanking(likeRanking.getState());}},
    onSaved:()=>{if(likeRanking?.error.startsWith('点赞榜保存失败')){likeRanking.error='';notifyLikeRanking(likeRanking.getState());}}
  });
  let rankingData,rankingError='';
  try{rankingData=await likeRankingStore.load();}catch(error){likeRankingWritable=false;rankingError='点赞榜读取失败，原文件已保留：'+error.message;}
  likeRanking=new LikeRankingModule({liveHub,config:config.likeRanking,data:rankingData,enabled:config.outputModules.enabled['like-ranking']});
  likeRanking.error=rankingError;
  likeRanking.on('change',notifyLikeRanking);
  likeRanking.on('dirty',()=>{if(likeRankingWritable)likeRankingStore.schedule(()=>likeRanking.getData());});
  likeRanking.on('effects',effects=>overlay.broadcast('like-ranking-effects',effects));
  notifyLikeRanking(likeRanking.getState());
  reportStartupProgress(93,'正在加载控制台');
  createWindows();
  announcements=new AnnouncementService({
    filePath:join(configDirectory(),'announcement-seen.json'),
    endpoint:()=>resolveCloudServiceUrl('/announcements'),
    onChange:notice=>{if(!isShuttingDown&&mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('console:announcement',notice);},
    onError:error=>console.error('公告已读记录保存失败，原文件已保留：',error.message)
  });
  void announcements.start();
  setDouyinLoginParent(mainWindow);
  danmakuModule.setControlContents(mainWindow.webContents);
  danmakuModule.initialize();
  restoreOutputWindows();
  initializeVideoOutput();
  vtsClient = new VtsClient({
    onState: updateVtsStatus,
    onToken: saveVtsToken,
    pluginIcon: nativeImage.createFromPath(join(__dirname, "assets", "Oni_Soup.ico")).resize({ width: 128, height: 128 }).toDataURL().replace(/^data:image\/png;base64,/u, "")
  });
  initializeVtsOrbit();
  headRing=new HeadRing(vtsClient,message=>{
    if(mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('head-ring:status',message);
  });
  vtsClient.start(config.vts);
  await connectSharedCapture();
  publish();
  startupInitialized=true;finishStartup();
  void ensureDouyinLoginOnStartup().then(result => {
    if (!isShuttingDown && state.login === 'checking' && result) handleCapturePacket({type: 'login', ...result});
  }).catch(() => {
    if(!isShuttingDown && state.login === "checking")handleCapturePacket({type:"login",unknown:true,message:"暂时无法验证抖音网页登录状态"});
  });
  }).catch(error => {
    reportStartupProgress(-1,'启动失败：'+(error?.message||error));
    console.error("Zazale startup failed:", error);
    dialog.showErrorBox("咕咕の百宝箱启动失败", error?.stack || String(error));
    app.quit();
  });
}

function initializeGiftCatalog() {
  giftCatalog = new GiftCatalog({ directory: configDirectory(), fetchGifts: fetchDouyinGiftCatalog });
  giftCatalog.on("change", catalog => {
    if (!isShuttingDown && mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("gift-catalog:state", catalog);
    if (!isShuttingDown && votePrison) overlay?.updatePrisonState(prisonStateWithGiftIcons(votePrison.getState()));
    if (!isShuttingDown && overlay && Object.keys(MENU_COUNT_TRIGGERS).some(key => config.giftMenu[key] && !config.giftMenu[key].icon)) publish();
  });
}

function prisonStateWithGiftIcons(voteState) {
  if (!voteState) return voteState;
  const config = resolvePrisonGiftIcons(voteState.config, [...(giftCatalog?.entries.values() || [])]);
  config.resultImages=Object.fromEntries(Object.entries(config.resultImages||{}).map(([key,path])=>[key,managedImageUrl(path)]));
  const withIcon=gift=>gift ? { ...gift, giftIcon: gift.giftIcon || config[gift.kind + "GiftIcon"] || "" } : null;
  return { ...voteState, config, giftAnimation: withIcon(voteState.giftAnimation), giftAnimations: (voteState.giftAnimations || []).map(withIcon) };
}

let giftIconOutputSignature, giftIconOutputRules;
function outputGiftIconRules() {
  const signature = JSON.stringify(config.giftIconRules);
  if (signature === giftIconOutputSignature && giftIconOutputRules) return giftIconOutputRules;
  giftIconOutputSignature = signature;
  return giftIconOutputRules = Object.fromEntries(giftIconModules.map(module => [module,
    (config.giftIconRules?.[module] || []).map(rule => ({ giftId: rule.giftId, giftName: rule.giftName, image: managedImageUrl(rule.image), scale: rule.scale }))
  ]));
}

function managedImageUrl(path){
  if(!path||!overlay)return '';
  if(path.startsWith('/overlay/'))return path;
  if(!existsSync(path))return '';
  const url=new URL(overlay.authorizedUrl('/media'));url.searchParams.set('path',path);return url.toString();
}

function syncPrisonOvertime(voteState = votePrison?.getState()) {
  const blocked = Boolean(voteState?.enabled && voteState.config?.linkOvertime && voteState.barsVisible && !voteState.releaseAnimation);
  overtime?.setCountdownBlocked(blocked);
}

function canUsePrisonSaw() {
  const vote = votePrison?.getState();
  return Boolean(!isShuttingDown && !applyingConfigurationPreset && vote?.enabled && !vote.paused && vote.barsVisible && !vote.releaseAnimation && vote.config?.rescueLikesEnabled !== false && !(mainWindow?.isFocused() && prisonSawTyping));
}

function updateGiftCatalogRoom() {
  if (pendingGiftCatalogConnect) return;
  giftCatalog?.setRoom(state.serviceOnline && state.connected && state.captureRunning ? state.room : "");
}

function cancelGiftCatalogConnect() {
  if (!pendingGiftCatalogConnect) return;
  pendingGiftCatalogConnect.abort();
  giftCatalog?.cancel();
}

function requireGiftCatalogSender(event) {
  if (!mainWindow || mainWindow.isDestroyed() || event?.sender !== mainWindow.webContents || event?.senderFrame !== mainWindow.webContents.mainFrame) {
    throw new Error("礼物库仅允许主控台访问");
  }
}

async function connectSharedCapture() {
  service = await startOwnedCaptureService(port => new SharedCaptureService({ port,captureMode:config.captureMode, wantsFans:()=>statisticsLink?.statistics.needsFans() }), SHARED_CAPTURE_PORT);
  state.serviceOnline = true;
  client = new SharedCaptureClient("zazale", { port: service.port });
  client.on("connected", () => { state.serviceOnline = true; publish(); });
  client.on("disconnected", () => { state.serviceOnline = false; state.connected = false; state.captureRunning = false; updateGiftCatalogRoom(); publish(); });
  client.on("error", setError);
  client.on("packet", packet => { handleCapturePacket(packet); updateGiftCatalogRoom(); });
  client.connect();
}

function offerLoggedInRoom(url) {
  if (isShuttingDown || !mainWindow || mainWindow.isDestroyed() || handledLoginRoom === url) return;
  handledLoginRoom = url;
  const generation = loginRoomGeneration;
  const active = () => !isShuttingDown && state.login === "logged-in" && generation === loginRoomGeneration;
  void applyLoginRoomSuggestion(url, {
    current: () => String(config.roomInput || "").trim(),
    active,
    async confirm(previous) {
      const {response} = await dialog.showMessageBox(mainWindow, {
        type: "question",
        title: "使用登录账号的直播间",
        message: "是否替换当前保存的直播间链接？",
        detail: "当前链接  " + previous + "\n新链接  " + url,
        buttons: ["保留当前链接", "使用新链接"], defaultId: 0, cancelId: 0, noLink: true
      });
      return response === 1;
    },
    save(roomInput) {
      state.roomInputAutofillRevision = (state.roomInputAutofillRevision || 0) + 1;
      mergeAndSave({roomInput});
    }
  }).catch(error => setError(error));
}

const handleCapturePacket = createCaptureRouter({
  policy: capturePolicy,
  getState: () => state,
  setState: next => { state = next; },
  paused: () => applyingConfigurationPreset,
  resetInteraction: () => bonkRuleEngine.reset(),
  acceptGift: message => bonkGiftDedupe.accept(message),
  interact: message => scheduleBonkMessage(message),
  narrate: message => readDanmaku?.enqueue(message),
  suggestRoom: url => offerLoggedInRoom(url),
  emit: (type, message) => liveHub?.emit(type, message),
  publish: () => {
    liveHub?.emit('status', liveHub.getStatus());
    publish();
  }
});

function scheduleBonkMessage(message){
  if (isShuttingDown || applyingConfigurationPreset || !config.vtsInteraction?.enabled) return;
  const mode = config.vtsInteraction.mode;
  if (mode === 'orbit' || mode === 'orbit-impact') {
    const entry = message.type === 'gift' && giftCatalog?.entries.get(String(message.giftId));
    vtsInteraction?.consume({ ...message, giftImageUrl: message.giftImageUrl || entry?.icon,
      giftValue: message.giftValue ?? message.diamondCount ?? entry?.diamondCount ?? 0 },
      gift => bonkRuleEngine.resolveRule(gift, config.impact));
    return;
  }
  for(const event of bonkRuleEngine.process(message,config.impact,mode))bonkScheduler.schedule(event.delay,isCurrent=>{void bonkPlayback.dispatch(event,isCurrent);});
}

function stopVotePrisonAudio() {
  votePrisonAudioGeneration++;
  clearTimeout(votePrisonAudioTimer);
  votePrisonAudioTimer = undefined;
  if (votePrisonAudioActive) {
    votePrisonAudioActive = false;
    void nativeAudio?.stop("vote-prison").catch(error => {
      if (!isShuttingDown) setKeySoundStatus(`投票音频停止失败：${error.message}`);
    });
  }
}

function playVotePrisonResult({ type }) {
  stopVotePrisonAudio();
  if (isShuttingDown || applyingConfigurationPreset || !votePrison?.getState().enabled) return;
  const file = type === "imprisoned" ? "jail.mp3" : ["rescued", "released"].includes(type) ? "release.mp3" : "";
  if (!file) return;
  const generation = votePrisonAudioGeneration;
  const resultState = votePrison.getState();
  // Share the output's authoritative animation clock, after its panel fades out.
  const delay = Math.max(0, (resultState.transition?.animationStartsAt ?? Date.now()) - Date.now());
  votePrisonAudioTimer = setTimeout(() => {
    votePrisonAudioTimer = undefined;
    void playVotePrisonAudio(file, generation);
  }, delay);
}

async function playVotePrisonAudio(file, generation) {
  const current = () => generation === votePrisonAudioGeneration && !isShuttingDown && votePrison?.getState().enabled;
  try {
    const volume = config.votePrison?.[file === 'jail.mp3' ? 'jailSoundVolume' : 'releaseSoundVolume'] ?? 1;
    if (volume <= 0 || !current()) return;
    // Electron can read an asar entry; external FFmpeg needs a real disk file.
    const buffer = readFileSync(join(__dirname, "overlay", "vote-prison-assets", "audio", file));
    const path = await audioSourceDecoder.decodeBuffer(buffer, ".mp3");
    if (!current()) return;
    await ensureNativeAudio();
    if (!current()) return;
    votePrisonAudioActive = true;
    await nativeAudio.play({ path, volume, loop: false, playbackGroup: "vote-prison", deviceId: config.audio?.outputDeviceId || "default" });
  } catch (error) {
    if (current()) setKeySoundStatus(`投票音频无法播放：${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (generation === votePrisonAudioGeneration) votePrisonAudioActive = false;
  }
}

async function prepareBonkSound() {
  const sound = config.impact?.hitSound || {};
  const source = hitSoundPath(sound);
  if (!source) return null;
  let preparation = bonkSoundPreparations.get(source);
  if (!preparation) {
    preparation = (async () => {
      const path = await decodeInteractionSound(source, audioSourceDecoder);
      if (!isShuttingDown) await ensureNativeAudio();
      return path;
    })();
    bonkSoundPreparations.set(source, preparation);
    const release = () => bonkSoundPreparations.delete(source);
    preparation.then(release, release);
  }
  const path = await preparation;
  return { path, volume: Math.max(0, Math.min(1, Number(sound.volume ?? .8))) };
}

function hitSoundPath(sound) {
  return resolveBonkSound(sound);
}

async function playNativeAudioPath(source, volume, loop = false, playbackGroup = "", fadeInMs = 0, fadeOutMs = 0, isCurrent = () => true) {
  let releaseMusic;
  try {
    const path = await audioSourceDecoder.decodePath(source);
    if (!isCurrent()) return;
    await ensureNativeAudio();
    if (!isCurrent()) return;
    if (playbackGroup === "key-sound") volume = keySoundPlaybackVolume(keySoundService?.active?.filePath,config.keySound);
    if (playbackGroup === "key-sound") releaseMusic = await backgroundMusic?.begin('keySound');
    if (!isCurrent()) return;
    await nativeAudio.play({ path, volume, loop, playbackGroup, fadeInMs, fadeOutMs, deviceId: config.audio?.outputDeviceId || "default" });
  } catch (error) {
    setKeySoundStatus(`音频无法播放：${error instanceof Error ? error.message : String(error)}`);
  } finally { releaseMusic?.(); }
}

function playNativeKeySound(payload, isCurrent) {
  return playNativeAudioPath(fileURLToPath(payload.source), payload.volume, payload.loop, "key-sound", 500, 500, isCurrent);
}

function nativeAudioHostPath() {
  return app.isPackaged
    ? join(process.resourcesPath, "resources", "native-audio-host", "GuguNativeAudio.exe")
    : join(__dirname, "..", "resources", "native-audio-host", "GuguNativeAudio.exe");
}

async function ensureNativeAudio() {
  if (!nativeAudio) throw new Error("原生音频服务尚未初始化");
  await nativeAudio.start();
  return nativeAudio;
}

function createWindows() {
  const visibility = initialWindowVisibility();
  const mainBounds = resolveWindowBounds(config.windows.main, { width: 1080, height: 740 }, screen.getAllDisplays());
  mainWindow = new BrowserWindow({
    ...mainBounds,
    minWidth: 940, minHeight: 640,
    title: appTitle, backgroundColor: "#10121a", autoHideMenuBar: true,
    icon: join(__dirname, "assets", "Oni_Soup.ico"),
    show: visibility.main,
    webPreferences: { preload: join(__dirname, "preload.js"), contextIsolation: true, sandbox: false }
  });
  mainWindow.on('show',finishStartup);
  mainWindow.webContents.on("did-fail-load", (_event, code, description, url) => {
    mainWindow?.show();
    dialog.showErrorBox(appTitle, `主控台页面加载失败（${code}：${description}）。请重新启动软件。`);
  });
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    mainWindow?.show();
    dialog.showErrorBox(appTitle, `主控台渲染进程异常退出（${details.reason}）。请重新启动软件。`);
  });
  const showFallbackTimer = setTimeout(() => {
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isVisible()) return;
    mainWindow.show();
  }, 3000);
  mainWindow.once("ready-to-show", () => {
    clearTimeout(showFallbackTimer);
    mainWindow?.show();
  });
  installUpdates({app,fetcher:(url,options)=>net.fetch(url,{...options,credentials:"omit",cache:"no-store"}),ipcMain,dialog,getWindow:()=>mainWindow,requireSender:requireGiftCatalogSender,online:()=>Boolean(state.connected||state.captureRunning)});
  void mainWindow.loadFile(join(__dirname, "renderer", "index.html")).catch(() => {
    mainWindow?.show();
  });
  rememberWindowBounds(mainWindow, "main");
  mainWindow.on('focus', () => prisonSawHold?.update());
  mainWindow.on('blur', () => prisonSawHold?.update());
  for (const role of OUTPUT_ROLES) {
    const fields = outputFields[role];
    outputWindows[role] = new UnifiedOutputWindow({
      createWindow: options => new RemoteOutputWindow(options, {role,onStageMessage:handleHostedStageMessage}),
      stageUrl: overlay.authorizedUrl('/browser-output/'+role),
      connected: Boolean(state.connected), title: fields.title,
      icon: join(__dirname, "assets", "Oni_Soup.ico"),
      preload: join(__dirname, "modules", "outputStage", "stage-preload.cjs"),
      screen,
      windowBounds: resolveWindowBounds(config.windows[fields.bounds], config.windows.stage, screen.getAllDisplays()),
      danmakuRect: config.danmakuStage,
      targetPoints: config.target?.points,
      mouseThrough: config.overlay[fields.mouse] === true,
      onStateChange: outputState => updateOutputWindowState(role, outputState),
      onBoundsChange: bounds => persistOutputStageBounds(role, bounds),
      onDanmakuRectChange: persistDanmakuRect,
      onTargetChange: persistTarget
    });
  }
  mainWindow.on("closed", () => {
    clearTimeout(showFallbackTimer);
    app.quit();
  });
  mainWindow.on("close", event => {
    if (shutdownComplete) return;
    event.preventDefault();
    app.quit();
  });
}

function outputWindowForSource(source) {
  return source && Object.values(outputWindows).find(output => output.window === source);
}

function handleHostedStageMessage(channel,payload,source) {
  const owner = outputWindowForSource(source);
  if (!owner || isShuttingDown) return;
  if (channel === 'output-stage:drag-start') owner.startWindowDrag(source);
  else if (channel === 'output-stage:drag-end') owner.endWindowDrag(source);
  else if (channel === 'output-stage:toggle-danmaku-move-mode') owner.toggleDanmakuMoveMode(source);
  else if (channel === 'output-stage:danmaku-move-mode') owner.setDanmakuMoveMode(payload, source);
  else if (channel === 'output-stage:danmaku-rect') owner.setDanmakuRect(payload, source);
  else if (channel === 'output-stage:target') owner.setTargetPoints(payload?.points, source);
}

function updateOutputWindowState(role, outputState) {
  if (isShuttingDown || applyingConfigurationPreset) return;
  if (!outputState.danmakuMoveMode && role === outputRoleForModule(config.outputModules, 'gift-media')) state.giftMediaPreviewId = '';
  const fields = outputFields[role];
  if (config.overlay[fields.mouse] !== outputState.mouseThrough || config.windowState[fields.visible] !== outputState.visible) {
    config = persistConfig({ ...config,
      overlay: { ...config.overlay, [fields.mouse]:outputState.mouseThrough },
      windowState: { ...config.windowState, [fields.visible]:outputState.visible, stageVisibilityConfigured:true }
    });
  }
  if (role === 'foreground') state = { ...state, overlayVisible:outputState.visible, danmakuOverlayVisible:outputState.visible,
    mouseThrough:outputState.mouseThrough, danmakuMouseThrough:outputState.mouseThrough, danmakuMoveMode:outputState.danmakuMoveMode };
  const foreground = outputWindows.foreground;
  if (role === 'background' && outputState.nativeVisible && !outputState.danmakuMoveMode && foreground?.state().nativeVisible) {
    foreground.window.moveTop();
  }
  publish();
}

function rememberWindowBounds(window, key) {
  let timer;
  const save = () => {
    if (!window.isDestroyed()) config = persistConfig({ ...config, windows: { ...config.windows, [key]: window.getBounds() } });
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(save, 250);
  };
  window.on("move", schedule);
  window.on("resize", schedule);
  window.on("close", () => {
    clearTimeout(timer);
    save();
  });
}

function persistTarget(target) {
  if (applyingConfigurationPreset) return;
  config = persistConfig({ ...config, target });
  publish();
}

function applyTargetFromBrowser(target) {
  const owner = outputWindows[outputRoleForModule(config.outputModules, 'danmaku')];
  if (owner) owner.setTargetPoints(target?.points);
  else persistTarget(target);
}

function persistDanmakuRect(danmakuStage) {
  if (applyingConfigurationPreset) return;
  config = persistConfig({ ...config, danmakuStage });
  publish();
}

function persistOutputStageBounds(role, bounds) {
  if (applyingConfigurationPreset || resizingOutputCanvas || isShuttingDown || ![bounds?.x,bounds?.y].every(Number.isFinite)) return;
  const key = outputFields[role].bounds, previous = config.windows[key];
  if (previous?.x === bounds.x && previous?.y === bounds.y) return;
  config = persistConfig({ ...config, windows: { ...config.windows, [key]: { ...previous, x:bounds.x, y:bounds.y } } });
}

function applyDanmakuRectFromBrowser(danmakuStage) {
  const owner = outputWindows[outputRoleForModule(config.outputModules, 'danmaku')];
  if (owner) owner.setDanmakuRect(danmakuStage);
  else persistDanmakuRect(danmakuStage);
}

function restoreOutputWindows() {
  for (const role of OUTPUT_ROLES) outputWindows[role]?.restoreVisible(config.windowState[outputFields[role].visible]);
}

function queueMediaWarmup(){
  clearTimeout(mediaWarmupTimer);
  if(isShuttingDown||applyingConfigurationPreset||mediaWarmupPaused||mediaWarmupController||mediaImports.size||giftMedia?.current||giftMedia?.preparingRuleId)return;
  mediaWarmupTimer=setTimeout(()=>{
    if(isShuttingDown||applyingConfigurationPreset||mediaWarmupPaused||mediaWarmupController||mediaImports.size||giftMedia?.current||giftMedia?.preparingRuleId)return;
    const controller=new AbortController();mediaWarmupController=controller;
    void warmMediaRules({library:mediaLibrary,signal:controller.signal,readRules:()=>config.giftMedia.rules,
      onProgress:progress=>{if(!mainWindow?.isDestroyed())mainWindow?.webContents.send('gift-media:import-progress',progress);},
      onPrepared:(source,prepared)=>{
        if(controller.signal.aborted||isShuttingDown||applyingConfigurationPreset)return;
        const fields={playbackPath:prepared.playbackPath,playbackFormat:prepared.playbackFormat,...(prepared.playbackFormat==='alpha-sbs'?{packedWidth:prepared.packedWidth,packedHeight:prepared.packedHeight}:{})};
        let changed=false;
        const upgrade=media=>{if(media?.path!==source.path||media.playbackPath)return media;changed=true;return {...media,...fields};};
        const rules=config.giftMedia.rules.map(rule=>({...rule,video:upgrade(rule.video),...(rule.videoFolder?{videoFolder:{...rule.videoFolder,items:rule.videoFolder.items.map(upgrade)}}:{})}));
        if(changed)mergeAndSave({giftMedia:{rules}});
      }
    }).catch(error=>{if(error.name!=='AbortError')console.warn('媒体缓存准备失败',error.message);}).finally(()=>{
      if(mediaWarmupController===controller)mediaWarmupController=null;
      if(controller.signal.aborted&&!isShuttingDown)queueMediaWarmup();
    });
  },2000);
  mediaWarmupTimer.unref();
}

function keySoundFfmpegPath() {
  return app.isPackaged ? join(process.resourcesPath, "app.asar.unpacked", "node_modules", "ffmpeg-static", "ffmpeg.exe") : ffmpegStatic;
}

function setKeySoundStatus(message) {
  state = { ...state, keySoundStatus: String(message || "按键音效待命") };
  publish();
}

function handleNativeAudioStarted({ fallback = false } = {}) {
  if (!fallback || !config || config.audio?.outputDeviceId === "default") return;
  config = persistConfig({ ...config, audio: { ...config.audio, outputDeviceId: "default" } });
  setKeySoundStatus("已改为系统默认输出：已选设备不可用");
}

function updateVtsStatus(vts) {
  if(vts.status!=='connected')void headRing?.reset();
  state.vts=vts.status||'unknown';
  vtsInteraction?.onConnectionState({authorized:vts.status==='connected'});
  if(vts.status==='connected')void vtsInteraction?.refreshModel();
  else {bonkScheduler.cancel();bonkPlayback.cancel();void nativeAudio?.stop('bonk').catch(()=>{});void orbitAudio?.clear();}
  if(vts.status==='error'&&vts.message)state.error='VTube Studio：'+vts.message;
  publish();
}

function saveVtsToken(token) {
  config = persistConfig({ ...config, vts: { ...config.vts, token } });
}

function initializeVtsOrbit(){
  orbitAssets=new OrbitAssets({renderCanvas:payload=>{
    if(!mainWindow||mainWindow.isDestroyed())throw Error('控制台尚未就绪');
    return mainWindow.webContents.executeJavaScript('('+paintOrbitAsset.toString()+')('+JSON.stringify(payload)+')');
  }});
  orbitAudio=new OrbitAudio({getConfig:()=>config.vtsInteraction,
    prepareSound:async(kind,path)=>{await ensureNativeAudio();return decodeInteractionSound(path||DEFAULT_ORBIT_SOUNDS[kind],audioSourceDecoder);},
    playSound:async sound=>{await ensureNativeAudio();return nativeAudio.play({...sound,deviceId:config.audio?.outputDeviceId||'default'});},
    stopSound:group=>nativeAudio?.stop(group),onError:error=>setKeySoundStatus('礼物砸头&环绕音效：'+error.message)});
  vtsInteraction=new VtsInteractionModule({client:vtsClient,
    prepareGift:(gift,count,style)=>{
      if(style?.mode==='bonk')return orbitAssets.prepareBonk(gift.giftImageUrl);
      const entry=giftCatalog?.entries.get(String(gift.giftId));
      return orbitAssets.prepareGift({...entry,...gift,giftImageUrl:gift.giftImageUrl||entry?.imageUrl||entry?.icon||''},count,style);
    },prepareMarker:(kind,calibration)=>orbitAssets.prepareMarker(kind,calibration),
    prepareForTask:async task=>{
      if(['bonk','bonk-orbit'].includes(task.mode))return;
      const results=await Promise.allSettled([orbitAudio.prepare('flight'),...(task.mode==='orbit-impact'?[orbitAudio.prepare('impact')]:[])]);
      for(const result of results)if(result.status==='rejected')setKeySoundStatus('礼物砸头&环绕音效：'+result.reason.message);
    },
    onChange:value=>{if(!isShuttingDown&&mainWindow&&!mainWindow.isDestroyed())mainWindow.webContents.send('vts-interaction:state',value);},
    onSound:kind=>{if(!isShuttingDown&&!applyingConfigurationPreset&&['orbit','orbit-impact'].includes(config.vtsInteraction.mode))void orbitAudio.play(kind);},
    onImpact:hit=>{
      if(isShuttingDown||applyingConfigurationPreset)return;
      return new Promise(resolve=>{
        void orbitAudio.play('impact',()=>{if(hit.isCurrent())vtsClient.impact(hit.direction,hit.angle,hit.weight);resolve();}).finally(resolve);
      });
    },
    onClear:()=>{bonkScheduler.cancel();bonkPlayback.cancel();void nativeAudio?.stop('bonk').catch(()=>{});void orbitAudio?.clear();},
    onCollision:hit=>{if(!isShuttingDown&&!applyingConfigurationPreset)bonkPlayback.collide(hit);}});
  vtsInteraction.setInteractionConfig(config.vtsInteraction,config.impact);
  try{syncOrbitHotkey();}catch(error){setError(error);}
}

function syncOrbitHotkey(candidate=config){
  const key=candidate?.vtsInteraction?.enabled?candidate.vtsInteraction.clearHotkey:'';
  if(key===orbitClearHotkey)return;
  if(key&&!globalShortcut.register(key,()=>{
    if(isShuttingDown||applyingConfigurationPreset||mainWindow?.isFocused()&&prisonSawTyping)return;
    void vtsInteraction?.clear();void orbitAudio?.clear();
  }))throw Error('环绕清空快捷键无法注册，可能已被其他软件占用');
  if(orbitClearHotkey)globalShortcut.unregister(orbitClearHotkey);
  orbitClearHotkey=key;
}

ipcMain.handle('vts-interaction:action',async(event,action,value)=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown||applyingConfigurationPreset||!vtsInteraction)throw Error('模块尚未就绪，请稍后再试');
  if(action==='connect'){
    if(!vtsClient.isAuthorized())vtsClient.connect(config.vts.url);
    else await Promise.all([vtsInteraction.refreshModel(),vtsInteraction.refreshImagePermission()]);
  }else if(action==='refresh-model')await Promise.all([vtsInteraction.refreshModel(),vtsInteraction.refreshImagePermission()]);
  else if(action==='authorize')await vtsInteraction.authorizeImages();
  else if(action==='calibrate'){bonkScheduler.cancel();bonkPlayback.cancel();await orbitAudio.clear();await vtsInteraction.beginCalibration();}
  else if(action==='preview-calibration')await vtsInteraction.previewCalibration(value);
  else if(action==='save-calibration'){
    const {modelID,calibration}=await vtsInteraction.saveCalibration();
    return mergeAndSave({vtsInteraction:{calibrations:{[modelID]:calibration}}});
  }else if(action==='cancel-calibration')await vtsInteraction.cancelCalibration();
  else if(action==='test'){
    if(!config.vtsInteraction.enabled)throw Error('请先开启 礼物砸头&环绕');
    if(['bonk','bonk-orbit'].includes(config.vtsInteraction.mode)){
      await vtsInteraction.refreshModel();
      if(vtsInteraction.calibrating||!vtsInteraction.model.calibrated)throw Error('请先保存当前模型的碰撞区标定');
      client?.send({type:'test',count:Math.max(1,Math.min(512,Number(value)||1))});
    }else await vtsInteraction.test(value);
  }else if(action==='clear'){await vtsInteraction.clear(value);if(!value)await orbitAudio.clear();}
  else throw Error('无效 礼物砸头&环绕操作');
  return snapshot();
});
ipcMain.handle('vts-interaction:choose-sound',async(event,kind)=>{
  requireGiftCatalogSender(event);
  if(!['flight','impact'].includes(kind)||isShuttingDown||applyingConfigurationPreset)throw Error('无效音效设置');
  const generation=configurationApplyGeneration;
  const selected=await dialog.showOpenDialog(mainWindow,{properties:['openFile'],filters:[{name:'音频',extensions:[...AUDIO_EXTENSIONS].map(e=>e.slice(1))}]});
  if(generation!==configurationApplyGeneration||isShuttingDown||applyingConfigurationPreset)throw Error('配置已切换，请重新选择');
  return selected.canceled?snapshot():mergeAndSave({vtsInteraction:{sounds:{[kind]:{path:selected.filePaths[0]}}}});
});

function snapshot() {
  return { ...state, config, snapshotSequence: ++snapshotSequence, vtsInteraction:vtsInteraction?.getState(), videoOutput:videoOutput?.snapshot(), backgroundMusicRecovery:backgroundMusic?.canRecover?.()===true, votePrison: votePrison?.getState(), overtime: overtime?.getState(), giftMedia: giftMedia?.getState(), giftMenu:giftMenu?.getState(), giftQueue:giftQueue?.getState(), likeRanking:likeRanking?.getState(), outputWindows: Object.fromEntries(OUTPUT_ROLES.map(role=>[role,outputWindows[role]?.state()])), readDanmakuVoices: EDGE_CHINESE_VOICES, browserUrls: Object.fromEntries(OUTPUT_ROLES.map(role=>[role,overlay?.browserUrlForRole(role)||""])), moduleImageBaseUrl: overlay?.authorizedUrl("/media") || "", configDir: configDirectory() };
}

function updateOvertimeState(value) {
  overlay?.updateOvertimeState(value);
  overtimeGiftEffects?.update(isShuttingDown || applyingConfigurationPreset ? null : value);
  if (isShuttingDown || applyingConfigurationPreset) return;
  const { remainingSeconds, status, likesProgress, history } = value;
  config = { ...config, overtime: value.config, overtimeSession: { remainingSeconds, status, likesProgress, history } };
  // Clock ticks only update the small overtime channel. Persist interactions and
  // transitions immediately, and checkpoint a running clock every five seconds.
  const signature = JSON.stringify([value.config, status, likesProgress, history]);
  if (signature !== overtimeCheckpointSignature || Date.now() - overtimeCheckpointAt >= 5000) {
    configSaveQueue.enqueue(config);
    overtimeCheckpointSignature = signature;
    overtimeCheckpointAt = Date.now();
  }
  mainWindow?.webContents.send("overtime:state", value);
}

function notifyLikeRanking(value){overlay?.updateLikeRankingState(value);mainWindow?.webContents.send('like-ranking:state',value);}
function syncGiftQueueAudio(value) {
  giftQueueEffects?.update(isShuttingDown || applyingConfigurationPreset || !value ? null : {
    ...value, config: { giftAnimation: giftQueue.getConfig().giftAnimation }
  });
}
function notifyGiftQueue(value, entriesChanged = false){
  syncGiftQueueAudio(value);
  overlay?.updateGiftQueueState(value);
  mainWindow?.webContents.send('gift-queue:state',value);
  if(!entriesChanged||isShuttingDown||applyingConfigurationPreset||!giftQueue||!config)return;
  const active=config.activeConfigurationPreset==='portrait'?'portrait':'landscape',queueConfig=giftQueue.getConfig();
  config=persistConfig({...config,giftQueue:queueConfig,giftQueueProfiles:{...config.giftQueueProfiles,[active]:queueConfig}});
}

function isLayoutKey(key) {
  return key === "landscape" || key === "portrait";
}

function isWindowBounds(value) {
  return [value?.x, value?.y, value?.width, value?.height].every(Number.isFinite) && value.width > 0 && value.height > 0;
}

function initializeVideoOutput(){
  videoOutput=new GpuVideoOutput({BrowserWindow,urlForRole:role=>{const url=new URL(overlay.authorizedUrl('/browser-output/'+role));url.searchParams.set('nativeOutput','1');return url.toString();},onChange:value=>{if(!isShuttingDown)mainWindow?.webContents.send('video-output:state',value);},onActive:(role,active)=>{
    const output=outputWindows[role];
    if(active){
      output?.setDanmakuMoveMode(false);
      output?.hideAll();
      output?.onStateChange(output.state());
    }
    void output?.window?.setStreamActive?.(active)?.catch(error=>console.error('Output scene suspension:',error));
  }});
  videoOutput.sync(config);
}

function publish() {
  if (applyingConfigurationPreset) return;
  videoOutput?.sync(config);
  for (const output of Object.values(outputWindows)) output.setConnected(Boolean(state.connected));
  if (overlay) {
    const {configurationPresets, configurationPresetNames, windowLayouts, giftQueueProfiles, activeConfigurationPreset, ...outputConfig} = config;
    for (const key of Object.keys(MENU_COUNT_TRIGGERS)) {
      const gift = outputConfig.giftMenu?.[key];
      const cachedIcon = gift && !gift.icon && giftCatalog?.entries.get(gift.id)?.icon;
      if (cachedIcon) outputConfig.giftMenu = { ...outputConfig.giftMenu, [key]: { ...gift, icon: cachedIcon } };
    }
    overlay.updateState({ ...outputConfig, giftQueue: { ...config.giftQueue, entries: [] }, giftIconRules: outputGiftIconRules(), connected: Boolean(state.connected), outputEditModes:Object.fromEntries(OUTPUT_ROLES.map(role=>[role,outputWindows[role]?.danmakuMoveMode===true])), giftMediaPreviewId:state.giftMediaPreviewId||"", room: state.room, extraInfo: state.extraInfo });
    statisticsLink?.statistics.sync(config.outputModules.enabled.statistics,config.activeConfigurationPreset);
    if (giftQueue) {
      const queueState = giftQueue.getState();
      syncGiftQueueAudio(queueState);
      overlay.updateGiftQueueState(queueState);
    }
  }
  mainWindow?.webContents.send("state", snapshot());
}

function persistConfig(value) {

  if (JSON.stringify(config?.impact?.rules) !== JSON.stringify(value?.impact?.rules) || config?.vtsInteraction?.mode !== value?.vtsInteraction?.mode || (config?.vtsInteraction?.enabled && !value?.vtsInteraction?.enabled)) bonkRuleEngine.reset();
  config = normalizeConfig(value, config);
  configSaveQueue.enqueue(config);
  return config;
}

function flushConfigQueue() {
  configSaveQueue.flush();
}

ipcMain.handle('head-ring:action',async(event,action,value)=>{
  requireGiftCatalogSender(event);
  if(!headRing||isShuttingDown||applyingConfigurationPreset)throw Error('请等待配置加载完成');
  const c=config.headRing;
  if(action==='probe')return headRing.probe();
  if(action==='strip'){
    if(!c.enabled||!headRing.link.ready||value?.key!==stripKey(c))return false;
    const encodeStrip=bytes=>{
      if(!(bytes instanceof Uint8Array)||bytes.length<32||bytes.length>1500000)throw Error('无效的实时头环纹理');
      const buf=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
      if(buf.readUInt32BE()!==0x89504e47||buf.readUInt32BE(16)>8192||buf.readUInt32BE(20)>512)throw Error('实时头环纹理尺寸无效');
      return buf.toString('base64');
    };
    if(!Number.isInteger(value.copies)||value.copies<1||value.copies>8)throw Error('无效的头环重复次数');
    const asset={live:true,key:value.key,copies:value.copies,png:encodeStrip(value.png)};
    if(c.theme==='slSmile'){
      asset.backPng=encodeStrip(value.backPng);
      if(value.png.length+value.backPng.length>1500000)throw Error('头环纹理过大');
    }
    await headRing.sync(c,asset);
    return headRing.pair?.asset===asset;
  }
  if(action==='cancelPoint'){headRing.cancelPoint();return;}
  if(action==='pickPoint'){
    const selection=await headRing.pickPoint();
    if(!selection)return null;
    if(isShuttingDown||applyingConfigurationPreset)throw Error('请等待配置加载完成');
    const {id,mesh}=selection;
    const anchors={...config.headRing.anchors,[id]:mesh};
    const next=mergeAndSave({headRing:{anchors,offsets:{[id]:{x:0,lift:0}}}});
    return {id,next};
  }
  if(action==='preview')return headRing.preview(value);
  if(action==='resume'){
    await headRing.sync(c);
    return headRing.modelID;
  }
  if(action!=='apply'||!c.enabled||value?.key!==textureKey(forModel(c,headRing.modelID)))return false;
  const validGif=bytes=>bytes instanceof Uint8Array&&bytes.length>=13&&bytes.length<5000000&&Buffer.from(bytes.subarray(0,6)).toString()==='GIF89a';
  if(!validGif(value.front)||!validGif(value.back)||!value.front.subarray(6,10).every((v,i)=>v===value.back[i+6]))throw Error('头环前后层格式无效');
  const angles=pitchAngles(c,value.copies),clipFrames=value.frames/angles.length,steps=clipFrames*value.copies;
  if(!Number.isInteger(clipFrames)||value.frames<1||value.frames>1024||!Number.isInteger(value.copies)||value.copies<1||value.copies>8||steps/c.speed<.1||(steps/c.speed<60&&clipFrames!==Math.floor(1024/angles.length))||steps/c.speed>120)throw Error('无效的头环帧数');
  const resolution=value.resolution;
  if(!Number.isInteger(resolution)||resolution<minimumResolution(c.size)||resolution>maximumResolution(c.size)||resolution%2!==0)throw Error('无效的头环尺寸');
  const geometry=ringGeometry(forModel(c,headRing.modelID),resolution);
  if(Math.max(geometry.width,geometry.height)>2048||geometry.width*geometry.height*value.frames>decodedBudget)throw Error('头环画布超过限制');
  const header=Buffer.from(value.front.buffer,value.front.byteOffset,10);
  if(geometry.width!==header.readUInt16LE(6)||geometry.height!==header.readUInt16LE(8))throw Error('头环位置已更新，请重新应用');
  await headRing.sync(c,{front:value.front,back:value.back,steps,angles,clipFrames,key:value.key,resolution,limited:value.limited===true});
  return true;
});

function mergeAndSave(patch) {
  if(patch.headRing)patch={...patch,headRing:{...config.headRing,...patch.headRing,offsets:{...config.headRing.offsets,...patch.headRing.offsets}}};
  if (patch.browserSources) patch = {...patch,browserSources:{...config.browserSources,...patch.browserSources}};
  if (patch.giftIconRules) patch = { ...patch, giftIconRules: { ...config.giftIconRules, ...patch.giftIconRules } };
  if(patch.vtsInteraction)patch={...patch,vtsInteraction:mergeInteractionConfig(config.vtsInteraction,patch.vtsInteraction)};
  if(patch.giftQueue){
    const giftQueueConfig=mergeGiftQueueConfigWithRuntimeEntries(giftQueue?.getConfig()||config.giftQueue,patch.giftQueue),active=config.activeConfigurationPreset==='portrait'?'portrait':'landscape';
    patch={...patch,giftQueue:giftQueueConfig,giftQueueProfiles:{...config.giftQueueProfiles,[active]:giftQueueConfig}};
  }
  validateOrbitShortcut({...config,...patch,keySound:{...config.keySound,...patch.keySound},giftMedia:{...config.giftMedia,...patch.giftMedia},votePrison:{...config.votePrison,...patch.votePrison}});
  const previousInteraction=config.vtsInteraction;
  if(patch.likeRanking)patch={...patch,likeRanking:mergeLikeRankingConfig(config.likeRanking,patch.likeRanking)};
  if(patch.giftMenu){
    const previous=config.giftMenu;
    const next=validateGiftMenuConfig({...previous,...patch.giftMenu,layout:{...previous.layout,...patch.giftMenu.layout},spacing:{...previous.spacing,...patch.giftMenu.spacing},textStyle:{...previous.textStyle,...patch.giftMenu.textStyle}});
    validateMenuShortcutConflicts({...config,...patch,giftMenu:next});
    patch={...patch,giftMenu:giftMenu?giftMenu.setConfig(next):next};
  }else if(patch.giftMedia||patch.keySound||patch.votePrison)validateMenuShortcutConflicts({...config,...patch,keySound:{...config.keySound,...patch.keySound},giftMedia:{...config.giftMedia,...patch.giftMedia},votePrison:{...config.votePrison,...patch.votePrison}});
  if(patch.editorAngles)patch={...patch,editorAngles:{...config.editorAngles,...patch.editorAngles}};
  if(patch.backgroundMusic)patch={...patch,backgroundMusic:{...config.backgroundMusic,...patch.backgroundMusic}};
  validateBackgroundMusicConfig({...config,...patch,keySound:{...config.keySound,...patch.keySound},giftMedia:{...config.giftMedia,...patch.giftMedia}});
  if(patch.giftMedia)patch={...patch,giftMedia:{...config.giftMedia,...patch.giftMedia,banner:{...config.giftMedia.banner,...patch.giftMedia.banner,layout:{...config.giftMedia.banner?.layout,...patch.giftMedia.banner?.layout}}}};
  const previousOutputDeviceId = config.audio?.outputDeviceId || "default";
  const previousKeySoundVolume = config.keySound?.volume ?? 100;
  const previousKeySoundFileVolumes=JSON.stringify(config.keySound?.fileVolumes);
  if(patch.keySound?.fileVolumes)patch={...patch,keySound:{...patch.keySound,fileVolumes:{...config.keySound?.fileVolumes,...patch.keySound.fileVolumes}}};
  const previousHitSoundVolume = config.impact?.hitSound?.volume ?? .8;
  if (patch.overtime) {
    const previous = config.overtime;
    const display = { ...previous.display, ...patch.overtime.display };
    for (const region of ["rules", "countdown", "history", "likes", "frame", "title", "prisonNotice", "detachedTitle"]) display[region] = { ...previous.display[region], ...patch.overtime.display?.[region] };
    patch = { ...patch, overtime: validateOvertimeConfig({
      ...previous, ...patch.overtime,
      ...((previous.ui || patch.overtime.ui) && { ui: {
        ...previous.ui, ...patch.overtime.ui,
        collapse: { ...previous.ui?.collapse, ...patch.overtime.ui?.collapse }
      } }),
      likeRule: { ...previous.likeRule, ...patch.overtime.likeRule },
      giftAnimation: {
        ...previous.giftAnimation, ...patch.overtime.giftAnimation,
        senderStyle: { ...previous.giftAnimation?.senderStyle, ...patch.overtime.giftAnimation?.senderStyle }
      },
      display, position: { ...previous.position, ...patch.overtime.position },
      countdownLayout: { ...previous.countdownLayout, ...patch.overtime.countdownLayout }
    }) };
  }
  syncOrbitHotkey({...config,...patch});
  config = persistConfig({ ...config, ...patch, audio: { ...config.audio, ...(patch.audio || {}) }, keySound: { ...config.keySound, ...(patch.keySound || {}) }, readDanmaku: { ...config.readDanmaku, ...(patch.readDanmaku || {}) }, votePrison: { ...config.votePrison, ...(patch.votePrison || {}) }, overlay: { ...config.overlay, ...(patch.overlay || {}) }, outputModules: { ...config.outputModules, ...(patch.outputModules || {}), enabled: { ...config.outputModules?.enabled, ...(patch.outputModules?.enabled || {}) } }, windows: { ...config.windows, ...(patch.windows || {}) }, windowLayouts: { ...config.windowLayouts, ...(patch.windowLayouts || {}) }, windowState: { ...config.windowState, ...(patch.windowState || {}) }, impact: { ...config.impact, ...(patch.impact || {}) }, target: { ...config.target, ...(patch.target || {}) }, vts: { ...config.vts, ...(patch.vts || {}), impact: { ...config.vts.impact, ...(patch.vts?.impact || {}) } } });
  if(patch.giftQueue)giftQueue?.setConfig(config.giftQueue,{publish:false});
  giftQueue?.setEnabled(config.outputModules.enabled['gift-queue'], { publish:false });
  backgroundMusic?.setConfig(config.backgroundMusic);
  giftMedia?.setConfig(config.giftMedia);
  giftMedia?.setEnabled(config.outputModules.enabled['gift-media']);
  giftMenu?.setEnabled(config.outputModules.enabled['gift-menu']);syncGiftMenuKeys();
      likeRanking?.setConfig(config.likeRanking);likeRanking?.setEnabled(config.outputModules.enabled['like-ranking']);
  if(patch.giftMedia)queueMediaWarmup();
  mediaHotkeys?.setRules(config.giftMedia.rules,config.outputModules.enabled['gift-media'],Boolean(mainWindow?.isFocused?.()&&prisonSawTyping));
  for(const rule of config.giftMedia.rules)for(const path of giftMediaFiles(rule))overlay?.registerMediaFile(path);
  readDanmaku?.updateConfig(config.readDanmaku);
  votePrison?.setEnabled(config.outputModules.enabled["vote-prison"]);
  if (patch.votePrison) votePrison?.setConfig(config.votePrison);
  if (patch.overtime) overtime?.setConfig(config.overtime);
  overtime?.setEnabled(config.outputModules.enabled.overtime);
  if(patch.headRing)void headRing?.sync(config.headRing);
  vtsClient?.updateConfig(config.vts);
  vtsInteraction?.setInteractionConfig(config.vtsInteraction,config.impact);syncOrbitHotkey();
  if(previousInteraction?.enabled&&!config.vtsInteraction.enabled||previousInteraction?.mode!==config.vtsInteraction.mode||previousInteraction?.orbitExit!==config.vtsInteraction.orbitExit)void orbitAudio?.clear();
  if (config.keySound.volume !== previousKeySoundVolume || JSON.stringify(config.keySound.fileVolumes)!==previousKeySoundFileVolumes) void nativeAudio?.setVolume("key-sound", keySoundPlaybackVolume(keySoundService?.active?.filePath,config.keySound)).catch(error => setKeySoundStatus(`音量调整失败：${error.message}`));
  if (config.impact.hitSound.volume !== previousHitSoundVolume) void nativeAudio?.setVolume("bonk", config.impact.hitSound.volume).catch(error => setKeySoundStatus(`命中音效音量调整失败：${error.message}`));
  if (config.audio.outputDeviceId !== previousOutputDeviceId) void keySoundService?.restartForOutputChange();
  publish();
  return snapshot();
}

function syncGiftMenuKeys(){giftMenuHotkeys?.setRules((config?.giftMenu?.rules||[]).filter(rule=>rule.countEnabled!==false).map(rule=>({...rule,enabled:true})),config?.outputModules?.enabled?.['gift-menu']===true,Boolean(applyingConfigurationPreset||mainWindow?.isFocused?.()&&prisonSawTyping));}
function validateMenuShortcutConflicts(candidate){
 const signature=value=>{const p=String(value||'').split('+'),k=p.pop();return [...new Set(p)].sort().join('+')+'+'+k;};
 const occupied=[...(candidate.keySound?.bindings||[]),...(candidate.giftMedia?.rules||[])].map(r=>r.accelerator).filter(Boolean);
 if(candidate.keySound?.stopHotkey?.accelerator)occupied.push(candidate.keySound.stopHotkey.accelerator);
 if(candidate.votePrison?.sawEnabled!==false)occupied.push('Z');
 const used=new Set(occupied.map(signature));for(const rule of candidate.giftMenu?.rules||[])if(rule.countEnabled!==false&&rule.accelerator&&used.has(signature(rule.accelerator)))throw Error('礼物菜单快捷键与其他模块冲突，请换一个组合键：'+rule.accelerator);
}
ipcMain.handle('gift-menu:action',async(event,action,id,value)=>{
 requireGiftCatalogSender(event);if(isShuttingDown||applyingConfigurationPreset)throw Error('正在切换配置，请稍后再试');
 if(action==='clear-all'){
  if(!giftMenuCountsWritable)throw Error('礼物菜单计数读取失败，无法保存清空结果');
  giftMenu.clearCounts();
  await giftMenuStore.flush();
 }else if(action==='test-trigger'){
  const trigger=Object.hasOwn(MENU_COUNT_TRIGGERS,id)&&giftMenu.config[id];
  if(!trigger)throw Error('请先选择触发礼物');
  if(!giftMenu.enabled)throw Error('请先开启礼物菜单');
  if(!giftMenuCountsWritable)throw Error('礼物菜单计数读取失败，无法保存');
  giftMenu.consume({type:'gift',id:'test-'+randomUUID(),giftId:trigger.id,giftDeltaCount:1});
  await giftMenuStore.flush();
 }else if(action==='clear-timer'){giftMenu.clearTimer(id);await giftMenuStore.flush();}
 else if(action==='decrement')giftMenu.decrement(id);else if(action==='set-count')giftMenu.setCount(id,value);else if(action==='clear')giftMenu.setCount(id,'0');else if(action==='test')giftMenu.consume({type:'gift',id:'test-'+randomUUID(),giftId:giftMenu.config.rules.find(r=>r.id===id)?.giftId,giftName:giftMenu.config.rules.find(r=>r.id===id)?.giftName,giftDeltaCount:1,nickname:'咕咕大王'});else throw Error('无效菜单操作');
 return snapshot();
});
ipcMain.handle('gift-queue:action',(event,action,id)=>{
 requireGiftCatalogSender(event);
 if(isShuttingDown||applyingConfigurationPreset||!giftQueue)throw Error('礼物排队模块正在切换配置');
 if(action==='complete')giftQueue.completeCurrent();
 else if(action==='remove')giftQueue.removeEntry(id);
 else if(action==='clear')giftQueue.clear();
 else throw Error('无效的礼物排队操作');
 return snapshot();
});
ipcMain.handle('like-ranking:users',(event,options)=>{
 requireGiftCatalogSender(event);if(!likeRanking)throw Error('点赞榜尚未就绪');
 return likeRanking.getUsers(options&&typeof options==='object'?options:{});
});
ipcMain.handle('like-ranking:action',async(event,action,userId)=>{
 requireGiftCatalogSender(event);if(isShuttingDown||applyingConfigurationPreset||!likeRanking)throw Error('正在切换配置，请稍后再试');
 if(action==='clear'||action==='clear-user'){
  if(!likeRankingWritable)throw Error('点赞榜原数据文件读取失败，为保护原文件不能清空，请先备份并检查配置目录中的 like-ranking-counts.json');
  if(action==='clear')likeRanking.clear();
  else {if(typeof userId!=='string'||!userId||userId.length>200)throw Error('无效点赞用户');likeRanking.clearUser(userId);}
  await likeRankingStore.flush();
 }else if(action==='test'){
  if(!likeRanking.enabled)throw Error('请先开启点赞榜模块');
  const names=['咕咕大王','月亮不打烊','桃桃乌龙','夏日限定','云朵收藏家','一条小咸鱼','晚星','青柠气泡'];
  for(const [i,nickname]of names.entries())likeRanking.consume({type:'like',id:randomUUID(),userId:i?'gugu-ranking-test-'+i:'gugu-test-user',nickname,likeCount:Math.max(1,80-i*9),timestamp:Date.now()});
  likeRanking.flush();
 }else if(action==='test-like'){
  if(!likeRanking.enabled)throw Error('请先开启点赞榜模块');
  likeRanking.consume({...createTestMessage('like'),likeCount:66});likeRanking.flush();
 }else throw Error('无效点赞榜操作');
 return snapshot();
});
ipcMain.handle('statistics:action',async(event,action,value)=>{
  requireGiftCatalogSender(event);
  if(!statisticsLink||isShuttingDown||applyingConfigurationPreset)throw Error('数据统计尚未就绪');
  if(action==='image'){
    const selected=await dialog.showOpenDialog(mainWindow,{properties:['openFile'],filters:[{name:'图片',extensions:['png','jpg','jpeg','gif','webp']}]});
    if(selected.canceled||!selected.filePaths[0])return null;
    return 'upload/'+basename(await importManagedImage(selected.filePaths[0],overlay.statisticsImages));
  }
  const result=statisticsLink.statistics.action(action,value);
  if(action!=='state')return result;
  return {...result,imageUrl:overlay.authorizedUrl('/statistics-image'),
    achievements:(achievements?.state()?.rules||[]).map(({id,name})=>({id,name}))};
});

function initializeAchievements() {
  try {
    const directory = join(__dirname, '..', 'resources', 'minecraft-achievements');
    const assets = new AchievementAssets(directory);
    const audio = new Map();
    achievements = new AchievementRuntime({
      file:join(configDirectory(), 'achievements.json'),
      defaults:JSON.parse(readFileSync(join(__dirname, 'achievements', 'defaultAchievements.json'), 'utf8')),
      assets,
      publish:value => {
        state.achievementsEnabled = value.enabled;
        mainWindow?.webContents.send('achievements:state', value);
      },
      publishToasts:value => overlay.updateAchievements(value),
      sound: name => {
        if (config.achievementPresentation.volume === 0) return;
        if (!audio.has(name)) {
          const prepare = Promise.resolve().then(() =>
            audioSourceDecoder.decodeBuffer(readFileSync(join(directory, name + '.ogg')), '.ogg'));
          audio.set(name, prepare);
          prepare.catch(() => audio.delete(name));
        }
        void audio.get(name).then(async path => {
          if (isShuttingDown) return;
          await ensureNativeAudio();
          const volume = config.achievementPresentation.volume / 100;
          if (!isShuttingDown && volume > 0) await nativeAudio.play({path, volume, loop:false, overlap:true, playbackGroup:'achievements', deviceId:config.audio?.outputDeviceId || 'default'});
        }).catch(error => {
          if (!isShuttingDown) console.error('成就音效播放失败：', error.message);
        });
      }
    });
    overlay.achievementAssets = assets;
    overlay.achievementImages = join(configDirectory(), 'achievement-images');
    state.achievementsEnabled = achievements.state().enabled;
    unbindAchievements = bindAchievementEvents({
      liveHub, likeChannel: capturePolicy.likeChannel, votePrison, giftMenu, overtime, achievements,
      paused: () => isShuttingDown || applyingConfigurationPreset,
      catalog: () => giftCatalog?.entries
    });
  } catch (error) {
    console.error('成就系统素材读取失败：', error.message);
  }
}

function saveAchievementPresentation(patch) {
  if (isShuttingDown || applyingConfigurationPreset) throw Error('正在切换配置，请稍后再试');
  config = persistConfig({...config, achievementPresentation:{...config.achievementPresentation, ...patch}});
  publish();
  return config.achievementPresentation;
}

ipcMain.handle('achievements:action', async (event, action, value) => {
  requireGiftCatalogSender(event);
  if (!achievements || isShuttingDown || applyingConfigurationPreset) throw Error('成就系统尚未就绪');
  if (action === 'state') return {...achievements.state(), imageUrl:overlay.authorizedUrl('/achievement-image')};
  if (action === 'volume') {
    if (!Number.isInteger(value) || value < 0 || value > 100) throw Error('音量必须在 0% 到 100% 之间');
    const presentation = saveAchievementPresentation({volume:value});
    await nativeAudio?.setVolume('achievements', presentation.volume / 100);
    return presentation;
  }
  if (action === 'search-icons') return achievements.assets.search(String(value ?? '').trim().toLowerCase().slice(0, 100));
  if (action === 'icon-catalog') return achievements.assets.catalog.map(([id, name]) => ({id, name}));
  if (action === 'choose-icon') {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties:['openFile'], filters:[{name:'图片', extensions:['png','jpg','jpeg','webp','gif']}]
    });
    if (result.canceled || !result.filePaths[0]) return null;
    return 'upload/' + basename(await importManagedImage(result.filePaths[0], overlay.achievementImages));
  }
  const next = achievements.action(action, value);
  state.achievementsEnabled = next.enabled;
  return next;
});

ipcMain.handle("state", () => snapshot());
ipcMain.handle('module-image:choose',async(event,group,id,action='choose')=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown||applyingConfigurationPreset)throw Error('正在切换配置，请稍后再试');
  const iconModule = typeof group === 'string' && group.startsWith('gift-icon:') ? group.slice(10) : '';
  const iconRule = () => giftIconModules.includes(iconModule) && config.giftIconRules?.[iconModule]?.find(rule => (rule.giftId || rule.giftName) === id);
  const valid=()=>iconModule ? Boolean(iconRule()) : group==='prison'?['imprisoned','free','rescued'].includes(id):group==='bonk'&&config.impact.rules?.some(rule=>rule.id===id);
  if(!valid()||!['choose','reset'].includes(action))throw Error('图片设置不存在');
  const generation=configurationApplyGeneration;
  let path='';
  if(action==='choose'){
    const selected=await dialog.showOpenDialog(mainWindow,{properties:['openFile'],filters:[{name:'图片',extensions:['png','jpg','jpeg','webp','gif']}]});
    if(selected.canceled||!selected.filePaths[0])return snapshot();
    path=await importManagedImage(selected.filePaths[0],join(configDirectory(),'images'));
    if(isShuttingDown||applyingConfigurationPreset||generation!==configurationApplyGeneration||!valid())throw Error('设置已变更，请重新选择');
  }
  if (iconModule) {
    const selected = iconRule();
    return mergeAndSave({ giftIconRules: { [iconModule]: config.giftIconRules[iconModule].map(rule => rule === selected ? { ...rule, image: path } : rule) } });
  }
  if(group==='prison')return mergeAndSave({votePrison:{resultImages:{...config.votePrison.resultImages,[id]:path}}});
  return mergeAndSave({impact:{rules:config.impact.rules.map(rule=>rule.id===id?{...rule,image:path}:rule)}});
});
ipcMain.handle('video-output:action',async(event,action,value)=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown)throw Error('软件正在退出');
  if(action==='install-ndi'){await shell.openExternal(NDI_RUNTIME_URL);return snapshot();}
  if(action==='probe'){videoOutput?.probe();return snapshot();}
  if(action==='save'){
    const next=normalizeVideoOutput(value);
    if(VIDEO_ROLES.some(role=>next.ndi.sources[role]&&!config.videoOutput.ndi.sources[role])){const runtime=videoOutput?.probe();if(!runtime?.available)return {...snapshot(),missingNdi:true};}
    return mergeAndSave({videoOutput:next});
  }
  throw Error('未知输出操作');
});
ipcMain.handle('background-music:test',async(event,index)=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown||applyingConfigurationPreset||![0,1].includes(index))throw Error('当前无法测试播放器快捷键');
  await backgroundMusic.test(index);
  state.backgroundMusicStatus='已发送一次播放/暂停快捷键；再次测试会切换回去。';publish();return snapshot();
});
ipcMain.handle('background-music:recover',async event=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown||applyingConfigurationPreset)throw Error('当前无法恢复背景音乐');
  await backgroundMusic.recover();
  if(!backgroundMusic.canRecover())state.backgroundMusicStatus='已重新发送待恢复的播放器快捷键。';publish();return snapshot();
});
ipcMain.handle('gift-media:choose',async(event,id,kind,source='file')=>{
  requireGiftCatalogSender(event);
  if(isShuttingDown||applyingConfigurationPreset)throw Error('正在切换配置，请稍后再试');
  const original=config.giftMedia.rules.find(rule=>rule.id===id);
  if(!['video','audio'].includes(kind)||!['file','folder'].includes(source)||!original)throw Error('请选择有效规则和媒体来源');
  const key=id+':'+kind,request=new AbortController(),fingerprint=rule=>rule?JSON.stringify([rule[kind],rule[kind+'Folder']]):'';
  mediaImports.get(key)?.abort();
  const previous=fingerprint(original);mediaImports.set(key,request);
  mediaWarmupController?.abort();
  try{
    const result=await dialog.showOpenDialog(mainWindow,source==='folder'?{properties:['openDirectory']}:{properties:['openFile'],filters:[{name:kind==='video'?'视频（支持透明 MOV）':'音频',extensions:kind==='video'?['mov','webm','mp4','mkv','avi']:['mp3','wav','ogg','m4a','aac','flac']}]});
    if(result.canceled||!result.filePaths[0])return snapshot();
    const options={signal:request.signal,onProgress:progress=>{
      if(mediaImports.get(key)===request&&!event.sender.isDestroyed())event.sender.send('gift-media:import-progress',{id,kind,...progress});
    }};
    const folder=source==='folder'?await mediaLibrary.importFolder(result.filePaths[0],kind,options):null;
    const media=folder?folder.items[0]||null:await mediaLibrary.importFile(result.filePaths[0],kind,options);
    if(mediaImports.get(key)!==request||isShuttingDown||applyingConfigurationPreset||fingerprint(config.giftMedia.rules.find(rule=>rule.id===id))!==previous)throw Error('媒体来源或配置已变更，此次导入已取消');
    const patch={[kind]:media,[kind+'Folder']:folder};
    for(const path of giftMediaFiles(patch))overlay.registerMediaFile(path);
    return mergeAndSave({giftMedia:{rules:config.giftMedia.rules.map(rule=>rule.id===id?{...rule,...patch}:rule)}});
  }finally{if(mediaImports.get(key)===request)mediaImports.delete(key);queueMediaWarmup();}
});
ipcMain.handle('gift-media:entry-rule-options',event=>{
  requireGiftCatalogSender(event);
  return giftMedia?.ruleOptions() ?? [];
});
ipcMain.handle('gift-media:action',async(event,action,id)=>{
  requireGiftCatalogSender(event);
  if(action==='test')giftMedia.trigger(id,1n,{source:'test'});
  else if(action==='skip')await giftMedia.skip();
  else if(action==='clear')await giftMedia.clear();
  else if(action==='locate'){
    if(!config.giftMedia.rules.some(rule=>rule.id===id))throw Error('规则不存在');
    state.giftMediaPreviewId=state.giftMediaPreviewId===id?'':id;
    const output = outputWindows[outputRoleForModule(config.outputModules, 'gift-media')];
    if (state.giftMediaPreviewId && output) {
      output.setDanmakuMoveMode(true);
      output.restoreVisible(true);
    }
  }else throw Error('未知媒体操作');
  publish();return snapshot();
});
ipcMain.handle('gift-media:cancel-import',(event,id,kind)=>{
  requireGiftCatalogSender(event);
  if(!['video','audio'].includes(kind)||typeof id!=='string')throw Error('请选择有效的媒体来源');
  if(id==='background-cache'){mediaWarmupPaused=true;mediaWarmupController?.abort();return;}
  mediaImports.get(id+':'+kind)?.abort();
});
ipcMain.on('vote-prison:saw-typing', (event, typing) => {
  if (event.sender !== mainWindow?.webContents || event.senderFrame !== mainWindow?.webContents.mainFrame) return;
  prisonSawTyping = typing === true;
  syncGiftMenuKeys();
  mediaHotkeys?.setRules(config.giftMedia.rules,config.outputModules.enabled["gift-media"],Boolean(mainWindow?.isFocused?.()&&prisonSawTyping));
  prisonSawHold?.update();
});
ipcMain.handle("gift-catalog:get", event => {
  requireGiftCatalogSender(event);
  updateGiftCatalogRoom();
  return giftCatalog.getState();
});
ipcMain.handle("gift-catalog:sync", async event => {
  requireGiftCatalogSender(event);
  if (pendingGiftCatalogConnect) return giftCatalog.getState();
  updateGiftCatalogRoom();
  const library = await giftCatalog.sync();
  if (state.giftCatalogConnectError && !library.error && library.count) {
    state.giftCatalogConnectError = '';
    publish();
  }
  return library;
});
ipcMain.handle("connect", async (_event, input) => {
  if (pendingGiftCatalogConnect || isShuttingDown || applyingConfigurationPreset || state.accountSwitching) return snapshot();
  const roomInput = String(input || "").trim();
  state.giftCatalogConnectError = '';
  mergeAndSave({ roomInput });
  if (!client) {
    setError(new Error("The capture service is still starting."));
    return snapshot();
  }
  try {
    let destination = roomInput;
    if (giftCatalog && !giftCatalog.entries.size && roomInput) {
      const pending = new AbortController();
      pendingGiftCatalogConnect = pending;
      state.giftCatalogConnecting = true;
      publish();
      try {
        const {roomId, source} = await resolveDouyinRoomId(roomInput, {signal:pending.signal});
        if (/^[A-Za-z0-9_-]+$/u.test(roomId)) {
          const library = await giftCatalog.sync(roomId);
          if (!pending.signal.aborted && library.error) state.giftCatalogConnectError = library.error;
          if (source !== 'fallback') destination = 'https://live.douyin.com/' + roomId;
        }
        if (pending.signal.aborted || isShuttingDown || applyingConfigurationPreset) return snapshot();
      } finally {
        if (pendingGiftCatalogConnect === pending) pendingGiftCatalogConnect = undefined;
        state.giftCatalogConnecting = false;
        publish();
      }
    }
    bonkRuleEngine.reset();
    await client.requestRoom(destination,{captureMode:config.captureMode});
  } catch (error) {
    if (error?.name !== 'AbortError') setError(error);
  }
  return snapshot();
});
ipcMain.handle("disconnect", () => {
  cancelGiftCatalogConnect();
  bonkRuleEngine.reset();
  client?.send({type:'disconnect'});
  return snapshot();
});
ipcMain.handle('capture:mode',async(event,mode)=>{
  requireGiftCatalogSender(event);
  if(!['official-page','legacy-466'].includes(mode)||!service)throw Error('采集服务尚未就绪');
  if(isShuttingDown||applyingConfigurationPreset||state.accountSwitching)throw Error('当前无法切换线路');
  await service.setCaptureMode(mode);bonkRuleEngine.reset();return mergeAndSave({captureMode:mode});
});
function beginDouyinLogin() {
  loginRoomGeneration++;
  handledLoginRoom = "";
  state.login = "waiting";
  state.loginMessage = "正在打开抖音登录页";
  publish();
  client?.send({ type: "login" });
  return { ...snapshot(), pending: true, message: state.loginMessage };
}
ipcMain.handle("login", beginDouyinLogin);
ipcMain.handle("switch-account", async event => {
  if (!mainWindow || event.sender !== mainWindow.webContents) throw new Error("请在主控台切换账号");
  if (!service || isShuttingDown) throw new Error("采集服务正在启动或关闭，请稍后重试");
  if (state.accountSwitching) return snapshot();
  cancelGiftCatalogConnect();
  loginRoomGeneration++;
  handledLoginRoom = "";
  state.accountSwitching = true;
  state.login = "waiting";
  state.loginMessage = "正在切换抖音账号";
  publish();
  try {
    await service.switchAccount();
  } catch (error) {
    setError(error);
    throw new Error("切换账号失败：" + (error.message || error));
  } finally {
    state.accountSwitching = false;
    publish();
  }
  return snapshot();
});
ipcMain.handle("test", async (_event, count) => {
  if(!vtsClient?.isAuthorized())throw Error('请先连接并授权 VTS');
  await vtsInteraction.refreshModel();
  if(vtsInteraction.calibrating||!vtsInteraction.model.calibrated)throw Error('请先完成当前模型的头顶标定并保存');
  if(!config.vtsInteraction.enabled||!['bonk','bonk-orbit'].includes(config.vtsInteraction.mode))throw Error('请开启 礼物砸头&环绕并切换为砸头模式');
  client?.send({type:'test',count});return snapshot();
});
ipcMain.handle("test:event", (_event, eventType) => {
  createTestMessage(eventType);
  if (!client) throw new Error("本地测试服务正在启动，请稍后重试");
  const heartRule = config.overtime?.giftRules?.find(rule => rule.giftName === "小心心");
  const vote = config.votePrison || {};
  const voteHeart = ["free", "jail", "rescue"].find(key => vote[key + "GiftName"] === "小心心");
  const gift = giftCatalog?.getState().entries.find(entry => entry.name === "小心心")
    || { id: heartRule?.giftId || (voteHeart && vote[voteHeart + "GiftId"]), name: "小心心", icon: heartRule?.giftIcon || (voteHeart && vote[voteHeart + "GiftIcon"]) };
  client.send({ type: "test", eventType, ...(eventType === "gift" && { gift }) });
  return snapshot();
});
ipcMain.handle("save", (_event, patch) => mergeAndSave(patch || {}));
ipcMain.handle("configuration:open-folder", async event => {
  if (event.sender !== mainWindow?.webContents || event.senderFrame !== mainWindow.webContents.mainFrame) throw new Error("仅允许主控台打开配置文件夹");
  const directory = configDirectory();
  const error = await shell.openPath(directory);
  if (error) throw new Error(error);
  return { directory };
});
ipcMain.handle('startup:renderer-ready',event=>{
  if(event.sender!==mainWindow?.webContents||event.senderFrame!==mainWindow.webContents.mainFrame)return;
  startupRendererReady=true;finishStartup();
});
ipcMain.handle("output:window", (event, role, action) => {
  requireGiftCatalogSender(event);
  if (!OUTPUT_ROLES.includes(role)) throw Error('无效的输出窗口');
  const output = outputWindows[role];
  if (!output) throw Error('输出窗口尚未就绪');
  if (action === 'toggle') output.toggle();
  else if (action === 'mouse-through') output.toggleMouseThrough();
  else if (action === 'move') output.toggleDanmakuMoveMode();
  else throw Error('未知输出窗口操作');
  return snapshot();
});
ipcMain.handle("output:module-enabled", (event, module, enabled) => {
  requireGiftCatalogSender(event);
  if (!OUTPUT_MODULES.includes(module)) throw Error('无效的输出插件');
  return mergeAndSave({outputModules:{enabled:{[module]:enabled===true}}});
});
ipcMain.handle("output:resize", (event, width, height) => {
  requireGiftCatalogSender(event);
  if (!OUTPUT_ROLES.every(role=>outputWindows[role])) throw Error('输出窗口尚未就绪');
  const windows = {...config.windows};
  resizingOutputCanvas = true;
  try {
    for (const role of OUTPUT_ROLES) windows[outputFields[role].bounds] = outputWindows[role].setSize(width,height);
    config = persistConfig({...config,windows});
  } finally { resizingOutputCanvas = false; }
  publish();
  return snapshot();
});
ipcMain.handle("output:layer-order", (event, groups) => {
  requireGiftCatalogSender(event);
  if (!OUTPUT_ROLES.every(role=>Array.isArray(groups?.[role]))) throw Error('图层分组无效');
  config = persistConfig({...config,outputModules:{...config.outputModules,...normalizeOutputGroups(groups)}});
  publish();
  return snapshot();
});
ipcMain.handle("overlay", () => { outputWindows.foreground?.toggle(); return snapshot(); });
ipcMain.handle("mouse-through", () => { outputWindows.foreground?.toggleMouseThrough(); return snapshot(); });
ipcMain.handle("choose-sound", async (_event, mode) => {
  const result = await dialog.showOpenDialog(mainWindow, { properties: [mode === "folder" ? "openDirectory" : "openFile"], filters: mode === "folder" ? undefined : [{ name: "音频", extensions: [...AUDIO_EXTENSIONS].map(value => value.slice(1)) }] });
  if (result.canceled || !result.filePaths[0]) return snapshot();
  return mergeAndSave({ impact: { hitSound: { ...config.impact.hitSound, mode, path: result.filePaths[0] } } });
});
ipcMain.handle("vote-prison:choose-guard-sound", async () => {
  const result = await dialog.showOpenDialog(mainWindow, { properties: ["openFile"], filters: [{ name: "狱警敲击音效", extensions: [...AUDIO_EXTENSIONS].map(value => value.slice(1)) }] });
  return result.canceled ? "" : result.filePaths[0] || "";
});
ipcMain.handle("key-sound:add", async (_event, mode) => {
  const result = await dialog.showOpenDialog(mainWindow, { properties: [mode === "folder" ? "openDirectory" : "openFile"], filters: mode === "folder" ? undefined : [{ name: "音频", extensions: [...SUPPORTED_AUDIO_EXTENSIONS].map(value => value.slice(1)) }] });
  if (result.canceled || !result.filePaths[0]) return snapshot();
  return saveKeySoundBindings([...config.keySound.bindings, { id: randomUUID(), source: { mode: mode === "folder" ? "folder" : "file", path: result.filePaths[0] }, accelerator: "", displayHotkey: "未设置快捷键", loop: false }], "已添加音频，请录制快捷键");
});
ipcMain.handle("key-sound:replace-source", async (_event, id, mode) => {
  const result = await dialog.showOpenDialog(mainWindow, { properties: [mode === "folder" ? "openDirectory" : "openFile"], filters: mode === "folder" ? undefined : [{ name: "音频", extensions: [...SUPPORTED_AUDIO_EXTENSIONS].map(value => value.slice(1)) }] });
  if (result.canceled || !result.filePaths[0]) return snapshot();
  return saveKeySoundBindings(config.keySound.bindings.map(binding => binding.id === id ? { ...binding, source: { mode: mode === "folder" ? "folder" : "file", path: result.filePaths[0] } } : binding), "音频来源已更换");
});
ipcMain.handle("key-sound:save", (_event, binding) => {
  const index = config.keySound.bindings.findIndex(item => item.id === binding?.id);
  const bindings = index < 0 ? [...config.keySound.bindings, binding] : config.keySound.bindings.map(item => item.id === binding.id ? binding : item);
  return saveKeySoundBindings(bindings);
});
ipcMain.handle("key-sound:save-stop-hotkey", (_event, stopHotkey) => saveKeySoundStopHotkey(stopHotkey));
ipcMain.handle('key-sound:files',(_event,id)=>{const b=config.keySound.bindings.find(b=>b.id===id);return b?(b.source.mode==='folder'?findAudioFiles(b.source.path):[b.source.path]):[];});
ipcMain.handle('key-sound:file-volume',(_event,{id,path,volume}={})=>{
 const b=config.keySound.bindings.find(b=>b.id===id);if(!b||typeof volume!=='number'||!Number.isFinite(volume)||volume<0||volume>100)throw Error('音量须为0到100');
 const files=b.source.mode==='folder'?findAudioFiles(b.source.path):[b.source.path];if(!files.some(p=>keySoundFileKey(p)===keySoundFileKey(path)))throw Error('音频文件不属于当前设置');
 return mergeAndSave({keySound:{fileVolumes:{[keySoundFileKey(path)]:volume}}});
});
ipcMain.handle("key-sound:delete", (_event, id) => saveKeySoundBindings(config.keySound.bindings.filter(binding => binding.id !== id), "已删除音频绑定"));
ipcMain.handle("key-sound:play", async (_event, id) => { await keySoundService?.play(id); return snapshot(); });
ipcMain.handle("key-sound:stop", () => { keySoundService?.stop(); return snapshot(); });
ipcMain.on("key-sound:status", (_event, message) => setKeySoundStatus(message));
ipcMain.handle("native-audio:devices", async () => {
  try { await ensureNativeAudio(); return await nativeAudio.listDevices(); }
  catch (error) { setKeySoundStatus(`音频输出源读取失败：${error instanceof Error ? error.message : String(error)}`); return { devices: [], defaultDeviceId: "" }; }
});
ipcMain.handle("resolve-sounds", () => {
  const sound = config.impact.hitSound;
  if (sound.mode === "muted") return [];
  if (!sound.path || sound.mode === "default") return [...DEFAULT_BONK_SOUNDS];
  if (sound.mode !== "folder" || !sound.path) return [sound.path].filter(Boolean);
  try { return readdirSync(sound.path).map(name => join(sound.path, name)).filter(file => AUDIO_EXTENSIONS.has(extname(file).toLowerCase())); } catch { return []; }
});
ipcMain.handle("read-danmaku:preview", () => { readDanmaku?.preview(); return snapshot(); });
ipcMain.handle("module:select", (_event, key) => {
  activeModule = key;
  config = persistConfig({ ...config, activeModule: key });
  return snapshot();
});
ipcMain.handle("window-layout:save", (_event, key) => {
  if (!isLayoutKey(key)) throw new Error("无效的配置方案。");
  if (applyingConfigurationPreset || configurationFilePending) throw new Error("正在切换配置，请稍后再试。");
  const stage = outputWindows.foreground?.getBounds();
  if (!isWindowBounds(stage)) throw new Error("输出窗口尚未就绪，请稍后保存。");
  config = persistConfig(saveConfigurationPreset(captureConfiguration(), key));
  flushConfigQueue();
  publish();
  return snapshot();
});

function captureConfiguration() {
  const windows = {...config.windows, ...(mainWindow && {main:mainWindow.getBounds()})};
  const windowState = {...config.windowState};
  const overlay = {...config.overlay};
  for (const role of OUTPUT_ROLES) {
    const output = outputWindows[role], fields = outputFields[role];
    if (!output) continue;
    const live = output.state();
    const bounds = output.getBounds();
    windows[fields.bounds] = {...windows[fields.bounds],x:bounds.x,y:bounds.y};
    windowState[fields.visible] = live.visible;
    overlay[fields.mouse] = live.mouseThrough;
  }
  return {...config, windows, windowState, overlay, overtimeSession:overtime?.getSession() || config.overtimeSession, activeModule};
}

ipcMain.handle("window-layout:apply", async (_event, key) => {
  if (configurationFilePending) throw new Error("正在导入导出配置，请稍后再试。");
  return applyConfiguration(normalizeConfig(resolveConfigurationPreset(config, key)), { keepConsoleBounds: true });
});

async function applyConfiguration(next, { keepConsoleBounds = false } = {}) {
  if (applyingConfigurationPreset) throw new Error("正在切换配置，请稍后再试。");
  validateBackgroundMusicConfig(next);
  validateGiftMenuConfig(next.giftMenu);
  validateMenuShortcutConflicts(next);
  const previous = normalizeConfig(captureConfiguration());
  const bindings = keySoundService?.updateBindings(next.keySound.bindings, next.keySound.stopHotkey);
  if (bindings && !bindings.ok) throw new Error(bindings.message);
  applyingConfigurationPreset = true;
  cancelGiftCatalogConnect();
  mediaWarmupController?.abort();clearTimeout(mediaWarmupTimer);
  for(const request of mediaImports.values())request.abort();
  mediaImports.clear();
  try {
    await activateConfiguration(next, keepConsoleBounds);
  } catch (error) {
    const restoreErrors = [];
    // Persistence recovery must not depend on hotkey/audio recovery succeeding.
    try {
      previous.vts.token = config.vts?.token || "";
      if (keepConsoleBounds) previous.windows.main = config.windows.main;
      config = persistConfig(previous);
      config.giftMenu=giftMenu?.setConfig(config.giftMenu)||config.giftMenu;
      giftMenu?.setEnabled(config.outputModules.enabled['gift-menu']);syncGiftMenuKeys();
      likeRanking?.setConfig(config.likeRanking);likeRanking?.setEnabled(config.outputModules.enabled['like-ranking']);
      giftQueue?.setConfig(config.giftQueue,{publish:false});giftQueue?.setEnabled(config.outputModules.enabled['gift-queue'],{publish:false});
      activeModule = config.activeModule;
      flushConfigQueue();
    } catch (restoreError) { restoreErrors.push(restoreError.message || String(restoreError)); }
    try {
      const restored = keySoundService?.updateBindings(previous.keySound.bindings, previous.keySound.stopHotkey);
      if (restored && !restored.ok) throw new Error(restored.message);
    } catch (restoreError) { restoreErrors.push(restoreError.message || String(restoreError)); }
    try {
      await activateConfiguration(previous, keepConsoleBounds);
    } catch (restoreError) { restoreErrors.push(restoreError.message || String(restoreError)); }
    if (restoreErrors.length) throw new Error(`${error.message || error}；恢复原配置也失败：${restoreErrors.join("；")}`);
    throw error;
  } finally {
    applyingConfigurationPreset = false;
    syncGiftMenuKeys();
    mediaWarmupPaused=false;queueMediaWarmup();
    prisonSawHold?.update();
    publish();
  }
  return snapshot();
}

async function activateConfiguration(next, keepConsoleBounds) {
    validateOrbitShortcut(next);
    const orbitCleanup=keepConsoleBounds?null:Promise.all([vtsInteraction?.clear(),orbitAudio?.clear()]);
    configurationApplyGeneration++;
    bonkRuleEngine.reset();
    next.giftMenu=validateGiftMenuConfig(next.giftMenu);
    validateMenuShortcutConflicts(next);
    giftMenu?.setEnabled(false);giftMenuHotkeys?.setRules([],false,false);
    likeRanking?.setEnabled(false);
    giftQueue?.setEnabled(false,{publish:false});
    syncGiftQueueAudio(null);
    giftMedia?.setEnabled(false);
    overtime?.action("pause");
    // Freeze ingestion throughout the asynchronous service shutdown barrier.
    votePrison?.setEnabled(false);
    votePrison?.cancelInteractions?.();
    // Do not replay previous audio/queued events under another configuration.
    bonkScheduler.cancel();
    bonkPlayback.cancel();
    stopVotePrisonAudio();
    await Promise.all([orbitCleanup,giftMedia?.clear(), keySoundService?.stop(), readDanmaku?.stop(), nativeAudio?.stop()]);
    next.vts.token = config.vts?.token || "";
    if (keepConsoleBounds) next.windows.main = config.windows.main;
    config = persistConfig(next);
    giftQueue?.setConfig(config.giftQueue,{publish:false});
    giftQueue?.setEnabled(config.outputModules.enabled['gift-queue'],{publish:false});
    await service?.setCaptureMode(config.captureMode);
    backgroundMusic?.setConfig(config.backgroundMusic);
    config.giftMenu=giftMenu?.setConfig(config.giftMenu)||config.giftMenu;
    giftMenu?.setEnabled(config.outputModules.enabled['gift-menu']);
    likeRanking?.setConfig(config.likeRanking);likeRanking?.setEnabled(config.outputModules.enabled['like-ranking']);
    giftQueue?.setConfig(config.giftQueue,{publish:false});giftQueue?.setEnabled(config.outputModules.enabled['gift-queue'],{publish:false});
    syncGiftMenuKeys();
    activeModule = config.activeModule;
    if (config.danmakuConfig) danmakuModule?.applyConfiguration(config.danmakuConfig);
    readDanmaku?.updateConfig(config.readDanmaku);
    votePrison?.setConfig(config.votePrison);
    votePrison?.setEnabled(config.outputModules.enabled["vote-prison"]);
    giftMedia?.setConfig(config.giftMedia);
    giftMedia?.setEnabled(config.outputModules.enabled['gift-media']);
    mediaHotkeys?.setRules(config.giftMedia.rules,config.outputModules.enabled['gift-media'],false);
    for(const rule of config.giftMedia.rules)for(const path of giftMediaFiles(rule))overlay?.registerMediaFile(path);
    overtime?.setConfig(config.overtime);
    overtime?.setEnabled(config.outputModules.enabled.overtime);
    overtime?.restoreSession(config.overtimeSession);
    config = persistConfig({ ...config, overtimeSession: overtime?.getSession() || config.overtimeSession });
    overlay?.updateOvertimeState(overtime?.getState());
    if(!keepConsoleBounds)void headRing?.reset(config.headRing);
  vtsClient?.updateConfig(config.vts);
    vtsInteraction?.setInteractionConfig(config.vtsInteraction,config.impact);syncOrbitHotkey();
    setCloudServiceBaseUrl(config.danmakuConfig?.cloudServiceBaseUrl || config.cloudServiceBaseUrl);
    const displays = screen.getAllDisplays();
    if (!keepConsoleBounds) mainWindow?.setBounds(resolveWindowBounds(config.windows.main, { width: 1080, height: 772 }, displays));
    for (const role of OUTPUT_ROLES) {
      const output = outputWindows[role], fields = outputFields[role];
      if (!output) continue;
      output.applyBounds(resolveWindowBounds(config.windows[fields.bounds],config.windows.stage,displays));
      output.setDanmakuRect(config.danmakuStage);
      output.setTargetPoints(config.target.points);
      output.mouseThrough = config.overlay[fields.mouse] === true;
      output.applyMouseMode();
      output.setDanmakuMoveMode(false);
      output.restoreVisible(config.windowState[fields.visible]);
    }
    state.giftMediaPreviewId = '';
    flushConfigQueue();
}

async function runConfigurationFile(event, operation) {
  if (!mainWindow || mainWindow.isDestroyed?.() || event?.sender !== mainWindow.webContents || event?.senderFrame !== mainWindow.webContents.mainFrame) throw new Error("配置导入导出仅允许主控台访问。");
  if (configurationFilePending || applyingConfigurationPreset) throw new Error("正在处理配置，请稍后再试。");
  configurationFilePending = true;
  try {
    const transfer = createConfigurationTransfer({
      dialog: {
        showOpenDialog: options => dialog.showOpenDialog(mainWindow, options),
        showSaveDialog: options => dialog.showSaveDialog(mainWindow, options),
        showMessageBox: options => dialog.showMessageBox(mainWindow, options)
      },
      getConfig: captureConfiguration, applyConfig: applyConfiguration, appVersion: app.getVersion()
    });
    return await (operation === "import" ? transfer.importConfig() : transfer.exportConfig());
  } finally { configurationFilePending = false; }
}
ipcMain.handle("configuration:import", event => runConfigurationFile(event, "import"));
ipcMain.handle("configuration:export", event => runConfigurationFile(event, "export"));
ipcMain.handle("module:danmaku-control-document", () => danmakuModule?.controlDocument());
ipcMain.handle("danmaku:online-usage", () => getOnlineUsageStatus());
ipcMain.handle("danmaku:open-donate", () => { danmakuModule?.openDonateWindow(); });
ipcMain.handle("sponsor-messages", () => getRemoteSponsorMessages());
ipcMain.handle('console:announcement-pending',event=>event.sender===mainWindow?.webContents?announcements?.getPending()??null:null);
ipcMain.handle('console:announcement-seen',(event,key)=>event.sender===mainWindow?.webContents?announcements?.markSeen(key)??false:false);

ipcMain.handle("vote-prison:action", (_event, action, value) => {
  if (!votePrison) return snapshot();
  if (action === "start") votePrison.start();
  else if (action === "end") votePrison.end();
  else if (action === "reset") votePrison.reset();
  else if (action === "release") votePrison.release();
  else if (action === "saw") votePrison.saw();
  else if (action === "trigger") votePrison.manualTrigger(value);
  return snapshot();
});
ipcMain.handle("overtime:action", (_event, action, value) => {
  if (!overtime || applyingConfigurationPreset || isShuttingDown) throw new Error("加班机尚未就绪，请稍后再试。");
  overtime.action(action, value);
  config = persistConfig({ ...config, overtime: overtime.getState().config, overtimeSession: overtime.getSession() });
  // Keep resource failures through ticks, settings saves and test actions. Only
  // an explicit successful recovery dismisses the transient console reason.
  if (state.overtimeError && (["add", "subtract", "set", "restart"].includes(action) ||
      (["start", "resume"].includes(action) && overtime.getState().status === "running"))) {
    state.overtimeError = "";
    publish();
  }
  return snapshot();
});

function saveKeySoundBindings(bindings, successMessage = "快捷键绑定已保存") {
  validateBackgroundMusicConfig({...config,keySound:{...config.keySound,bindings}});
  validateMenuShortcutConflicts({...config,keySound:{...config.keySound,bindings}});
  const result = keySoundService?.updateBindings(bindings, config.keySound.stopHotkey) || { ok: false, bindings: config.keySound.bindings, stopHotkey: config.keySound.stopHotkey, message: "按键音效服务尚未启动" };
  if (!result.ok) {
    setKeySoundStatus(result.message);
    return snapshot();
  }
  const snapshotState = mergeAndSave({ keySound: { ...config.keySound, bindings: result.bindings, stopHotkey: result.stopHotkey } });
  setKeySoundStatus(successMessage);
  return snapshotState;
}

function saveKeySoundStopHotkey(stopHotkey) {
  validateBackgroundMusicConfig({...config,keySound:{...config.keySound,stopHotkey}});
  validateMenuShortcutConflicts({...config,keySound:{...config.keySound,stopHotkey}});
  const result = keySoundService?.updateBindings(config.keySound.bindings, stopHotkey) || { ok: false, message: "按键音效服务尚未启动" };
  if (!result.ok) {
    setKeySoundStatus(result.message);
    return snapshot();
  }
  const snapshotState = mergeAndSave({ keySound: { ...config.keySound, bindings: result.bindings, stopHotkey: result.stopHotkey } });
  setKeySoundStatus("停止快捷键已保存");
  return snapshotState;
}

for (const channel of ['drag-start','drag-end','toggle-danmaku-move-mode','danmaku-move-mode','danmaku-rect','target']) {
  ipcMain.on('output-stage:'+channel, (event, payload) =>
    handleHostedStageMessage('output-stage:'+channel,payload,BrowserWindow.fromWebContents(event.sender)));
}

function shutdown(event) {
  if (shutdownComplete) return;
  event?.preventDefault?.();
  if (shutdownStarted) return;
  shutdownStarted = true;
  cancelGiftCatalogConnect();
  void announcements?.stop();
  overtime?.action("pause");
  if (overtime && config) config = persistConfig({ ...config, overtimeSession: overtime.getSession() });
  let timer;
  const edits = Promise.resolve().then(() => mainWindow?.webContents?.executeJavaScript?.('window.guguFlushConfiguration?.()'));
  const deadline = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('退出前保存设置超时')), 5000); });
  Promise.race([Promise.resolve(edits), deadline]).catch(error => {
    console.error('退出前保存设置失败：', error);
  }).then(() => {
    clearTimeout(timer);
    try {
      if (mainWindow?.getBounds && outputWindows.foreground) config = persistConfig(captureConfiguration());
    } catch (error) { console.error('退出前保存窗口状态失败：', error); }
    isShuttingDown = true;
    return shutdownOwnedResources();
  }).finally(() => {
    flushConfigQueue();
    shutdownComplete = true;
    app.quit();
  });
}

app.on("before-quit", shutdown);
app.on("will-quit", shutdown);
