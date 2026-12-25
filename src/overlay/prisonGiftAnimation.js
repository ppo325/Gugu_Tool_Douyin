import { PRISON_GIFT_IMPACT_MS, PRISON_GIFT_DURATION_MS } from '../votePrison/prisonGiftAnimationTiming.js';
import { roundedTextOutline } from '../modules/danmaku/legacy/dist/renderer/assets/textOutline.js';

const clamp = value => Math.max(0, Math.min(1, value));
const mix = (a, b, t) => a + (b - a) * t;
const out = t => 1 - (1 - clamp(t)) ** 3;
const lerp = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) });
const hit = PRISON_GIFT_IMPACT_MS / 1000;
const targetMotions = new WeakMap();
function baseMotion(target){if(!targetMotions.has(target))targetMotions.set(target,{translate:target.style.translate,filter:target.style.filter,items:new Map()});return targetMotions.get(target);}
function applyMotion(target,owner,motion){const state=baseMotion(target);if(motion)state.items.set(owner,motion);else state.items.delete(owner);const values=[...state.items.values()],strongest=values.sort((a,b)=>b.strength-a.strength)[0];target.style.translate=strongest?.translate||state.translate;target.style.filter=strongest?.filter||state.filter;if(!values.length)targetMotions.delete(target);}
const tones = { free: '#ff789b', jail: '#79caff', rescue: '#f6df9a', guard: '#93caff' };
const seeds = Array.from({ length: 44 }, (_, i) => ({ angle: i * 2.39996323, radius: ((i * 73 + 17) % 97) / 97, size: 2 + (i * 31 % 7) }));

