import { createPrisonGiftAnimation } from './prisonGiftAnimation.js';
import { GIFT_ANIMATION_DURATION_MS } from '../overtime/giftAnimationTiming.js';
import { previewLayout, endLayoutPreview } from './layoutSync.js';
import { normalizeGiftQueueConfig, sortGiftQueueEntries, formatGiftQueueCoins } from '../giftQueue/giftQueueConfig.js';
import { roundedTextOutline } from '../modules/danmaku/legacy/dist/renderer/assets/textOutline.js';
import { decorateEditor, editorAngle, isEditorLocked } from './editorAppearance.js';

const avatarFallback = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="20" r="11" fill="currentColor"/><path d="M9 53Q9 34 30 34T51 53" fill="currentColor"/></svg>';
const imagePattern = /^(https?:\/\/|data:image\/(?:png|webp|jpeg|gif|svg\+xml)[;,]|\/(?!\/))/i;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createGiftQueueView(host) {
  host.classList.add('gift-queue-host');
  const list = document.createElement('div');
  list.className = 'gift-queue-list';
  const content = document.createElement('div');
  content.className = 'gift-queue-content-output';
  const title = document.createElement('div');
  title.className = 'gift-queue-title';
  content.append(title, list);
  host.append(content);
  const flightRoot = document.createElement('div');
  flightRoot.className = 'gift-queue-flight-root';
  document.body.append(flightRoot);
  const flight = createPrisonGiftAnimation(host, flightRoot, { queueTarget: host, durationMs: GIFT_ANIMATION_DURATION_MS });
  const outline = document.createElement('div');
  outline.className = 'gift-queue-outline';
  outline.innerHTML = `
    <button type="button" class="browser-resize-handle west" data-queue-width="west" aria-label="礼物排队左侧调整宽度"></button>
    <button type="button" class="browser-resize-handle east" data-queue-width="east" aria-label="礼物排队右侧调整宽度"></button>
    <button type="button" class="gift-queue-resize browser-resize-handle" aria-label="礼物排队等比缩放"></button>`;
  document.body.append(outline);
  decorateEditor(outline, { id: 'gift-queue', label: '礼物排队 · 两侧调整宽度 / 右下等比缩放', rotate: false });

  let config = normalizeGiftQueueConfig(), options = { enabled: false, canvasWidth: 1280, zIndex: 10 };
  let state = { revision: -1, entries: [] }, editing = false, drag, pendingLayout, signature = '';
  let scaleFactor = 1, height = 0, previousOrder = [];
  const rows = new Map();

  function updateOutline() {
    const rect = host.getBoundingClientRect();
    Object.assign(outline.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: Math.max(32, rect.height) + 'px' });
    outline.hidden = !options.enabled;
  }

  function layoutGeometry() {
    scaleFactor = Math.max(.01, innerWidth / (options.canvasWidth || 1280)) * config.layout.scale;
    const ordered = sortGiftQueueEntries(state.entries || []);
    previousOrder = ordered.map(entry => entry.id);
    const visible = ordered.slice(0, config.displayCount);
    const lineHeight = Math.max(config.showAvatar ? config.spacing.avatarSize : 0, config.textStyle.fontSize * 1.45);
    flightRoot.style.zIndex = String(options.zIndex);
    const titleHeight = config.title.text ? config.title.fontSize * 1.35 : 0;
    const listHeight = visible.length ? visible.length * lineHeight + (visible.length - 1) * config.spacing.rowGap : 0;
    height = titleHeight + listHeight + (titleHeight && listHeight ? config.spacing.rowGap : 0);
    title.textContent = config.title.text;
    title.hidden = !titleHeight;
    Object.assign(title.style, {
      fontFamily: config.title.fontFamily, fontSize: config.title.fontSize + 'px', color: config.title.color,
      lineHeight: titleHeight + 'px', marginBottom: (listHeight ? config.spacing.rowGap : 0) + 'px',
      textShadow: roundedTextOutline(config.title.strokeWidth, config.title.strokeColor)
    });
    Object.assign(host.style, {
      left: config.layout.x * 100 + '%', top: config.layout.y * 100 + '%',
      width: config.layout.width * scaleFactor + 'px', height: height * scaleFactor + 'px',
      zIndex: String(options.zIndex), transform: 'rotate(' + editorAngle('gift-queue') + 'deg)'
    });
    Object.assign(content.style, { width: config.layout.width + 'px', transform: 'scale(' + scaleFactor + ')' });
    list.style.height = listHeight + 'px';
    list.style.rowGap = config.spacing.rowGap + 'px';
    updateOutline();
    flight.remeasure();
    return visible;
  }

  function setAvatar(record, entry) {
    const url = imagePattern.test(entry.avatarUrl || '') ? entry.avatarUrl : '';
    record.avatar.hidden = !config.showAvatar;
    if (record.avatarUrl === url) return;
    record.avatarUrl = url;
    record.avatar.innerHTML = avatarFallback;
    if (url) {
      const image = document.createElement('img');
      image.alt = '';
      image.referrerPolicy = 'no-referrer';
      image.onerror = () => { if (record.avatarUrl === url) { record.avatarUrl = ''; record.avatar.innerHTML = avatarFallback; } };
      image.src = url;
      record.avatar.replaceChildren(image);
    }
  }

  function createRow(entry) {
    const row = document.createElement('div');
    row.className = 'gift-queue-row';
    row.dataset.entryId = entry.id;
    const avatar = document.createElement('span'); avatar.className = 'gift-queue-avatar';
    const name = document.createElement('span'); name.className = 'gift-queue-name';
    const count = document.createElement('span'); count.className = 'gift-queue-count';
    row.append(avatar, name, count);
    return { row, avatar, name, count, avatarUrl: undefined };
  }

  function renderFlights() {
    flight.render({ enabled: options.enabled && state.enabled !== false && config.giftAnimation.enabled,
      giftAnimations: (state.giftAnimations || []).map(effect => {
        const index = previousOrder.indexOf(effect.id);
        const impactLabel = index >= config.displayCount ? state.entries.find(entry => entry.id === effect.id)?.nickname : undefined;
        return { ...effect, impactLabel };
      }),
      config: { giftAnimationScale: config.giftAnimation.scale } });
  }

  function render(animate = false) {
    const before = new Map();
    const oldOrder = previousOrder;
    if (animate === true && options.enabled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [...list.children].forEach((row, index) => before.set(row.dataset.entryId, { index, top: row.getBoundingClientRect().top }));
    }
    const visible = layoutGeometry();
    const ids = new Set(visible.map(entry => entry.id));
    for (const [id, record] of rows) {
      if (ids.has(id)) continue;
      record.row.remove();
      rows.delete(id);
    }
    const shadow = roundedTextOutline(config.textStyle.strokeWidth * scaleFactor, config.textStyle.strokeColor);
    for (const [index, entry] of visible.entries()) {
      let record = rows.get(entry.id);
      const fresh = !record;
      if (!record) { record = createRow(entry); rows.set(entry.id, record); }
      if (list.children[index] !== record.row) list.insertBefore(record.row, list.children[index] || null);
      record.row.style.minHeight = Math.max(config.showAvatar ? config.spacing.avatarSize : 0, config.textStyle.fontSize * 1.45) + 'px';
      record.row.style.gap = config.spacing.identityGap + 'px';
      record.avatar.style.width = record.avatar.style.height = config.spacing.avatarSize + 'px';
      for (const node of [record.name, record.count]) Object.assign(node.style, {
        fontFamily: config.textStyle.fontFamily, fontSize: config.textStyle.fontSize + 'px',
        color: config.textStyle.color, textShadow: shadow
      });
      record.name.textContent = entry.nickname || '神秘观众';
      record.name.title = entry.nickname || '神秘观众';
      record.count.textContent = formatGiftQueueCoins(entry.totalValue);
      setAvatar(record, entry);
      let previous = before.get(entry.id);
      if (!previous && before.size) {
        const oldIndex = oldOrder.indexOf(entry.id);
        if (oldIndex >= config.displayCount && oldIndex > index) {
          previous = { index: oldIndex, top: host.getBoundingClientRect().bottom };
        }
      }
      if (previous && previous.index !== index) {
        record.motion?.cancel();
        const dy = (previous.top - record.row.getBoundingClientRect().top) / scaleFactor;
        const rising = previous.index > index;
        const frames = rising ? [
          { transform: 'translateY(' + dy + 'px)', zIndex: 2 },
          { transform: 'translate(18px,' + (dy - 7) + 'px) scale(1.075)', offset: .22, zIndex: 2 },
          { transform: 'translate(18px,-7px) scale(1.075)', offset: .78, zIndex: 2 },
          { transform: 'translate(0,0)', zIndex: 2 }
        ] : [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }];
        record.motion = record.row.animate(frames, { duration: rising ? 540 : 420, delay: rising ? 0 : 75, easing: 'ease-in-out', fill: 'backwards' });
      }
      if (fresh && options.enabled && editing && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        record.row.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 180, easing: 'ease-out' });
      }
    }
  }

  async function saveLayout(previous) {
    const entry = { previous, next: { ...config.layout } };
    pendingLayout = entry;
    const url = new URL('/control/gift-queue-layout', location.href);
    const token = window['__OVERLAY_TOKEN__'] || new URLSearchParams(location.search).get('token');
    if (token) url.searchParams.set('token', token);
    try {
      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry.next) });
      if (!response.ok) throw Error('礼物排队位置保存失败');
      outline.removeAttribute('data-error');
    } catch (error) {
      if (pendingLayout === entry) { config.layout = entry.previous; pendingLayout = undefined; render(); }
      outline.dataset.error = 'true'; outline.title = error.message;
    } finally { endLayoutPreview('gift-queue-layout', entry.next); }
  }

  outline.addEventListener('pointerdown', event => {
    if (!editing || isEditorLocked('gift-queue') || event.button !== 0 || event.target.closest('.output-editor-lock, .output-editor-angle')) return;
    event.preventDefault(); event.stopPropagation();
    drag = {
      pointerId: event.pointerId, x: event.clientX, y: event.clientY, layout: { ...config.layout }, scaleFactor,
      widthSide: event.target.dataset.queueWidth, scale: event.target.closest('.gift-queue-resize') !== null
    };
    outline.setPointerCapture(event.pointerId);
  });
  outline.addEventListener('pointermove', event => {
    if (drag?.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    const { layout, scaleFactor } = drag;
    if (drag.widthSide) {
      const west = drag.widthSide === 'west';
      const move = west ? clamp(dx, (-1 - layout.x) * innerWidth, (1 - layout.x) * innerWidth) : dx;
      config.layout.width = clamp(layout.width + (west ? -move : move) / scaleFactor, 160, 3840);
      if (west) config.layout.x = clamp(layout.x + (layout.width - config.layout.width) * scaleFactor / innerWidth, -1, 1);
    } else if (drag.scale) {
      const delta = (dx + dy) / Math.max(1, layout.width * scaleFactor);
      config.layout.scale = clamp(layout.scale * (1 + delta), .1, 5);
    } else {
      config.layout.x = clamp(layout.x + dx / innerWidth, -1, 1);
      config.layout.y = clamp(layout.y + dy / innerHeight, 0, 1);
    }
    render();
    previewLayout('gift-queue-layout', config.layout);
  });
  function cancel() {
    if (!drag) return;
    endLayoutPreview('gift-queue-layout', config.layout);
    const pending = drag; drag = undefined; config.layout = pending.layout;
    if (outline.hasPointerCapture(pending.pointerId)) outline.releasePointerCapture(pending.pointerId);
    render();
  }
  outline.addEventListener('pointerup', event => {
    if (drag?.pointerId !== event.pointerId) return;
    const previous = drag.layout; drag = undefined;
    if (outline.hasPointerCapture(event.pointerId)) outline.releasePointerCapture(event.pointerId);
    void saveLayout(previous);
  });
  outline.addEventListener('lostpointercapture', cancel);
  outline.addEventListener('pointercancel', cancel);
  const resize = () => render();
  const editorChanged = event => {
    editing = Boolean(event.detail.enabled ?? event.detail.editing ?? editing);
    if (!editing || isEditorLocked('gift-queue')) cancel();
  };
  const locksChanged = () => { if (isEditorLocked('gift-queue')) cancel(); };
  const escape = event => { if (event.key === 'Escape') cancel(); };
  addEventListener('resize', resize);
  addEventListener('output-editor-state', editorChanged);
  addEventListener('output-editor-locks-changed', locksChanged);
  addEventListener('blur', cancel);
  addEventListener('keydown', escape);
  const observer = new ResizeObserver(updateOutline);
  observer.observe(content);

  return {
    setState(value) {
      if (!value || value.revision <= state.revision) return;
      state = value;
      render(true);
      renderFlights();
    },
    setConfig(value, nextOptions = {}) {
      const incoming = normalizeGiftQueueConfig(value);
      const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
      if (drag) {
        if (equal(incoming.layout, drag.layout)) incoming.layout = { ...config.layout };
        else cancel();
      }
      if (pendingLayout) {
        if (equal(incoming.layout, pendingLayout.previous)) incoming.layout = { ...pendingLayout.next };
        else pendingLayout = undefined;
      }
      const mergedOptions = { ...options, ...nextOptions };
      const { entries, ...presentation } = incoming;
      const nextSignature = JSON.stringify([presentation, mergedOptions]);
      if (nextSignature === signature) return;
      signature = nextSignature; config = incoming; options = mergedOptions;
      host.hidden = !options.enabled;
      if (!options.enabled) cancel();
      render();
      renderFlights();
    },
    dispose() {
      cancel(); flight.dispose(); flightRoot.remove(); observer.disconnect(); rows.clear(); host.replaceChildren(); outline.remove();
      removeEventListener('resize', resize);
      removeEventListener('output-editor-state', editorChanged);
      removeEventListener('output-editor-locks-changed', locksChanged);
      removeEventListener('blur', cancel);
      removeEventListener('keydown', escape);
    },
    debug() { return { rows: rows.size, enabled: options.enabled, editing, locked: isEditorLocked('gift-queue'), dragging: Boolean(drag), layout: { ...config.layout }, height }; }
  };
}
