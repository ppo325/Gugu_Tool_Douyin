import { impactDelayMs, signedThrowAngle } from "../shared/karasubonkThrow.js";
import {rotateTargetPoints} from '../shared/editorAngles.js';

let config = { target: { points: [] }, impact: {} };
let control = false;
let activeHandle = null;
let targetDrag = null;
let draggingWindow = false;
const isBrowserOutput = Boolean(document.querySelector("#targetEditor"));
const outputQuery = new URLSearchParams(location.search);
const accessToken = window.__OVERLAY_TOKEN__ || outputQuery.get("token") || "";
const targetLayer = document.querySelector(isBrowserOutput ? "#targetEditor" : "#target");
const target = targetLayer.querySelector("polygon");
const handles = document.querySelector(isBrowserOutput ? "#targetHandles" : "#handles");
const events = new (window.__OVERLAY_EVENT_SOURCE__ || EventSource)(withToken("/events"));
const isOutputWindow = outputQuery.get("window") === "1" || outputQuery.get("desktop") === "1";
const isStageWindow = new URLSearchParams(location.search).get("stage") === "1";
document.documentElement.dataset.stage = isStageWindow ? "1" : "0";
let physicsSimulator = null;
let physicsFPS = 60;
let physicsGravityMult = 1;
let physicsGravityReverse = false;
const physicsObjects = [];

events.addEventListener("config", event => {
  config = JSON.parse(event.data);
  updateConnectionWatermark();
  renderTarget();
});
events.addEventListener("bonk", event => throwGift(JSON.parse(event.data)));
if (!isBrowserOutput) targetLayer.addEventListener("pointerdown", beginTargetDrag);
window.addEventListener("resize", updateConnectionWatermark);

if (!isBrowserOutput) {
  document.addEventListener("dblclick", event => {
    if (event.target.classList.contains("handle")) return;
    if (isStageWindow) {
      window.parent.postMessage({ source: "zazale-stage", type: "toggle-danmaku-move-mode" }, "*");
      return;
    }
    control = !control;
    document.body.classList.toggle("control", control);
  });

  document.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.target.closest?.(".handle")) return;
    if (isStageWindow) return;
    draggingWindow = true;
    window.zazaleOverlay?.startWindowDrag();
  });

  document.addEventListener("pointerup", endWindowDrag);
  document.addEventListener("pointercancel", endWindowDrag);
  window.addEventListener("blur", endWindowDrag);
}

function endWindowDrag() {
  if (!draggingWindow) return;
  draggingWindow = false;
  window.zazaleOverlay?.endWindowDrag();
}

function updateConnectionWatermark() {
}

function renderTarget() {
  const points = config.target?.points || [];
  target.setAttribute("points", points.map(point => `${point.x * 1000},${point.y * 1000}`).join(" "));
  if (isBrowserOutput) return;
  handles.replaceChildren(...points.map((point, index) => {
    const handle = document.createElement("div");
    handle.className = "handle";
    handle.style.left = `${point.x * 100}%`;
    handle.style.top = `${point.y * 100}%`;
    handle.dataset.index = String(index);
    handle.addEventListener("pointerdown", beginDrag);
    return handle;
  }));
}

function beginDrag(event) {
  event.preventDefault();
  event.stopPropagation();
  activeHandle = Number(event.currentTarget.dataset.index);
  document.addEventListener("pointermove", dragHandle);
  document.addEventListener("pointerup", endDrag, { once: true });
  document.addEventListener("pointercancel", endDrag, { once: true });
}

function beginTargetDrag(event) {
  if (!control || event.button !== 0 || !isPointInsideTarget(event)) return;
  event.preventDefault();
  event.stopPropagation();
  targetDrag = {
    pointerX: event.clientX,
    pointerY: event.clientY,
    points: config.target.points.map(point => ({ ...point }))
  };
  targetLayer.setPointerCapture(event.pointerId);
  targetLayer.addEventListener("pointermove", dragTarget);
  targetLayer.addEventListener("pointerup", endTargetDrag, { once: true });
  targetLayer.addEventListener("pointercancel", endTargetDrag, { once: true });
}

