async function browserSessionFetch(url, options) {
    const { getDouyinSession } = await import("./douyinPageSession.js");
    return getDouyinSession().fetch(url, options);
}
function normalizeInput(value) {
    return value.trim().replace(/\\([&_])/gu, "$1").replace(/^@/u, "").trim();
}
function extractUrl(text) {
    const match = text.match(/https?:\/\/[^\s"'<>()[\]]+/u);
    return match?.[0]?.replace(/[),.;!?]+$/u, "");
}
function roomFromLiveUrl(value) {
    try {
        const url = new URL(value);
        if (url.protocol !== "https:" || url.hostname !== "live.douyin.com")
            return "";
        for (const key of ["live_web_rid", "room_id", "room_id_str", "web_rid"]) {
            const queryValue = url.searchParams.get(key)?.trim();
            if (queryValue)
                return queryValue;
        }
        const segments = url.pathname.split("/").filter(Boolean).map(segment => decodeURIComponent(segment).trim());
        const first = segments[0] ?? "";
        if (!first || ["categorynew", "share", "user", "webcast"].includes(first.toLowerCase()))
            return "";
        return first;
    }
    catch {
        return "";
    }
}
function roomFromHtml(html) {
    const patterns = [
        /"web_rid"\s*:\s*"([^"]+)"/u,
        /"webRid"\s*:\s*"([^"]+)"/u,
        /"roomId"\s*:\s*"([^"]+)"/u,
        /"room_id"\s*:\s*"([^"]+)"/u,
        /"room_id_str"\s*:\s*"([^"]+)"/u,
        /\\"web_rid\\"\s*:\s*\\"([^"\\]+)\\"/u,
        /\\"roomId\\"\s*:\s*\\"([^"\\]+)\\"/u,
        /\\"room_id\\"\s*:\s*\\"([^"\\]+)\\"/u
    ];
    for (const pattern of patterns) {
        const match = html.match(pattern);
        const value = match?.[1]?.trim();
        if (value)
            return value;
    }
    return "";
}
async function fetchDouyinPage(url, signal, fetchImpl) {
    const response = await fetchImpl(url, {
        signal,
        redirect: "follow",
        credentials: "include",
        headers: {
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7"
        }
    });
    const html = await response.text();
    return {
        finalUrl: response.url,
        html
    };
}
export async function resolveDouyinRoomId(rawInput, { signal, timeoutMs = 15000, fetchImpl = browserSessionFetch } = {}) {
    signal?.throwIfAborted();
    const input = normalizeInput(rawInput);
    if (!input) {
        throw new Error("\u8bf7\u5148\u8f93\u5165\u6296\u97f3\u53f7");
    }
    const embeddedUrl = extractUrl(input);
    const source = embeddedUrl ?? input;
    const directLiveRoom = roomFromLiveUrl(source);
    if (directLiveRoom) {
        return {
            input,
            roomId: directLiveRoom,
            source: "live-url"
        };
    }
    const targetUrl = embeddedUrl ?? `https://live.douyin.com/${encodeURIComponent(source)}`;
    const controller = new AbortController();
    const abort = () => controller.abort(signal.reason);
    signal?.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(() => controller.abort(new DOMException("Douyin room resolution timed out.", "TimeoutError")), timeoutMs);
    try {
        const page = await fetchDouyinPage(targetUrl, controller.signal, fetchImpl);
        const roomFromRedirect = roomFromLiveUrl(page.finalUrl);
        const roomFromData = roomFromHtml(page.html);
        const roomId = roomFromData || roomFromRedirect;
        if (roomId) {
            return {
                input,
                roomId,
                source: "page"
            };
        }
    }
    catch {
        controller.signal.throwIfAborted();
        // The bundled capture service can often accept web_rid-like IDs directly, so keep a fallback.
    }
    finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", abort);
    }
    return {
        input,
        roomId: source,
        source: "fallback"
    };
}
