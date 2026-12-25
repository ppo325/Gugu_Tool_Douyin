const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("stageOverlay", {
  startWindowDrag: () => ipcRenderer.send("output-stage:drag-start"),
  endWindowDrag: () => ipcRenderer.send("output-stage:drag-end"),
  toggleDanmakuMoveMode: () => ipcRenderer.send("output-stage:toggle-danmaku-move-mode"),
  saveDanmakuRect: rectangle => ipcRenderer.send("output-stage:danmaku-rect", rectangle),
  setDanmakuMoveMode: enabled => ipcRenderer.send("output-stage:danmaku-move-mode", Boolean(enabled)),
  onDanmakuMoveMode: listener => ipcRenderer.on("output-stage:danmaku-move-mode", (_event, enabled) => listener(Boolean(enabled))),
  onDanmakuRect: listener => ipcRenderer.on("output-stage:danmaku-rect", (_event, rectangle) => listener(rectangle)),
  notifyContentReady: frame => ipcRenderer.send("output-stage:content-ready", { frame }),
  checkForUpdates: (force = false) => ipcRenderer.invoke("updates:check", force),
  getDouyinLoginStatus: () => ipcRenderer.invoke("douyin:login-status"),
  saveTarget: target => ipcRenderer.send("output-stage:target", target),
  onTarget: listener => ipcRenderer.on("output-stage:target", (_event, target) => listener(target))
});
