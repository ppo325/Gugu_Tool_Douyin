import {createAchievementToasts} from './achievementToasts.js';
import {normalizeAchievementLayout, normalizeAchievementPresentation, achievementScaleRange} from '../achievements/achievementPresentation.js';
import {decorateEditor, isEditorLocked} from './editorAppearance.js';
import {endLayoutPreview, previewLayout} from './layoutSync.js';

export function createAchievementOutput({events, withToken, saveLayout}) {
  const host = document.querySelector('#achievementToasts');
  const achievementOutline = document.querySelector('#achievementOutline');
  const achievementResize = achievementOutline.querySelector('button');
  decorateEditor(achievementOutline, {id:'achievements', label:'成就通知 · 拖动移动', rotate:false});
  const render = createAchievementToasts(host, key => withToken('/achievement-image?key=' + encodeURIComponent(key)));
  let presentation = normalizeAchievementPresentation();
  let editing = false, routed = false, snapshot;
  let geometry = normalizeAchievementLayout(), drag, saving;
  events.addEventListener('achievements', event => {
    snapshot = JSON.parse(event.data);
    if (routed) render(snapshot);
  });
  host.hidden = true;
  achievementOutline.hidden = true;

  function toastWidth(scale) { return Math.min(scale * 320, innerWidth, innerHeight); }

  function paintGeometry(value) {
    geometry = normalizeAchievementLayout(value);
    const {x, y, scale} = geometry;
    const width = toastWidth(scale);
    const height = width / 5;
    const left = x * (innerWidth - width);
    const top = y * (innerHeight - height);
    document.documentElement.style.setProperty('--achievement-scale', String(scale));
    achievementResize.title = '拖动等比缩放 · ' + Math.round(scale * 100) + '%';
    host.style.left = achievementOutline.style.left = left + 'px';
    achievementOutline.style.top = top + 'px';
    host.style.setProperty('--achievement-top', top + 'px');
    // Place the first toast at the anchor. Fill down, then use the space above.
    const below = height > 0 ? Math.min(4, Math.floor((innerHeight - top - height + 0.001) / height)) : 4;
    const aboveStep = below < 4 ? Math.min(1, top / ((4 - below) * height)) : 1;
    for (let slot = 1; slot < 5; slot++) {
      host.style.setProperty('--achievement-slot-' + slot, String(slot <= below ? slot : (below - slot) * aboveStep));
    }
  }

  function applyGeometry() {
    if (!drag && !saving) paintGeometry(presentation);
  }

  function limitAchievementScale(width) {
    const max = Math.min(achievementScaleRange.max, innerWidth / 320, innerHeight / 320);
    return Math.round(Math.max(achievementScaleRange.min, Math.min(max, width / 320)) * 1000) / 1000;
  }

  async function saveGeometry(payload) {
    saving = true;
    try { await saveLayout(payload); }
    catch (error) { console.error(error); }
    finally {
      endLayoutPreview('achievement-layout', payload);
      saving = false;
      applyGeometry();
    }
  }

  function endDrag(cancel = false) {
    const active = drag;
    if (!active) return;
    drag = undefined;
    if (active.target.hasPointerCapture(active.id)) active.target.releasePointerCapture(active.id);
    const sameGeometry = Object.keys(geometry).every(key => geometry[key] === active.geometry[key]);
    if (cancel || sameGeometry) {
      if (active.moved) endLayoutPreview('achievement-layout', geometry);
      applyGeometry();
      return;
    }
    void saveGeometry(geometry);
  }

  achievementOutline.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !editing || isEditorLocked('achievements') || saving || drag) return;
    event.preventDefault();
    event.stopPropagation();
    const resize = event.target === achievementResize;
    const target = resize ? achievementResize : achievementOutline;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, geometry, width:toastWidth(geometry.scale), resize, target};
    target.setPointerCapture(event.pointerId);
  });
  addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 2) return;
    drag.moved = true;
    if (drag.resize) paintGeometry({...drag.geometry, scale:limitAchievementScale(drag.width + (-dx + dy / 5) / 1.04)});
    else paintGeometry({...drag.geometry,
      x:drag.geometry.x + dx / Math.max(1, innerWidth - drag.width),
      y:drag.geometry.y + dy / Math.max(1, innerHeight - drag.width / 5)});
    previewLayout('achievement-layout', geometry);
  });
  addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) endDrag();
  });
  addEventListener('pointercancel', event => { if (drag?.id === event.pointerId) endDrag(true); });
  achievementOutline.addEventListener('lostpointercapture', event => { if (drag?.id === event.pointerId) endDrag(true); });
  achievementResize.addEventListener('keydown', event => {
    const step = {ArrowLeft:0.05, ArrowDown:-0.05, ArrowRight:-0.05, ArrowUp:0.05}[event.key];
    if (step === undefined || !editing || isEditorLocked('achievements') || drag || saving) return;
    event.preventDefault();
    paintGeometry({...geometry, scale:limitAchievementScale(toastWidth(geometry.scale) + step * 320)});
    void saveGeometry(geometry);
  });
  addEventListener('resize', () => paintGeometry(geometry));
  addEventListener('blur', () => endDrag(true));
  addEventListener('keydown', event => { if (event.key === 'Escape') endDrag(true); });
  addEventListener('output-editor-locks-changed', () => {
    if (isEditorLocked('achievements')) endDrag(true);
  });

  return {
    update(config, editMode, enabled, zIndex) {
      presentation = normalizeAchievementPresentation(config);
      const nextRoute = enabled === true;
      editing = nextRoute && editMode;
      if (!editing) endDrag(true);
      if (routed !== nextRoute) {
        routed = nextRoute;
        host.hidden = !routed;
        if (!routed) snapshot = undefined;
        render(routed ? snapshot : null);
      }
      achievementOutline.hidden = !editing;
      if (zIndex !== undefined) host.style.zIndex = String(zIndex);
      applyGeometry();
    }
  };
}
