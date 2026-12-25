import { net } from "electron";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { appName, appVersion } from "../../../../../../appInfo.js";
import { onlineUsageEndpoint } from "../../shared/onlineUsage.js";
import { runtimeDataPath } from "../appPaths.js";
import { resolveCloudServiceUrl } from "./cloudServiceRuntime.js";
const clientFileName = "online-client-id.txt";
const appId = "gugu-toolbox";
let cachedClientId = "";
let cachedStatus;
let cachedAt = 0;
let cachedUrl = "";
function endpoint() {
    const directEndpoint = process.env.GUGU_ONLINE_USAGE_ENDPOINT?.trim() || onlineUsageEndpoint.trim();
    if (directEndpoint)
        return directEndpoint;
    return resolveCloudServiceUrl("/heartbeat");
}
async function loadClientId() {
    if (cachedClientId)
        return cachedClientId;
    const filePath = runtimeDataPath(clientFileName);
    const saved = await readFile(filePath, "utf8").catch(() => "");
    const clean = saved.trim();
    if (clean) {
        cachedClientId = clean;
        return cachedClientId;
    }
    cachedClientId = randomUUID();
    await mkdir(runtimeDataPath(), { recursive: true }).catch(() => undefined);
    await writeFile(filePath, cachedClientId, "utf8").catch(() => undefined);
    return cachedClientId;
}
function readRecord(payload) {
    return payload && typeof payload === "object" ? payload : undefined;
}
function readInt(value) {
    const numberValue = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
    return Number.isFinite(numberValue) && numberValue >= 0 ? Math.round(numberValue) : undefined;
}
function readString(value) {
    return typeof value === "string" ? value.trim() : "";
}
function readApps(payload) {
    const record = readRecord(payload);
    const apps = readRecord(record?.apps);
    if (!apps)
        return undefined;
    const result = {};
    for (const [key, value] of Object.entries(apps)) {
        const appRecord = readRecord(value);
        if (!appRecord)
            continue;
        const normalizedId = readString(appRecord.appId) || key;
        const online = readInt(appRecord.online) ?? readInt(appRecord.count);
        result[normalizedId] = {
            appId: normalizedId,
            appName: readString(appRecord.appName) || readString(appRecord.name) || undefined,
            online
        };
    }
    return Object.keys(result).length > 0 ? result : undefined;
}
function readAppOnline(payload, targetAppId) {
    const record = readRecord(payload);
    const apps = readRecord(record?.apps);
    if (!apps)
        return undefined;
    const normalizedTarget = targetAppId.toLowerCase();
    const direct = readRecord(apps[targetAppId]);
    if (direct) {
        const count = readInt(direct.online) ?? readInt(direct.count);
        if (count !== undefined)
            return count;
    }
    for (const [key, value] of Object.entries(apps)) {
        const appRecord = readRecord(value);
        if (!appRecord)
            continue;
        const id = readString(appRecord.appId) || key;
        if (id.toLowerCase() !== normalizedTarget)
            continue;
        const count = readInt(appRecord.online) ?? readInt(appRecord.count);
        if (count !== undefined)
            return count;
    }
    return undefined;
}
function formatDetail(counts) {
    if (counts.toolboxOnline !== undefined || counts.danmakuOnline !== undefined || counts.zazaleOnline !== undefined) {
        const parts = [
            `百宝箱 ${counts.toolboxOnline ?? 0} 人`,
            `旧版弹幕姬 ${counts.danmakuOnline ?? 0} 人`,
            `旧版砸砸乐 ${counts.zazaleOnline ?? 0} 人`
        ];
        const total = counts.online ?? counts.knownOnline ?? counts.totalOnline;
        if (total !== undefined)
            parts.push(`合计 ${total} 人`);
        return parts.join("，");
    }
    if (counts.knownOnline !== undefined)
        return `合计 ${counts.knownOnline} 人`;
    if (counts.online !== undefined)
        return `合计 ${counts.online} 人`;
    if (counts.totalOnline !== undefined)
        return `总在线 ${counts.totalOnline} 人`;
    return "";
}
function readOnlineCounts(payload) {
    const record = readRecord(payload);
    const data = readRecord(record?.data);
    const source = data ?? record;
    const knownOnline = readInt(source?.knownOnline) ?? readInt(record?.knownOnline);
    const toolboxOnline = readInt(source?.toolboxOnline) ?? readInt(record?.toolboxOnline) ?? readAppOnline(source, "gugu-toolbox") ?? readAppOnline(record, "gugu-toolbox");
    const danmakuOnline = readInt(source?.danmakuOnline) ??
        readInt(record?.danmakuOnline) ??
        readAppOnline(source, "gugu-danmaku") ??
        readAppOnline(record, "gugu-danmaku");
    const zazaleOnline = readInt(source?.zazaleOnline) ??
        readInt(record?.zazaleOnline) ??
        readAppOnline(source, "gugu-zazale") ??
        readAppOnline(record, "gugu-zazale");
    const totalOnline = readInt(source?.online) ??
        readInt(record?.online) ??
        readInt(source?.count) ??
        readInt(record?.count) ??
        readInt(source?.users) ??
        readInt(record?.users) ??
        readInt(source?.onlineUsers) ??
        readInt(record?.onlineUsers) ??
        readInt(source?.online_users) ??
        readInt(record?.online_users);
    const splitTotal = toolboxOnline !== undefined || danmakuOnline !== undefined || zazaleOnline !== undefined
        ? (toolboxOnline ?? 0) + (danmakuOnline ?? 0) + (zazaleOnline ?? 0)
        : undefined;
    const online = knownOnline ?? splitTotal ?? totalOnline;
    const apps = readApps(source) ?? readApps(record);
    return {
        online,
        totalOnline: totalOnline ?? online,
        knownOnline,
        toolboxOnline,
        danmakuOnline,
        zazaleOnline,
        apps,
        detail: formatDetail({
            online,
            totalOnline: totalOnline ?? online,
            knownOnline,
            toolboxOnline,
            danmakuOnline,
            zazaleOnline
        })
    };
}
async function requestOnlineCounts(url, method) {
    const clientId = await loadClientId();
    const headers = {
        Accept: "application/json"
    };
    const requestInit = {
        method,
        headers
    };
    if (method === "POST") {
        headers["Content-Type"] = "application/json";
        requestInit.body = JSON.stringify({
            clientId,
            appId,
            appName,
            appVersion,
            platform: process.platform,
            heartbeatAt: Date.now()
        });
    }
    const response = await net.fetch(url, {
        ...requestInit
    });
    if (!response.ok)
        throw new Error(`HTTP ${response.status}`);
    return readOnlineCounts(await response.json());
}
export async function getOnlineUsageStatus(force = false) {
    const url = endpoint();
    if (!url) {
        return {
            connected: false,
            source: "unconfigured",
            message: "在线统计未连接",
            detail: "在线统计未连接"
        };
    }
    const now = Date.now();
    if (!force && cachedStatus && cachedUrl === url && now - cachedAt < 55000)
        return cachedStatus;
    try {
        let counts;
        let source = "remote";
        try {
            counts = await requestOnlineCounts(url, "POST");
            if (counts.online === undefined)
                throw new Error("接口未返回 online 人数");
        }
        catch {
            counts = await requestOnlineCounts(resolveCloudServiceUrl("/status"), "GET");
            source = "status";
            if (counts.online === undefined)
                throw new Error("接口未返回 online 人数");
        }
        cachedStatus = {
            connected: true,
            online: counts.online,
            totalOnline: counts.totalOnline ?? counts.online,
            knownOnline: counts.knownOnline,
            toolboxOnline: counts.toolboxOnline,
            danmakuOnline: counts.danmakuOnline,
            zazaleOnline: counts.zazaleOnline,
            apps: counts.apps,
            detail: counts.detail,
            updatedAt: Date.now(),
            source
        };
    }
    catch (error) {
        cachedStatus = {
            connected: false,
            updatedAt: Date.now(),
            source: "error",
            message: error instanceof Error ? error.message : "在线统计连接失败",
            detail: error instanceof Error ? error.message : "在线统计连接失败"
        };
    }
    cachedAt = Date.now();
    cachedUrl = url;
    return cachedStatus;
}
