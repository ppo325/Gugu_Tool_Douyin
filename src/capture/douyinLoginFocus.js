// Leave the official login DOM in place; only emphasize its visible panel.
export const douyinLoginFocusScript = `(() => {
  if (location.hostname !== 'www.douyin.com') return;
  window.__guguLoginFocusCleanup?.();
  let mask, timer, misses = 0;
  const reset = () => { mask?.remove(); mask = undefined; };
  const cleanup = () => { clearInterval(timer); reset(); };
  window.__guguLoginFocusCleanup = cleanup;
  const tick = () => {
    document.querySelectorAll('video').forEach(video => { if (!video.paused) video.pause(); });
    const panel = document.querySelector('[id^="login-full-panel"]') || document.getElementById('login-panel-new');
    const style = panel && getComputedStyle(panel);
    const rect = panel?.getBoundingClientRect();
    const visible = rect && rect.width >= 50 && rect.height >= 50 && rect.right > 0 && rect.bottom > 0 && rect.left < innerWidth && rect.top < innerHeight && style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) >= 0.1;
    if (!visible) { reset(); if (++misses > 600) cleanup(); return; }
    misses = 0;
    panel.style.setProperty('z-index', '2147483641', 'important');
    if (style.position === 'static') panel.style.setProperty('position', 'relative', 'important');
    if (!mask?.isConnected && document.body) {
      mask = document.createElement('div'); mask.id = 'gugu-login-mask';
      mask.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:2147483640;pointer-events:none';
      document.body.append(mask);
    }
  };
  timer = setInterval(tick, 500); tick();
})()`;
