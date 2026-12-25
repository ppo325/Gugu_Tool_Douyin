export const DEFAULT_VTS_URL = "ws://localhost:8001";

export function normalizeVtsUrl(value, fallback = DEFAULT_VTS_URL) {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  const candidate = /^wss?:\/\//iu.test(raw) ? raw : `ws://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !["ws:", "wss:"].includes(parsed.protocol)) return fallback;
    if (!parsed.port) parsed.port = "8001";
    return parsed.pathname === "/" && !parsed.search && !parsed.hash ? `${parsed.protocol}//${parsed.host}` : parsed.href;
  } catch {
    return fallback;
  }
}
