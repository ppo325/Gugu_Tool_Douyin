import {createHeadRingConsole} from './headRingConsole.js';
import { createStudio } from "./studio.js";
import {refreshFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';
import { giftTotemSettings } from './giftTotemSettings.js';
import {createAnnouncementConsole} from './announcementConsole.js';
import {createVtsInteractionConsole} from './vtsInteractionConsole.js';
import {createVideoOutputConsole} from './videoOutputConsole.js';
import {createPrisonResultImages} from './prisonResultImages.js';
import {createBonkRulesConsole} from './bonkRulesConsole.js';
import {createLikeRankingConsole} from './likeRankingConsole.js';
import {createGiftMenuConsole} from './giftMenuConsole.js';
import { createGiftIconRulesConsoles } from './giftIconRulesConsole.js';
import {createStatisticsConsole} from './statisticsConsole.js';
import {createGiftQueueConsole} from './giftQueueConsole.js';
import {createAchievementConsole} from './achievementConsole.js';
import { roomInputForSave, shouldUpdateRoomInput } from "./roomInputState.js";
import { keyEventToHotkey } from "../keySound/keySoundHotkey.js";
import { audioOutputSelection } from "./audioOutputSelection.js";
import {
  isReadDanmakuTemplateEditing,
  isReadDanmakuUserTemplateEditing,
  openUserTemplateIndexes,
  shouldOpenUserTemplateCard
} from "./readDanmakuRenderState.js";
import { moveOutputLayer } from "./outputLayerOrder.js";
import { OUTPUT_ROLES } from "../shared/outputLayers.js";
import { createUserTemplateSaveQueue } from "./userTemplateSaveQueue.js";
import { createOvertimeConsole } from "./overtimeConsole.js";
import { createGiftMediaConsole } from './giftMediaConsole.js';
import { createBackgroundMusicConsoles } from './backgroundMusicConsole.js';
import { createGiftPicker } from "./giftLibrary.js";
import { resolvePrisonGiftIcons } from "../votePrison/prisonGiftIcons.js";
import { createBrowserSourcesConsole } from './browserSourcesConsole.js';

const $ = id => document.getElementById(id);
createAnnouncementConsole({api:window.zazale});
const prisonResultImages=createPrisonResultImages(document.querySelector('.vote-prison-panel'),{choose:(id,action)=>window.zazale.chooseModuleImage('prison',id,action),onState:next=>{if(next?.config)render(next);}});
const bonkRulesHost=document.createElement('div');document.querySelector('.zazale-settings-panel').after(bonkRulesHost);
const bonkRulesConsole=createBonkRulesConsole(bonkRulesHost,{save:rules=>window.zazale.save({impact:{rules}}),saveSettings:patch=>window.zazale.save({impact:patch}),chooseImage:id=>window.zazale.chooseModuleImage('bonk',id,'choose'),resolveImage:path=>{
  if(!state?.moduleImageBaseUrl)return '';
  if(path.startsWith('/overlay/'))return new URL(path,state.moduleImageBaseUrl).href;
  const url=new URL(state.moduleImageBaseUrl);url.searchParams.set('path',path);return url.href;
},onState:next=>{if(next?.config)render(next);}});
let state;
let giftCatalog = { entries: [], count: 0, updatedAt: 0, syncing: false, error: "" };
let selectedModule;
let visibleModule;
let pendingModuleSelection;
let latestModuleSnapshot = 0;
let danmakuEmbedReady = false;
let danmakuEmbedPromise;
let danmakuFrameResizeObserver;
let danmakuFrameHeightRaf = 0;
let roomInputRequestPending = false;
let roomInputAutofillRevision = 0;
let outputSizeDraft = false;
let outputResizePromise;
let configurationPresetPending = false;
let accountSwitchPending = false;
let configurationNameSavePending = false;
let keySoundSaveQueue = Promise.resolve();
let keySoundPendingSaves = 0;
const keySoundSaveErrors = new Map();
let uiCollapseSavePromise = Promise.resolve();
let uiCollapseSaveError;
const uiCollapseOverrides = new Map();
const configurationComposing = new Set();
const configurationEditSaves = new Set();
const configurationEditErrors = new Map();
let sponsorMessages = [];
let sponsorMessagesReceived = false;
let sponsorMessageIndex = 0;
const defaultSponsorMessages = [
  { name: "咕咕", amount: 0, message: "咕咕是世界上最厉害的灰狐狸" },
  { name: "雾野咕咕", amount: 6.6, message: "今天的弹幕也要闪闪发光" },
  { name: "Oni_Soup", amount: 18, message: "给咕咕加一份热乎乎的夜宵" },
  { name: "灰狐观察员", amount: 33, message: "这只咕咕值得一个漂亮的边框" }
];
let readDanmakuVoiceIds = "";
let keySoundSelectedId = "";
let keySoundFilesRequest=0;
const userTemplateSaveQueue = createUserTemplateSaveQueue({
  getRows: () => state?.config?.readDanmaku?.userTemplates || [],
  saveRows: async userTemplates => {
    const next = await window.zazale.save({ readDanmaku: { userTemplates } });
    if (next) state = next;
    return next;
  }
});

const overtimeConsole = createOvertimeConsole($("overtimeWorkspace"), {
  save: patch => window.zazale.save({ overtime: patch }),
  action: (action, value) => window.zazale.overtimeAction(action, value),
  onState: next => { if (next?.config) render(next); }
});
window.zazale.onOvertimeState?.(overtime => {
  if (!state) return;
  state = { ...state, overtime, config: { ...state.config, overtime: overtime.config } };
  overtimeConsole.render(state);
});
const giftMenuConsole=createGiftMenuConsole($('gift-menuWorkspace'),{save:patch=>window.zazale.save({giftMenu:patch}),action:(action,id,value)=>window.zazale.giftMenuAction(action,id,value),onState:next=>{if(next?.config)render(next);}});
const statisticsConsole=createStatisticsConsole($('statisticsWorkspace'),window.zazale,()=>giftCatalog.entries,()=>state?.config?.giftMedia?.rules||[]);
const giftQueueConsole=createGiftQueueConsole($('gift-queueWorkspace'),{save:patch=>window.zazale.save({giftQueue:patch}),action:(action,id)=>window.zazale.giftQueueAction(action,id),onState:next=>{if(next?.config)render(next);}});
const giftIconConsoles = createGiftIconRulesConsoles({ api: window.zazale, getCatalog: () => giftCatalog.entries, onState: render });
const likeRankingConsole=createLikeRankingConsole($('like-rankingWorkspace'),{save:patch=>window.zazale.save(patch),action:(action,userId)=>window.zazale.likeRankingAction(action,userId),users:options=>window.zazale.likeRankingUsers(options),onState:next=>{if(next?.config)render(next);}});
window.zazale.onLikeRankingState?.(value=>{if(state){state.likeRanking=value;likeRankingConsole.renderCounts(value);}});
window.zazale.onGiftMenuState?.(value=>{if(state){state.giftMenu=value;giftMenuConsole.renderCounts(value);}});
window.zazale.onGiftQueueState?.(value=>{if(state){state.giftQueue=value;giftQueueConsole.renderCounts(value);}});
const giftMediaConsole=createGiftMediaConsole($("gift-mediaWorkspace"),{api:window.zazale,onState:next=>render(next)});
const videoOutputConsole=createVideoOutputConsole({api:window.zazale,onState:next=>{if(next?.config)render(next);}});
const browserSourcesConsole=createBrowserSourcesConsole({save:patch=>window.zazale.save(patch),onState:next=>{if(next?.config)render(next);}});
const musicHosts=[{host:$('keySoundDetail'),module:'keySound'},{host:document.querySelector('#gift-mediaWorkspace .gift-media-content'),module:'giftMedia'}].map(({host,module})=>{
  const mount=document.createElement('div');host.insertBefore(mount,host.children[1]||null);return {host:mount,module};
});
const backgroundMusicConsole=createBackgroundMusicConsoles({api:window.zazale,onState:next=>render(next),targets:musicHosts});
window.zazale.onGiftMediaState?.(value=>{if(state){state.giftMedia=value;giftMediaConsole.renderPlayback(value);}});
const headRingConsole=createHeadRingConsole($('head-ringWorkspace'),window.zazale,render);
const vtsInteractionConsole=createVtsInteractionConsole($('vts-orbitWorkspace'),{save:patch=>window.zazale.save(patch),action:(name,value)=>window.zazale.vtsInteractionAction(name,value),chooseSound:kind=>window.zazale.chooseVtsInteractionSound(kind),legacyRulesHost:bonkRulesHost,onState:next=>{if(next?.config)render(next);}});
window.zazale.onVtsInteractionState?.(value=>{if(state)state.vtsInteraction=value;vtsInteractionConsole.renderRuntime(value);});
document.querySelector('[data-interaction-sidebar-switch]').onchange=async event=>{try{const next=await window.zazale.save({vtsInteraction:{enabled:event.target.checked}});if(next)render(next);}catch(error){event.target.checked=state?.config?.vtsInteraction?.enabled===true;vtsInteractionConsole.report(error);}};
const achievementConsole = createAchievementConsole($('achievementsWorkspace'), {
  api:window.zazale, toggle:document.querySelector('[data-achievements-switch]'),
  menus:() => (state?.config.giftMenu?.rules ?? []).filter(rule=>rule.countEnabled!==false), gifts:() => giftCatalog.entries ?? []
});
const moduleKeys = ["statistics", "head-ring", "vts-orbit", "like-ranking", "gift-menu", "gift-queue", "gift-media", "danmaku", "vote-prison", "overtime", "read-danmaku", "key-sound", "achievements"];

const studio = createStudio({ selectModule, ensureDanmakuEmbed, syncDanmakuFrameHeight });
function showModule(key) {
  selectedModule = key;
  for (const moduleKey of moduleKeys) {
    const item = document.querySelector(`[data-module-controls="${moduleKey}"]`);
    item.classList.toggle("active", moduleKey === key);
  }
  if (key !== "danmaku" || danmakuEmbedReady || !visibleModule) displayModule(key);
  if (key === 'like-ranking') likeRankingConsole.renderCounts(state?.likeRanking);
  if (key === 'statistics') void statisticsConsole.open();
  if (key === 'achievements') void achievementConsole.open();
  if (key === "danmaku") void ensureDanmakuEmbed().catch(error => {
    if (selectedModule === key) configurationPresetNotice(error.message, true);
  });
}

function displayModule(key) {
  if (key !== visibleModule) {
    if (visibleModule) $(`${visibleModule}Workspace`).hidden = true;
    visibleModule = key;
    if (key) $(`${key}Workspace`).hidden = false;
  }
  if (key === "danmaku" && danmakuEmbedReady) measureDanmakuFrameHeight();
  studio.syncPage(key);
}

async function selectModule(key) {
  if (!moduleKeys.includes(key)) return;
  if (key === selectedModule) {
    if (key === "danmaku" && !danmakuEmbedReady) showModule(key);
    return;
  }
  const selection = {};
  pendingModuleSelection = selection;
  showModule(key);
  try {
    const reply = await window.zazale.selectModule(key);
    latestModuleSnapshot = Math.max(latestModuleSnapshot, reply?.snapshotSequence ?? 0);
  } catch (error) {
    if (pendingModuleSelection === selection) configurationPresetNotice(`模块选择保存失败：${error.message || error}`, true);
  } finally {
    if (pendingModuleSelection === selection) pendingModuleSelection = undefined;
  }
}

function ensureDanmakuEmbed() {
  if (danmakuEmbedPromise) return danmakuEmbedPromise;
  danmakuEmbedPromise = (async () => {
    const markup = await window.zazale.danmakuControlDocument();
    if (!markup) throw Error("弹幕姬配置读取失败，请再次点击模块重试。");
    const frame = $("danmakuFrame");
    await new Promise((resolve, reject) => {
      let observer;
      const timer = setTimeout(() => finish(Error("弹幕姬配置加载超时，请再次点击模块重试。")), 8000);
      function finish(error) {
        clearTimeout(timer);
        observer?.disconnect();
        frame.removeEventListener("load", onLoad);
        if (error) reject(error);
        else resolve();
      }
      function onLoad() {
        if (frame.contentDocument?.URL !== "about:srcdoc") return;
        const root = frame.contentDocument.getElementById("root");
        if (!root || root.firstElementChild) return finish();
        observer = new MutationObserver(() => { if (root.firstElementChild) finish(); });
        observer.observe(root, { childList: true });
      }
      frame.addEventListener("load", onLoad);
      frame.srcdoc = markup;
    });
    danmakuEmbedReady = true;
    frame.dataset.ready = "";
    if (selectedModule === "danmaku") displayModule("danmaku");
  })().catch(error => {
    danmakuEmbedPromise = undefined;
    throw error;
  });
  return danmakuEmbedPromise;
}

function renderMainCollapseState(uiState = {}) {
  const collapse = uiState?.collapse || {};
  for (const details of document.querySelectorAll("details[data-collapse-id]")) {
    const key = details.dataset.collapseId;
    const saved = uiCollapseOverrides.has(key) ? uiCollapseOverrides.get(key) : collapse[key];
    if (typeof saved === "boolean" && details.open !== saved) details.open = saved;
  }
}

function saveMainCollapseState(details) {
  if (!(details instanceof HTMLDetailsElement) || !details.dataset.collapseId || !state?.config) return;
  const key = details.dataset.collapseId;
  const previous = uiCollapseOverrides.has(key) ? uiCollapseOverrides.get(key) : state.config.uiState?.collapse?.[key];
  if (previous === details.open) return;
  const collapse = { ...(state.config.uiState?.collapse || {}), ...Object.fromEntries(uiCollapseOverrides), [key]: details.open };
  uiCollapseOverrides.set(key, details.open);
  state = { ...state, config: { ...state.config, uiState: { ...(state.config.uiState || {}), collapse } } };
  uiCollapseSavePromise = uiCollapseSavePromise
    .catch(() => undefined)
    .then(() => window.zazale.save({ uiState: { collapse } }))
    .then(next => {
      if (!next) return;
      uiCollapseSaveError = undefined;
      for (const [savedKey, savedValue] of uiCollapseOverrides) {
        if (next.config?.uiState?.collapse?.[savedKey] === savedValue) uiCollapseOverrides.delete(savedKey);
      }
      state = next;
    })
    .catch(error => {
      uiCollapseSaveError = error;
      configurationPresetNotice(`展开状态保存失败：${error.message || error}`, true);
    });
}

// Native toggle is queued: remember a summary click before a live snapshot can repaint it.
document.addEventListener("click", event => {
  const summary = event.target.closest?.("details[data-collapse-id] > summary");
  if (!summary || event.defaultPrevented || event.target.closest("button, a, input, select, textarea")) return;
  event.preventDefault();
  const details = summary.parentElement;
  details.open = !details.open;
  saveMainCollapseState(details);
}, true);
document.addEventListener("toggle", event => saveMainCollapseState(event.target), true);

function render(next) {
  state = next;
  const sequence = next.snapshotSequence ?? latestModuleSnapshot;
  if (sequence >= latestModuleSnapshot) {
    latestModuleSnapshot = sequence;
    const key = next.config.activeModule;
    if (!pendingModuleSelection && key !== selectedModule && (moduleKeys.includes(key) || key === "")) showModule(key);
  }
  document.querySelector('[data-achievements-switch]').checked = next.achievementsEnabled === true;
  achievementConsole.setPresentation(next.config.achievementPresentation);
  const config = state.config;
  if(document.activeElement!==$('captureMode'))$('captureMode').value=config.captureMode||'official-page';
  prisonResultImages.render(state);
  bonkRulesConsole.render(state,giftCatalog);
  browserSourcesConsole.render(state);
  videoOutputConsole.render(state);
  renderMainCollapseState(config.uiState);
  const autoFilled = (next.roomInputAutofillRevision || 0) > roomInputAutofillRevision;
  if (autoFilled) roomInputAutofillRevision = next.roomInputAutofillRevision;
  if (autoFilled || shouldUpdateRoomInput({ isFocused: document.activeElement === $("roomInput"), hasPendingRequest: roomInputRequestPending })) $("roomInput").value = config.roomInput || "";
  $("size").value = Math.round((config.impact?.giftSize || 1) * 100);
  $("sizeOut").textContent = `${$("size").value}%`;
  if (document.activeElement !== $("multiplier")) $("multiplier").value = config.impact?.amountHitMultiplier ?? .2;
  $("hitCountMode").value = config.impact?.hitCountMode || 'amount';
  if (document.activeElement !== $("fixedHitCount")) $("fixedHitCount").value = config.impact?.fixedHitCount ?? 1;
  $("amountHitField").hidden = config.impact?.hitCountMode === 'fixed';
  $("fixedHitField").hidden = config.impact?.hitCountMode !== 'fixed';
  $("hitCountHelp").textContent = config.vtsInteraction?.mode === 'bonk-orbit'
    ? '砸头后环绕时，同一观众的同款礼物合并为一个图标，角标按实际新增数量累加。砸头倍率用于单独砸头模式。'
    : config.impact?.hitCountMode === 'fixed' ? '每个新增礼物固定砸指定次数，连送按数量累计，与礼物金额无关。' : '金额倍率按单价 × 新增礼物数量 × 倍率计算次数。';
  $("flightSpeed").value = Math.round((config.impact?.flightSpeed ?? 1) * 100);
  $("flightSpeedOut").textContent = `${(Number($("flightSpeed").value) / 100).toFixed(1)}×`;
  $("fallSpeed").value = Math.round((config.impact?.fallSpeed ?? config.impact?.flightSpeed ?? 1) * 100);
  $("fallSpeedOut").textContent = `${(Number($("fallSpeed").value) / 100).toFixed(1)}×`;
  const vtsImpact = config.vts?.impact || {};
  if (document.activeElement !== $("vtsUrl")) $("vtsUrl").value = config.vts?.url || "ws://localhost:8001";
  $("vtsRatio").value = Math.round((vtsImpact.flinchRatio ?? 1) * 100);
  $("vtsRatioOut").textContent = `${$("vtsRatio").value}%`;
  $("vtsReverseX").checked = Boolean(vtsImpact.reverseX);
  $("vtsReverseY").checked = Boolean(vtsImpact.reverseY);
  $("vtsHorizontalParameters").value = (vtsImpact.horizontalParameters || []).join(", ");
  $("vtsVerticalParameters").value = (vtsImpact.verticalParameters || []).join(", ");
  studio.status(state);
  $("room").textContent = state.room ? `已连接直播间 ${state.room}` : "未连接直播间";
  $("detail").textContent = state.giftCatalogConnecting ? '礼物库为空，正在同步…' :
    state.giftCatalogConnectError || (state.room ? '' : '输入抖音号、直播间分享链接或房间号开始采集。');
  $("extraInfoStatus").textContent = formatCaptureStatus(state.extraInfo);
  $("extraInfoStatus").classList.toggle("is-connected", Boolean(state.extraInfo?.connected));
  $("extraInfoStatus").classList.toggle("is-problem", ["error", "disconnected", "account-conflict", "verification"].includes(state.extraInfo?.state));

  const loginButton = $("login");
  loginButton.classList.toggle("logged", state.login === "logged-in");
  loginButton.classList.toggle("waiting", state.login === "waiting" || state.login === "checking");
  loginButton.textContent = ({ "logged-in": "抖音已登录", waiting: "等待登录", checking: "正在检查登录", expired: "抖音登录已失效", unconfirmed: "抖音登录待确认" })[state.login] || "登录抖音号";
  loginButton.title = state.loginMessage || "";
  renderAccountSwitchControls();
  renderOutputWindowControls();
  renderOutputModuleControls(config.outputModules);
  renderWindowLayouts(config.configurationPresets, config.windowLayouts);
  const sound = config.impact?.hitSound || {};
  $("hitSoundVolume").value = Math.round((sound.volume ?? .8) * 100);
  $("hitSoundVolumeOut").textContent = `${$("hitSoundVolume").value}%`;
  const read = config.readDanmaku || {};
  const keySound = config.keySound || { volume: 100, bindings: [] };
  renderVotePrison(state.votePrison || { config: config.votePrison });
  overtimeConsole.render(state);
  giftMediaConsole.render(state);
  giftMenuConsole.render(state);
  giftQueueConsole.render(state);
  for (const giftIcons of giftIconConsoles) giftIcons.render(state);
  vtsInteractionConsole.render(state,giftCatalog);
  document.querySelector('[data-interaction-sidebar-switch]').checked=state.config.vtsInteraction?.enabled===true;
  headRingConsole.render(state);
  likeRankingConsole.render(state);
  backgroundMusicConsole.render(state);
  $("readDanmakuStatus").textContent = ({ queued: "已加入播报队列", synthesizing: "正在合成语音", playing: "正在播放", dropped: "播报队列已满，已跳过", error: `语音失败：${state.readDanmakuStatus?.message || "未知错误"}` }[state.readDanmakuStatus?.type] || "等待弹幕");
  $("readDanmakuEnabled").checked = Boolean(read.enabled);
  renderReadDanmakuTypes(read.messageTypes);
  renderReadDanmakuVoices(state.readDanmakuVoices || []);
  $("readDanmakuRate").value = read.rate ?? 0; $("readDanmakuRateOut").textContent = `${$("readDanmakuRate").value}%`;
  $("readDanmakuVolume").value = read.volume ?? 100; $("readDanmakuVolumeOut").textContent = `${$("readDanmakuVolume").value}%`;
  if (!configurationComposing.size && !isReadDanmakuTemplateEditing(document.activeElement)) renderReadDanmakuTemplates(read.templates);
  if (!configurationComposing.size && !isReadDanmakuUserTemplateEditing($("readDanmakuUserTemplates"), document.activeElement)) renderReadDanmakuUserTemplates(read.userTemplates);
  $("readDanmakuVoice").value = read.voice || "zh-CN-XiaoxiaoNeural";
  renderKeySound(keySound, isEditingKeySound() || keySoundPendingSaves > 0);
  $("keySoundStatus").textContent = state.keySoundStatus || "按键音效待命";
  renderSoundOutputSelection(config.audio?.outputDeviceId || "default");
  $("soundPath").textContent = sound.mode === "muted" ? "关闭音效" : !["file", "folder"].includes(sound.mode) || !sound.path ? "默认音效：被砸（随机）" : `${sound.mode === "folder" ? "随机文件夹：" : "当前音频："}${sound.path}`;
}

$('votePrisonGiftTotemSettings').innerHTML = giftTotemSettings('vote-prison');
const votePrisonFields = [...document.querySelectorAll("[data-vote-prison-field]")];
const voteGiftKeys = new Set(["freeGiftName", "freeGiftId", "jailGiftName", "jailGiftId", "rescueGiftName", "rescueGiftId", "guardGiftName", "guardGiftId"]);
const voteGiftPickers = new Map();
const votePrisonComposing = new Set();
const votePrisonPending = new Map();
const votePrisonSaveErrors = new Map();
let votePrisonSaveQueue = Promise.resolve();
let votePrisonActionPending = false;
let votePrisonSawPending = 0;
let votePrisonFontsLoaded = false;
const updateSawTyping = () => window.zazale.prisonSawTyping?.(Boolean(document.activeElement?.matches('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-media-key][data-recording="true"],[data-menu-key][data-recording="true"]')));
document.addEventListener('focusin', updateSawTyping);
document.addEventListener('focusout', () => queueMicrotask(updateSawTyping));
addEventListener('blur', () => window.zazale.prisonSawTyping?.(false));
addEventListener('focus', updateSawTyping);

function renderGiftCatalog(next) {
  giftCatalog = next || giftCatalog;
  $("giftLibraryCount").textContent = `${giftCatalog.count ?? giftCatalog.entries.length} 个礼物 · 本地保存`;
  $("giftLibraryUpdatedAt").textContent = giftCatalog.updatedAt ? `上次同步：${new Date(giftCatalog.updatedAt).toLocaleString()}` : "当前直播间尚未同步";
  updateGiftSyncButton();
  $("giftLibrarySync").textContent = giftCatalog.syncing ? "同步中…" : "同步礼物";
  $("giftLibraryError").textContent = giftCatalog.error || "";
  $("giftLibraryError").hidden = !giftCatalog.error;
  overtimeConsole.setGiftCatalog(giftCatalog.entries);
  giftMediaConsole.setGiftCatalog(giftCatalog.entries);
  giftMenuConsole.setGiftCatalog(giftCatalog.entries);
  giftQueueConsole.setGiftCatalog(giftCatalog.entries);
  for (const giftIcons of giftIconConsoles) giftIcons.refresh();
  for (const picker of voteGiftPickers.values()) picker.refresh();
  if(state)bonkRulesConsole.render(state,giftCatalog);
  if (state) renderVotePrison(state.votePrison || { config: state.config.votePrison });
}
function updateGiftSyncButton() {
  $("giftLibrarySync").disabled = configurationPresetPending || !giftCatalog.roomId || Boolean(giftCatalog.syncing) || !window.zazale.syncGiftCatalog;
}
$("giftLibrarySync").onclick = async () => {
  if (configurationPresetPending || !giftCatalog.roomId || giftCatalog.syncing || !window.zazale.syncGiftCatalog) return;
  renderGiftCatalog({ ...giftCatalog, syncing: true, error: "" });
  try { renderGiftCatalog(await window.zazale.syncGiftCatalog()); }
  catch (error) { renderGiftCatalog({ ...giftCatalog, syncing: false, error: error.message || String(error) }); }
};
window.zazale.onGiftCatalogState?.(renderGiftCatalog);
if (window.zazale.giftCatalog) void window.zazale.giftCatalog().then(renderGiftCatalog).catch(error => renderGiftCatalog({ ...giftCatalog, error: error.message || String(error) }));
else renderGiftCatalog(giftCatalog);

function votePrisonNotice(message, error = false) {
  $("votePrisonNotice").textContent = message;
  $("votePrisonNotice").classList.toggle("error", error);
}

function updateVotePrisonOutput(control) {
  const output = $(`${control.id}Out`);
  if (output) output.textContent = control.dataset.unit === "percent" ? `${Math.round(Number(control.value) * 100)}%` : `${control.value}${control.dataset.unit || 'px'}`;
}

function appendVotePrisonFonts(fonts) {
  const select = $("votePrisonFontFamily");
  const existing = new Set([...select.options].map(option => option.value));
  for (const font of fonts) {
    const name = (typeof font === "string" ? font : font?.name)?.trim();
    if (!name || existing.has(name)) continue;
    select.add(new Option(name === 'system-ui' ? '系统默认' : name, name));
    existing.add(name);
  }
}

async function loadVotePrisonFonts() {
  if (votePrisonFontsLoaded) return;
  votePrisonFontsLoaded = true;
  try {
    const result = await window.zazale.danmaku.listFonts();
    appendVotePrisonFonts(Array.isArray(result) ? result : result?.fonts || []);
    $("votePrisonFontNotice").textContent = "已加载本机字体。";
  } catch (error) {
    votePrisonFontsLoaded = false;
    $("votePrisonFontNotice").textContent = `本机字体加载失败，仍可使用当前字体列表：${error.message || error}`;
  }
}

$("votePrisonFontFamily").addEventListener("focus", () => { void loadVotePrisonFonts(); });

function renderVotePrison(vote = {}) {
  const config = resolvePrisonGiftIcons(vote.config || state?.config?.votePrison || {}, giftCatalog.entries);
  for (const control of votePrisonFields) {
    const key = control.dataset.votePrisonField;
    if (voteGiftKeys.has(key)) continue;
    if (document.activeElement === control || votePrisonComposing.has(control) || votePrisonPending.has(key)) continue;
    const value = config[key];
    if (value === undefined) continue;
    if (key === "fontFamily") appendVotePrisonFonts([value]);
    if (control.type === "checkbox") control.checked = Boolean(value);
    else if (control.value !== String(value)) control.value = value;
    if (key === "fontFamily") refreshFontPicker(control);
    updateVotePrisonOutput(control);
  }
  for (const picker of voteGiftPickers.values()) picker.refresh();
  for (const side of ["Free", "Jail"]) {
    const key = side.toLowerCase();
    $(`votePrison${side}Votes`).textContent = String(vote[`${key}Votes`] ?? 0);
    $(`votePrison${side}LabelView`).textContent = config[`${key}Label`] || (side === "Free" ? "放过" : "关进监狱");
    $(`votePrison${side}LimitView`).textContent = String(vote[`${key}Limit`] ?? config[`${key}Limit`] ?? 100);
  }
  const enabled = state?.config?.outputModules?.enabled?.["vote-prison"] === true;
  const success = vote.rescuePhase === "success" || vote.releaseAnimation === "up";
  const imprisoned = vote.rescuePhase === "imprisoned" || vote.outcome === "imprisoned" || vote.barsVisible;
  const locked = Boolean(vote.outcome || imprisoned || success);
  $("votePrisonRescueProgress").hidden = !imprisoned && !success;
  $("votePrisonRescueStatus").textContent = success ? "解救成功" : config.rescueLikesEnabled === false && config.rescueGiftEnabled === false ? "已关押 · 请手动解救" : "解救进度 · 任一目标达成即可解救";
  $("votePrisonRescueLikesView").hidden = config.rescueLikesEnabled === false;
  $("votePrisonRescueLikesView").textContent = `点赞越狱：${vote.rescueLikes ?? 0} / ${config.rescueLikeTarget ?? 10000}`;
  $("votePrisonRescueGiftsView").hidden = config.rescueGiftEnabled === false;
  const rescueGiftIcon = $("votePrisonRescueGiftIcon");
  const rescueGiftUrl = config.rescueGiftIcon || "";
  rescueGiftIcon.src = rescueGiftUrl;
  rescueGiftIcon.hidden = !/^https?:\/\//iu.test(String(rescueGiftUrl));
  $("votePrisonRescueGiftCountView").textContent = `${vote.rescueGifts ?? 0} / ${config.rescueGiftCount ?? 1}`;
  $("votePrisonStatus").textContent = !enabled ? "模块未启用" : success ? "解救成功" : imprisoned ? "已关押" : vote.outcome === "free" ? "已放过" : vote.running ? "投票进行中" : vote.startedAt ? "投票已结束" : "未开始";
  $("votePrisonEnableHint").hidden = enabled;
  $("votePrisonStart").textContent = success ? "等待下一轮" : vote.running ? "投票进行中" : locked ? "等待重置或解救" : "开始投票";
  const actionPending = votePrisonActionPending || votePrisonSawPending > 0;
  $("votePrisonStart").disabled = actionPending || !enabled || Boolean(vote.running) || locked;
  $("votePrisonEnd").disabled = actionPending || !vote.running;
  $("votePrisonReset").disabled = actionPending;
  $("votePrisonSaw").disabled = votePrisonActionPending || !enabled || success || !imprisoned || Boolean(vote.releaseAnimation) || config.rescueLikesEnabled === false;
  $("votePrisonGuardGiftProgress").textContent = `当前礼物余数：${vote.guardGiftProgress ?? 0} / ${config.guardGiftCount ?? 1}`;
  $("votePrisonGuardSoundPath").textContent = (votePrisonPending.get("guardSoundPath")?.value ?? config.guardSoundPath) || "内置默认：咚.mp3";
  $("votePrisonRelease").disabled = actionPending || !enabled || success || !imprisoned;
  $("votePrisonTestFree").disabled = actionPending || !enabled || success;
  $("votePrisonTestJail").disabled = actionPending || !enabled || success;
}

function saveVotePrisonField(control) {
  if (votePrisonComposing.has(control)) return;
  updateVotePrisonOutput(control);
  if (!control.checkValidity() || (control.required && !control.value.trim())) {
    control.setAttribute("aria-invalid", "true");
    votePrisonSaveErrors.set(control.dataset.votePrisonField, "请填写有效内容，并检查数值范围。");
    votePrisonNotice("设置未保存：请填写有效内容，并检查数值范围。", true);
    return;
  }
  control.removeAttribute("aria-invalid");
  const key = control.dataset.votePrisonField;
  const value = control.type === "checkbox" ? control.checked : ["number", "range"].includes(control.type) ? Number(control.value) : control.value.trim();
  queueVotePrisonPatch({ [key]: value });
}

function queueVotePrisonPatch(patch) {
  const keys = Object.keys(patch);
  const request = {};
  for (const key of keys) votePrisonPending.set(key, { request, value: patch[key] });
  votePrisonNotice("正在保存…");
  votePrisonSaveQueue = votePrisonSaveQueue.then(async () => {
    try {
      const next = await window.zazale.save({ votePrison: patch });
      for (const key of keys) {
        if (votePrisonPending.get(key)?.request === request) votePrisonPending.delete(key);
        votePrisonSaveErrors.delete(key);
      }
      if (next) render(next);
      const error = votePrisonSaveErrors.values().next().value;
      votePrisonNotice(error ? `仍有设置未保存：${error}` : votePrisonPending.size ? "正在保存…" : "设置已保存。", Boolean(error));
    } catch (error) {
      for (const key of keys) {
        if (votePrisonPending.get(key)?.request === request) votePrisonPending.delete(key);
        votePrisonSaveErrors.set(key, error.message || String(error));
      }
      for (const picker of voteGiftPickers.values()) picker.refresh();
      votePrisonNotice(`设置保存失败：${error.message || error}`, true);
    }
  });
}

for (const control of votePrisonFields) {
  if (voteGiftKeys.has(control.dataset.votePrisonField)) continue;
  control.addEventListener("compositionstart", () => votePrisonComposing.add(control));
  control.addEventListener("compositionend", () => {
    votePrisonComposing.delete(control);
    // A change event may have been suppressed while the IME was committing on blur.
    if (document.activeElement !== control) saveVotePrisonField(control);
  });
  control.addEventListener(control.type === "range" ? "input" : "change", () => saveVotePrisonField(control));
}
for (const side of ["free", "jail", "rescue", "guard"]) {
  const nameKey = `${side}GiftName`, idKey = `${side}GiftId`;
  const input = votePrisonFields.find(control => control.dataset.votePrisonField === nameKey);
  const idInput = votePrisonFields.find(control => control.dataset.votePrisonField === idKey);
  if (idInput) { idInput.readOnly = true; idInput.closest("label")?.setAttribute("hidden", ""); }
  voteGiftPickers.set(side, createGiftPicker(input, {
    getEntries: () => giftCatalog.entries,
    getSelection: () => {
      const config = state?.votePrison?.config || state?.config?.votePrison || {};
      const id = votePrisonPending.get(idKey)?.value ?? config[idKey];
      const name = votePrisonPending.get(nameKey)?.value ?? config[nameKey];
      if (idInput) idInput.value = id || "";
      const entry = giftCatalog.entries.find(entry => id ? String(entry.id) === String(id) : entry.name === name);
      return { id, name: name ?? input.defaultValue, icon: entry?.icon || config[`${side}GiftIcon`] || "" };
    },
    onSelect: entry => queueVotePrisonPatch({ [nameKey]: entry.name, [idKey]: entry.id, [`${side}GiftIcon`]: entry.icon || "" })
  }));
}
$("votePrisonGuardSoundChoose").onclick = async () => {
  const button = $("votePrisonGuardSoundChoose");
  button.disabled = true;
  try {
    const path = await window.zazale.choosePrisonGuardSound();
    if (path) queueVotePrisonPatch({ guardSoundPath: path });
  } catch (error) {
    votePrisonNotice(`狱警音效选择失败：${error.message || error}`, true);
  } finally { button.disabled = false; }
};
$("votePrisonGuardSoundClear").onclick = () => queueVotePrisonPatch({ guardSoundPath: "" });
for (const button of document.querySelectorAll("[data-vote-prison-action]")) {
  button.onclick = async () => {
    const action = button.dataset.votePrisonAction;
    const saw = action === "saw";
    if (button.disabled || votePrisonActionPending || (!saw && votePrisonSawPending > 0)) return;
    if (saw) votePrisonSawPending++;
    else votePrisonActionPending = true;
    renderVotePrison(state?.votePrison);
    try {
      await votePrisonSaveQueue;
      if (["start", "trigger", "saw"].includes(action) && votePrisonSaveErrors.size) throw new Error("请先修正或重新保存未成功的设置。");
      if (["start", "trigger", "release", "saw"].includes(action) && state?.config?.outputModules?.enabled?.["vote-prison"] !== true) throw new Error("请先打开导航中的投票监禁开关。");
      const next = await window.zazale.votePrisonAction(action, button.dataset.votePrisonValue);
      if (next) render(next);
      votePrisonNotice("操作已完成。");
    } catch (error) {
      votePrisonNotice(`操作失败：${error.message || error}`, true);
    } finally {
      if (saw) votePrisonSawPending--;
      else votePrisonActionPending = false;
      renderVotePrison(state?.votePrison);
    }
  };
}

function formatCaptureStatus(extraInfo) {
  const text = String(extraInfo?.text || "未启动").replace(/^采集服务[：:]\s*/, "");
  return `采集服务：${text}`;
}

$("connect").onclick = async () => {
  if (roomInputRequestPending) return;
  roomInputRequestPending = true;
  $("connect").disabled = true;
  try { await window.zazale.connect(roomInputForSave($("roomInput").value)); }
  finally { roomInputRequestPending = false; renderAccountSwitchControls(); }
};
$("roomInput").oninput = event => window.zazale.save({ roomInput: roomInputForSave(event.currentTarget.value) });
$("disconnect").onclick = () => window.zazale.disconnect();
$('captureMode').onchange=async event=>{
  const control=event.currentTarget;control.disabled=true;
  try{const next=await window.zazale.setCaptureMode(control.value);if(next?.config)render(next);}
  catch(error){$('detail').textContent='切换线路失败：'+error.message;control.value=state.config.captureMode||'official-page';}
  finally{control.disabled=false;}
};
$("login").onclick = () => window.zazale.login();
$("switchAccount").onclick = async () => {
  if (accountSwitchPending || state?.accountSwitching) return;
  accountSwitchPending = true;
  renderAccountSwitchControls();
  try {
    const next = await window.zazale.switchAccount();
    if (next) render(next);
  } catch (error) {
    $("detail").textContent = String(error.message || error);
  } finally {
    accountSwitchPending = false;
    renderAccountSwitchControls();
  }
};

function renderAccountSwitchControls() {
  const switching = accountSwitchPending || Boolean(state?.accountSwitching);
  $("switchAccount").disabled = switching;
  $("switchAccount").textContent = switching ? "正在切换…" : "切换账号";
  $("login").disabled = switching;
  $("connect").disabled = switching || roomInputRequestPending || Boolean(state?.giftCatalogConnecting);
}
$("openDonate").onclick = () => window.zazale.openDonate();
$("test").onclick = async () => {try{await window.zazale.test($("count").value);}catch(error){vtsInteractionConsole.report(error);}};
$("eventTestPopover").addEventListener("beforetoggle", event => {
  if (event.newState !== "open") return;
  const button = $("eventTestToggle").getBoundingClientRect();
  const popover = $("eventTestPopover");
  popover.style.top = `${Math.min(button.bottom + 6, innerHeight - 300)}px`;
  popover.style.left = `${Math.max(12, Math.min(button.right - 290, innerWidth - 302))}px`;
});
for (const button of document.querySelectorAll("[data-test-event]")) {
  button.onclick = async () => {
    button.disabled = true;
    const status = $("eventTestStatus");
    try {
      const next = await window.zazale.testEvent(button.dataset.testEvent);
      if (next) render(next);
      status.textContent = `已发送${button.textContent}`;
      status.classList.remove("error");
    } catch (error) {
      status.textContent = `测试失败：${error.message || error}`;
      status.classList.add("error");
    } finally { button.disabled = false; }
  };
}
for (const input of [$("outputWidth"), $("outputHeight")]) input.oninput = () => { outputSizeDraft = true; $("outputSizeStatus").textContent = ""; };
$("outputSizeForm").onsubmit = async event => {
  event.preventDefault();
  if (outputResizePromise || !$("outputSizeForm").reportValidity()) return;
  const width = $("outputWidth").value, height = $("outputHeight").value;
  $("outputSizeApply").disabled = true;
  outputResizePromise = (async () => {
    try {
      const next = await giftMediaConsole.resizeWithPendingEdits(() => window.zazale.resizeOutput(Number(width), Number(height)));
      if ($("outputWidth").value === width && $("outputHeight").value === height) outputSizeDraft = false;
      if (next) render(next);
      $("outputSizeStatus").textContent = "尺寸已应用并保存";
      $("outputSizeStatus").classList.remove("error");
    } catch (error) {
      $("outputSizeStatus").textContent = `应用失败：${error.message || error}`;
      $("outputSizeStatus").classList.add("error");
    } finally { $("outputSizeApply").disabled = false; }
  })();
  await outputResizePromise;
  outputResizePromise = undefined;
};
$("eventTestClearDanmaku").onclick = async event => {
  const button = event.currentTarget, status = $("eventTestStatus");
  button.disabled = true;
  try {
    await window.zazale.danmaku.clearDanmaku();
    status.textContent = "已清空弹幕";
    status.classList.remove("error");
  } catch (error) {
    status.textContent = `清空失败：${error.message || error}`;
    status.classList.add("error");
  } finally { button.disabled = false; }
};
$("size").oninput = event => window.zazale.save({ impact: { giftSize: Number(event.target.value) / 100 } });
$("multiplier").onchange = event => window.zazale.save({ impact: { amountHitMultiplier: Math.max(.001, Number(event.target.value) || .2) } });
$("hitCountMode").onchange = event => window.zazale.save({ impact: { hitCountMode: event.target.value === 'fixed' ? 'fixed' : 'amount' } });
$("fixedHitCount").onchange = event => {
  const value=Number(event.target.value);
  if(!event.target.value.trim()||!Number.isInteger(value)||value<1||value>512){event.target.value=state.config.impact.fixedHitCount??1;return;}
  return window.zazale.save({impact:{fixedHitCount:value}});
};
$("flightSpeed").oninput = event => { const flightSpeed = Number(event.target.value) / 100; $("flightSpeedOut").textContent = `${flightSpeed.toFixed(1)}×`; return window.zazale.save({ impact: { flightSpeed: flightSpeed } }); };
$("fallSpeed").oninput = event => { const fallSpeed=Number(event.target.value)/100; $("fallSpeedOut").textContent=`${fallSpeed.toFixed(1)}×`; return window.zazale.save({impact:{fallSpeed}}); };
$("soundFile").onclick = () => window.zazale.chooseSound("file");
$("soundFolder").onclick = () => window.zazale.chooseSound("folder");
$("soundDefault").onclick = () => window.zazale.save({ impact: { hitSound: { ...state.config.impact?.hitSound, mode: "default", path: "" } } });
$("soundOff").onclick = () => window.zazale.save({ impact: { hitSound: { ...state.config.impact?.hitSound, mode: "muted", path: "" } } });
$("hitSoundVolume").oninput = event => {
  const volume = Number(event.target.value) / 100;
  $("hitSoundVolumeOut").textContent = `${event.target.value}%`;
  return window.zazale.save({ impact: { hitSound: { ...state.config.impact?.hitSound, volume } } });
};
$("vtsUrl").onchange = event => window.zazale.save({ vts: { url: event.target.value } });
document.querySelectorAll("[data-window-layout-save]").forEach(button => {
  button.onpointerdown = event => event.preventDefault();
  button.onclick = () => runConfigurationPreset(button, "save");
});
document.querySelectorAll("[data-window-layout-use]").forEach(button => {
  button.onpointerdown = event => event.preventDefault();
  button.onclick = () => runConfigurationPreset(button, "apply");
});
document.querySelectorAll("[data-configuration-transfer]").forEach(button => {
  button.onpointerdown = event => event.preventDefault();
  button.onclick = () => runConfigurationPreset(button, button.dataset.configurationTransfer);
});
$("globalSoundOutput").onchange = event => window.zazale.save({ audio: { outputDeviceId: event.target.value } });
$("pickSoundOutput").onclick = () => void pickSoundOutput();
function renderReadDanmakuVoices(voices) {
  const ids = voices.map(voice => `${voice.id}:${Boolean(voice.disabled)}`).join("|");
  if (!ids || ids === readDanmakuVoiceIds) return;
  readDanmakuVoiceIds = ids;
  $("readDanmakuVoice").replaceChildren(...voices.map(voice => {
    const option = new Option(voice.label, voice.id);
    option.disabled = Boolean(voice.disabled);
    return option;
  }));
  $("readDanmakuVoice").value = state?.config?.readDanmaku?.voice || "zh-CN-XiaoxiaoNeural";
}

$("readDanmakuEnabled").onchange = e => window.zazale.save({ readDanmaku: { enabled: e.target.checked } });
document.querySelectorAll("[data-read-danmaku-type]").forEach(input => {
  input.onchange = event => {
    const messageTypes = Object.fromEntries([...document.querySelectorAll("[data-read-danmaku-type]")].map(control => [control.dataset.readDanmakuType, control.checked]));
    event.currentTarget.closest(".read-danmaku-type").classList.toggle("is-enabled", event.currentTarget.checked);
    return window.zazale.save({ readDanmaku: { messageTypes } });
  };
});
$("readDanmakuVoice").onchange = e => {
  if (state?.config?.readDanmaku) state.config.readDanmaku.voice = e.target.value;
  return window.zazale.save({ readDanmaku: { voice: e.target.value } });
};
$("readDanmakuRate").oninput = e => { $("readDanmakuRateOut").textContent = `${e.target.value}%`; return window.zazale.save({ readDanmaku: { rate: Number(e.target.value) } }); };
$("readDanmakuVolume").oninput = e => { $("readDanmakuVolumeOut").textContent = `${e.target.value}%`; return window.zazale.save({ readDanmaku: { volume: Number(e.target.value) } }); };
document.querySelectorAll("[data-read-danmaku-template]").forEach(input => {
  input.onchange = () => window.zazale.save({ readDanmaku: { templates: Object.fromEntries([...document.querySelectorAll("[data-read-danmaku-template]")].map(control => [control.dataset.readDanmakuTemplate, control.value])) } });
});
$("readDanmakuAddUserTemplate").onclick = () => userTemplateSaveQueue.update(userTemplates => [...userTemplates, { id: createUserTemplateId(), userId: "新抖音号", templates: readDanmakuUserTemplateDefaults() }]).catch(error => configurationPresetNotice(`设置保存失败：${error.message || error}`, true));
function saveReadDanmakuUserTemplates() {
  const userTemplates = [...$("readDanmakuUserTemplates").querySelectorAll(".user-template-card")].map(card => ({
    id: card.dataset.userTemplateId,
    userId: card.querySelector("[data-user-template-douyin-id]").value.trim(),
    templates: Object.fromEntries([...card.querySelectorAll("[data-user-template-event]")].map(input => [input.dataset.userTemplateEvent, input.value]))
  }));
  const edits = new Map(userTemplates.map(rule => [rule.id, rule]));
  return userTemplateSaveQueue.update(current => current.map(rule => edits.get(rule.id) || rule));
}
$("readDanmakuUserTemplates").onchange = saveReadDanmakuUserTemplates;
async function removeReadDanmakuUserTemplate(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = "删除中...";
  const userTemplateId = button.dataset.removeUserTemplate;
  const next = await userTemplateSaveQueue.update(userTemplates => userTemplates.filter(rule => rule.id !== userTemplateId));
  if (next) render(next);
}
$("readDanmakuPreview").onclick = () => window.zazale.previewReadDanmaku();

function isEditingKeySound() {
  return Boolean(document.activeElement?.closest("#keySoundEditor, .key-sound-global-controls"));
}

function renderKeySound(keySound, preserveEditor = false) {
  const bindings = Array.isArray(keySound.bindings) ? keySound.bindings : [];
  if (!bindings.some(binding => binding.id === keySoundSelectedId)) keySoundSelectedId = bindings[0]?.id || "";
  if (!preserveEditor) {
    $("keySoundVolume").value = keySound.volume ?? 100;
    $("keySoundVolumeOut").textContent = `${$("keySoundVolume").value}%`;
  }
  if (!preserveEditor && document.activeElement !== $("keySoundStopHotkey")) {
    $("keySoundStopHotkey").value = keySound.stopHotkey?.displayHotkey || "未设置快捷键";
    $("keySoundStopHotkey").dataset.accelerator = keySound.stopHotkey?.accelerator || "";
    $("keySoundStopHotkey").dataset.error = "";
    $("keySoundStopHotkeyHint").textContent = keySound.stopHotkey?.accelerator ? "录制后自动保存；与音频快捷键重复时会提示。" : "未设置时仍可使用上方停止按钮。";
  }
  $("keySoundBindingCount").textContent = `${bindings.length} 项`;
  const list = $("keySoundBindings");
  list.replaceChildren(...bindings.map(binding => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `key-sound-binding${binding.id === keySoundSelectedId ? " is-selected" : ""}`;
    button.dataset.keySoundBinding = binding.id;
    const hotkey = document.createElement("span"); hotkey.className = "key-sound-binding-hotkey"; hotkey.textContent = binding.displayHotkey || "未设置快捷键";
    const main = document.createElement("span"); main.className = "key-sound-binding-main";
    const title = document.createElement("strong"); title.textContent = keySoundBindingName(binding);
    const path = document.createElement("small"); path.textContent = binding.source?.path || "未设置来源";
    main.append(title, path);
    const loop = document.createElement("span"); loop.className = "key-sound-binding-loop"; loop.textContent = binding.loop ? "循环" : "单次";
    button.append(hotkey, main, loop);
    return button;
  }));
  const selected = bindings.find(binding => binding.id === keySoundSelectedId);
  $("keySoundEditor").hidden = !selected;
  if (!selected) return;
  $("keySoundDetailTitle").textContent = keySoundBindingName(selected);
  $("keySoundSourceMode").textContent = selected.source?.mode === "folder" ? "随机文件夹" : "单个音频";
  $("keySoundSourcePath").textContent = selected.source?.path || "--";
  renderKeySoundFileVolumes(selected,keySound);
  if (preserveEditor) return;
  $("keySoundRecordHotkey").value = selected.displayHotkey || "未设置快捷键";
  $("keySoundRecordHotkey").dataset.accelerator = selected.accelerator || "";
  $("keySoundRecordHotkey").dataset.error = "";
  $("keySoundLoop").checked = Boolean(selected.loop);
}

