import { guguCloudServiceBaseUrl } from "../../shared/cloudService.js";
let configuredBaseUrl = "";
export function normalizeCloudServiceBaseUrl(value) {
    if (typeof value !== "string")
        return "";
    const clean = value.trim();
    if (!clean)
        return "";
    const candidate = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
    try {
        const url = new URL(candidate);
        if (!["http:", "https:"].includes(url.protocol))
            return "";
        url.hash = "";
        return url.toString().replace(/\/+$/, "");
    }
    catch {
        return "";
    }
}
export function setCloudServiceBaseUrl(value) {
    configuredBaseUrl = normalizeCloudServiceBaseUrl(value);
}
export function getCloudServiceBaseUrl() {
    return (normalizeCloudServiceBaseUrl(process.env.GUGU_CLOUD_SERVICE_URL) ||
        configuredBaseUrl ||
        normalizeCloudServiceBaseUrl(guguCloudServiceBaseUrl));
}
export function resolveCloudServiceUrl(path) {
    const baseUrl = getCloudServiceBaseUrl();
    if (!baseUrl)
        return "";
    const url = new URL(baseUrl);
    const [rawPath, rawSearch = ""] = path.split("?", 2);
    const basePath = url.pathname.replace(/\/+$/, "");
    const nextPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    url.pathname = `${basePath}${nextPath}`.replace(/\/{2,}/g, "/");
    url.search = rawSearch ? `?${rawSearch}` : "";
    return url.toString();
}
