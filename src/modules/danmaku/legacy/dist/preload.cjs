"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/preload.ts
var preload_exports = {};
module.exports = __toCommonJS(preload_exports);
var import_electron = require("electron");
var api = {
  getConfig: () => import_electron.ipcRenderer.invoke("config:get"),
  saveConfig: (config) => import_electron.ipcRenderer.invoke("config:save", config),
  startCapture: () => import_electron.ipcRenderer.invoke("capture:start"),
  stopCapture: () => import_electron.ipcRenderer.invoke("capture:stop"),
  getCaptureStatus: () => import_electron.ipcRenderer.invoke("capture:status"),
  retryExtraInfoCapture: () => import_electron.ipcRenderer.invoke("capture:retry-extra-info"),
  openDouyinLogin: () => import_electron.ipcRenderer.invoke("douyin:login"),
  getDouyinLoginStatus: () => import_electron.ipcRenderer.invoke("douyin:login-status"),
  showOverlay: (visible) => import_electron.ipcRenderer.invoke("overlay:show", visible),
  setMouseIgnore: (mouseIgnore) => import_electron.ipcRenderer.invoke("overlay:mouse-ignore", mouseIgnore),
  beginOverlayDrag: () => import_electron.ipcRenderer.send("overlay:drag-start"),
  moveOverlayDrag: () => import_electron.ipcRenderer.send("overlay:drag-move"),
  endOverlayDrag: () => import_electron.ipcRenderer.send("overlay:drag-end"),
  clearDanmaku: () => import_electron.ipcRenderer.invoke("overlay:clear-messages"),
  getBrowserCaptureUrl: () => import_electron.ipcRenderer.invoke("browser-capture:url"),
  getBrowserCaptureStatus: () => import_electron.ipcRenderer.invoke("browser-capture:status"),
  getOnlineUsageStatus: () => import_electron.ipcRenderer.invoke("online-usage:status"),
  getSponsorMessages: (force = false) => import_electron.ipcRenderer.invoke("sponsor-messages:status", force),
  checkForUpdates: (force = false) => import_electron.ipcRenderer.invoke("updates:check", force),
  downloadUpdate: (downloadUrl, version) => import_electron.ipcRenderer.invoke("updates:download", downloadUrl, version),
  openThemeStudio: () => import_electron.ipcRenderer.invoke("theme-studio:open"),
  openDonateWindow: () => import_electron.ipcRenderer.invoke("donate:open"),
  listFonts: () => import_electron.ipcRenderer.invoke("fonts:list"),
  uploadThemeAsset: (upload) => import_electron.ipcRenderer.invoke("theme:asset-upload", upload),
  removeThemeAsset: (themeId, fileName) => import_electron.ipcRenderer.invoke("theme:asset-remove", themeId, fileName),
  removeThemeFiles: (themeId) => import_electron.ipcRenderer.invoke("theme:remove-files", themeId),
  importTheme: () => import_electron.ipcRenderer.invoke("theme:import"),
  exportTheme: (theme) => import_electron.ipcRenderer.invoke("theme:export", theme),
  duplicateTheme: (theme) => import_electron.ipcRenderer.invoke("theme:duplicate", theme),
  onLiveMessage: (callback) => {
    const listener = (_event, message) => callback(message);
    import_electron.ipcRenderer.on("live:message", listener);
    return () => import_electron.ipcRenderer.off("live:message", listener);
  },
  onConfigChanged: (callback) => {
    const listener = (_event, config) => callback(config);
    import_electron.ipcRenderer.on("config:changed", listener);
    return () => import_electron.ipcRenderer.off("config:changed", listener);
  },
  onCaptureStatus: (callback) => {
    const listener = (_event, status) => callback(status);
    import_electron.ipcRenderer.on("capture:status", listener);
    return () => import_electron.ipcRenderer.off("capture:status", listener);
  },
  onClearDanmaku: (callback) => {
    const listener = () => callback();
    import_electron.ipcRenderer.on("overlay:clear-messages", listener);
    return () => import_electron.ipcRenderer.off("overlay:clear-messages", listener);
  }
};
import_electron.contextBridge.exposeInMainWorld("gugu", api);
