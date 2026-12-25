import { normalizeDanmakuRect } from "../../shared/danmakuRectBounds.js";

const params = new URLSearchParams(location.search);
const danmakuMoveOutline = document.querySelector("#danmakuMoveOutline");
const targetEditor = document.querySelector("#targetEditor");
const targetEditorPolygon = targetEditor.querySelector("polygon");
const targetHandles = document.querySelector("#targetHandles");
const danmakuFrame = document.querySelector("#danmakuFrame");
const zazaleFrame = document.querySelector("#zazaleFrame");
const resizeHandles = Array.from(document.querySelectorAll(".stage-resize-handle"));
let danmakuRect = parseRectangle(params.get("danmakuRect"));
let targetPoints = parseTargetPoints(params.get("targetPoints"));
let danmakuDrag;
let danmakuResize;
let targetDrag;
let targetHandleDrag;
let windowDrag;
let moduleVisible = { danmaku: true, zazale: true };
let layerOrder = ["danmaku", "zazale"];

function moduleUrl(value, params = {}) {
  if (!value) return "";
  const url = new URL(value);
  for (const [key, entry] of Object.entries(params)) url.searchParams.set(key, entry);
  return url.toString();
}

function loadContentFrame(frame, name, url) {
  frame.addEventListener("load", () => window.stageOverlay.notifyContentReady(name), { once: true });
  if (url) frame.src = url;
  else window.stageOverlay.notifyContentReady(name);
}

loadContentFrame(danmakuFrame, "danmaku", moduleUrl(params.get("danmakuUrl"), { stage: "1" }));
loadContentFrame(zazaleFrame, "zazale", moduleUrl(params.get("zazaleUrl")));
window.stageOverlay.onLayerOrder(order => { layerOrder = Array.isArray(order) ? order : layerOrder; renderModuleLayers(); });

applyDanmakuRect();
renderTargetEditor();
renderModuleVisibility();

window.stageOverlay.onDanmakuMoveMode(enabled => {
  document.body.classList.toggle("is-moving-danmaku", enabled);
  if (!enabled) { danmakuDrag = undefined; danmakuResize = undefined; }
});
window.stageOverlay.onDanmakuRect(rectangle => { danmakuRect = normalizeRectangle(rectangle); applyDanmakuRect(); });
window.stageOverlay.onTarget(nextTarget => { targetPoints = parseTargetPoints(nextTarget?.points); renderTargetEditor(); });
window.stageOverlay.onModuleVisibility(visible => { moduleVisible = { danmaku: visible.danmaku !== false, zazale: visible.zazale !== false }; renderModuleVisibility(); });

document.body.addEventListener("pointerdown", event => {
  if (event.button !== 0) return;
  windowDrag = event.pointerId;
  window.stageOverlay.startWindowDrag();
});
document.body.addEventListener("pointerup", endWindowDrag);
document.body.addEventListener("pointercancel", endWindowDrag);
window.addEventListener("blur", endWindowDrag);
document.body.addEventListener("dblclick", toggleDanmakuMoveMode);

function beginDanmakuDrag(event) {
  if (event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  danmakuDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, rectangle: { ...danmakuRect } };
  danmakuMoveOutline.setPointerCapture(event.pointerId);
}
danmakuMoveOutline.addEventListener("pointerdown", beginDanmakuDrag);
danmakuMoveOutline.addEventListener("pointermove", event => {
  if (!danmakuDrag || event.pointerId !== danmakuDrag.pointerId) return;
  danmakuRect = normalizeRectangle({ ...danmakuDrag.rectangle, x: danmakuDrag.rectangle.x + event.clientX - danmakuDrag.startX, y: danmakuDrag.rectangle.y + event.clientY - danmakuDrag.startY });
  applyDanmakuRect();
});
for (const type of ["pointerup", "pointercancel"]) {
  danmakuMoveOutline.addEventListener(type, event => {
    if (!danmakuDrag || event.pointerId !== danmakuDrag.pointerId) return;
    if (danmakuMoveOutline.hasPointerCapture(event.pointerId)) danmakuMoveOutline.releasePointerCapture(event.pointerId);
    danmakuDrag = undefined;
    window.stageOverlay.saveDanmakuRect(danmakuRect);
  });
}

resizeHandles.forEach(handle => handle.addEventListener("pointerdown", beginDanmakuResize));
targetEditorPolygon.addEventListener("pointerdown", beginTargetDrag);

function toggleDanmakuMoveMode(event) {
  if (event.target.closest?.(".stage-resize-handle")) return;
  event.preventDefault();
  event.stopPropagation();
  window.stageOverlay.toggleDanmakuMoveMode();
}

function endWindowDrag(event) {
  if (windowDrag !== event.pointerId && event.type !== "blur") return;
  windowDrag = undefined;
  window.stageOverlay.endWindowDrag();
}

function renderModuleLayers() {
  const index = module => layerOrder.indexOf(module);
  danmakuFrame.style.zIndex = String(10 + Math.max(0, layerOrder.length - index("danmaku")));
  zazaleFrame.style.zIndex = String(10 + Math.max(0, layerOrder.length - index("zazale")));
}

function beginDanmakuResize(event) {
  if (!document.body.classList.contains("is-moving-danmaku") || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  danmakuResize = { pointerId: event.pointerId, direction: event.currentTarget.dataset.direction, startX: event.clientX, startY: event.clientY, rectangle: { ...danmakuRect } };
  event.currentTarget.setPointerCapture(event.pointerId);
}

function beginTargetDrag(event) {
  if (!document.body.classList.contains("is-moving-danmaku") || event.button !== 0 || targetPoints.length < 3) return;
  event.preventDefault();
  event.stopPropagation();
  targetDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, points: targetPoints.map(point => ({ ...point })) };
  targetEditorPolygon.setPointerCapture(event.pointerId);
}

