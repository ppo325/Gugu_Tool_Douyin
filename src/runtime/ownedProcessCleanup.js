import { spawn } from "node:child_process";

export function terminateOwnedProcessTree(child, { platform = process.platform, spawnTaskkill = spawn } = {}) {
  if (!child || child.killed) return Promise.resolve();
  const completion = waitForProcessExit(child);
  if (platform === "win32" && Number.isInteger(child.pid) && child.pid > 0) {
    try {
      const taskkill = spawnTaskkill("taskkill", ["/pid", String(child.pid), "/t", "/f"], { detached: true, stdio: "ignore", windowsHide: true });
      taskkill?.unref?.();
      return completion;
    } catch {}
  }
  try { child.kill?.(); } catch {}
  return completion;
}

function waitForProcessExit(child, timeoutMs = 3000) {
  return new Promise(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      child.removeListener?.("exit", finish);
      child.removeListener?.("close", finish);
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    child.once?.("exit", finish);
    child.once?.("close", finish);
  });
}
