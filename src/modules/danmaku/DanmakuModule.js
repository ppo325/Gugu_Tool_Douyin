import { BrowserWindow, ipcMain } from "electron";
import { readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { BrowserCaptureServer } from "./legacy/dist/main/capture/browserCaptureServer.js";
import { GiftIconLibrary } from "./legacy/dist/main/capture/giftIconLibrary.js";
import { loadConfig as loadLegacyConfig } from "./legacy/dist/main/config/configStore.js";
import { defaultConfig as defaultLegacyConfig } from "./legacy/dist/shared/defaultConfig.js";
import { registerIpc } from "./legacy/dist/main/ipc/registerIpc.js";
import { CaptureProxy } from "./CaptureProxy.js";
import { legacyEmbedCss } from "./embedAssets.js";
import { createDanmakuControlDocument } from "./controlDocument.js";
import { createDanmakuConfigStore } from "./danmakuConfigStore.js";

export class DanmakuModule {
  constructor({ liveHub, login, loginStatus, sourceDirectory, getToolboxConfig, saveToolboxConfig }) {
    this.liveHub = liveHub;
    this.login = login;
    this.loginStatus = loginStatus;
    this.getToolboxConfig = getToolboxConfig;
    this.sourceDirectory = sourceDirectory;
    this.configStore = createDanmakuConfigStore({ getToolboxConfig, saveToolboxConfig, migrateLegacy: loadLegacyConfig, defaultLegacyConfig });
    this.controlContents = null;
    this.donateWindow = null;
    this.capture = null;
    this.browserCapture = null;
    this.initialized = false;
  }

  controlDocument() {
    const rendererDirectory = join(this.sourceDirectory, "modules", "danmaku", "legacy", "dist", "renderer");
    return createDanmakuControlDocument({
      legacyHtml: readFileSync(join(rendererDirectory, "index.html"), "utf8").replace("<html", "<html data-control-skin"),
      rendererUrl: pathToFileURL(`${rendererDirectory}${sep}`).toString(),
      css: legacyEmbedCss + "\n" + readFileSync(join(this.sourceDirectory, "renderer", "controlStyles.css"), "utf8")
    });
  }

  ensureBrowserCapture() {
    if (!this.browserCapture) {
      this.browserCapture = new BrowserCaptureServer(this.configStore.load(), join(this.sourceDirectory, "modules", "danmaku", "legacy", "dist", "renderer"), 0);
    }
    return this.browserCapture;
  }

  async browserOverlayUrl() {
    this.initialize();
    const browserCapture = this.ensureBrowserCapture();
    return (await browserCapture.waitUntilStarted()).url;
  }


  setControlContents(webContents) {
    this.controlContents = webContents;
  }

  initialize() {
    if (this.initialized) return;
    this.initialized = true;
    this.capture = new CaptureProxy(this.liveHub);
    const controlWindow = () => {
      const contents = this.controlContents;
      return contents ? {
        isDestroyed: () => contents.isDestroyed(),
        webContents: {
          send: contents.send.bind(contents),
          setZoomFactor: scale => contents.send("danmaku:control-scale", scale)
        }
      } : undefined;
    };
    this.runtime = registerIpc({
      capture: this.capture,
      configStore: this.configStore,
      browserCapture: this.ensureBrowserCapture(),
      giftIconLibrary: new GiftIconLibrary(),
      getControlWindow: controlWindow,
      getOverlayWindow: () => undefined,
      getThemeStudioWindow: () => undefined,
      openThemeStudioWindow: () => undefined,
      openDonateWindow: () => this.openDonateWindow()
    });
    ipcMain.removeHandler("capture:start");
    ipcMain.handle("capture:start", () => this.capture.getStatus());
    ipcMain.removeHandler("capture:stop");
    ipcMain.handle("capture:stop", () => this.capture.getStatus());
    ipcMain.removeHandler("douyin:login");
    ipcMain.handle("douyin:login", () => this.login());
    ipcMain.removeHandler("douyin:login-status");
    ipcMain.handle("douyin:login-status", () => this.loginStatus());
  }

  openDonateWindow() {
    if (this.donateWindow && !this.donateWindow.isDestroyed()) {
      if (this.donateWindow.isMinimized()) this.donateWindow.restore();
      this.donateWindow.show();
      this.donateWindow.focus();
      return this.donateWindow;
    }
    const legacyRoot = join(this.sourceDirectory, "modules", "danmaku", "legacy", "dist");
    this.donateWindow = new BrowserWindow({
      title: "投喂留言 · 咕咕の百宝箱",
      width: 780,
      height: 880,
      minWidth: 680,
      minHeight: 560,
      backgroundColor: "#090d14",
      icon: join(this.sourceDirectory, "assets", "Oni_Soup.ico"),
      webPreferences: {
        preload: join(legacyRoot, "preload.cjs"),
        contextIsolation: true,
        sandbox: false
      }
    });
    void this.donateWindow.loadFile(join(legacyRoot, "renderer", "index.html"), { query: { view: "donate" } });
    this.donateWindow.on("closed", () => { this.donateWindow = null; });
    return this.donateWindow;
  }

  applyConfiguration(config) {
    this.initialize();
    return this.runtime.applyConfig(config);
  }

  dispose() {
    this.capture?.dispose();
    this.donateWindow?.close();
    this.donateWindow = null;
    this.controlContents = null;
    this.browserCapture?.browserSources.dispose();
    this.browserCapture?.server?.close();
    this.browserCapture = null;
  }
}

