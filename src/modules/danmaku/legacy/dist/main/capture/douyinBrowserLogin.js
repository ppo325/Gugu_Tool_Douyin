import {
  launchDouyinBrowserLogin as launchEmbeddedLogin,
  syncDouyinBrowserLogin as syncEmbeddedLogin,
  openDouyinBrowserPage as openEmbeddedPage,
  checkCurrentDouyinBrowserLogin as checkEmbeddedLogin,
  closeManagedDouyinBrowser as closeEmbeddedBrowser
} from "../../../../../../capture/douyinBrowserLogin.js";

export async function launchDouyinBrowserLogin(...args) { return launchEmbeddedLogin(...args); }
export async function syncDouyinBrowserLogin(...args) { return syncEmbeddedLogin(...args); }
export async function openDouyinBrowserPage(...args) { return openEmbeddedPage(...args); }
export async function checkCurrentDouyinBrowserLogin(...args) { return checkEmbeddedLogin(...args); }
export function closeManagedDouyinBrowser(...args) { return closeEmbeddedBrowser(...args); }
