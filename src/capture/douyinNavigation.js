// Consume desktop links inside Chromium so they cannot invoke Windows.
export const externalApplicationSchemes = [
  'bitbrowser', 'adspower', 'hubstudio', 'vmlogin', 'morelogin', 'undetectable',
  'bytedance', 'snssdk1128', 'aweme', 'doupay', 'zlink'
];
const protectedSessions = new WeakSet();

export function installDouyinExternalProtocolBlocker(browserSession) {
  if (protectedSessions.has(browserSession)) return;
  for (const scheme of externalApplicationSchemes) {
    browserSession.protocol.handle(scheme, () => new Response('', {headers: {'content-type': 'text/plain'}}));
  }
  protectedSessions.add(browserSession);
}

export function isOfficialDouyinUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password &&
      (url.hostname === 'douyin.com' || url.hostname.endsWith('.douyin.com'));
  } catch { return false; }
}

export function isHttpUrl(value) {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); }
  catch { return false; }
}

function isAllowedFrameUrl(value, isMainFrame) {
  if (isHttpUrl(value)) return true;
  if (isMainFrame) return false;
  if (value === 'about:blank' || value === 'about:srcdoc') return true;
  try {
    const url = new URL(value);
    // Login verification can use an HTTPS frame on another service domain.
    return url.protocol === 'https:' || url.protocol === 'http:' ||
      (url.protocol === 'blob:' && /^https?:\/\//i.test(url.pathname));
  } catch { return false; }
}

const guardedContents = new WeakSet();
export function installDouyinNavigationGuard(contents, {onChildWindow} = {}) {
  if (guardedContents.has(contents)) return;
  guardedContents.add(contents);
  const children = new Set();
  contents.setWindowOpenHandler?.(({url}) => isHttpUrl(url) ? {
    action: 'allow',
    overrideBrowserWindowOptions: {webPreferences: {
      session: contents.session, nodeIntegration: false, contextIsolation: true,
      sandbox: contents.getLastWebPreferences?.()?.sandbox !== false, backgroundThrottling: false
    }}
  } : { action: 'deny' });
  contents.on('did-create-window', child => {
    children.add(child);
    child.once('closed', () => children.delete(child));
    child.webContents.setAudioMuted?.(true);
    const ua = contents.getUserAgent?.();
    if (ua) child.webContents.setUserAgent?.(ua);
    installDouyinNavigationGuard(child.webContents, {onChildWindow});
    onChildWindow?.(child);
  });
  contents.once('destroyed', () => {
    for (const child of children) if (!child.isDestroyed()) child.destroy();
    children.clear();
  });
  contents.on('will-frame-navigate', event => {
    if (!isAllowedFrameUrl(event.url, event.isMainFrame !== false)) event.preventDefault();
  });
  for (const name of ['will-navigate', 'will-redirect']) {
    contents.on(name, (event, legacyUrl, _inPlace, legacyMainFrame) => {
      const mainFrame = name === 'will-navigate' || (event.isMainFrame ?? legacyMainFrame) !== false;
      if (!isAllowedFrameUrl(event.url ?? legacyUrl, mainFrame)) event.preventDefault();
    });
  }
}
