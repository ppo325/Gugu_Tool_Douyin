import { lookupOwnLiveRoom } from './douyinOwnLiveRoom.js';
import { EmbeddedDouyinBrowser } from "./embeddedDouyinBrowser.js";
import { showDouyinAttentionPage, setDouyinAttentionPage } from "./douyinPageSession.js";
import { normalizeDouyinLoginCookies, syncDouyinLoginCredentials } from "./douyinLoginCredentials.js";

const loginUrl = "https://www.douyin.com/";
const liveHomeUrl = "https://live.douyin.com/";
const browser = new EmbeddedDouyinBrowser({onClose: () => stopLoginCookieWatch()});
const pendingPageOpens = new Map();
let loginWatchTimer;
let loginWatchGeneration = 0;
let checkingGeneration;
let credentialsGeneration = 0;
let activeCheck;
const loginListeners = new Set();

export function setDouyinLoginParent(parentWindow) { browser.parentWindow = parentWindow; }

export function onDouyinLoginChange(listener) {
  loginListeners.add(listener);
  return () => loginListeners.delete(listener);
}

export async function launchDouyinBrowserLogin() {
  const generation = credentialsGeneration;
  if (showDouyinAttentionPage()) return { ok: false, pending: true, message: "已打开需要检查的直播网页，请完成登录或验证后重试采集" };
  try { await browser.load(loginUrl, { show: true, focus: true }); }
  catch { return unverifiedLogin("抖音登录网页暂时打不开，请检查网络后重试"); }
  if (generation !== credentialsGeneration) return switchingAccount();
  const result = await checkCurrentDouyinBrowserLogin();
  if (generation !== credentialsGeneration) return switchingAccount();
  if (!result.ok) {
    if (browser.hasWindow()) startLoginCookieWatch();
    return { ok: false, message: "已打开内置抖音浏览器，请扫码登录抖音号，登录后网页保持打开", browser: "内置 Chromium", pending: true, cookieCount: result.cookieCount };
  }
  return { ...await withOwnLiveRoom(result, generation), browser: "内置 Chromium" };
}

export async function ensureDouyinLoginOnStartup() {
  const generation = credentialsGeneration;
  const result = await checkCurrentDouyinBrowserLogin();
  if (generation !== credentialsGeneration) return undefined;
  return !result.ok && !result.unknown && !result.expired ? launchDouyinBrowserLogin() : result;
}

export async function syncDouyinBrowserLogin() { return checkCurrentDouyinBrowserLogin(); }

export function closeManagedDouyinBrowser() {
  stopLoginCookieWatch();
  browser.close();
}

export async function clearManagedDouyinBrowserData() {
  credentialsGeneration++;
  stopLoginCookieWatch();
  browser.close(true);
  setDouyinAttentionPage(undefined);
  await browser.clearStorage();
  await syncDouyinLoginCredentials([]);
}

export async function switchDouyinBrowserAccount() {
  await clearManagedDouyinBrowserData();
  return launchDouyinBrowserLogin();
}

export function checkCurrentDouyinBrowserLogin() {
  const generation = credentialsGeneration;
  if (activeCheck?.generation === generation) return activeCheck.promise;
  const check = { generation, promise: verifyLogin(generation)
    .catch(() => generation === credentialsGeneration ? unverifiedLogin() : switchingAccount())
    .finally(() => { if (activeCheck === check) activeCheck = undefined; }) };
  activeCheck = check;
  return check.promise;
}

export async function openDouyinBrowserPage(url, options = {}) {
  const pending = pendingPageOpens.get(url);
  if (pending) return pending;
  const task = browser.load(url, {show: options.show === true, focus: options.focus === true, reload: options.reload === true}).finally(() => {
    if (pendingPageOpens.get(url) === task) pendingPageOpens.delete(url);
  });
  pendingPageOpens.set(url, task);
  await task;
  await checkCurrentDouyinBrowserLogin();
  return task;
}

function unverifiedLogin(message = "暂时无法验证抖音网页登录状态，请检查网络或打开登录页") {
  return { ok: false, unknown: true, message };
}

function switchingAccount() {
  return { ok: false, pending: true, message: "正在切换抖音账号" };
}

async function verifyLogin(generation) {
  const cookies = normalizeDouyinLoginCookies(await browser.getCookies());
  if (generation !== credentialsGeneration) return switchingAccount();
  const cookieCount = cookies.length;
  if (!cookies.some(cookie => cookie.name === "sid_tt")) {
    await syncDouyinLoginCredentials([]);
    if (generation !== credentialsGeneration) return switchingAccount();
    return { ok: false, verified: false, message: "未登录抖音，可使用内置浏览器扫码登录", cookieCount };
  }

  const response = await browser.fetch(liveHomeUrl, {
    credentials: "include",
    cache: "no-store",
    redirect: "error",
    headers: { Accept: "text/html" },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) return unverifiedLogin();
  // Login is provided by the official live page's header state, including in
  // escaped script data. A retained cookie alone is not proof of a valid login.
  const html = (await response.text()).replace(/\\+"/g, '"');
  if (generation !== credentialsGeneration) return switchingAccount();
  const flags = new Set(Array.from(
    html.matchAll(/"(?:defaultHeaderUserInfo|headerUserInfo)"\s*:\s*\{\s*"isLogin"\s*:\s*(true|false)\b/g),
    match => match[1]
  ));
  if (flags.size !== 1) return unverifiedLogin();
  const ok = flags.has("true");
  await syncDouyinLoginCredentials(ok ? cookies : []);
  if (generation !== credentialsGeneration) return switchingAccount();
  return { ok, verified: true, expired: !ok, cookieCount,
    message: ok ? "抖音网页登录已验证" : "抖音网页登录已失效，请重新扫码" };
}

async function withOwnLiveRoom(result, generation) {
  const roomUrl = await lookupOwnLiveRoom((url,options) => browser.fetch(url,options)).catch(() => "");
  if (generation !== credentialsGeneration) return switchingAccount();
  return roomUrl ? {...result, roomUrl} : {...result, message: result.message + "，抖音暂未提供此账号的直播间链接"};
}

function startLoginCookieWatch() {
  if (loginWatchTimer) return;
  const generation = ++loginWatchGeneration;
  loginWatchTimer = setInterval(() => void tickLoginCookieWatch(generation), 3000);
  loginWatchTimer.unref?.();
}

async function tickLoginCookieWatch(generation) {
  if (generation !== loginWatchGeneration || checkingGeneration === generation || !browser.hasWindow()) return;
  checkingGeneration = generation;
  try {
    const result = await checkCurrentDouyinBrowserLogin();
    if (generation !== loginWatchGeneration || !browser.hasWindow()) return;
    if (result.ok) {
      const completed = await withOwnLiveRoom(result, credentialsGeneration);
      if (generation !== loginWatchGeneration || !completed.ok) return;
      stopLoginCookieWatch();
      for (const listener of loginListeners) listener(completed);
    }
  } catch { /* The user may still be logging in or the page may be navigating. */ }
  finally { if (checkingGeneration === generation) checkingGeneration = undefined; }
}

function stopLoginCookieWatch() {
  if (loginWatchTimer) clearInterval(loginWatchTimer);
  loginWatchTimer = undefined;
  loginWatchGeneration++;
}
