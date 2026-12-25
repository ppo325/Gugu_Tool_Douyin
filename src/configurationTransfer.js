import { repairFactoryGiftMenu, validateGiftMenuConfig } from './giftMenu/giftMenuConfig.js';
import { open, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { normalizeConfig } from "./config.js";
import { configurationPresetVersion, isCompleteConfiguration } from "./configurationPresets.js";
import { validateOvertimeConfig } from "./overtime/overtimeConfig.js";

const FORMAT = "gugu-toolbox-configuration";
const MAX_BYTES = 16 * 1024 * 1024;
const secrets = new Set(["token", "cookie", "cookies", "password", "sessionid", "sid_tt", "access_token", "refresh_token", "authorization", "credential", "credentials", "login_token", "login_cookie", "douyinlogin", "douyincookie", "browsercookie", "browsersession"]);
const slots = ["landscape", "portrait"];
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const rectangle = value => object(value) && ["x", "y", "width", "height"].every(key => Number.isFinite(value[key])) && value.width > 0 && value.height > 0;
function isSecretKey(key) {
  const normalized = String(key).replace(/[\s_-]/g, "").toLowerCase();
  return secrets.has(String(key).toLowerCase()) || secrets.has(normalized)
    || /(cookie|token|password|credential|authorization|secret)/i.test(String(key))
    || /douyin.*login|login.*douyin/i.test(String(key));
}

function validateLayout(layout) {
  if (layout === null || layout === undefined) return;
  const modules = layout.outputModules;
  const layerLists = Array.isArray(modules?.order) ? [modules.order] : [modules?.foreground,modules?.background];
  if (!object(layout) || !rectangle(layout.stage)
    || (layout.danmakuStage !== undefined && !rectangle(layout.danmakuStage))
    || (layout.target !== undefined && (!object(layout.target) || !Array.isArray(layout.target.points) || layout.target.points.length < 3 || !layout.target.points.every(point => object(point) && Number.isFinite(point.x) && Number.isFinite(point.y))))
    || (modules !== undefined && (!object(modules) || !layerLists.every(list => Array.isArray(list) && list.every(key => typeof key === "string")) || !object(modules.enabled) || !Object.values(modules.enabled).every(value => typeof value === "boolean")))) {
    throw new Error("旧布局方案格式错误。");
  }
}

function clean(value, depth = 0) {
  if (depth > 64) throw new Error("配置嵌套层级过深。");
  if (Array.isArray(value)) return value.map(item => clean(item, depth + 1));
  if (!object(value)) return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (["__proto__", "prototype", "constructor"].includes(key)) throw new Error("配置包含危险字段。");
    if (!isSecretKey(key)) result[key] = clean(item, depth + 1);
  }
  return result;
}

function validateConfiguration(config) {
  if (!isCompleteConfiguration(config)) throw new Error("当前配置文件不完整或格式错误。");
  if (config.overtime !== undefined) validateOvertimeConfig(config.overtime);
  if(config.giftMenu!==undefined)validateGiftMenuConfig(config.giftMenu);
  if (!object(config.configurationPresets) || !object(config.windowLayouts)) throw new Error("配置方案数据不完整。");
  for (const key of slots) {
    const layout = config.windowLayouts[key];
    validateLayout(layout);
    const slot = config.configurationPresets[key];
    if (slot === null) continue;
    if (!object(slot) || ![1, configurationPresetVersion].includes(slot.version) || !isCompleteConfiguration(slot.config, { preset: true })) throw new Error(`配置${key === "landscape" ? "一" : "二"}方案不完整或版本不支持。`);
    if (slot.config.overtime !== undefined) validateOvertimeConfig(slot.config.overtime);
    if (slot.config.giftMenu !== undefined) validateGiftMenuConfig(slot.version === 1 ? repairFactoryGiftMenu(slot.config.giftMenu) : slot.config.giftMenu);
  }
  return config;
}

export function serializeConfiguration(config, appVersion) {
  const settings = clean(config);
  validateConfiguration(settings);
  const text = JSON.stringify({ format: FORMAT, version: 1, appVersion, exportedAt: new Date().toISOString(), config: settings }, null, 2) + "\n";
  if (Buffer.byteLength(text) > MAX_BYTES) throw new Error("配置文件大小不能超过16MiB。");
  return text;
}

export function deserializeConfiguration(text, localConfig) {
  if (typeof text !== "string" || Buffer.byteLength(text) > MAX_BYTES) throw new Error("配置文件大小不能超过16MiB。");
  let file;
  try { file = JSON.parse(text.replace(/^\uFEFF/, "")); }
  catch { throw new Error("无法解析配置JSON文件。"); }
  if (!object(file) || file.format !== FORMAT) throw new Error("这不是百宝箱导出的配置文件。");
  if (file.version !== 1) throw new Error("不支持此配置文件版本，请使用兼容版本导入。");
  const config = normalizeConfig(validateConfiguration(clean(file.config)));
  // Authorization belongs to an endpoint. Never send local credentials to an
  // address supplied by an imported file; keep the current local connection.
  if (localConfig?.vts?.url) config.vts.url = localConfig.vts.url;
  config.vts.token = localConfig?.vts?.token || "";
  return config;
}

// Native dialogs own all paths; callers never expose arbitrary-path IPC.
export function createConfigurationTransfer({ dialog, getConfig, applyConfig, appVersion }) {
  const filters = [{ name: "百宝箱配置", extensions: ["json"] }];
  return {
    async exportConfig() {
      const choice = await dialog.showSaveDialog({ title: "导出全部配置", defaultPath: `咕咕の百宝箱-${appVersion}-配置.json`, filters });
      if (choice.canceled || !choice.filePath) return { canceled: true };
      const text = serializeConfiguration(getConfig(), appVersion);
      const temporary = `${choice.filePath}.${randomUUID()}.tmp`;
      try {
        await writeFile(temporary, text, { encoding: "utf8", flag: "wx", mode: 0o600 });
        await rename(temporary, choice.filePath);
      } finally { await rm(temporary, { force: true }); }
      return { canceled: false, filePath: choice.filePath };
    },
    async importConfig() {
      const choice = await dialog.showOpenDialog({ title: "导入全部配置", properties: ["openFile"], filters });
      if (choice.canceled || !choice.filePaths?.length) return { canceled: true };
      const filePath = choice.filePaths[0];
      const file = await open(filePath, "r");
      let text;
      try {
        const stat = await file.stat();
        if (!stat.isFile() || stat.size > MAX_BYTES) throw new Error("配置必须为不超过16MiB的单个文件。");
        text = await file.readFile("utf8");
      } finally { await file.close(); }
      deserializeConfiguration(text, getConfig());
      const answer = await dialog.showMessageBox({ type: "warning", title: "确认导入配置", message: "将覆盖当前全部设置及配置一、配置二，是否继续？", detail: "本机登录、当前VTS地址和授权保留；当前播放会停止，直播间不会自动切换。素材文件与字体需在本机存在。", buttons: ["导入并应用", "取消"], defaultId: 1, cancelId: 1, noLink: true });
      if (answer.response !== 0) return { canceled: true };
      const state = await applyConfig(deserializeConfiguration(text, getConfig()));
      return { canceled: false, filePath, state };
    }
  };
}
