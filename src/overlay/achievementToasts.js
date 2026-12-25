const width = 160;
const height = 32;
const lineWidth = 125;
const clamp = value => Math.max(0, Math.min(1, value));

function textWidth(text, glyphs) {
  return [...text].reduce((sum, char) => sum + (glyphs[char]?.[0] ?? 0), 0);
}

export function wrapToastTitle(title, glyphs, maxLines = 3) {
  const lines = [];
  let line = '', used = 0;
  for (const word of title.split(/(\s+)/u)) {
    if (!line && !word.trim()) continue;
    const wordWidth = textWidth(word, glyphs);
    if (line && wordWidth <= lineWidth && used + wordWidth > lineWidth) {
      lines.push(line.trimEnd());
      line = '';
      used = 0;
    }
    for (const char of word) {
      const advance = glyphs[char]?.[0] ?? 0;
      if (used + advance > lineWidth) {
        lines.push(line.trimEnd());
        line = '';
        used = 0;
      }
      if (line || char.trim()) {
        line += char;
        used += advance;
      }
    }
  }
  if (line) lines.push(line.trimEnd());
  if (lines.length <= maxLines) return lines;
  const last = [...lines[maxLines - 1]];
  while (last.length && textWidth(last.join('') + '…', glyphs) > lineWidth) last.pop();
  return [...lines.slice(0, maxLines - 1), last.join('') + '…'];
}

function print(context, glyphs, text, x, y, color, alpha = 1) {
  context.fillStyle = color;
  context.globalAlpha = clamp(alpha);
  for (const char of text) {
    if (!Object.hasOwn(glyphs, char)) continue;
    const [advance, top, scale, columns, ...rows] = glyphs[char];
    rows.forEach((row, j) => {
      for (let i = 0; i < columns; i++) {
        if ((row >>> i) & 1) context.fillRect(x + i * scale, y + top + j * scale, scale, scale);
      }
    });
    x += advance;
  }
  context.globalAlpha = 1;
}

export function createAchievementToasts(host, imageUrl) {
  const items = new Map();
  const images = new Map();
  let raf, timer;
  function wake(){
    clearTimeout(timer);
    if (raf === undefined && items.size) raf = requestAnimationFrame(render);
  }
  function imageFor(key) {
    if (!images.has(key)) {
      if (images.size >= 64) images.delete(images.keys().next().value);
      const image = new Image();
      image.onload = wake;
      image.src = imageUrl(key);
      images.set(key, image);
    }
    return images.get(key);
  }
  function render() {
    const now = Date.now();
    raf = undefined;
    let wakeIn = Infinity;
    for (const [id, item] of items) {
      const {toast, canvas, context, frame, icon, lines, signature} = item;
      if (now >= toast.end) { canvas.remove(); items.delete(id); continue; }
      const slide = Math.min(clamp((now - toast.start) / 600), clamp((toast.end - now) / 600));
      if(slide!==item.slide){item.slide=slide;canvas.style.transform='translateX('+(1-slide*slide)*100+'%)';}
      const elapsed = now - toast.start;
      const color = toast.frame === 'challenge' ? '#ff88ff' : '#ffff00';
      const page = lines.length <= 1 ? 'single' : elapsed < 1500 ? 'heading' : 'title';
      const animated = (page === 'heading' && elapsed > 1200) || (page === 'title' && elapsed < 1800);
      // Hold still until a transition or an image load, even for multi-minute toasts.
      wakeIn=Math.min(wakeIn, slide<1||animated ? 0 : toast.end-now-600, page==='heading'?1201-elapsed:Infinity);
      const frameReady = Boolean(frame.naturalWidth);
      const iconReady = Boolean(icon.naturalWidth);
      if (!animated && item.drawn === page && item.frameReady === frameReady && item.iconReady === iconReady) continue;
      Object.assign(item, {drawn:page, frameReady, iconReady});
      context.clearRect(0, 0, width, height);
      if (!frameReady) continue;
      context.drawImage(frame, 0, 0, width, height);
      if (iconReady) {
        const scale = 16 / Math.max(icon.naturalWidth, icon.naturalHeight);
        const iw = icon.naturalWidth * scale, ih = icon.naturalHeight * scale;
        context.drawImage(icon, 8 + (16 - iw) / 2, 8 + (16 - ih) / 2, iw, ih);
      }
      if (page === 'single') {
        const headingY = lines.length ? (signature ? 3 : 7) : (signature ? 7 : 11);
        print(context, toast.glyphs, toast.heading, 30, headingY, color);
        if (lines.length) print(context, toast.glyphs, lines[0], 30, signature ? 12 : 18, '#fff');
        if (signature) print(context, toast.glyphs, signature, 30, 21, '#d6d6d6');
      } else if (page === 'heading') {
        print(context, toast.glyphs, toast.heading, 30, 11, color, (1500 - elapsed) / 300);
      } else {
        const text = signature ? [...lines, signature] : lines;
        text.forEach((line, index) => print(context, toast.glyphs, line, 30, 16 - Math.floor(text.length * 9 / 2) + index * 9,
          signature && index === lines.length ? '#d6d6d6' : '#fff', (elapsed - 1500) / 300));
      }
    }
    if (items.size) { if (wakeIn<=16) wake(); else timer=setTimeout(wake,wakeIn); }
  }
  return state => {
    const toasts = state?.toasts ?? [];
    const ids = new Set(toasts.map(toast => toast.id));
    for (const [id, {canvas}] of items) {
      if (!ids.has(id)) { canvas.remove(); items.delete(id); }
    }
    for (const toast of toasts) {
      if (items.has(toast.id)) continue;
      const canvas = document.createElement('canvas');
      canvas.width = width * 2;
      canvas.height = height * 2;
      canvas.style.top = 'calc(var(--achievement-top, 0px) + var(--achievement-height) * var(--achievement-slot-' + toast.slot + ', ' + toast.slot + '))';
      canvas.setAttribute('aria-label', [toast.heading, toast.name, toast.signature].filter(Boolean).join(' '));
      const context = canvas.getContext('2d');
      context.scale(2, 2);
      context.imageSmoothingEnabled = false;
      host.append(canvas);
      items.set(toast.id, {toast, canvas, context, frame:imageFor('frame'), icon:imageFor(toast.icon || 'item/diamond'),
        lines:wrapToastTitle(toast.name, toast.glyphs, toast.signature ? 2 : 3),
        signature:toast.signature ? wrapToastTitle(toast.signature, toast.glyphs, 1)[0] : ''});
    }
    wake();
  };
}
