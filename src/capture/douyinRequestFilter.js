const imagePath = /\.(?:avif|apng|bmp|gif|ico|jpe?g|png|svg|webp)(?:~|$)/i;
const videoPath = /\.(?:mp4|m3u8|mpd|flv|ts)$/i;
const streamHost = /^(?:pull|pull-flv|pull-hls|msspull|mcspull)[-0-9]*[.-]/;
const unnecessaryPaths = ['/aweme/v1/web/aweme/post', '/aweme/v1/play', '/webcast/room/nonverbal', '/webcast/room/pixel'];
const logHosts = new Set(['bd.douyin.com', 'log.douyin.com', 'log.snssdk.com']);

export const douyinRequestUrls = [
  '*://*.douyin.com/*', '*://*.douyinpic.com/*', '*://*.douyinvod.com/*',
  '*://*.douyincdn.com/*', '*://log.snssdk.com/*'
];

// Older cached web clients omit the panel source and receive an incomplete
// catalog. Preserve all room/login parameters and leave explicit sources alone.
export function completeDouyinGiftListUrl({url, method} = {}) {
  if (method && method !== 'GET') return undefined;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'live.douyin.com' ||
        parsed.pathname !== '/webcast/gift/list/' || parsed.searchParams.has('fetch_giftlist_from')) return undefined;
    parsed.searchParams.set('fetch_giftlist_from', '3');
    return parsed.href;
  } catch { return undefined; }
}

export function shouldBlockDouyinRequest({url, resourceType} = {}) {
  try {
    const parsed = new URL(url);
    if (!['https:', 'http:'].includes(parsed.protocol)) return false;
    const {hostname, pathname} = parsed;
    // Member and star-guard emoji share CDN hosts with videos. Classify the
    // resource instead of blocking douyinpic/douyinvod wholesale.
    if (['image', 'script', 'stylesheet', 'font', 'mainFrame', 'subFrame'].includes(resourceType) || imagePath.test(pathname)) return false;
    if (/\/(?:captcha|verify|verification)(?:[/_-]|$)/i.test(pathname)) return false;
    if (logHosts.has(hostname)) return true;
    if (hostname === 'douyin.com' || hostname.endsWith('.douyin.com')) {
      return videoPath.test(pathname) || unnecessaryPaths.some(path => pathname === path || pathname.startsWith(path + '/'));
    }
    if (hostname.endsWith('.douyincdn.com') && streamHost.test(hostname)) return true;
    if (hostname.endsWith('.douyinvod.com') || hostname.endsWith('.douyinpic.com')) return videoPath.test(pathname);
  } catch { /* Malformed or unrelated URLs are not a reason to block. */ }
  return false;
}
