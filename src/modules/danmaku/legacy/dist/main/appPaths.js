import { app } from "electron";
import { mkdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import { join } from "node:path";
const configNoiseEntries = [
    "blob_storage",
    "Cache",
    "CachedData",
    "Code Cache",
    "Cookies",
    "Cookies-journal",
    "Crashpad",
    "DawnCache",
    "DawnGraphiteCache",
    "DawnWebGPUCache",
    "Dictionaries",
    "File System",
    "GPUCache",
    "History",
    "IndexedDB",
    "Local Storage",
    "Network",
    "QuotaManager",
    "QuotaManager-journal",
    "Session Storage",
    "Shared Dictionary",
    "TransportSecurity",
    "Trust Tokens",
    "Trust Tokens-journal",
    "VideoDecodeStats",
    "Visited Links",
    "WebStorage",
    "douyin-browser-profile",
    "engineering-logs",
    "gugu-gift-icons.json",
    "gugu-douyin-auth.json",
    "logs",
    "online-client-id.txt",
    "updates",
    "Local State",
    "Preferences"
];
export function runtimeDataRoot() {
    return join(app.getPath("userData"), "capture-runtime", "legacy");
}
export function ensureRuntimeDataRoot() {
    const root = runtimeDataRoot();
    mkdirSync(root, { recursive: true });
    return root;
}
export function runtimeDataPath(...parts) {
    return join(ensureRuntimeDataRoot(), ...parts);
}
export function douyinBrowserProfilePath() {
    return runtimeDataPath("douyin-browser-profile");
}
export function configureStoragePaths() {
    const sessionDataPath = runtimeDataPath("electron-session");
    mkdirSync(sessionDataPath, { recursive: true });
    app.setPath("sessionData", sessionDataPath);
    app.commandLine.appendSwitch("disk-cache-size", "1");
    app.commandLine.appendSwitch("media-cache-size", "1");
    app.commandLine.appendSwitch("disable-gpu-shader-disk-cache");
}
export async function clearLegacyConfigNoise() {
    const userDataDir = app.getPath("userData");
    await Promise.all(configNoiseEntries.map((entry) => rm(join(userDataDir, entry), { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined)));
}