function beginTargetHandleDrag(event) {
  if (!document.body.classList.contains("is-moving-danmaku") || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  targetHandleDrag = { pointerId: event.pointerId, index: Number(event.currentTarget.dataset.index) };
  event.currentTarget.setPointerCapture(event.pointerId);
}

document.addEventListener("pointermove", event => {
  if (danmakuResize?.pointerId === event.pointerId) {
    danmakuRect = resizeRectangle(danmakuResize, event.clientX - danmakuResize.startX, event.clientY - danmakuResize.startY);
    applyDanmakuRect();
  }
  if (targetDrag?.pointerId === event.pointerId) {
    const offsetX = (event.clientX - targetDrag.startX) / innerWidth;
    const offsetY = (event.clientY - targetDrag.startY) / innerHeight;
    const xValues = targetDrag.points.map(point => point.x);
    const yValues = targetDrag.points.map(point => point.y);
    const shiftX = Math.max(.02 - Math.min(...xValues), Math.min(.98 - Math.max(...xValues), offsetX));
    const shiftY = Math.max(.02 - Math.min(...yValues), Math.min(.98 - Math.max(...yValues), offsetY));
    targetPoints = targetDrag.points.map(point => ({ x: point.x + shiftX, y: point.y + shiftY }));
    renderTargetEditor();
  }
  if (targetHandleDrag?.pointerId === event.pointerId) {
    targetPoints[targetHandleDrag.index] = { x: clamp(event.clientX / innerWidth), y: clamp(event.clientY / innerHeight) };
    renderTargetEditor();
  }
});
document.addEventListener("pointerup", finishEditorDrag);
document.addEventListener("pointercancel", finishEditorDrag);

function finishEditorDrag(event) {
  if (danmakuResize?.pointerId === event.pointerId) { danmakuResize = undefined; window.stageOverlay.saveDanmakuRect(danmakuRect); }
  if (targetDrag?.pointerId === event.pointerId) { targetDrag = undefined; window.stageOverlay.saveTarget({ points: targetPoints }); }
  if (targetHandleDrag?.pointerId === event.pointerId) { targetHandleDrag = undefined; window.stageOverlay.saveTarget({ points: targetPoints }); }
}

function resizeRectangle(drag, offsetX, offsetY) {
  const next = { ...drag.rectangle };
  if (drag.direction.includes("west")) { next.x += offsetX; next.width -= offsetX; }
  if (drag.direction.includes("east")) next.width += offsetX;
  if (drag.direction.includes("north")) { next.y += offsetY; next.height -= offsetY; }
  if (drag.direction.includes("south")) next.height += offsetY;
  if (next.width < 160) { if (drag.direction.includes("west")) next.x -= 160 - next.width; next.width = 160; }
  if (next.height < 120) { if (drag.direction.includes("north")) next.y -= 120 - next.height; next.height = 120; }
  return normalizeRectangle(next);
}

function renderTargetEditor() {
  targetEditorPolygon.setAttribute("points", targetPoints.map(point => `${point.x * 1000},${point.y * 1000}`).join(" "));
  if (targetHandles.children.length !== targetPoints.length) {
    targetHandles.replaceChildren(...targetPoints.map((_, index) => {
      const handle = document.createElement("div");
      handle.className = "stage-target-handle";
      handle.dataset.index = String(index);
      handle.addEventListener("pointerdown", beginTargetHandleDrag);
      return handle;
    }));
  }
  Array.from(targetHandles.children).forEach((handle, index) => { handle.style.left = `${targetPoints[index].x * 100}%`; handle.style.top = `${targetPoints[index].y * 100}%`; });
}

function applyDanmakuRect() {
  danmakuFrame.style.left = `${danmakuRect.x}px`;
  danmakuFrame.style.top = `${danmakuRect.y}px`;
  danmakuFrame.style.width = `${danmakuRect.width}px`;
  danmakuFrame.style.height = `${danmakuRect.height}px`;
  danmakuMoveOutline.style.left = `${danmakuRect.x}px`;
  danmakuMoveOutline.style.top = `${danmakuRect.y}px`;
  danmakuMoveOutline.style.width = `${danmakuRect.width}px`;
  danmakuMoveOutline.style.height = `${danmakuRect.height}px`;
}

function renderModuleVisibility() {
  danmakuFrame.hidden = !moduleVisible.danmaku;
  zazaleFrame.hidden = !moduleVisible.zazale;
  document.body.classList.toggle("is-danmaku-visible", moduleVisible.danmaku);
  document.body.classList.toggle("is-zazale-visible", moduleVisible.zazale);
}

function parseRectangle(value) { try { return normalizeRectangle(JSON.parse(value)); } catch { return normalizeRectangle(); } }
function normalizeRectangle(value = {}) { return normalizeDanmakuRect(value, { width: innerWidth, height: innerHeight }); }
function parseTargetPoints(value) {
  if (Array.isArray(value)) return normalizeTargetPoints(value);
  try { return normalizeTargetPoints(JSON.parse(value)); } catch { return []; }
}
function normalizeTargetPoints(value) { return Array.isArray(value) ? value.map(point => ({ x: clamp(Number(point?.x)), y: clamp(Number(point?.y)) })) : []; }
function clamp(value) { return Number.isFinite(value) ? Math.max(.02, Math.min(.98, value)) : .5; }
