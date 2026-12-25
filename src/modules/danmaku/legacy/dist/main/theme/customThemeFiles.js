import { app, dialog } from "electron";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { normalizeCustomTheme } from "../../shared/customThemes.js";
const maxAssetBytes = 25 * 1024 * 1024;
const maxPackageBytes = 120 * 1024 * 1024;
const allowedExtensions = new Set([".png", ".webp", ".gif", ".svg", ".jpg", ".jpeg", ".ttf", ".otf", ".woff", ".woff2"]);
function safeThemeId(themeId) {
    const safe = themeId.replace(/[^a-z0-9-]/giu, "");
    if (!safe || safe !== themeId || safe.length > 120)
        throw new Error("主题 ID 不合法");
    return safe;
}
function safeFileName(fileName) {
    const safe = fileName.replace(/[^a-z0-9._-]/giu, "");
    if (!safe || safe !== fileName || safe.length > 180)
        throw new Error("素材文件名不合法");
    return safe;
}
function fileExtension(name, mimeType) {
    const fromName = extname(name).toLowerCase();
    if (allowedExtensions.has(fromName))
        return fromName;
    const byMime = {
        "image/png": ".png",
        "image/webp": ".webp",
        "image/gif": ".gif",
        "image/svg+xml": ".svg",
        "image/jpeg": ".jpg",
        "font/ttf": ".ttf",
        "font/otf": ".otf",
        "font/woff": ".woff",
        "font/woff2": ".woff2",
        "application/font-sfnt": ".ttf"
    };
    const extension = byMime[mimeType.toLowerCase()];
    if (!extension)
        throw new Error("仅支持 PNG、WebP、GIF、SVG、JPG 和字体素材");
    return extension;
}
export function customThemeRoot() {
    return join(app.getPath("userData"), "custom-themes");
}
export function customThemeDirectory(themeId) {
    return join(customThemeRoot(), safeThemeId(themeId));
}
export function customThemeAssetPath(themeId, fileName) {
    const root = normalize(customThemeDirectory(themeId));
    const path = normalize(join(root, safeFileName(fileName)));
    const prefix = root.endsWith(sep) ? root : `${root}${sep}`;
    if (!path.startsWith(prefix))
        throw new Error("素材路径越界");
    return path;
}
export async function saveCustomThemeAsset(upload) {
    const data = Buffer.from(upload.data);
    if (!data.length)
        throw new Error("素材文件为空");
    if (data.length > maxAssetBytes)
        throw new Error("单个素材不能超过 25 MB");
    const extension = fileExtension(upload.name, upload.mimeType);
    const id = randomUUID().replace(/-/gu, "");
    const fileName = `${id}${extension}`;
    const directory = customThemeDirectory(upload.themeId);
    await mkdir(directory, { recursive: true });
    await writeFile(customThemeAssetPath(upload.themeId, fileName), data);
    return {
        id,
        name: upload.name.slice(0, 180),
        fileName,
        mimeType: upload.mimeType.slice(0, 100),
        kind: upload.kind,
        bytes: data.length
    };
}
export async function removeCustomThemeAsset(themeId, fileName) {
    await rm(customThemeAssetPath(themeId, fileName), { force: true });
}
export async function removeCustomThemeDirectory(themeId) {
    await rm(customThemeDirectory(themeId), { recursive: true, force: true });
}
export async function duplicateCustomTheme(themeValue) {
    const source = normalizeCustomTheme(themeValue);
    if (!source)
        throw new Error("主题数据无效");
    const nextId = `custom-${randomUUID()}`;
    const nextDirectory = customThemeDirectory(nextId);
    await mkdir(nextDirectory, { recursive: true });
    const assets = [];
    for (const asset of source.assets) {
        const sourcePath = customThemeAssetPath(source.id, asset.fileName);
        if (!existsSync(sourcePath))
            continue;
        await copyFile(sourcePath, customThemeAssetPath(nextId, asset.fileName));
        assets.push({ ...asset });
    }
    return {
        ...source,
        id: nextId,
        name: `${source.name} 副本`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        customCss: source.customCss.split(source.id).join(nextId),
        assets
    };
}
export async function clearCustomThemeFiles() {
    await rm(customThemeRoot(), { recursive: true, force: true });
}
function defaultThemeFileName(name) {
    const safe = name.replace(/[\\/:*?"<>|]/gu, "-").trim() || "咕咕自定义主题";
    return `${safe}.gugutheme`;
}
export async function exportCustomTheme(themeValue, parent) {
    const theme = normalizeCustomTheme(themeValue);
    if (!theme)
        throw new Error("主题数据无效");
    const options = {
        title: "导出咕咕主题",
        defaultPath: defaultThemeFileName(theme.name),
        filters: [{ name: "咕咕主题包", extensions: ["gugutheme"] }]
    };
    const result = parent ? await dialog.showSaveDialog(parent, options) : await dialog.showSaveDialog(options);
    if (result.canceled || !result.filePath)
        return { canceled: true };
    const assets = [];
    for (const asset of theme.assets) {
        const path = customThemeAssetPath(theme.id, asset.fileName);
        if (!existsSync(path))
            continue;
        const data = await readFile(path);
        assets.push({ ...asset, data: data.toString("base64") });
    }
    const payload = {
        format: "gugu-theme",
        formatVersion: 1,
        exportedAt: Date.now(),
        theme,
        assets
    };
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, "utf8") > maxPackageBytes)
        throw new Error("主题包超过 120 MB");
    await writeFile(result.filePath, serialized, "utf8");
    return { canceled: false, path: result.filePath };
}
export async function importCustomTheme(parent) {
    const options = {
        title: "导入咕咕主题",
        properties: ["openFile"],
        filters: [{ name: "咕咕主题包", extensions: ["gugutheme"] }]
    };
    const result = parent ? await dialog.showOpenDialog(parent, options) : await dialog.showOpenDialog(options);
    const filePath = result.filePaths[0];
    if (result.canceled || !filePath)
        return { canceled: true };
    const file = await readFile(filePath);
    if (file.length > maxPackageBytes)
        throw new Error("主题包超过 120 MB");
    const payload = JSON.parse(file.toString("utf8"));
    if (payload.format !== "gugu-theme" || payload.formatVersion !== 1 || !payload.theme) {
        throw new Error("不是有效的咕咕主题包");
    }
    const nextId = `custom-${randomUUID()}`;
    const theme = normalizeCustomTheme(payload.theme, nextId);
    if (!theme)
        throw new Error("主题数据损坏");
    const packageAssets = Array.isArray(payload.assets) ? payload.assets : [];
    const storedAssets = [];
    await mkdir(customThemeDirectory(nextId), { recursive: true });
    for (const asset of theme.assets) {
        const packed = packageAssets.find((item) => item?.id === asset.id);
        if (!packed || typeof packed.data !== "string")
            continue;
        const data = Buffer.from(packed.data, "base64");
        if (!data.length || data.length > maxAssetBytes)
            continue;
        await writeFile(customThemeAssetPath(nextId, asset.fileName), data);
        storedAssets.push({ ...asset, bytes: data.length });
    }
    return {
        canceled: false,
        path: filePath,
        theme: {
            ...theme,
            id: nextId,
            name: `${theme.name}（导入）`,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            assets: storedAssets,
            customCss: typeof payload.theme.id === "string" && payload.theme.id
                ? theme.customCss.split(payload.theme.id).join(nextId)
                : theme.customCss
        }
    };
}
