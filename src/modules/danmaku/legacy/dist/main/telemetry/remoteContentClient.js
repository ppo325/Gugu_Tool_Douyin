import { net } from "electron";
import { appVersion } from "../../../../../../appInfo.js";
import { resolveCloudServiceUrl } from "./cloudServiceRuntime.js";
let cachedSponsors;
let cachedSponsorsAt = 0;
let cachedSponsorsUrl = "";
function serviceUrl(path) {
    return resolveCloudServiceUrl(path);
}
function readRecord(payload) {
    return payload && typeof payload === "object" ? payload : undefined;
}
function readSponsorMessages(payload) {
    const record = readRecord(payload);
    const data = readRecord(record?.data);
    const value = record?.messages ?? record?.sponsors ?? data?.messages ?? data?.sponsors;
    if (!Array.isArray(value))
        return [];
    return value
        .map((item) => {
        const sponsor = readRecord(item);
        if (!sponsor)
            return undefined;
        const name = typeof sponsor.name === "string" ? sponsor.name.trim() : "";
        const message = typeof sponsor.message === "string" ? sponsor.message.trim() : "";
        const amount = typeof sponsor.amount === "number" ? sponsor.amount : Number(sponsor.amount ?? 0);
        if (!name || !message || !Number.isFinite(amount))
            return undefined;
        return {
            id: typeof sponsor.id === "string" ? sponsor.id : undefined,
            name: name.slice(0, 32),
            amount: Math.max(0, Math.round(amount * 100) / 100),
            message: message.slice(0, 300)
        };
    })
        .filter((item) => Boolean(item));
}
export async function getRemoteSponsorMessages(force = false) {
    const url = serviceUrl("/sponsors");
    if (!url) {
        return {
            connected: false,
            messages: [],
            source: "unconfigured",
            message: "\u5728\u7ebf\u7559\u8a00\u672a\u8fde\u63a5"
        };
    }
    const now = Date.now();
    if (!force && cachedSponsors && cachedSponsorsUrl === url && now - cachedSponsorsAt < 5 * 60 * 1000)
        return cachedSponsors;
    try {
        const response = await net.fetch(url, { headers: { Accept: "application/json" } });
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const messages = readSponsorMessages(await response.json());
        cachedSponsors = {
            connected: true,
            messages,
            updatedAt: Date.now(),
            source: "remote"
        };
    }
    catch (error) {
        const previousMessages = Array.isArray(cachedSponsors?.messages) ? cachedSponsors.messages : [];
        cachedSponsors = {
            connected: false,
            messages: previousMessages,
            updatedAt: Date.now(),
            source: "error",
            message: error instanceof Error ? error.message : "\u5728\u7ebf\u7559\u8a00\u62c9\u53d6\u5931\u8d25"
        };
    }
    cachedSponsorsAt = Date.now();
    cachedSponsorsUrl = url;
    return cachedSponsors;
}
// Kept for the embedded legacy controller; software updating is retired.
export async function checkForUpdates() {
  return {connected:false,available:false,currentVersion:appVersion,source:"disabled",message:"软件公告显示在百宝箱控制台"};
}
export async function downloadUpdatePackage() {
  return {ok:false,message:"自动更新已停用，请查看软件公告"};
}
