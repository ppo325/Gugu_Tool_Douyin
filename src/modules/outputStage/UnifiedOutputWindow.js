import { normalizeDanmakuRect } from "../../shared/danmakuRectBounds.js";

const OUTPUT_WINDOW_TITLE = "插件展示";

export class UnifiedOutputWindow {
  constructor({ createWindow, stageUrl, borderUrl, connected = false, title = OUTPUT_WINDOW_TITLE, contentFrame = 'merged', icon, preload, screen, windowBounds, danmakuPosition, danmakuRect, targetPoints = [], mouseThrough = false, onStateChange = () => {}, onBoundsChange = () => {}, onDanmakuPositionChange = () => {}, onDanmakuRectChange = () => {}, onTargetChange = () => {} }) {
    this.createWindow = createWindow;
    this.stageUrl = stageUrl;
    this.borderUrl = borderUrl;
    this.connected = Boolean(connected);
    this.icon = icon;
    this.preload = preload;
    this.title = title;
    this.contentFrame = contentFrame;
    this.screen = screen;
    this.windowBounds = windowBounds;
    this.danmakuRect = normalizeDanmakuRect(danmakuRect ?? danmakuPosition, windowBounds);
    this.targetPoints = normalizeTargetPoints(targetPoints);
    this.mouseThrough = Boolean(mouseThrough);
    this.danmakuMoveMode = false;
    this.onStateChange = onStateChange;
    this.onBoundsChange = onBoundsChange;
    this.onDanmakuPositionChange = onDanmakuPositionChange;
    this.onDanmakuRectChange = onDanmakuRectChange;
    this.onTargetChange = onTargetChange;
    this.window = null;
    this.borderWindow = null;
    this.drag = null;
    this.dragTimer = null;
    this.documentReady = false;
    this.contentReady = false;
    this.stageReady = false;
    this.showRequested = false;
    this.borderReady = false;
    this.disposing = false;
  }

