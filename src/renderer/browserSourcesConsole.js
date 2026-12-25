export function createBrowserSourcesConsole({ save, onState }) {
  const rows = [...document.querySelectorAll('[data-browser-source-toggle]')].map(control => {
    const role = control.dataset.browserSourceToggle;
    return {
      role, control,
      status: document.querySelector(`[data-browser-source-status="${role}"]`),
      address: document.querySelector(`[data-browser-source-url="${role}"]`),
      copy: document.querySelector(`[data-browser-source-copy="${role}"]`)
    };
  });
  const enabled = { foreground: true, background: true };
  let pending = false;

  for (const { role, control, status, address, copy } of rows) {
    let copyTimer;
    control.addEventListener('change', async () => {
      if (pending) return;
      pending = true;
      for (const row of rows) row.control.disabled = true;
      status.textContent = '正在保存…';
      try {
        const next = await save({ browserSources: { ...enabled, [role]: control.checked } });
        pending = false;
        onState(next);
      } catch (error) {
        control.checked = enabled[role];
        status.textContent = `保存失败：${error.message || error}`;
      } finally {
        pending = false;
        for (const row of rows) row.control.disabled = false;
      }
    });
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address.value);
        copy.textContent = '已复制';
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => { copy.textContent = '复制'; }, 1200);
      } catch (error) {
        status.textContent = `复制失败：${error.message || error}`;
      }
    });
  }
  return {
    render(snapshot) {
      for (const { role, control, status, address, copy } of rows) {
        address.value = snapshot.browserUrls?.[role] || '';
        if(address.title!==address.value)address.title=address.value;
        copy.disabled = !address.value;
        if (pending) continue;
        enabled[role] = snapshot.config?.browserSources?.[role] !== false;
        control.checked = enabled[role];
        status.textContent = enabled[role] ? '已开启' : '已关闭 · 网页源停止渲染';
      }
    }
  };
}
