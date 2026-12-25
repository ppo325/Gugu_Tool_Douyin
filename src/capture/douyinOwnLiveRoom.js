const liveOrigin = 'https://live.douyin.com';
const ownProfile = liveOrigin + '/webcast/user/me/?aid=6383&device_platform=web&live_id=1&room_id=0';
const webRoomId = /^[1-9]\d{0,19}$/;

export async function lookupOwnLiveRoom(fetchProfile) {
  const response = await fetchProfile(ownProfile, {
    credentials: 'include',
    cache: 'no-store',
    redirect: 'error',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) return '';
  const { status_code: status, data } = await response.json();
  const id = data?.web_rid;
  return status === 0 && typeof id === 'string' && webRoomId.test(id) ? liveOrigin + '/' + id : '';
}

function getWebRoomId(value) {
  if (webRoomId.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.origin !== liveOrigin || url.username || url.password) return '';
    const id = url.pathname.replace(/^\/|\/$/g,'');
    return webRoomId.test(id) ? id : '';
  } catch { return ''; }
}

export async function applyLoginRoomSuggestion(url, { current, active, confirm, save }) {
  const id = getWebRoomId(url);
  if (!id || url !== liveOrigin + '/' + id || !active()) return;
  const previous = current();
  if (getWebRoomId(previous) === id) return;
  if (previous && !await confirm(previous)) return;
  if (active() && current() === previous) save(url);
}
