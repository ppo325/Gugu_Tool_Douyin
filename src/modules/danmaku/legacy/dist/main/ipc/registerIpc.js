import { BrowserWindow, ipcMain, screen } from "electron";
import { loadConfig, saveConfig } from "../config/configStore.js";
import { checkCurrentDouyinBrowserLogin, launchDouyinBrowserLogin } from "../capture/douyinBrowserLogin.js";
import { resolveDouyinRoomId } from "../capture/resolveDouyinRoom.js";
import { listSystemFonts } from "./fontIpc.js";
import { exportCustomTheme, duplicateCustomTheme, importCustomTheme, removeCustomThemeAsset, removeCustomThemeDirectory, saveCustomThemeAsset } from "../theme/customThemeFiles.js";
import { getOnlineUsageStatus } from "../telemetry/onlineUsageClient.js";
import { setCloudServiceBaseUrl } from "../telemetry/cloudServiceRuntime.js";
import { checkForUpdates, downloadUpdatePackage, getRemoteSponsorMessages } from "../telemetry/remoteContentClient.js";
import { applyControlWindowScale } from "../windows/createControlWindow.js";
import { isVisibleLiveMessage } from "../../../../liveMessageVisibility.js";
import {createDualFormCommandHandler} from '../dualFormCommands.js';
function send(channel, payload, ...windows) {
    for (const window of windows) {
        if (window && !window.isDestroyed()) {
            window.webContents.send(channel, payload);
        }
    }
}
function addDouyinHistory(history, input) {
    const cleanInput = input.trim();
    if (!cleanInput)
        return history;
    return [cleanInput, ...history.filter((item) => item !== cleanInput)].slice(0, 12);
}
export function registerIpc(context) {
    const configStore = context.configStore ?? { load: loadConfig, save: saveConfig };
    let config = configStore.load();
    const handleDualFormCommand=createDualFormCommandHandler();
    setCloudServiceBaseUrl(config.cloudServiceBaseUrl);
    let overlayDrag;
    const broadcastConfig = () => {
        send("config:changed", config, context.getControlWindow(), context.getOverlayWindow(), context.getThemeStudioWindow());
    };
    const applyOverlayWindowState = () => {
        const overlay = context.getOverlayWindow();
        if (!overlay || overlay.isDestroyed())
            return;
        if (config.showOverlay) {
            overlay.show();
        }
        else {
            overlay.hide();
        }
        overlay.setIgnoreMouseEvents(config.mouseIgnore, { forward: true });
    };
    context.capture.on("message", (message) => {
        const switched=handleDualFormCommand(config,message);
        if(switched){
            config=configStore.save(switched);
            broadcastConfig();
            context.browserCapture.updateConfig(config);
        }
        if (isVisibleLiveMessage(message, config)) {
            send("live:message", message, context.getControlWindow());
            send("live:message", message, context.getOverlayWindow());
            context.browserCapture.broadcastMessage(message);
        }
    });
    context.capture.on("status", (status) => {
        send("capture:status", status, context.getControlWindow(), context.getOverlayWindow());
    });
    ipcMain.handle("config:get", () => config);
    const applyConfig = (nextConfig) => {
        config = configStore.save(nextConfig);
        setCloudServiceBaseUrl(config.cloudServiceBaseUrl);
        applyControlWindowScale(context.getControlWindow(), config.controlScale);
        applyOverlayWindowState();
        broadcastConfig();
        context.capture.updateConfig(config);
        context.browserCapture.ensureStarted();
        context.browserCapture.updateConfig(config);
        return config;
    };
    ipcMain.handle("config:save", (_event, nextConfig) => applyConfig(nextConfig));
    ipcMain.handle("capture:start", async () => {
        context.browserCapture.ensureStarted();
        const douyinInput = (config.douyinId || config.roomId).trim();
        try {
            const resolved = await resolveDouyinRoomId(douyinInput);
            config = saveConfig({
                ...config,
                douyinId: resolved.input,
                douyinIdHistory: addDouyinHistory(config.douyinIdHistory, resolved.input),
                roomId: resolved.roomId,
                resolvedRoomId: resolved.roomId
            });
            broadcastConfig();
            context.browserCapture.updateConfig(config);
        }
        catch (error) {
            config = saveConfig({
                ...config,
                douyinId: douyinInput,
                roomId: "",
                resolvedRoomId: ""
            });
            broadcastConfig();
            context.browserCapture.updateConfig(config);
            context.capture.start(config);
            const status = context.capture.getStatus();
            status.lastError = error instanceof Error ? error.message : "\u6296\u97f3\u53f7\u89e3\u6790\u5931\u8d25";
            return status;
        }
        context.capture.start(config);
        return context.capture.getStatus();
    });
    ipcMain.handle("capture:stop", () => {
        context.capture.stop();
        return context.capture.getStatus();
    });
    ipcMain.handle("capture:status", () => context.capture.getStatus());
    ipcMain.handle("capture:retry-extra-info", () => context.capture.retryExtraInfo(config));
    ipcMain.handle("douyin:login", () => launchDouyinBrowserLogin());
    ipcMain.handle("douyin:login-status", () => checkCurrentDouyinBrowserLogin());
    ipcMain.handle("overlay:show", (_event, visible) => {
        config = saveConfig({ ...config, showOverlay: visible });
        applyOverlayWindowState();
        broadcastConfig();
        context.browserCapture.updateConfig(config);
        return config;
    });
    ipcMain.handle("overlay:mouse-ignore", (_event, mouseIgnore) => {
        config = saveConfig({ ...config, mouseIgnore });
        applyOverlayWindowState();
        broadcastConfig();
        context.browserCapture.updateConfig(config);
        return config;
    });
    ipcMain.on("overlay:drag-start", () => {
        const overlay = context.getOverlayWindow();
        if (!overlay || overlay.isDestroyed())
            return;
        overlayDrag = {
            cursor: screen.getCursorScreenPoint(),
            bounds: overlay.getBounds()
        };
    });
    ipcMain.on("overlay:drag-move", () => {
        const overlay = context.getOverlayWindow();
        if (!overlay || overlay.isDestroyed() || !overlayDrag)
            return;
        const cursor = screen.getCursorScreenPoint();
        overlay.setBounds({
            ...overlayDrag.bounds,
            x: Math.round(overlayDrag.bounds.x + cursor.x - overlayDrag.cursor.x),
            y: Math.round(overlayDrag.bounds.y + cursor.y - overlayDrag.cursor.y)
        });
    });
    ipcMain.on("overlay:drag-end", () => {
        overlayDrag = undefined;
    });
    ipcMain.handle("overlay:clear-messages", () => {
        send("overlay:clear-messages", {}, context.getOverlayWindow());
        context.browserCapture.clearMessages();
    });
    ipcMain.handle("browser-capture:url", () => {
        context.browserCapture.ensureStarted();
        return context.browserCapture.getUrl();
    });
    ipcMain.handle("browser-capture:status", () => context.browserCapture.ensureStarted());
    ipcMain.handle("online-usage:status", () => getOnlineUsageStatus());
    ipcMain.handle("sponsor-messages:status", (_event, force) => getRemoteSponsorMessages(force));
    ipcMain.handle("updates:check", (_event, force) => checkForUpdates(force));
    ipcMain.handle("updates:download", (_event, downloadUrl, version) => downloadUpdatePackage(downloadUrl, version));
    ipcMain.handle("theme-studio:open", () => {
        context.openThemeStudioWindow();
    });
    ipcMain.handle("donate:open", () => {
        context.openDonateWindow();
    });
    ipcMain.handle("fonts:list", () => listSystemFonts());
    ipcMain.handle("theme:asset-upload", (_event, upload) => saveCustomThemeAsset(upload));
    ipcMain.handle("theme:asset-remove", (_event, themeId, fileName) => removeCustomThemeAsset(themeId, fileName));
    ipcMain.handle("theme:remove-files", (_event, themeId) => removeCustomThemeDirectory(themeId));
    ipcMain.handle("theme:import", (event) => importCustomTheme(BrowserWindow.fromWebContents(event.sender) ?? context.getControlWindow()));
    ipcMain.handle("theme:export", (event, theme) => exportCustomTheme(theme, BrowserWindow.fromWebContents(event.sender) ?? context.getControlWindow()));
    ipcMain.handle("theme:duplicate", (_event, theme) => duplicateCustomTheme(theme));
    applyOverlayWindowState();
    return { applyConfig };
}
