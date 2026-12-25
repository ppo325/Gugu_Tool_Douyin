import {app} from 'electron';
import {mkdir, rename, rm, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

let writes = Promise.resolve();
let lastSaved;

export function normalizeDouyinLoginCookies(cookies, now = Date.now() / 1000) {
  return cookies.filter(cookie => {
    const domain = String(cookie.domain || '').replace(/^\./, '').toLowerCase();
    return (domain === 'douyin.com' || domain.endsWith('.douyin.com')) &&
      cookie.name && cookie.value && !/[;\r\n]/.test(cookie.name) && !/[;\r\n]/.test(cookie.value) &&
      (!cookie.expirationDate || cookie.expirationDate > now);
  });
}

// This local snapshot stays outside exported configurations. Never send it to
// a signing service; the official page still uses Chromium's scoped Cookie jar.
export function syncDouyinLoginCredentials(cookies) {
  const values = new Map(cookies.map(cookie => [cookie.name, cookie.value]));
  const cookie = values.has('sid_tt') ? [...values].map(([name, value]) => `${name}=${value}`).join('; ') : '';
  const task = writes.catch(() => {}).then(async () => {
    const directory = app.getPath('userData');
    const path = join(directory, 'douyin-login.json');
    if (!cookie) { await rm(path, {force: true}); lastSaved = undefined; return; }
    if (cookie === lastSaved) return;
    await mkdir(directory, {recursive: true});
    const temporary = path + '.tmp';
    try {
      await writeFile(temporary, JSON.stringify({cookie, updatedAt: Date.now()}), {encoding: 'utf8', mode: 0o600});
      await rename(temporary, path); lastSaved = cookie;
    } finally { await rm(temporary, {force: true}); }
  });
  writes = task;
  return task;
}
