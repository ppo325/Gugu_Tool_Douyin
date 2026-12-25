export function isDisposableBrowserBootstrapPage(value) {
  try {
    const url = new URL(value);
    return url.hostname === "live.douyin.com" && (url.pathname === "" || url.pathname === "/");
  } catch {
    return false;
  }
}