function isPointInsideTarget(event) {
  const points = config.target?.points || [];
  const x = event.clientX / innerWidth;
  const y = event.clientY / innerHeight;
  let inside = false;
  for (let index = 0, previous = points.length - 1; index < points.length; previous = index++) {
    const currentPoint = points[index];
    const previousPoint = points[previous];
    const crosses = (currentPoint.y > y) !== (previousPoint.y > y)
      && x < (previousPoint.x - currentPoint.x) * (y - currentPoint.y) / (previousPoint.y - currentPoint.y) + currentPoint.x;
    if (crosses) inside = !inside;
  }
  return inside;
}

function dragTarget(event) {
  if (!targetDrag) return;
  const offsetX = (event.clientX - targetDrag.pointerX) / innerWidth;
  const offsetY = (event.clientY - targetDrag.pointerY) / innerHeight;
  const xValues = targetDrag.points.map(point => point.x);
  const yValues = targetDrag.points.map(point => point.y);
  const shiftX = Math.max(.02 - Math.min(...xValues), Math.min(.98 - Math.max(...xValues), offsetX));
  const shiftY = Math.max(.02 - Math.min(...yValues), Math.min(.98 - Math.max(...yValues), offsetY));
  config.target.points = targetDrag.points.map(point => ({ x: point.x + shiftX, y: point.y + shiftY }));
  renderTarget();
}

function endTargetDrag() {
  targetLayer.removeEventListener("pointermove", dragTarget);
  if (!targetDrag) return;
  targetDrag = null;
  fetch(withToken("/control/target"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(config.target) }).catch(() => undefined);
}

function dragHandle(event) {
  if (activeHandle === null) return;
  const point = { x: clamp(event.clientX / innerWidth), y: clamp(event.clientY / innerHeight) };
  config.target.points[activeHandle] = point;
  renderTarget();
}

function endDrag() {
  document.removeEventListener("pointermove", dragHandle);
  activeHandle = null;
  fetch(withToken("/control/target"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(config.target) }).catch(() => undefined);
}

function throwGift(event) {
  if (window.__OUTPUT_MODULE_ENABLED__?.zazale === false) return;
  setTimeout(() => {
    const size = Math.max(42, Math.min(240, 96 * (Number(event.scale) || 1)));
    const fromLeft = Math.random() > 0.5;
    const start = { x: fromLeft ? -size * 1.25 : innerWidth + size * .25, y: innerHeight * (.16 + Math.random() * .52) };
    const hit = hitPoint(start, size);
    const duration = Math.max(1, Number(event.flightDurationMs) || Math.max(.25, Number(config.impact?.throwDuration) || 1) * 1000);
    const rawAngle = randomBetween(Number(config.impact?.throwAngleMin) || -45, Number(config.impact?.throwAngleMax) || 45);
    const angle = signedThrowAngle(rawAngle, fromLeft);
    const spin = randomBetween(Number(config.impact?.spinSpeedMin) || 1, Number(config.impact?.spinSpeedMax) || 5) * (Math.random() > .5 ? 1 : -1);
    const sizeScale = Math.max(.1, Number(event.scale) || 1);
    const root = document.createElement("div");
    root.className = "bonk thrown";
    root.style.width = "100%";
    root.style.height = "100%";
    const pivot = document.createElement("div");
    pivot.className = "thrown";
    pivot.style.left = `${hit.x - size / 2}px`;
    pivot.style.top = `${hit.y - size / 2}px`;
    pivot.style.transform = `rotate(${angle}deg)`;
    const movement = document.createElement("div");
    movement.className = "animated";
    movement.style.animationName = fromLeft ? "throwLeft" : "throwRight";
    movement.style.animationDuration = `${duration}ms`;
    const image = document.createElement("img");
    image.className = "animated";
    image.src = event.image || "/assets/heart.png";
    image.style.objectFit = 'contain';
    image.style.width = `${size * sizeScale}px`;
    image.style.height = `${size * sizeScale}px`;
    if (Number(config.impact?.spinSpeedMin) === Number(config.impact?.spinSpeedMax)) {
      image.style.transform = `rotate(${-angle}deg)`;
    } else {
      image.style.animationName = spin < 0 ? "spinCounterClockwise" : "spinClockwise";
      image.style.animationDuration = `${3000 / Math.max(.1, Math.abs(spin))}ms`;
      image.style.animationIterationCount = "infinite";
    }
    movement.append(image);
    pivot.append(movement);
    root.append(pivot);
    document.body.append(root);

    const impactTimer = Math.max(1, Number(event.impactDelayMs) || impactDelayMs(duration));
    setTimeout(() => {
      if (!root.isConnected) return;
      root.classList.add("hit");
      impact(event.id, fromLeft, angle, event.weight || .2);
      movement.style.animationName = "none";
      pivot.style.transform = "none";
      if (Number(config.impact?.spinSpeedMin) === Number(config.impact?.spinSpeedMax)) image.style.transform = "none";
      if (config.impact?.physicsSim === false) {
        setTimeout(() => root.remove(), Math.max(100, duration * .5));
        return;
      }
      startFall({ movement, root, fromLeft, angle });
    }, impactTimer);
  }, Math.max(0, Number(event.delay) || 0));
}

