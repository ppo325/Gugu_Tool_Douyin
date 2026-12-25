function borderMetrics(size, gap) {
  const cell = Math.ceil(size) + 2;
  const offset = gap + Math.ceil((cell + 3) / 2);
  return { cell, gap, offset, padding: offset + Math.ceil((cell + 3) / 2) + 1 };
}
export const obfuscatedBorderOutset = (size, gap) => borderMetrics(size, gap).padding;
const glyphs = "A E H K N Q R U W X Z 2 3 4 6 7 8 9 § # % & < > + · ▒ ▓".split(" ");
const mod = (value, length) => (value % length + length) % length;
function noise(seed) {
  const n = Math.imul(seed ^ (seed >>> 13), 1597334677);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function smooth(value) {
  const p = Math.min(1, Math.max(0, value));
  return p * p * (3 - 2 * p);
}

function makeTrack(width, height, { cell, gap, offset, padding }) {
  const near = padding - offset, right = padding + width + offset, bottom = padding + height + offset;
  const cut = Math.min(gap * 2, 9);
  const path = [[near+cut,near],[right-cut,near],[right,near+cut],[right,bottom-cut],
    [right-cut,bottom],[near+cut,bottom],[near,bottom-cut],[near,near+cut],[near+cut,near]];
  let length = 0;
  const edges = path.slice(0, -1).map(([x, y], i) => {
    const [nx, ny] = path[i + 1], dx = nx - x, dy = ny - y, size = Math.hypot(dx, dy);
    const edge = {x, y, dx, dy, size, start:length};
    length += size;
    return edge;
  });
  const count = Math.max(1, Math.floor(length / cell));
  return {edges, length, count, step:length / count};
}

const active = new Set();
let frame = 0, lastFrame = 0;
function schedule() {
  if (!frame && active.size && !document.hidden) frame = requestAnimationFrame(paint);
}
function paint(now) {
  frame = 0;
  if (now - lastFrame >= 30) {
    lastFrame = now;
    const clock = Date.now();
    for (const effect of active) effect.draw(clock);
  }
  schedule();
}

if (typeof document !== "undefined") document.addEventListener("visibilitychange", schedule);

export class ObfuscatedBorderEffect {
  constructor(canvas, { size, gap }) {
    this.size = size;
    this.gap = gap;
    this.canvas = canvas;
    this.card = canvas.parentElement;
    this.context = canvas.getContext("2d");
    if (!this.context) return;
    this.motion = matchMedia("(prefers-reduced-motion: reduce)");
    this.createdAt = Date.now();
    this.syncMotion = () => {
      if (this.motion.matches) active.delete(this);
      else active.add(this);
      this.draw(Date.now());
      schedule();
    };
    this.resize = () => {
      const card = this.card, width = card.offsetWidth, height = card.offsetHeight;
      if (!width || !height) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const metrics = borderMetrics(this.size, this.gap), padding = metrics.padding;
      const canvasWidth = width + padding * 2, canvasHeight = height + padding * 2;
      this.canvas.width = Math.ceil(canvasWidth * dpr);
      this.canvas.height = Math.ceil(canvasHeight * dpr);
      this.context.setTransform(dpr, 0, 0, dpr, 0, 0);
      Object.assign(this.canvas.style, {
        width: canvasWidth + "px", height: canvasHeight + "px",
        left: (-padding - card.clientLeft) + "px", top: (-padding - card.clientTop) + "px"
      });
      this.width = canvasWidth;
      this.height = canvasHeight;
      this.track = makeTrack(width, height, metrics);
      this.draw(Date.now());
    };
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(this.card);
    this.motion.addEventListener("change", this.syncMotion);
    this.resize();
    this.syncMotion();
  }

  configure({createdAt, exiting, removeAt, size, gap}) {
    if (!this.context) return;
    this.createdAt = createdAt || this.createdAt;
    if (exiting && (this.exitStart === undefined || this.removeAt !== removeAt)) this.exitStart = Date.now();
    this.removeAt = exiting ? removeAt : undefined;
    if (!exiting) this.exitStart = undefined;
    if (size !== this.size || gap !== this.gap) {
      this.size = size;
      this.gap = gap;
      this.resize();
    } else this.draw(Date.now());
  }

  draw(now) {
    if (!this.track) return;
    const ctx = this.context, {edges, length, count, step} = this.track;
    const reduced = this.motion.matches;
    const seconds = reduced ? 0 : Math.max(0, now - this.createdAt) / 1000;
    const reveal = reduced ? 1 : smooth(seconds / .47);
    const exit = !reduced && this.exitStart !== undefined
      ? (now - this.exitStart) / Math.max(1, (this.removeAt ?? this.exitStart + 500) - this.exitStart) : 0;
    const cell = Math.ceil(this.size) + 2;
    const width = cell + 1;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = 'bold ' + this.size + 'px Consolas, monospace';
    for (let i = 0; i < count; i++) {
      const distance = mod(i * step + seconds * 23, length);
      const part = distance / length;
      const edgeIndex = edges.findIndex(edge => distance < edge.start + edge.size);
      const edge = edges[edgeIndex], along = (distance - edge.start) / edge.size;
      const fromCorner = edgeIndex % 2 ? 0 : 2 * Math.min(along, 1 - along);
      const first = smooth((reveal - fromCorner * .77) / .23);
      const last = 1 - smooth((exit - noise(Math.floor(part * 12)) * .70) / .27);
      if (first * last < .015) continue;
      const x = Math.round(edge.x + edge.dx * along), y = Math.round(edge.y + edge.dy * along);
      const reverse = mod(part - .4 - seconds * .19, 1) < .135;
      const tick = Math.floor(seconds * (7 + i % 4) + (i % 11) * .17);
      ctx.globalAlpha = first * last;
      ctx.fillStyle = reverse ? "#f5f5f5" : "#09090a";
      ctx.fillRect(Math.round(x - width / 2), Math.round(y - cell / 2), width, cell);
      ctx.fillStyle = reverse ? "#101012" : "#fafafa";
      ctx.fillText(glyphs[Math.floor(noise(i + tick * 147) * glyphs.length)], x, y + 1, width - 1);
    }
    ctx.globalAlpha = 1;
  }

  dispose() {
    active.delete(this);
    if (!active.size && frame) { cancelAnimationFrame(frame); frame = 0; }
    this.observer?.disconnect();
    this.motion?.removeEventListener("change", this.syncMotion);
  }
}