// Presentation only: the engine owns FIFO order, gift increments and the impact.
function createSingleGiftAnimation(host, root, options = {}) {
  const motionOwner={};
  const layer = document.createElement('div');
  layer.className = 'prison-gift-animation'+(options.overtime?' overtime-gift-animation':''); layer.hidden = true; layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<div class="prison-gift-aura"></div><div class="prison-gift-charge"></div><div class="prison-gift-impact"></div><canvas></canvas>';
  const aura = layer.querySelector('.prison-gift-aura'), charge = layer.querySelector('.prison-gift-charge'), impact = layer.querySelector('.prison-gift-impact');
  if(options.particles)layer.querySelector('canvas').remove();
  const canvas = options.particles?.canvas || layer.querySelector('canvas'), context = canvas.getContext('2d');
  function icon(className) {
    const node = document.createElement('div'); node.className = className+(options.overtime?' '+className.replace('prison-','overtime-'):'');
    const image = document.createElement('img'), fallback = document.createElement('span');
    image.alt = ''; image.referrerPolicy = 'no-referrer'; fallback.textContent = '🎁';if(options.overtime)fallback.className='overtime-gift-fallback';
    image.onerror = () => { image.hidden = true; fallback.hidden = false; };
    node.append(image, fallback); return node;
  }
  const ghosts = Array.from({ length: 3 }, () => icon('prison-gift-ghost')), hero = icon('prison-gift-hero');
  const quantity = document.createElement('b'); quantity.className = 'prison-gift-quantity'; hero.append(quantity);
  const sender = document.createElement('div');
  if (options.overtime || options.queueTarget) {
    sender.className = 'overtime-gift-sender';
    sender.hidden = true;
    sender.innerHTML = '<img alt=""><span></span>';
    layer.append(sender);
  }
  layer.append(...ghosts, hero); root.append(layer);
  let current, geometry, target, original, raf = 0, ratio = 1;
  let settings = { scale: 1, x: 50, y: 50 };
  let senderSignature = '';

  function updateOvertimeSender(effect, style = {}) {
    const name = typeof effect.sender?.nickname === 'string' ? effect.sender.nickname.trim() : '';
    const avatarUrl = typeof effect.sender?.avatarUrl === 'string' ? effect.sender.avatarUrl.trim() : '';
    const url = /^(https?:\/\/|\/(?!\/)|data:image\/(?:png|webp|jpeg|gif);base64,)/i.test(avatarUrl) ? avatarUrl : '';
    const signature = JSON.stringify([effect.id, name, url, style]);
    if (senderSignature === signature) return;
    senderSignature = signature;
    sender.hidden = style.enabled === false;
    const label = sender.querySelector('span');
    label.textContent = name || '观众';
    sender.style.fontFamily = style.fontFamily || '';
    sender.style.fontSize = typeof style.fontSize === 'number' ? style.fontSize + 'px' : '';
    sender.style.color = style.color || '';
    sender.style.setProperty('--overtime-sender-avatar-size', (style.avatarSize ?? 24) + 'px');
    const outline = roundedTextOutline(style.outlineEnabled ? style.outlineWidth ?? 2 : 0, style.outlineColor || '#000000');
    label.style.textShadow = outline === 'none' ? '' : `${outline}, 0 1px 2px #000`;
    const avatar = sender.querySelector('img');
    avatar.hidden = !url || sender.hidden;
    avatar.referrerPolicy = 'no-referrer';
    avatar.onerror = () => { avatar.hidden = true; };
    if (avatar.hidden) avatar.removeAttribute('src');
    else if (avatar.getAttribute('src') !== url) avatar.src = url;
  }

  function restoreTarget() {
    if (target && original) { applyMotion(target,motionOwner,null); }
    target = null; original = null;
  }
  function clear() {
    cancelAnimationFrame(raf); raf = 0; current = null; geometry = null; layer.hidden = true;
    restoreTarget();
    if(options.particles)options.particles.remove(motionOwner);else context.clearRect(0, 0, canvas.width, canvas.height);
  }
  function measure() {
    if (!current) return;
    if (options.overtime || options.queueTarget) {
      const next = options.queueTarget || options.overtime.time;
      if(next!==target){restoreTarget();target=next;const base=baseMotion(target);original={translate:base.translate,filter:base.filter};}
      const before=target.style.translate;target.style.translate=original.translate;const box=target.getBoundingClientRect();target.style.translate=before;
      let from, contactHeight = box.height;
      if (options.queueTarget) {
        const margin = Math.max(100, Math.min(innerWidth, innerHeight) * .3);
        from = { x: current.effect.side === 'right' ? innerWidth + margin : -margin, y: innerHeight * settings.y / 100 };
        contactHeight = Math.min(box.height, Math.max(24, box.width * .12)) || 36;
      } else {
        const { rules, time } = options.overtime;
        const source = [...rules.querySelectorAll('.overtime-gift-rule')].find(el => el.dataset.ruleId === current.effect.ruleId);
        const start = (source?.querySelector('img:not([hidden]),.overtime-gift-placeholder:not([hidden])') || source || time).getBoundingClientRect();
        from = { x: start.left + start.width / 2, y: start.top + start.height / 2 };
      }
      geometry = {
        w: innerWidth, h: innerHeight, from,
        center: { x: innerWidth * settings.x / 100, y: innerHeight * settings.y / 100 },
        target: { x: box.left + box.width / 2, y: box.top + contactHeight / 2 },
        track: { x: box.left, y: box.top, width: box.width, height: contactHeight },
        senderWidth: options.overtime && !sender.hidden ? sender.offsetWidth : 0,
        senderHeight: options.overtime && !sender.hidden ? sender.offsetHeight : 0
      };
      ratio=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(innerWidth*ratio)||canvas.height!==Math.round(innerHeight*ratio)){canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);}return;
    }
    const kind = current.effect.kind, channel = kind === 'guard' ? 'guard' : kind === 'rescue' ? 'gifts' : '';
    const next = root.querySelector(channel ? '.rescue-' + channel + ' .rescue-track' : '.pk-track');
    if (!next) return;
    if (next !== target) { restoreTarget(); target = next; const base=baseMotion(target);original = { translate: base.translate, filter: base.filter }; }
    const translation = target.style.translate; target.style.translate = original.translate;
    const box = target.getBoundingClientRect(); target.style.translate = translation;
    // The result panel can begin hiding at impact. Keep the last measured contact.
    if (!box.width || !box.height) return;
    const selector = channel ? '.rescue-' + channel + ' .rescue-heading' : kind === 'jail' ? '.pk-label-right' : '.pk-label-left';
    const label = root.querySelector(selector), image = label?.querySelector('img:not([hidden])');
    const start = (image || label || target).getBoundingClientRect();
    const fraction = channel ? .5 : kind === 'jail' ? .75 : .25;
    const targetWidth = box.width * (channel ? 1 : .5);
    geometry = { w: innerWidth, h: innerHeight, from: { x: start.left + start.width / 2, y: start.top + start.height / 2 }, center: { x: innerWidth * settings.x / 100, y: innerHeight * settings.y / 100 }, target: { x: box.left + box.width * fraction, y: box.top + box.height / 2 }, track: { x: box.left + (kind === 'jail' ? box.width / 2 : 0), y: box.top, width: targetWidth, height: box.height } };
    ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(innerWidth * ratio) || canvas.height !== Math.round(innerHeight * ratio)) { canvas.width = Math.round(innerWidth * ratio); canvas.height = Math.round(innerHeight * ratio); }
  }
  function pose(t) {
    const g = geometry, unit = Math.min(g.w / 900, g.h / 490), maximum = 1.6 * unit * settings.scale, initial = .32 * unit;
    let p = g.from, scale = initial, yaw = 0, roll = 0, opacity = 1, stretch = 1;
    if (t < .18) { const q = clamp(t / .18); p = { x: g.from.x - 7 * q, y: g.from.y + 5 * q }; roll = -22 * q; scale *= 1 - .2 * q; }
    else if (t < .92) {
      const q = clamp((t - .18) / .74), e = out(q); p = lerp(g.from, g.center, e);
      p.x += Math.sin(q * Math.PI) * g.w * .08; p.y -= Math.sin(q * Math.PI) * g.h * .1;
      scale = mix(initial * .8, maximum, e) * (1 + .06 * Math.sin(q * Math.PI)); yaw = 1080 * e; roll = -22 * (1 - e) + Math.sin(q * 7) * 10 * (1 - q);
    } else if (t < 1.77) {
      const q = clamp((t - .92) / .85), decay = Math.exp(-q * 4);
      p = { x: g.center.x + Math.sin(q * 8) * g.w * .018 * decay, y: g.center.y + Math.sin(q * 7) * g.h * .01 * decay };
      scale = maximum * (1 + .06 * Math.sin(q * Math.PI)); yaw = Math.sin(q * 9) * 38 * decay; roll = Math.sin(q * 11) * 7 * decay;
    } else if (t < 1.99) {
      const e = clamp((t - 1.77) / .22) ** 2; p = { x: g.center.x, y: g.center.y - e * g.h * .055 }; scale = maximum * (1 + .1 * e); yaw = -28 * e; roll = -12 * e;
    } else if (t < hit) {
      const q = clamp((t - 1.99) / (hit - 1.99)), e = q ** 3; p = lerp({ x: g.center.x, y: g.center.y - g.h * .055 }, g.target, e);
      scale = mix(maximum * 1.1, maximum * .25, e); yaw = mix(-28, 0, e); roll = mix(-12, 15, e); stretch = 1 + .32 * Math.sin(q * Math.PI);
    } else {
      const q = clamp((t - hit) / .28); p = { x: g.target.x + 10 * q, y: g.target.y - g.h * .055 * Math.sin(q * Math.PI) }; scale = maximum * .25 * (1 - .7 * q); roll = 15 + 80 * q; opacity = (1 - q) ** 2;
    }
    return { ...p, scale, yaw, roll, opacity, stretch };
  }
  function place(node, p) {
    // Size the image plane before rotation so Chromium paints the source at its displayed size.
    const size = Math.max(1, 120 * p.scale);
    const height = Math.max(1, size * p.stretch);
    node.style.width = size + 'px';
    node.style.height = height + 'px';
    node.style.setProperty('--gift-plane-scale', String(p.scale));
    node.style.transform = 'translate(' + (p.x - size / 2) + 'px,' + (p.y - height / 2) + 'px) rotateZ(' + p.roll + 'deg) rotateY(' + p.yaw + 'deg)';
    node.style.opacity = p.opacity;
  }
  function drawParticles(t, tone) {
    if(options.particles){options.particles.draw(motionOwner,()=>paintParticles(t,tone));return;}
    context.clearRect(0,0,canvas.width,canvas.height);paintParticles(t,tone);
  }
  function paintParticles(t,tone){
    const ctx = context, g = geometry;if(!g)return;ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const seed of seeds) {
      const age = t - .82 - seed.radius * .18;
      if (age <= 0 || age >= 1) continue;
      const radius = (16 + 75 * out(age)) * settings.scale;
      ctx.globalAlpha = Math.sin(age * Math.PI) * .75; ctx.fillStyle = tone; ctx.save(); ctx.translate(g.center.x + Math.cos(seed.angle) * radius, g.center.y + Math.sin(seed.angle) * radius * .72); ctx.rotate(seed.angle + age * 2); ctx.fillRect(-seed.size / 2, -seed.size / 2, seed.size * (1 - age * .6), seed.size * (1 - age * .6)); ctx.restore();
    }
    const q = (t - hit) / .7;
    if (q >= 0 && q < 1) for (const seed of seeds) {
      const distance = (20 + seed.radius * 95) * out(q);
      ctx.globalAlpha = (1 - q) ** 2; ctx.fillStyle = tone; ctx.save(); ctx.translate(g.target.x + Math.cos(seed.angle) * distance, g.target.y + Math.sin(seed.angle) * distance * .5 + q * q * 25); ctx.rotate(seed.angle + q * 3); ctx.fillRect(-1.5, -1.5, 2 + seed.size / 2, 2 + seed.size / 2); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function draw() {
    cancelAnimationFrame(raf); raf = 0;
    if (!current) return;
    if (host.hidden || current.elapsed >= (options.durationMs || PRISON_GIFT_DURATION_MS)) { clear(); return; }
    const elapsed = current.elapsed + (current.paused ? 0 : Math.max(0, performance.now() - current.sampled));
    if (elapsed >= (options.durationMs || PRISON_GIFT_DURATION_MS)) { clear(); return; }
    if (!geometry) { if (!current.paused) raf = requestAnimationFrame(draw); return; }
    const t = elapsed / 1000, g = geometry, tone = tones[current.effect.kind] || tones.rescue, age = t - hit;
    layer.dataset.phase = t < .92 ? 'flight' : t < 1.99 ? 'showcase' : t < hit ? 'drop' : 'impact';
    const giftPose = pose(t);
    place(hero, giftPose);
    if (options.queueTarget && !sender.hidden) {
      const fade = clamp(age / .1) * (1 - clamp((age - .52) / .35));
      sender.style.left = Math.max(75, Math.min(g.w - 75, g.target.x)) + 'px';
      sender.style.top = Math.max(0, g.target.y - 32 - 10 * clamp(age / .85)) + 'px';
      sender.style.opacity = String(fade);
    } else if (options.overtime && !sender.hidden) {
      const halfWidth = g.senderWidth / 2;
      const halfHeight = 60 * giftPose.scale * giftPose.stretch;
      const below = giftPose.y + halfHeight + 8;
      const top = below + g.senderHeight <= g.h - 4 ? below : giftPose.y - halfHeight - g.senderHeight - 8;
      sender.style.left = Math.max(halfWidth + 4, Math.min(g.w - halfWidth - 4, giftPose.x)) + 'px';
      sender.style.top = Math.max(4, Math.min(g.h - g.senderHeight - 4, top)) + 'px';
      sender.style.opacity = String(giftPose.opacity * clamp((t - .12) / .23));
    }
    ghosts.forEach((node, index) => { const p = pose(Math.max(0, t - (index + 1) * .025)); p.opacity = t > .18 && t < .92 || t > 1.99 && t < hit ? p.opacity * (.14 - index * .035) : 0; place(node, p); });
    const auraOpacity = clamp((t - .75) / .2) * (1 - clamp((t - 1.75) / .24));
    Object.assign(aura.style, { left: g.center.x + 'px', top: g.center.y + 'px', opacity: auraOpacity, scale: String(settings.scale) });
    const strength = age >= 0 ? Math.exp(-age * 7) : 0, q = clamp(age / .7);
    Object.assign(charge.style, { left: g.track.x + 'px', top: g.track.y + 'px', width: g.track.width + 'px', height: g.track.height + 'px', opacity: strength, backgroundPosition: `${mix(-130, 180, out(q))}% 0` });
    Object.assign(impact.style, { left: g.target.x + 'px', top: g.target.y + 'px', opacity: age >= 0 && age < .7 ? (1 - q) ** 2 : 0, transform: `translate(-50%,-50%) scale(${.2 + out(q) * 2.2},${.1 + out(q) * .5})` });
    applyMotion(target,motionOwner,age>=0&&age<.8?{strength,translate:`${Math.sin(age*74)*3*strength}px ${Math.sin(age*52)*2*strength}px`,filter:`${original.filter} drop-shadow(0 0 ${strength*9}px ${tone})`.trim()}:null);
    drawParticles(t, tone);
    if (!current.paused) raf = requestAnimationFrame(draw);
  }
  function render(state = {}) {
    const effect = state.giftAnimation;
    if (!effect?.id || state.enabled === false || state.config?.giftAnimationEnabled === false || host.hidden) { clear(); return; }
    const config = state.config || {};
    settings = { scale: Math.min(5, Math.max(.1, Number(config.giftAnimationScale) || 1)), x: Number.isFinite(config.giftAnimationX) ? config.giftAnimationX : 50, y: Number.isFinite(config.giftAnimationY) ? config.giftAnimationY : 50 };
    settings.scale *= Number(effect.iconScale) || 1;
    if(effect.showcase){settings.x=effect.showcase.x;settings.y=effect.showcase.y;}
    if (current?.effect.id !== effect.id || current.effect.giftIcon !== effect.giftIcon) {
      clear(); layer.dataset.effectId = String(effect.id); layer.style.setProperty('--gift-charge-tone', tones[effect.kind] || tones.rescue);
      const safe = /^(https?:\/\/|data:image\/(?:png|webp|jpeg|gif|svg\+xml)[;,]|\/(?!\/))/i.test(String(effect.giftIcon || ''));
      for (const node of [hero, ...ghosts]) { const image = node.querySelector('img'), fallback = node.querySelector('span'); image.hidden = !safe; fallback.hidden = safe; if (safe) image.src = effect.giftIcon; else image.removeAttribute('src'); }
      quantity.textContent = Number(effect.quantity) > 1 ? '×' + effect.quantity : '';
    }
    if (options.overtime) updateOvertimeSender(effect, config.senderStyle);
    if (options.queueTarget) {
      sender.hidden = !effect.impactLabel;
      sender.querySelector('img').hidden = true;
      sender.querySelector('span').textContent = effect.impactLabel || '';
    }
    let elapsed = Math.max(0, Number(effect.elapsedMs) || 0) + (state.paused ? 0 : Math.max(0, Date.now() - (Number(effect.sampledAt) || Date.now())));
    if(current?.effect.id===effect.id&&!state.paused)elapsed=Math.max(elapsed,current.elapsed+(current.paused?0:Math.max(0,performance.now()-current.sampled)));
    current = { effect, elapsed, paused: state.paused === true, sampled: performance.now() };
    layer.hidden = false; measure(); draw();
  }
  const hidden = new MutationObserver(() => { if (host.hidden) clear(); }); hidden.observe(host, { attributes: true, attributeFilter: ['hidden'] });
  const remeasure = () => { measure(); if (current) draw(); };
  addEventListener('resize', remeasure); host.addEventListener('vote-layout', remeasure);host.addEventListener('overtime-layout',remeasure);
  return { render, remeasure, clear, dispose() { clear(); hidden.disconnect(); removeEventListener('resize', remeasure); host.removeEventListener('vote-layout', remeasure);host.removeEventListener('overtime-layout',remeasure); layer.remove(); } };
}

