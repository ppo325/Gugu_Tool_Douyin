import { app } from "electron";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { configDirectory } from "./config.js";

export function runtimeDataPath(...parts) {
  const root = join(configDirectory(), "capture-runtime");
  mkdirSync(root, { recursive: true });
  return join(root, ...parts);
}

export function douyinBrowserProfilePath() {
  return runtimeDataPath("douyin-browser-profile");
}

export function configureStoragePaths() {
  const sessionPath = runtimeDataPath("electron-session");
  mkdirSync(sessionPath, { recursive: true });
  app.setPath("sessionData", sessionPath);
}