function keySoundBindingName(binding) {
  const path = String(binding.source?.path || "");
  return path.split(/[\\/]/).at(-1) || "未命名音频";
}

function selectedKeySoundBinding() {
  return state?.config?.keySound?.bindings?.find(binding => binding.id === keySoundSelectedId);
}

function setKeySoundLocalStatus(message) {
  $("keySoundStatus").textContent = message;
  window.zazale.keySoundStatus(message);
}

async function addKeySound(mode) {
  const previous = new Set(state?.config?.keySound?.bindings?.map(binding => binding.id));
  const next = await window.zazale.keySoundAdd(mode);
  const added = next?.config?.keySound?.bindings?.find(binding => !previous.has(binding.id));
  if (added) keySoundSelectedId = added.id;
  render(next);
}

$("keySoundAddFile").onclick = () => keySoundAdd("file");
$("keySoundAddFolder").onclick = () => keySoundAdd("folder");
function keySoundAdd(mode) { return addKeySound(mode); }
$("keySoundStop").onclick = () => window.zazale.keySoundStop();
$("keySoundVolume").oninput = event => {
  $("keySoundVolumeOut").textContent = `${event.target.value}%`;
  return window.zazale.save({ keySound: { volume: Number(event.target.value) } });
};
$("keySoundBindings").onclick = event => {
  const button = event.target.closest("[data-key-sound-binding]");
  if (!button) return;
  keySoundSelectedId = button.dataset.keySoundBinding;
  renderKeySound(state.config.keySound);
};
$("keySoundBindings").ondblclick = event => {
  const button = event.target.closest("[data-key-sound-binding]");
  if (button) window.zazale.keySoundPlay(button.dataset.keySoundBinding);
};
$("keySoundRecordHotkey").onkeydown = event => {
  event.preventDefault();
  if (event.repeat || /^(Control|Alt|Shift|Meta)/.test(event.code)) return;
  const hotkey = keyEventToHotkey(event);
  event.currentTarget.value = hotkey.display;
  event.currentTarget.dataset.accelerator = hotkey.accelerator;
  event.currentTarget.dataset.error = hotkey.error;
  $("keySoundHotkeyHint").textContent = hotkey.error || "正在自动保存…";
  if (hotkey.error) setKeySoundLocalStatus(hotkey.display);
  else return keySoundSaveBinding({ accelerator: hotkey.accelerator, displayHotkey: hotkey.display });
};
$("keySoundStopHotkey").onkeydown = event => {
  event.preventDefault();
  if (event.repeat || /^(Control|Alt|Shift|Meta)/.test(event.code)) return;
  const hotkey = keyEventToHotkey(event);
  event.currentTarget.value = hotkey.display;
  event.currentTarget.dataset.accelerator = hotkey.accelerator;
  event.currentTarget.dataset.error = hotkey.error;
  $("keySoundStopHotkeyHint").textContent = hotkey.error || "正在自动保存…";
  if (hotkey.error) setKeySoundLocalStatus(hotkey.display);
  else return keySoundSaveStopHotkey({ accelerator: hotkey.accelerator, displayHotkey: hotkey.display });
};
function queueKeySoundSave(key, hint, save) {
  keySoundPendingSaves++;
  keySoundSaveQueue = keySoundSaveQueue.then(save).then(() => {
    keySoundSaveErrors.delete(key);
    const remaining = [...keySoundSaveErrors.values()].find(failure => failure.hint === hint);
    $(hint).textContent = remaining ? `部分设置未保存：${remaining.error.message || remaining.error}` : "已自动保存。";
  }).catch(error => {
    keySoundSaveErrors.set(key, { hint, error });
    $(hint).textContent = `未保存：${error.message || error}`;
    setKeySoundLocalStatus($(hint).textContent);
  }).finally(() => { keySoundPendingSaves--; });
  return keySoundSaveQueue;
}
function keySoundSaveBinding(patch) {
  const id = keySoundSelectedId;
  if (!id) return;
  return queueKeySoundSave(`${id}:${"accelerator" in patch ? "hotkey" : "loop"}`, "keySoundHotkeyHint", async () => {
    const binding = state.config.keySound.bindings.find(item => item.id === id);
    if (!binding) return;
    const next = await window.zazale.keySoundSave({ ...binding, ...patch });
    render(next);
    const saved = next.config.keySound.bindings.find(item => item.id === id);
    if (Object.entries(patch).some(([key, value]) => saved?.[key] !== value)) throw new Error(next.keySoundStatus || "快捷键不可用，请更换后重试。");
  });
}
function keySoundSaveStopHotkey(hotkey) {
  return queueKeySoundSave("stop", "keySoundStopHotkeyHint", async () => {
    const next = await window.zazale.keySoundSaveStopHotkey(hotkey);
    render(next);
    if (next.config.keySound.stopHotkey.accelerator !== hotkey.accelerator) throw new Error(next.keySoundStatus || "快捷键不可用，请更换后重试。");
  });
}
$("keySoundLoop").onchange = event => keySoundSaveBinding({ loop: event.target.checked });
$("keySoundPlay").onclick = () => { if (keySoundSelectedId) window.zazale.keySoundPlay(keySoundSelectedId); };
$("keySoundDelete").onclick = async () => {
  const id = keySoundSelectedId;
  if (!id) return;
  await keySoundSaveQueue;
  await outputResizePromise;
  const next = await window.zazale.keySoundDelete(id);
  keySoundSaveErrors.delete(`${id}:hotkey`);
  keySoundSaveErrors.delete(`${id}:loop`);
  keySoundSelectedId = "";
  render(next);
};
$("keySoundReplaceFile").onclick = async () => { if (keySoundSelectedId) render(await window.zazale.keySoundReplaceSource(keySoundSelectedId, "file")); };
$("keySoundReplaceFolder").onclick = async () => { if (keySoundSelectedId) render(await window.zazale.keySoundReplaceSource(keySoundSelectedId, "folder")); };