  state() {
    const nativeVisible = Boolean(this.window && !this.window.isDestroyed() && this.window.isVisible());
    return { visible: this.showRequested, nativeVisible, mouseThrough: this.mouseThrough, danmakuMoveMode: this.danmakuMoveMode };
  }
  getBounds() { return this.window && !this.window.isDestroyed() ? this.window.getBounds() : this.windowBounds; }
  setSize(width, height) {
    if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 640 || height < 360 || width > 8192 || height > 8192) {
      throw new Error("请输入整数像素：宽度 640–8192，高度 360–8192");
    }
    if (!this.applyBounds({ ...this.getBounds(), width, height })) throw new Error("输出窗口尚未就绪");
    return this.getBounds();
  }
  applyBounds(bounds) {
    if (!isWindowBounds(bounds)) return false;
    this.windowBounds = { ...bounds };
    if (this.window && !this.window.isDestroyed()) this.window.setBounds(this.windowBounds);
    this.syncBorderBounds();
    this.onBoundsChange(this.windowBounds);
    return true;
  }

  create({ showOnReady = true } = {}) {
    if (this.window && !this.window.isDestroyed()) {
      return this.window;
    }
    this.showOnReady = Boolean(showOnReady);
    this.showRequested = this.showOnReady;
    this.documentReady = false;
    this.contentReady = false;
    this.stageReady = false;
    const output = this.createWindow({
      width: 1280, height: 720, minWidth: 640, minHeight: 360, ...(this.windowBounds || {}),
      title: this.title, icon: this.icon, backgroundColor: "#00000000", autoHideMenuBar: true,
      frame: false, transparent: true, hasShadow: false, alwaysOnTop: true, show: false,
      webPreferences: { preload: this.preload, contextIsolation: true, sandbox: false, nodeIntegration: false, zoomFactor: 1, backgroundThrottling: false }
    });
    this.window = output;
    this.createBorderWindow();
    output.setMenuBarVisibility(false);
    output.setAlwaysOnTop(true, "screen-saver");
    output.on("closed", () => {
      this.closeBorderWindow();
      this.endWindowDrag(output);
      this.documentReady = false;
      this.contentReady = false;
      this.stageReady = false;
      this.showRequested = false;
      if (this.window === output) this.window = null;
      this.onStateChange(this.state());
    });
    output.on("show", () => { this.showBorderIfReady(); this.onStateChange(this.state()); });
    output.on("hide", () => { this.hideBorderWindow(); this.onStateChange(this.state()); });
    output.on("move", () => this.handleBoundsChange());
    output.on("resize", () => this.handleBoundsChange());
    output.on("close", event => {
      this.onBoundsChange(output.getBounds());
      // Keep the desktop collision reporter alive for browser-only capture.
      // Full application shutdown still closes all owned windows in dispose().
      if (!this.disposing) {
        event.preventDefault();
        this.hideAll();
        this.onStateChange(this.state());
      }
    });
    output.webContents.on("ipc-message", (_event, channel, payload) => {
      if (channel === "output-stage:content-ready") this.setContentReady(output, payload?.frame);
    });
    output.on("page-title-updated", event => { event.preventDefault(); output.setTitle(this.title); });
    output.webContents.once("did-finish-load", () => {
      if (this.window !== output) return;
      this.documentReady = true;
      this.stageReady = this.documentReady && this.contentReady;
      this.applyDanmakuRect();
      this.applyTargetPoints();
      this.applyDanmakuMoveMode();
      this.showIfReady();
    });
    this.applyMouseMode();
    void output.loadURL(this.desktopStageUrl()).catch(() => undefined);
    return output;
  }

  desktopStageUrl() {
    const address = new URL(this.stageUrl);
    address.searchParams.set("desktop", "1");
    return address.toString();
  }

  handleBoundsChange() {
    this.windowBounds = this.getBounds();
    this.syncBorderBounds();
    if (this.drag) return;
    this.onBoundsChange(this.windowBounds);
  }

  getDanmakuBounds() {
    const stage = this.getBounds();
    return { x: stage.x + this.danmakuRect.x, y: stage.y + this.danmakuRect.y, width: this.danmakuRect.width, height: this.danmakuRect.height };
  }

  applyMouseMode() {
    if (!this.window || this.window.isDestroyed()) return;
    this.window.setIgnoreMouseEvents(!this.danmakuMoveMode && this.mouseThrough, { forward: true });
  }

  showAll() {
    this.showRequested = true;
    // An exported hidden scene can be about:blank. Wake it before waiting for
    // content-ready, otherwise neither side can initiate showing the window.
    void this.window?.prepareToShow?.()?.catch(error => console.error('Output scene resume:', error));
    this.showIfReady();
    this.applyDanmakuRect();
    this.applyTargetPoints();
    this.showBorderIfReady();
  }

  hideAll() {
    this.showRequested = false;
    this.window?.hide();
    this.hideBorderWindow();
  }

  showIfReady() {
    const blocked = !this.showRequested ? "show-not-requested" : !this.documentReady ? "document-not-ready" : !this.contentReady ? "content-not-ready" : !this.window ? "window-missing" : this.window.isDestroyed() ? "window-destroyed" : this.window.isVisible() ? "already-visible" : "";
    if (blocked) {
      return false;
    }
    this.window.showInactive();
    this.showBorderIfReady();
    return true;
  }

  setContentReady(sourceWindow, frame) {
    if (sourceWindow && sourceWindow !== this.window) return false;
    if (frame && frame !== this.contentFrame) return false;
    this.contentReady = true;
    this.stageReady = this.documentReady && this.contentReady;
    this.showIfReady();
    return true;
  }

  toggle() {
    this.create({ showOnReady: false });
    if (this.showRequested) this.hideAll();
    else this.showAll();
    const state = this.state();
    this.onStateChange(state);
    return state;
  }

  toggleMouseThrough() {
    this.mouseThrough = !this.mouseThrough;
    this.applyMouseMode();
    const state = this.state();
    this.onStateChange(state);
    return state;
  }

  toggleDanmakuMoveMode(sourceWindow) {
    if (sourceWindow && sourceWindow !== this.window) return false;
    const output = this.create({ showOnReady: false });
    if (!output.isVisible()) this.showAll();
    this.setDanmakuMoveMode(!this.danmakuMoveMode, sourceWindow);
    return this.state();
  }

  setDanmakuMoveMode(enabled, sourceWindow) {
    if (sourceWindow && sourceWindow !== this.window) return false;
    this.danmakuMoveMode = Boolean(enabled);
    this.applyMouseMode();
    if (this.danmakuMoveMode && this.window?.isVisible?.()) this.window.moveTop?.();
    this.applyDanmakuMoveMode();
    this.onStateChange(this.state());
    return true;
  }

  applyDanmakuMoveMode() {
    this.showBorderIfReady();
    if (!this.window || this.window.isDestroyed() || this.window.webContents.isDestroyed()) return;
    this.window.webContents.send("output-stage:danmaku-move-mode", this.danmakuMoveMode);
  }

  setDanmakuRect(rectangle, sourceWindow) {
    if (sourceWindow && sourceWindow !== this.window) return false;
    this.danmakuRect = normalizeDanmakuRect(rectangle, this.getBounds());
    this.applyDanmakuRect();
    this.onDanmakuPositionChange({ x: this.danmakuRect.x, y: this.danmakuRect.y });
    this.onDanmakuRectChange(this.getDanmakuRect());
    return true;
  }

  setDanmakuPosition(position, sourceWindow) { return this.setDanmakuRect({ ...this.danmakuRect, ...position }, sourceWindow); }
  getDanmakuPosition() { return { x: this.danmakuRect.x, y: this.danmakuRect.y }; }
  getDanmakuRect() { return { ...this.danmakuRect }; }

  applyDanmakuRect() {
    if (!this.window || this.window.isDestroyed() || this.window.webContents.isDestroyed()) return;
    this.window.webContents.send("output-stage:danmaku-rect", this.getDanmakuRect());
  }

  applyDanmakuPosition() { this.applyDanmakuRect(); }

  setTargetPoints(points, sourceWindow) {
    if (sourceWindow && sourceWindow !== this.window) return false;
    const normalized = normalizeTargetPoints(points);
    if (normalized.length < 3) return false;
    this.targetPoints = normalized;
    this.applyTargetPoints();
    this.onTargetChange({ points: this.targetPoints.map(point => ({ ...point })) });
    return true;
  }

  getTargetPoints() { return this.targetPoints.map(point => ({ ...point })); }

  applyTargetPoints() {
    if (!this.window || this.window.isDestroyed() || this.window.webContents.isDestroyed()) return;
    this.window.webContents.send("output-stage:target", { points: this.getTargetPoints() });
  }

  restoreVisible(visible) {
    if (visible) {
      this.create({ showOnReady: true });
      this.showAll();
    } else this.hideAll();
    return this.state();
  }

  ensureRuntime() {
    this.create({ showOnReady: false });
    return this.state();
  }

  startWindowDrag(sourceWindow) {
    if (!this.window || sourceWindow !== this.window || this.window.isDestroyed() || !this.screen) return false;
    this.endWindowDrag();
    const bounds = this.window.getBounds();
    const cursor = this.screen.getCursorScreenPoint();
    this.drag = { window: this.window, startX: cursor.x, startY: cursor.y, originX: bounds.x, originY: bounds.y, width: bounds.width, height: bounds.height, startedAt: Date.now(), moved: false };
    this.dragTimer = setInterval(() => this.updateWindowDrag(), 16);
    return true;
  }

  updateWindowDrag() {
    if (!this.drag || this.drag.window.isDestroyed() || !this.screen || Date.now() - this.drag.startedAt > 30000) return this.endWindowDrag();
    const cursor = this.screen.getCursorScreenPoint();
    const x = Math.round(this.drag.originX + cursor.x - this.drag.startX);
    const y = Math.round(this.drag.originY + cursor.y - this.drag.startY);
    if (!this.drag.moved && x === this.drag.originX && y === this.drag.originY) return;
    this.drag.moved = true;
    this.drag.window.setBounds({ x, y, width: this.drag.width, height: this.drag.height }, false);
  }

  endWindowDrag(sourceWindow) {
    if (sourceWindow && this.drag?.window !== sourceWindow) return false;
    const drag = this.drag;
    if (drag?.window && !drag.window.isDestroyed() && drag.moved !== false) {
      this.windowBounds = drag.window.getBounds();
      this.syncBorderBounds();
    }
    if (this.dragTimer) clearInterval(this.dragTimer);
    this.dragTimer = null;
    this.drag = null;
    if (drag?.window && !drag.window.isDestroyed() && drag.moved !== false) this.onBoundsChange(this.windowBounds);
    return true;
  }

  dispose() {
    this.disposing = true;
    this.endWindowDrag();
    this.showRequested = false;
    if (this.window && !this.window.isDestroyed()) this.window.close();
    this.closeBorderWindow();
    this.window = null;
  }

  createBorderWindow() {
    if (!this.borderUrl || this.borderWindow || !this.window || this.window.isDestroyed()) return;
    const border = this.createWindow({
      ...this.getBounds(), title: "", backgroundColor: "#00000000", frame: false, transparent: true,
      hasShadow: false, alwaysOnTop: true, focusable: false, skipTaskbar: true, resizable: false, show: false,
      webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: true }
    });
    this.borderWindow = border;
    this.borderReady = false;
    border.setMenuBarVisibility?.(false);
    border.setAlwaysOnTop?.(true, "screen-saver");
    border.setIgnoreMouseEvents?.(true, { forward: true });
    border.on?.("closed", () => {
      if (this.borderWindow === border) this.borderWindow = null;
      this.borderReady = false;
    });
    border.webContents?.once?.("did-finish-load", () => {
      if (this.borderWindow !== border) return;
      this.borderReady = true;
      this.syncBorderBounds();
      this.showBorderIfReady();
    });
    void border.loadFile(this.borderUrl).catch(() => undefined);
  }

  syncBorderBounds() {
    if (!this.borderWindow || this.borderWindow.isDestroyed?.() || !this.window || this.window.isDestroyed()) return;
    this.borderWindow.setBounds?.(this.getBounds(), false);
  }

  isBorderEnabled() { return !this.connected || this.danmakuMoveMode; }

  showBorderIfReady() {
    if (!this.isBorderEnabled()) {
      this.hideBorderWindow();
      return;
    }
    if (!this.borderReady || !this.showRequested || !this.window?.isVisible?.() || !this.borderWindow || this.borderWindow.isDestroyed?.()) return;
    this.syncBorderBounds();
    this.borderWindow.showInactive?.();
    this.borderWindow.moveTop?.();
  }

  setConnected(connected) {
    const next = Boolean(connected);
    if (this.connected === next) return;
    this.connected = next;
    this.showBorderIfReady();
  }

  hideBorderWindow() {
    if (this.borderWindow && !this.borderWindow.isDestroyed?.()) this.borderWindow.hide?.();
  }

  closeBorderWindow() {
    this.borderReady = false;
    if (this.borderWindow && !this.borderWindow.isDestroyed?.()) this.borderWindow.close?.();
    this.borderWindow = null;
  }
}

function isWindowBounds(value) { return [value?.x, value?.y, value?.width, value?.height].every(Number.isFinite) && value.width > 0 && value.height > 0; }
function normalizeTargetPoints(value) { return Array.isArray(value) ? value.map(point => ({ x: clamp(Number(point?.x)), y: clamp(Number(point?.y)) })).filter(point => Number.isFinite(point.x) && Number.isFinite(point.y)) : []; }
function clamp(value) { return Number.isFinite(value) ? Math.max(.02, Math.min(.98, value)) : .5; }
