const maxBytes = 8 * 1024 * 1024;
async function browserSessionFetch(url, options) {
  const { getDouyinSession } = await import("../capture/douyinPageSession.js");
  return getDouyinSession().fetch(url, options);
}

export function normalizeGiftEntry(entry) {
  if (!entry || typeof entry !== "object") throw new Error("礼物条目格式错误");
  const id = typeof entry.id === "string" ? entry.id : Number.isSafeInteger(entry.id) ? String(entry.id) : "";
  const name = typeof entry.name === "string" ? entry.name.trim() : "";
  if (!/^[1-9][0-9]*$/u.test(id) || !name) throw new Error("礼物 ID 或名称无效");
  const price = entry.diamondCount ?? entry.diamond_count ?? null;
  if (price !== null && (typeof price !== "number" || !Number.isFinite(price) || price < 0)) {
    throw new Error("礼物价格无效");
  }
  const candidates = [entry.icon, ...(Array.isArray(entry.image?.url_list) ? entry.image.url_list : []), ...(Array.isArray(entry.icon?.url_list) ? entry.icon.url_list : [])];
  const icon = candidates.find(value => {
    if (typeof value !== "string") return false;
    try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
  }) ?? "";
  return { id, name, icon, diamondCount: price };
}

async function readBody(response) {
  if (!response.ok) throw new Error(`抖音礼物来源 HTTP ${response.status}（登录或访问受限请检查登录态）`);
  if (Number(response.headers.get("content-length")) > maxBytes) throw new Error("抖音礼物来源响应过大");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("抖音礼物来源响应为空");
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { void reader.cancel().catch(() => {}); throw new Error("抖音礼物来源响应过大"); }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } finally { reader.releaseLock(); }
  if (!text.trim()) throw new Error("抖音礼物来源响应为空");
  return text;
}

function parseExactJson(text) {
  // Tokenize strings too, so numeric-looking text inside names/URLs is never changed.
  const exact = text.replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/gu, token => {
    if (/^-?\d+$/u.test(token) && !Number.isSafeInteger(Number(token))) return JSON.stringify(token);
    return token;
  });
  try { return JSON.parse(exact); }
  catch { throw new Error("抖音礼物响应不是有效 JSON，可能需要登录或完成验证"); }
}

async function fetchGiftData(url, options, fetchImpl) {
  const json = parseExactJson(await readBody(await fetchImpl(url, options)));
  if (json?.status_code !== 0) {
    const code = typeof json?.status_code === "number" ? String(json.status_code) : "未知";
    throw new Error(`抖音礼物 API 错误（${code}），请检查登录态或完成验证`);
  }
  return json.data;
}

export async function fetchDouyinGiftCatalog(roomId, { signal, fetchImpl = browserSessionFetch } = {}) {
  const room = typeof roomId === "string" ? roomId.trim() : "";
  if (!/^[A-Za-z0-9_-]+$/u.test(room)) throw new Error("直播间房间号无效");
  const origin = "https://live.douyin.com";
  const options = Accept => ({ signal, credentials: "include", headers: { Accept }, cache: "no-store", redirect: "error" });
  signal?.throwIfAborted();
  const html = await readBody(await fetchImpl(`${origin}/${encodeURIComponent(room)}`, options("text/html,application/xhtml+xml")));
  const unescaped = html.replace(/\\{1,7}"/gu, '"');
  const internalId = /"roomStore"\s*:\s*\{[\s\S]*?"roomInfo"\s*:\s*\{[\s\S]*?"roomId"\s*:\s*"([1-9][0-9]*)"/u.exec(unescaped)?.[1];
  if (!internalId) throw new Error("无法解析直播间内部房间号，可能需要登录或完成验证");
  signal?.throwIfAborted();
  // Match the official web gift panel. Without this source, the API can
  // silently omit newer series even though status_code is zero.
  // The legacy response omits remaining_gifts altogether. The web SDK format
  // exposes every category and the IDs whose images must be loaded separately.
  const query = new URLSearchParams({ aid: "6383", device_platform: "web", live_id: "1", room_id: internalId, fetch_giftlist_from: "3", webcast_sdk_version: "2450" });
  const data = await fetchGiftData(`${origin}/webcast/gift/list/?${query}`, options("application/json"), fetchImpl);
  const gifts = new Map(), simplified = new Set();
  function merge(entry) {
    const previous = gifts.get(entry.id);
    gifts.set(entry.id, { ...entry, icon: entry.icon || previous?.icon || "", diamondCount: entry.diamondCount ?? previous?.diamondCount ?? null });
  }
  function add(list, needsDetails = false) {
    if (!Array.isArray(list)) return;
    for (const raw of list) {
      const entry = normalizeGiftEntry(raw);
      merge(entry);
      if (needsDetails) simplified.add(entry.id);
    }
  }
  add(data?.gifts);
  for (const page of Array.isArray(data?.pages) ? data.pages : []) {
    add(page?.gifts);add(page?.remaining_gifts, true);add(page?.lite_gifts, true);
    for (const section of Array.isArray(page?.section_info) ? page.section_info : []) {
      add(section?.gifts);add(section?.remaining_gifts, true);add(section?.lite_gifts, true);
    }
  }
  if (!gifts.size) throw new Error("抖音礼物列表为空或格式错误");
  const incomplete = id => !gifts.get(id)?.icon || gifts.get(id)?.diamondCount == null;
  const pending = [...simplified].filter(incomplete);
  // Bounded GET batches avoid long URLs and large single responses without
  // limiting how many gifts a directory may contain. Persist only at completion.
  for (let offset = 0; offset < pending.length; offset += 100) {
    signal?.throwIfAborted();
    const ids = pending.slice(offset, offset + 100), requested = new Set(ids);
    const detailQuery = new URLSearchParams(query);
    detailQuery.set("gift_ids", ids.join(","));
    const details = await fetchGiftData(`${origin}/webcast/gift/detail/?${detailQuery}`, options("application/json"), fetchImpl);
    if (Array.isArray(details?.gifts)) {
      for (const raw of details.gifts) {
        const entry = normalizeGiftEntry(raw);
        if (requested.has(entry.id)) merge(entry);
      }
    }
    if (ids.some(incomplete)) throw new Error("礼物详情未完整返回，请重新同步，已保留上次成功的礼物库");
  }
  signal?.throwIfAborted();
  return [...gifts.values()];
}