function hitPoint(start, size) {
  const points = rotateTargetPoints(config.target?.points || [],config.editorAngles?.zazale||0,innerWidth,innerHeight).map(point => ({ x: point.x * innerWidth, y: point.y * innerHeight }));
  if (points.length < 3) return { x: innerWidth * .5 - size / 2, y: innerHeight * .5 - size / 2, normal: { x: 0, y: -1 } };
  const centroid = points.reduce((sum, point) => ({ x: sum.x + point.x / points.length, y: sum.y + point.y / points.length }), { x: 0, y: 0 });
  const incomingFromLeft = start.x < innerWidth / 2;
  const edges = points.map((a, index) => {
    const b = points[(index + 1) % points.length];
    const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    return { a, b, normal: normalize({ x: midpoint.x - centroid.x, y: midpoint.y - centroid.y }) };
  });
  const exteriorEdges = edges.filter(edge => incomingFromLeft ? edge.normal.x < -.18 : edge.normal.x > .18);
  const edge = (exteriorEdges.length ? exteriorEdges : edges)[Math.floor(Math.random() * (exteriorEdges.length || edges.length))];
  const a = edge.a;
  const b = edge.b;
  const edgePoint = { x: lerp(a.x, b.x, .16 + Math.random() * .68), y: lerp(a.y, b.y, .16 + Math.random() * .68) };
  const normal = edge.normal;
  return { x: edgePoint.x + normal.x * size * .52 - size / 2, y: edgePoint.y + normal.y * size * .52 - size / 2, normal };
}

function impact(eventId, fromLeft, angle, weight) {
  const direction = fromLeft ? 1 : -1;
  if (!isOutputWindow) return;
  fetch(withToken("/control/vts-impact"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventId, direction, angle, weight }) }).catch(() => undefined);
}

function startFall({ movement, root, fromLeft, angle }) {
  const random = Math.random();
  physicsObjects.push({
    x: 0,
    y: 0,
    vX: random * 3 * (fromLeft ? -1 : 1) * (Number(config.impact?.physicsHorizontal) || 1),
    vY: (1 - random) * 10 * (angle < 0 ? -1 : .5) * (Number(config.impact?.physicsVertical) || 1),
    element: movement,
    root
  });
  physicsFPS = Math.max(1, Number(config.impact?.physicsFPS) || 60);
  physicsGravityMult = Number(config.impact?.physicsGravity) || 1;
  physicsGravityReverse = config.impact?.physicsReverse === true;
  if (!physicsSimulator) physicsSimulator = setInterval(simulatePhysics, 1000 / physicsFPS);
}

function simulatePhysics() {
  for (let index = 0; index < physicsObjects.length; index += 1) {
    const object = physicsObjects[index];
    object.x += object.vX;
    object.vY += 30 * physicsGravityMult * (physicsGravityReverse ? -1 : 1) / physicsFPS;
    object.y += object.vY;
    object.element.style.transform = `translate(${object.x}vw, ${object.y}vh)`;
    if (!object.root.isConnected || (object.y > 100 || physicsGravityReverse && object.y < -100)) {
      object.root.remove();
      physicsObjects.splice(index--, 1);
    }
  }
  if (!physicsObjects.length && physicsSimulator) {
    clearInterval(physicsSimulator);
    physicsSimulator = null;
  }
}

function lerp(a, b, progress) { return a + (b - a) * progress; }
function clamp(value) { return Math.max(.02, Math.min(.98, Number(value) || .5)); }
function normalize(vector) { const length = Math.hypot(vector.x, vector.y) || 1; return { x: vector.x / length, y: vector.y / length }; }
function randomBetween(min, max) { return min + Math.random() * Math.max(0, max - min); }
function withToken(path) {
  const url = new URL(path, location.href);
  if (accessToken) url.searchParams.set("token", accessToken);
  return url.toString();
}