function createParticleSurface(root){
  const canvas=document.createElement('canvas');canvas.dataset.giftParticles='';canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:1200;pointer-events:none';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;root.append(canvas);
  const context=canvas.getContext('2d'),painters=new Map();let raf=0;
  const flush=()=>{raf=0;context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,canvas.width,canvas.height);canvas.hidden=!painters.size;for(const paint of painters.values())paint();};
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(flush);};
  return {canvas,draw(owner,paint){painters.set(owner,paint);schedule();},remove(owner){if(painters.delete(owner))schedule();},dispose(){cancelAnimationFrame(raf);painters.clear();canvas.remove();}};
}

// Active effects share target motion ownership; removing one never clears another.
export function createPrisonGiftAnimation(host,root,options={}){
  const particles=createParticleSurface(root);options={...options,particles};
  const base=createSingleGiftAnimation(host,root,options),views=new Map();
  return {render(state={}){
    const effects=state.enabled===false||state.config?.giftAnimationEnabled===false?[]:Array.isArray(state.giftAnimations)?state.giftAnimations:state.giftAnimation?[state.giftAnimation]:[];
    const ids=new Set(effects.map(e=>e.id));
    for(const [id,view]of views)if(!ids.has(id)){if(view===base)view.clear();else view.dispose();views.delete(id);}
    for(const effect of effects){let view=views.get(effect.id);if(!view){view=[...views.values()].includes(base)?createSingleGiftAnimation(host,root,options):base;views.set(effect.id,view);}view.render({...state,giftAnimation:effect});}
    if(!effects.length)base.clear();
  },remeasure(){for(const view of views.values())view.remeasure();},dispose(){for(const view of views.values())if(view!==base)view.dispose();base.dispose();views.clear();particles.dispose();}};
}