function renderReadDanmakuTypes(messageTypes = {}) {
  const defaults = { chat: true, gift: true, enter: false, like: false, follow: false };
  for (const input of document.querySelectorAll("[data-read-danmaku-type]")) {
    const enabled = messageTypes[input.dataset.readDanmakuType] ?? defaults[input.dataset.readDanmakuType];
    input.checked = enabled;
    input.closest(".read-danmaku-type").classList.toggle("is-enabled", enabled);
  }
}

function createUserTemplateId() {
  return globalThis.crypto?.randomUUID?.() || `user-template-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function renderReadDanmakuTemplates(templates = {}) {
  const defaults = readDanmakuTemplateDefaults();
  for (const input of document.querySelectorAll("[data-read-danmaku-template]")) input.value = templates[input.dataset.readDanmakuTemplate] ?? defaults[input.dataset.readDanmakuTemplate];
}

function readDanmakuTemplateDefaults() {
  return { chat: "{user}喵喵到：{text}", gift: "{user}投喂了{count}个{gift}", enter: "{user}蹦蹦跳跳的进入直播间", like: "{user}点了一个巨大的赞", follow: "{user}关注了一个小可爱" };
}

function readDanmakuUserTemplateDefaults() {
  const { chat, gift, enter, like } = readDanmakuTemplateDefaults();
  return { chat, gift, enter, like };
}

function renderReadDanmakuUserTemplates(userTemplates = []) {
  const rows = Array.isArray(userTemplates) ? userTemplates : [];
  const container = $("readDanmakuUserTemplates");
  const openIndexes = openUserTemplateIndexes(container.querySelectorAll(".user-template-card"));
  container.replaceChildren(...rows.map((rule, index) => {
    const userTemplateId = String(rule.id || `user-template-${index}-${rule.userId || "new"}`);
    const card = document.createElement("details");
    card.className = "user-template-card";
    card.dataset.userTemplateIndex = String(index);
    card.dataset.userTemplateId = userTemplateId;
    card.dataset.collapseId = `readDanmakuUserTemplate:${userTemplateId}`;
    const savedOpen = state?.config?.uiState?.collapse?.[card.dataset.collapseId];
    card.open = savedOpen === true || (savedOpen === undefined && shouldOpenUserTemplateCard(openIndexes, index, rule.userId));
    const summary = document.createElement("summary");
    const label = document.createElement("span"); label.textContent = rule.userId ? `抖音号：${rule.userId}` : "未填写抖音号";
    const body = document.createElement("div"); body.className = "user-template-card-body";
    const userId = document.createElement("input"); userId.dataset.userTemplateDouyinId = ""; userId.placeholder = "抖音号（个人主页显示的号）"; userId.value = rule.userId || "";
    const templates = document.createElement("div"); templates.className = "read-danmaku-template-grid";
    const labels = { chat: "弹幕模板", gift: "礼物模板", enter: "进房模板", like: "点赞模板" };
    const defaults = readDanmakuUserTemplateDefaults();
    for (const [type, label] of Object.entries(labels)) {
      const field = document.createElement("label"); field.className = "parameter-line";
      const title = document.createElement("span"); title.textContent = label;
      const input = document.createElement("input"); input.dataset.userTemplateEvent = type; input.value = rule.templates?.[type] ?? defaults[type];
      field.append(title, input); templates.append(field);
    }
    const remove = document.createElement("button"); remove.type = "button"; remove.className = "quiet user-template-card-remove"; remove.dataset.removeUserTemplate = userTemplateId; remove.textContent = "删除";
    remove.addEventListener("click", removeReadDanmakuUserTemplate);
    summary.append(label, remove);
    body.append(userId, templates);
    card.append(summary, body);
    return card;
  }));
}

async function refreshSoundOutputs() {
  try {
    const { devices = [] } = await window.zazale.nativeAudioDevices();
    const selection = audioOutputSelection({ devices, selectedId: state?.config?.audio?.outputDeviceId });
    renderSoundOutputDevices(selection);
    if (selection.fallbackMessage) {
      await window.zazale.save({ audio: { outputDeviceId: "default" } });
      window.zazale.keySoundStatus(selection.fallbackMessage);
    }
  } catch (error) {
    window.zazale.keySoundStatus(`无法读取 Windows 声音输出：${error instanceof Error ? error.message : String(error)}`);
    renderSoundOutputDevices(audioOutputSelection());
  }
}
function renderSoundOutputDevices({ options, selectedId }) {
  const select = $("globalSoundOutput");
  select.replaceChildren(...options.map(device => new Option(device.label, device.id)));
  select.value = selectedId;
  renderKeySoundOutputHint(select);
}
async function pickSoundOutput() {
  await refreshSoundOutputs();
}
function renderSoundOutputSelection(selected) {
  const select = $("globalSoundOutput");
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
  renderKeySoundOutputHint(select);
}
function renderKeySoundOutputHint(select) {
  const outputName = select?.selectedOptions?.[0]?.textContent || "系统默认输出";
  $("keySoundGlobalOutputHint").textContent = `声音输出跟随百宝箱顶部总输出：${outputName}`;
}
function vtsImpactPatch() {
  return {
    flinchRatio: Number($("vtsRatio").value) / 100,
    reverseX: $("vtsReverseX").checked,
    reverseY: $("vtsReverseY").checked,
    horizontalParameters: parameterNames($("vtsHorizontalParameters").value),
    verticalParameters: parameterNames($("vtsVerticalParameters").value)
  };
}
function parameterNames(value) { return value.split(",").map(name => name.trim()).filter(Boolean); }
function saveVtsImpact() { return window.zazale.save({ vts: { impact: vtsImpactPatch() } }); }
$("vtsRatio").oninput = () => { $("vtsRatioOut").textContent = `${$("vtsRatio").value}%`; return saveVtsImpact(); };
$("vtsReverseX").onchange = saveVtsImpact;
$("vtsReverseY").onchange = saveVtsImpact;
$("vtsHorizontalParameters").onchange = saveVtsImpact;
$("vtsVerticalParameters").onchange = saveVtsImpact;
$("openConfigurationFolder").onclick = async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try { await window.zazale.openConfigurationFolder(); }
  catch (error) { configurationPresetNotice('打开配置文件夹失败：' + (error.message || error), true); }
  finally { button.disabled = false; }
};
window.zazale.onState(render);
void ensureDanmakuEmbed().catch(() => {});
window.zazale.state().then(next => {
  render(next);
  // A window covered by another app can suspend animation frames. Startup
  // readiness follows the rendered DOM, independently of foreground focus.
  setTimeout(()=>{void window.zazale.startupReady?.();},0);
});
void refreshSoundOutputs();
async function refreshOnlineUsage() {
  const usage = await window.zazale.onlineUsage().catch(()=>null);
  $("onlineUsage").dataset.usage = JSON.stringify(usage || {});
  renderOnlineUsage();
}
function renderOnlineUsage() {
  const usage = JSON.parse($("onlineUsage").dataset.usage || "{}");
  const online = usage.online;
  const badge=$("onlineUsage"), available=Number.isFinite(online);
  const status=available?String(online):"offline";
  if (badge.dataset.count !== status) {
    badge.dataset.count=status;
    if (available) {
      const value=document.createElement("strong");
      value.textContent=online.toLocaleString("zh-CN");
      badge.replaceChildren(value,"人在线");
    } else badge.textContent="在线统计未连接";
  }
  $("onlineUsage").title = usage.detail || usage.message || "百宝箱及旧版客户端在线人数";
}
void refreshOnlineUsage();
setInterval(() => void refreshOnlineUsage(), 10000);
async function refreshSponsorTicker() {
  let result;
  try { result = await window.zazale.sponsorMessages(); } catch {}
  if(result?.connected && Array.isArray(result.messages)){
    sponsorMessages=result.messages;sponsorMessagesReceived=true;
  }else if(!sponsorMessagesReceived && !sponsorMessages.length){sponsorMessages=defaultSponsorMessages;}
  sponsorMessageIndex = 0;
  renderSponsorTicker();
}
function renderSponsorTicker() {
  const ticker = $("toolboxSponsorTicker");
  const message = sponsorMessages[sponsorMessageIndex];
  ticker.hidden = !message;
  if (!message) return;
  $("toolboxSponsorName").textContent = `${message.name} ¥${Number(message.amount || 0).toFixed(2)}`;
  $("toolboxSponsorMessage").textContent = message.message;
  if(ticker.classList.contains("is-visible")) {
    const fade=ticker.getAnimations().find(animation=>animation.animationName==="sponsor-ticker-fade");
    if(fade){fade.currentTime=0;fade.play();}
  } else ticker.classList.add("is-visible");
}
function rotateSponsorTicker() {
  if (!sponsorMessages.length) return;
  if (sponsorMessages.length > 1) sponsorMessageIndex = (sponsorMessageIndex + 1) % sponsorMessages.length;
  renderSponsorTicker();
}
void refreshSponsorTicker();
setInterval(() => void refreshSponsorTicker(), 60000);
setInterval(rotateSponsorTicker, 8000);
document.querySelectorAll("[data-module]").forEach(button => {
  button.setAttribute("aria-controls", `${button.dataset.module}Workspace`);
  button.onclick = () => {
    studio.openModule(button.dataset.module);
  };
});
for (const button of document.querySelectorAll("[data-output-window-action]")) {
  button.onclick = async () => {
    const role = button.closest("[data-output-window-role]").dataset.outputWindowRole;
    const status = $("outputControlsStatus");
    status.textContent = "";
    try {
      const next = await window.zazale.outputWindow(role, button.dataset.outputWindowAction);
      if (next?.config) render(next);
    } catch (error) {
      status.textContent = `窗口操作失败：${error.message || error}`;
    }
  };
}
document.querySelectorAll("[data-output-module-switch]").forEach(input => {
  input.onchange = async event => {
    const module = event.currentTarget.dataset.outputModuleSwitch;
    if (!["vote-prison", "overtime", "gift-media", "gift-menu", "like-ranking", "statistics"].includes(module)) return window.zazale.setOutputModuleEnabled(module, event.currentTarget.checked);
    try {
      const next = await window.zazale.setOutputModuleEnabled(module, event.currentTarget.checked);
      if (next) render(next);
    } catch (error) {
      input.checked = state?.config?.outputModules?.enabled?.[module] === true;
      votePrisonNotice(`模块开关设置失败：${error.message || error}`, true);
    }
  };
});
let outputLayerPointer;
let outputLayerOrderPending = false;
const layerGroups = Object.fromEntries(OUTPUT_ROLES.map(role => [
  role, document.querySelector(`[data-output-layer-group="${role}"]`)
]));
const layerItems = [...$("moduleNav").querySelectorAll("[data-output-layer-item]")];
const layerByModule = new Map(layerItems.map(item => [item.dataset.outputLayerItem, item]));

function readOutputLayerOrder() {
  return Object.fromEntries(OUTPUT_ROLES.map(role => [role, [...layerGroups[role].children].map(item => item.dataset.outputLayerItem)]));
}

function applyOutputLayerOrder(order) {
  const current = readOutputLayerOrder();
  for (const role of OUTPUT_ROLES) {
    if (!Array.isArray(order[role]) || order[role].join("|") === current[role].join("|")) continue;
    for (const module of order[role]) {
      const item = layerByModule.get(module);
      if (item) layerGroups[role].append(item);
    }
  }
}

async function saveOutputLayerMove(item, role, beforeModule, focusHandle = false) {
  const order = readOutputLayerOrder();
  const nextOrder = moveOutputLayer(order, item.dataset.outputLayerItem, role, beforeModule);
  if (OUTPUT_ROLES.every(key => order[key].join("|") === nextOrder[key].join("|"))) return;
  const status = $("outputLayerNotice");
  status.textContent = "";
  outputLayerOrderPending = true;
  applyOutputLayerOrder(nextOrder);
  if (focusHandle) item.querySelector("[data-layer-drag-handle]").focus({ preventScroll: true });
  try {
    const next = await window.zazale.setOutputLayerOrder(nextOrder);
    outputLayerOrderPending = false;
    if (next?.config) render(next);
    else applyOutputLayerOrder(state?.config?.outputModules || nextOrder);
  } catch (error) {
    outputLayerOrderPending = false;
    applyOutputLayerOrder(state?.config?.outputModules || order);
    if (focusHandle) item.querySelector("[data-layer-drag-handle]").focus({ preventScroll: true });
    status.textContent = `图层顺序保存失败：${error.message || error}`;
  }
}

for (const handle of document.querySelectorAll("[data-layer-drag-handle]")) {
  const item = handle.closest("[data-output-layer-item]");
  handle.addEventListener("keydown", event => {
    if (outputLayerPointer || outputLayerOrderPending || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const role = item.parentElement.dataset.outputLayerGroup;
    if (event.key === "ArrowUp") {
      const previous = item.previousElementSibling;
      if (previous) void saveOutputLayerMove(item, role, previous.dataset.outputLayerItem, true);
      else if (role === "background") void saveOutputLayerMove(item, "foreground", undefined, true);
    } else {
      const next = item.nextElementSibling;
      if (next) void saveOutputLayerMove(item, role, next.nextElementSibling?.dataset.outputLayerItem, true);
      else if (role === "foreground") void saveOutputLayerMove(item, "background", layerGroups.background.firstElementChild?.dataset.outputLayerItem, true);
    }
  });
  handle.addEventListener("pointerdown", event => {
    if (event.button !== 0 || outputLayerPointer || outputLayerOrderPending) return;
    event.preventDefault();
    outputLayerPointer = { item, handle, pointerId: event.pointerId, startY: event.clientY, moved: false };
    handle.setPointerCapture(event.pointerId);
  });
}

function outputLayerDrop(drag, event) {
  const group = document.elementFromPoint(event.clientX, event.clientY)?.closest(".module-nav-group")
    ?.querySelector("[data-output-layer-group]");
  if (!group) return;
  const before = [...group.children].find(item => {
    if (item === drag.item) return false;
    const bounds = item.getBoundingClientRect();
    return event.clientY < bounds.top + bounds.height / 2;
  });
  return { group, before };
}

function clearLayerDropMarker(drag) {
  drag.drop?.before?.classList.remove("layer-drop-before");
  drag.drop?.group.classList.remove("layer-drop-at-end");
}

document.addEventListener("pointermove", event => {
  const drag = outputLayerPointer;
  if (drag?.pointerId !== event.pointerId || (!drag.moved && Math.abs(event.clientY - drag.startY) < 6)) return;
  drag.moved = true;
  drag.item.classList.add("is-layer-dragging");
  clearLayerDropMarker(drag);
  drag.drop = outputLayerDrop(drag, event);
  if (drag.drop?.before) drag.drop.before.classList.add("layer-drop-before");
  else drag.drop?.group.classList.add("layer-drop-at-end");
});

function finishOutputLayerDrag(event) {
  const drag = outputLayerPointer;
  if (drag?.pointerId !== event.pointerId) return;
  outputLayerPointer = undefined;
  if (drag.handle.hasPointerCapture(event.pointerId)) drag.handle.releasePointerCapture(event.pointerId);
  clearLayerDropMarker(drag);
  drag.item.classList.remove("is-layer-dragging");
  const drop = drag.moved && event.type === "pointerup" && outputLayerDrop(drag, event);
  if (drop) void saveOutputLayerMove(drag.item, drop.group.dataset.outputLayerGroup, drop.before?.dataset.outputLayerItem);
  else applyOutputLayerOrder(state?.config?.outputModules || {});
}

document.addEventListener("pointerup", finishOutputLayerDrag);
document.addEventListener("pointercancel", finishOutputLayerDrag);
document.addEventListener("lostpointercapture", finishOutputLayerDrag);

function syncDanmakuFrameHeight() {
  if (danmakuFrameHeightRaf) return;
  danmakuFrameHeightRaf = requestAnimationFrame(() => {
    danmakuFrameHeightRaf = 0;
    measureDanmakuFrameHeight();
  });
}

function measureDanmakuFrameHeight() {
  if (visibleModule !== "danmaku" || !danmakuEmbedReady) return;
  const frame = $("danmakuFrame");
  const documentRoot = frame.contentDocument?.documentElement;
  if (!documentRoot) return;
  if (!frame.offsetWidth) return;
  const height = Math.max(560, Math.ceil(frame.contentDocument.getElementById("root")?.getBoundingClientRect().height || documentRoot.scrollHeight));
  const nextHeight = `${height}px`;
  if (frame.style.height !== nextHeight) frame.style.height = nextHeight;
}

window.zazale.onDanmakuControlScale(scale => {
  $("danmakuFrame").style.zoom = String(Math.min(1.25, Math.max(.7, Number(scale) || 1)));
  syncDanmakuFrameHeight();
});

function configurationPresetNotice(message, error = false) {
  studio.notice(message, error);
  $("configurationPresetNotice").textContent = message;
  $("configurationPresetNotice").classList.toggle("error", error);
}

// Keep existing field handlers, but retain their promises so presets cannot overtake edits.
for (const control of document.querySelectorAll("input, select, textarea, #readDanmakuUserTemplates")) {
  for (const eventName of ["oninput", "onchange"]) {
    const handler = control[eventName];
    if (!handler) continue;
    control[eventName] = event => {
      if (event.isComposing || configurationComposing.size) return;
      const result = handler(event);
      if (!result?.then) return result;
      const operation = Promise.resolve(result).then(() => {
        configurationEditErrors.delete(control);
      }, error => {
        configurationEditErrors.set(control, error);
        configurationPresetNotice(`设置保存失败：${error.message || error}`, true);
      }).finally(() => configurationEditSaves.delete(operation));
      configurationEditSaves.add(operation);
      return operation;
    };
  }
}
function observeConfigurationComposition(targetDocument) {
  targetDocument.addEventListener("compositionstart", event => configurationComposing.add(event.target), true);
  targetDocument.addEventListener("compositionend", event => configurationComposing.delete(event.target), true);
}
observeConfigurationComposition(document);
$("danmakuFrame").addEventListener("load", () => {
  const frameDocument = $("danmakuFrame").contentDocument;
  if (frameDocument) observeConfigurationComposition(frameDocument);
  danmakuFrameResizeObserver?.disconnect();
  if (frameDocument?.body && typeof ResizeObserver !== "undefined") {
    danmakuFrameResizeObserver = new ResizeObserver(syncDanmakuFrameHeight);
    danmakuFrameResizeObserver.observe(frameDocument.body);
  }
  syncDanmakuFrameHeight();
});

async function flushConfigurationEdits() {
  const active = document.activeElement === $("danmakuFrame") ? $("danmakuFrame").contentDocument?.activeElement : document.activeElement;
  if (active?.matches("input, textarea, select, [contenteditable='true']")) {
    let changed = false;
    const onChange = () => { changed = true; };
    active.addEventListener("change", onChange);
    active.blur();
    active.removeEventListener("change", onChange);
    if (!changed) active.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const saves = await Promise.allSettled([
    votePrisonSaveQueue, uiCollapseSavePromise, keySoundSaveQueue,
    userTemplateSaveQueue.flush(), overtimeConsole.flush(), giftMediaConsole.flush(), giftMenuConsole.flush(), giftQueueConsole.flush(), likeRankingConsole.flush(), headRingConsole.flush(),
    backgroundMusicConsole.flush(), bonkRulesConsole.flush(),
    $("danmakuFrame").contentWindow?.guguFlushConfiguration?.()
  ]);
  while (configurationEditSaves.size) await Promise.all([...configurationEditSaves]);
  const failed = saves.find(result => result.status === "rejected");
  if (failed) throw failed.reason;
  if (uiCollapseSaveError) throw uiCollapseSaveError;
  if (keySoundSaveErrors.size) throw keySoundSaveErrors.values().next().value.error;
  if (votePrisonSaveErrors.size) throw new Error("请先修正或重新保存未成功的投票设置。");
  if (configurationEditErrors.size) throw configurationEditErrors.values().next().value;
}

window.guguFlushConfiguration = flushConfigurationEdits;

async function runConfigurationPreset(button, action) {
  if (configurationPresetPending || button.disabled) return;
  if (configurationComposing.size || votePrisonComposing.size) {
    configurationPresetNotice("请先完成输入法输入，再操作配置方案。", true);
    return;
  }
  configurationPresetPending = true;
  updateGiftSyncButton();
  renderWindowLayouts(state?.config?.configurationPresets, state?.config?.windowLayouts);
  const regions = [...document.querySelectorAll("main > :not(#windowLayoutsControl), #moduleNav, .output-window-actions, .output-browser-sources")].map(element => [element, element.inert]);
  const transfer = action === "import" || action === "export";
  const verb = { save: "保存", apply: "应用", import: "导入", export: "导出" }[action];
  try {
    configurationPresetNotice(`正在${verb}配置${transfer ? "" : "方案"}…`);
    const edits = flushConfigurationEdits();
    for (const [element] of regions) element.inert = true;
    await edits;
    if (transfer) {
      const result = action === "import"
        ? await window.zazale.importConfiguration()
        : await window.zazale.exportConfiguration();
      if (result.canceled) {
        configurationPresetNotice(`已取消${verb}配置。`);
        return;
      }
      if (action === "import" && result.state) render(result.state);
      configurationPresetNotice(`配置已${verb}：${result.filePath}`);
      return;
    }
    const next = action === "save"
      ? await window.zazale.saveWindowLayout(button.dataset.windowLayoutSave)
      : await window.zazale.applyWindowLayout(button.dataset.windowLayoutUse);
    if (next) render(next);
    configurationPresetNotice(action === "save" ? "配置方案已保存。" : "配置方案已应用。");
  } catch (error) {
    configurationPresetNotice(`配置${transfer ? "" : "方案"}${verb}失败：${error.message || error}`, true);
  } finally {
    for (const [element, inert] of regions) element.inert = inert;
    configurationPresetPending = false;
    updateGiftSyncButton();
    renderWindowLayouts(state?.config?.configurationPresets, state?.config?.windowLayouts);
  }
}

function renderWindowLayouts(presets = {}, layouts = {}) {
  for (const status of document.querySelectorAll("[data-window-layout-status]")) {
    const key = status.dataset.windowLayoutStatus;
    const slot = status.closest(".window-layout-quick");
    const name = state?.config?.configurationPresetNames?.[key] || (key === "landscape" ? "配置一" : "配置二");
    slot.querySelector("h3").textContent = name;
    slot.setAttribute("aria-label", name);
    const saved = Boolean(presets?.[key]?.config);
    const legacy = Boolean(layouts?.[key]);
    status.textContent = saved ? "已保存" : legacy ? "旧布局" : "尚未保存";
    status.title = saved ? `保存时间：${presets[key].savedAt || "未知"}` : legacy ? "仅保存布局；重新保存可升级为完整配置" : "尚未保存配置方案";
    const renameButton = slot.querySelector("[data-preset-rename]");
    renameButton.disabled = configurationPresetPending;
    renameButton.setAttribute("aria-label", `重命名${name}`);
    const useButton = document.querySelector(`[data-window-layout-use="${status.dataset.windowLayoutStatus}"]`);
    if (useButton) {
      useButton.disabled = configurationPresetPending || (!saved && !legacy);
      useButton.title = `应用${name}`;
      useButton.setAttribute("aria-label", `应用${name}`);
    }
    const saveButton = document.querySelector(`[data-window-layout-save="${key}"]`);
    if (saveButton) {
      saveButton.disabled = configurationPresetPending;
      saveButton.title = `保存当前全部设置到${name}`;
      saveButton.setAttribute("aria-label", `保存${name}`);
    }
  }
  for (const button of document.querySelectorAll("[data-configuration-transfer]")) button.disabled = configurationPresetPending;
  $("windowLayoutsControl").setAttribute("aria-busy", String(configurationPresetPending));
}

for (const slot of document.querySelectorAll(".window-layout-quick")) {
  const renameButton = slot.querySelector("[data-preset-rename]");
  const editName = () => {
    if (!state?.config || configurationPresetPending || configurationNameSavePending) return;
    const existing = slot.querySelector("[data-preset-name-editor]");
    if (existing) { existing.focus(); return; }
    const key = slot.querySelector("[data-window-layout-save]").dataset.windowLayoutSave;
    const heading = slot.querySelector("h3");
    const editor = document.createElement("input");
    editor.dataset.presetNameEditor = key;
    editor.maxLength = 40;
    editor.value = heading.textContent;
    editor.setAttribute("aria-label", "配置方案名称");
    heading.hidden = true;
    heading.after(editor);
    let finished = false;
    const restoreHeading = restoreFocus => {
      heading.hidden = false;
      editor.remove();
      if (restoreFocus && document.activeElement === document.body) renameButton.focus();
    };
    const finish = async (save, restoreFocus = false) => {
      if (finished) return;
      finished = true;
      if (!save) { restoreHeading(restoreFocus); return; }
      configurationNameSavePending = true;
      editor.disabled = true;
      const name = editor.value.trim() || (key === "landscape" ? "配置一" : "配置二");
      const operation = window.zazale.save({ configurationPresetNames: { ...state.config.configurationPresetNames, [key]: name } })
        .then(next => { if (next) render(next); configurationEditErrors.delete(slot); configurationPresetNotice("配置名称已保存。"); })
        .catch(error => { configurationEditErrors.set(slot, error); configurationPresetNotice(`名称保存失败：${error.message || error}`, true); })
        .finally(() => {
          restoreHeading(restoreFocus);
          configurationNameSavePending = false;
          configurationEditSaves.delete(operation);
        });
      configurationEditSaves.add(operation);
      await operation;
    };
    editor.onblur = () => void finish(true);
    editor.onkeydown = event => {
      if (event.isComposing || configurationComposing.size) return;
      if (event.key === "Enter" || event.key === "Escape") { event.preventDefault(); void finish(event.key === "Enter", true); }
    };
    editor.focus(); editor.select();
  };
  renameButton.onclick = editName;
  slot.oncontextmenu = event => {
    event.preventDefault();
    editName();
  };
}

function renderOutputWindowControls() {
  if (!outputSizeDraft && !outputResizePromise) {
    $("outputWidth").value = state.config.windows?.stage?.width ?? 1280;
    $("outputHeight").value = state.config.windows?.stage?.height ?? 720;
  }
  for (const button of document.querySelectorAll("[data-output-window-action]")) {
    const role = button.closest("[data-output-window-role]").dataset.outputWindowRole;
    const win = state.outputWindows?.[role] || {};
    const action = button.dataset.outputWindowAction;
    const active = Boolean(action === "toggle" ? win.visible : action === "move" ? win.danmakuMoveMode : win.mouseThrough);
    const description = action === "toggle"
      ? active ? "隐藏窗口" : "显示窗口"
      : action === "move" ? active ? "结束位置调整" : "调整内容位置"
      : active ? "关闭鼠标穿透" : "鼠标穿透";
    if (action === "toggle") button.lastElementChild.textContent = description;
    button.title = description;
    button.setAttribute("aria-label", `${role === "background" ? "背景" : "前景"}：${description}`);
    button.setAttribute("aria-pressed", String(active));
    button.classList.toggle("is-active", active);
  }
}

function renderOutputModuleControls(outputModules = {}) {
  if (!outputLayerOrderPending && !outputLayerPointer) applyOutputLayerOrder(outputModules);
  const enabled = outputModules.enabled || {};
  for (const input of document.querySelectorAll("[data-output-module-switch]")) {
    const module = input.dataset.outputModuleSwitch;
    const nextChecked = ["vote-prison", "overtime", "gift-media", "gift-menu", "like-ranking", "gift-queue", "statistics"].includes(module) ? enabled[module] === true : enabled[module] !== false;
    if (input.checked !== nextChecked) input.checked = nextChecked;
  }
}

async function renderKeySoundFileVolumes(binding,config){
 const host=$('keySoundFileVolumes'),signature=JSON.stringify([binding.id,binding.source,config.fileVolumes]);
 if(host.dataset.signature===signature)return;host.dataset.signature=signature;const request=++keySoundFilesRequest;
 try{
 const files=binding.source.mode==='file'?[binding.source.path]:await window.zazale.keySoundFiles(binding.id);
 if(request!==keySoundFilesRequest||keySoundSelectedId!==binding.id)return;
 host.replaceChildren(...files.map(path=>{
   const key=String(path).trim().replaceAll('\\','/').toLowerCase(),value=config.fileVolumes?.[key]??100;
   const label=document.createElement('label');label.className='range-line';label.title=path;
   const text=document.createElement('span');text.textContent=String(path).split(/[\\/]/).at(-1)+' ';const out=document.createElement('output');out.textContent=value+'%';text.append(out);
   const input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.step='1';input.value=value;input.dataset.audioFile=path;
   input.oninput=()=>{out.textContent=input.value+'%';};
   input.onchange=()=>{const volume=Number(input.value);return queueKeySoundSave('file-volume:'+key,'keySoundFileVolumeHint',async()=>{const next=await window.zazale.keySoundFileVolume({id:binding.id,path,volume});render(next);});};
   label.append(text,input);return label;
 }));
 if(!files.length)host.textContent='文件夹中没有支持的音频文件';
 }catch(error){$('keySoundFileVolumeHint').textContent='读取失败：'+(error.message||error);host.dataset.signature='';}
}

const releaseButton=document.querySelector('.brand h1 span');
const releaseLabel=releaseButton.textContent;
function renderRelease(status){
  releaseButton.title=status.text;
  releaseButton.textContent=status.version?'↑ '+status.version:releaseLabel;
  releaseButton.style.color=status.version?'var(--accent,#f28a2e)':'';
}
releaseButton.setAttribute('role','button');releaseButton.tabIndex=0;releaseButton.style.cursor='pointer';
releaseButton.title='检查更新';releaseButton.setAttribute('aria-label','检查软件更新');
window.zazale.onRelease(renderRelease);
releaseButton.onclick=async()=>{
  try{const value=await window.zazale.checkRelease();renderRelease(value);if(!value.version)window.alert(value.text);}
  catch(error){configurationPresetNotice(error.message,true);}
};
releaseButton.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();releaseButton.click();}};
