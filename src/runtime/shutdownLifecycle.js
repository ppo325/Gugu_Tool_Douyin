export function createOwnedResourceShutdown(steps, reportError = console.error, { stepTimeoutMs = 5000 } = {}) {
  let complete = false;
  let running;
  return () => {
    if (complete) return running;
    complete = true;
    const pending = [];
    for (const step of steps) {
      try {
        const result = step?.();
        if (result && typeof result.then === "function") pending.push(waitForShutdownStep(result, stepTimeoutMs, reportError));
      } catch (error) { reportError(error); }
    }
    running = pending.length ? Promise.all(pending) : Promise.resolve();
    return running;
  };
}

function waitForShutdownStep(result, timeoutMs, reportError) {
  const task = Promise.resolve(result).catch(error => { reportError(error); });
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return task;
  return new Promise(resolve => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      reportError(new Error(`资源关闭超时（${timeoutMs}ms）`));
      finish();
    }, timeoutMs);
    task.then(finish, finish);
  });
}
