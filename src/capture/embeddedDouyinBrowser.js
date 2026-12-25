import { BrowserWindow } from "electron";
import { partitionName, userAgent, getDouyinSession } from "./douyinPageSession.js";
import { installDouyinNavigationGuard, isHttpUrl } from "./douyinNavigation.js";
import { douyinLoginFocusScript } from "./douyinLoginFocus.js";

export class EmbeddedDouyinBrowser {
  constructor({ BrowserWindowClass = BrowserWindow, sessionFactory = getDouyinSession, onClose } = {}) {
    this.BrowserWindowClass = BrowserWindowClass;
    this.sessionFactory = sessionFactory;
    this.window = undefined;
    this.browserSession = undefined;
    this.currentUrl = "";
    this.lastError = undefined;
    this.onClose = onClose;
    this.childWindows = new Set();
  }

  ensureWindow() {
    if (this.window && !this.window.isDestroyed()) return this.window;
    this.browserSession ??= this.sessionFactory(partitionName);
    this.window = new this.BrowserWindowClass({
      show: false,
      width: 480,
      height: 720,
      title: "扫码登录 - 抖音",
      parent: this.parentWindow && !this.parentWindow.isDestroyed() ? this.parentWindow : undefined,
      autoHideMenuBar: true,
      webPreferences: {
        session: this.browserSession,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: false,
        backgroundThrottling: false
      }
    });
    this.window.webContents.setUserAgent(userAgent);
    this.window.webContents.setAudioMuted?.(true);
    installDouyinNavigationGuard(this.window.webContents, {onChildWindow: child => {
      this.childWindows.add(child);
      child.once('closed', () => this.childWindows.delete(child));
    }});
    const loginWindow = this.window;
    loginWindow.webContents.on("did-finish-load", () => {
      if (loginWindow.isDestroyed()) return;
      loginWindow.webContents.setAudioMuted?.(true);
      void loginWindow.webContents.executeJavaScript(douyinLoginFocusScript).catch(() => {});
    });
    this.window.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL) => {
      this.lastError = new Error(`抖音页面加载失败（${errorCode}：${errorDescription}）：${validatedURL}`);
    });
    this.window.webContents.on("render-process-gone", (_event, details) => {
      this.lastError = new Error(`内置抖音浏览器渲染进程退出：${details.reason}`);
    });
    this.window.on("closed", () => {
      if (this.window === loginWindow) {
        this.window = undefined;
        this.currentUrl = "";
        this.onClose?.();
      }
    });
    return this.window;
  }

  async load(url, { show = false, focus = false, reload = false } = {}) {
    if (!isHttpUrl(url)) throw new Error("登录窗口仅允许打开 HTTP/HTTPS 网页");
    const window = this.ensureWindow();
    const samePage = this.currentUrl === url && window.webContents.getURL() === url;
    this.lastError = undefined;
    if (!samePage || reload) await window.loadURL(url);
    this.currentUrl = url;
    if (show) {
      if (window.isMinimized()) window.restore();
      window.show();
      if (focus) window.focus();
    } else {
      window.hide();
    }
    return url;
  }

  fetch(url, options) {
    this.browserSession ??= this.sessionFactory(partitionName);
    return this.browserSession.fetch(url, options);
  }

  async getCookies() {
    this.browserSession ??= this.sessionFactory(partitionName);
    return this.browserSession.cookies.get({ domain: ".douyin.com" });
  }

  async clearStorage() {
    this.browserSession ??= this.sessionFactory(partitionName);
    await this.browserSession.clearStorageData();
    await this.browserSession.clearCache?.();
  }

  hasWindow() {
    return Boolean(this.window && !this.window.isDestroyed());
  }

  close(force = false) {
    for (const child of this.childWindows) if (!child.isDestroyed()) force ? child.destroy() : child.close();
    this.childWindows.clear();
    if (this.window && !this.window.isDestroyed()) force ? this.window.destroy() : this.window.close();
    this.window = undefined;
    this.currentUrl = "";
  }
}

export { partitionName, userAgent };

