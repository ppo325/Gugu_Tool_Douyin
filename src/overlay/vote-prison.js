import { giftIconOverride } from '../shared/giftIconRules.js';
import { interactionFrame, drawInteractions } from "./prisonInteractions.js";
import { prisonPresentation } from "./votePrisonPresentation.js";
import { roundedTextOutline } from "../modules/danmaku/legacy/dist/renderer/assets/textOutline.js";
import { createPrisonGiftAnimation } from "./prisonGiftAnimation.js";

// Shadow DOM isolates the imported v2.0.2 styles, without a nested window/frame.
// Audio is played once by the main process through the global WASAPI output.
export function createVotePrisonView(host) {
  const template = host.querySelector("template");
  const root = host.attachShadow({ mode: "open" });
  root.append(template.content.cloneNode(true));
  template.remove();
  const $ = selector => root.querySelector(selector);
  const shell = $(".vote-shell");
  const stage = $("#prison-stage");
  const card = $(".message-card");
  const options = $("#options");
  options.innerHTML = '<section class="pk-battle"><div class="pk-track" aria-label="PK血条"><i class="pk-fill pk-fill-left"></i><i class="pk-fill pk-fill-right"></i><span class="pk-count pk-count-left"></span><span class="pk-count pk-count-right"></span></div><span class="pk-vs">VS</span><div class="pk-label-row"><strong class="pk-label-left"><img class="pk-gift-icon" alt="" hidden><span></span></strong><strong class="pk-label-right"><span></span><img class="pk-gift-icon" alt="" hidden></strong></div></section>';
  options.insertAdjacentHTML("beforeend", '<section class="rescue-progress" hidden><div class="rescue-channel rescue-gifts"><div class="rescue-heading"><img class="rescue-gift-icon" alt="" hidden><strong class="rescue-label"></strong></div><div class="rescue-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i class="rescue-fill"></i><span class="rescue-count"></span></div></div><div class="rescue-channel rescue-guard"><div class="rescue-heading"><strong class="rescue-label"></strong><img class="rescue-gift-icon" alt="" hidden></div><div class="rescue-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i class="rescue-fill"></i><span class="rescue-count"></span></div></div><div class="rescue-channel rescue-likes"><div class="rescue-heading"><strong class="rescue-label"></strong></div><div class="rescue-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i class="rescue-fill"></i><span class="rescue-count"></span></div></div></section>');
  const canvas=document.createElement('canvas');canvas.className='prison-interactions';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');root.querySelector('.stage').append(canvas);
  const context=canvas.getContext('2d');let interactionRequest,lastSawFrame;
  const giftAnimation = createPrisonGiftAnimation(host, root);
  let current = {};
  const resultNodes=[['imprisoned','.arrest-character'],['free','.praise-character'],['rescued','.rescued-character']].map(([key,selector])=>({key,node:$(selector),fallback:$(selector).getAttribute('src')}));
  function renderResultImages(images={}){
    for(const {key,node,fallback} of resultNodes){
      const requested=images[key]||fallback;
      if(node.dataset.resultSource===requested)continue;
      node.dataset.resultSource=requested;
      node.onerror=()=>{node.onerror=null;node.src=fallback;};
      node.src=requested;
    }
  }
  let scaleOverride;
  let angles={vote:0,saw:0,guard:0};
  let guardEditing=false,guardLayout={},sawEditing=false,sawLayout={};
  function clearInteractionCanvas() {
    if (canvas.hidden) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    canvas.hidden = true;
    lastSawFrame = undefined;
  }
  function drawFrame(){
    cancelAnimationFrame(interactionRequest);
    if (host.hidden || (!current.barsVisible && !guardEditing && !sawEditing)) {
      clearInteractionCanvas();
      return;
    }
    const width=host.clientWidth||innerWidth,height=host.clientHeight||innerHeight,ratio=Math.min(devicePixelRatio||1,2);
    const frame=interactionFrame({...current,config:{...current.config,guardRotation:angles.guard,...(guardEditing?guardLayout:{}),...(sawEditing?sawLayout:{})}},Date.now(),width,height);
    const activeGuard=Boolean(frame.guard);
    if(guardEditing&&current.config?.guardEnabled&&!frame.guard)frame.guard=interactionFrame({enabled:true,barsVisible:true,config:{...current.config,...guardLayout,guardRotation:angles.guard,guardEnabled:true},guardAnimation:{startedAt:0,hitAt:1650,endsAt:3650}},900,width,height).guard;
    if(sawEditing&&current.config?.rescueLikesEnabled!==false&&!frame.saw)frame.saw=interactionFrame({enabled:true,barsVisible:true,config:{...current.config,...sawLayout}},Date.now(),width,height).saw;
    if(frame.saw)frame.saw.rotation=angles.saw*Math.PI/180;
    if(frame.guard)frame.guard.rotation=angles.guard*Math.PI/180;
    if (!frame.saw && !frame.guard) {
      clearInteractionCanvas();
    } else {
      const saw = frame.saw;
      const sawFrame = !frame.guard && [width, height, ratio, saw.x, saw.y, saw.scale, saw.rotation, saw.offset, saw.opacity].join(',');
      if (!sawFrame || sawFrame !== lastSawFrame) {
        const pixelWidth = Math.round(width * ratio), pixelHeight = Math.round(height * ratio);
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawInteractions(context, width, height, frame);
        canvas.hidden = false;
        lastSawFrame = sawFrame;
      }
    }
    if(!current.paused&&(activeGuard||frame.saw?.fading||(frame.saw?.elapsed>=0&&frame.saw.elapsed<360)))interactionRequest=requestAnimationFrame(drawFrame);
  }
  let timer;

  let iconRules = [], originalState;
  function replaceGiftIcons(next) {
    const config = { ...next.config };
    const replacements = {};
    for (const kind of ['free', 'jail', 'rescue', 'guard']) {
      const entry = giftIconOverride(iconRules, config[kind + 'GiftId'], config[kind + 'GiftName']);
      if (!entry) continue;
      config[kind + 'GiftIcon'] = entry.image;
      config[kind + 'IconScaleOverride'] = entry.scale;
      replacements[kind] = entry;
    }
    const replace = effect => {
      if (!effect) return effect;
      const entry = replacements[effect.kind];
      return entry ? { ...effect, giftIcon: entry.image, iconScale: entry.scale } : effect;
    };
    return { ...next, config, giftAnimation: replace(next.giftAnimation), giftAnimations: next.giftAnimations?.map(replace) };
  }
  function updateGiftIcon(icon, value, name, scale = 1) {
    icon.style.setProperty('--gift-icon-override', scale);
    let source = "";
    try {
      const url = new URL(value);
      if (["http:", "https:"].includes(url.protocol)) source = url.href;
    } catch { /* Missing icons stay hidden rather than showing an unrelated gift. */ }
    icon.alt = name || "";
    if ((icon.getAttribute("src") || "") === source) return;
    icon.hidden = !source;
    icon.onerror = () => { icon.hidden = true; };
    if (source) icon.src = source;
    else icon.removeAttribute("src");
  }

  function render(next = {}) {
    originalState = next;
    current = next = replaceGiftIcons(next);
    const config = next.config || {};
    renderResultImages(config.resultImages);
    for (const [name, value] of Object.entries({
      "--vote-font-family": JSON.stringify(config.fontFamily || "Microsoft YaHei UI"),
      "--vote-font-color": config.fontColor || "#ffffff",
      "--vote-font-size": `${config.fontSize ?? 32}px`,
      "--vote-outline-width": `${config.fontOutline === false ? 0 : config.fontOutlineWidth ?? 2}px`,
      "--vote-outline-color": config.fontOutlineColor || "#17202b",
      "--vote-outline-shadow": config.fontOutline === false || config.fontOutlineWidth === 0 ? "0 0 0 transparent" : roundedTextOutline((config.fontOutlineWidth ?? 2) / 2, config.fontOutlineColor || "#17202b"),
      "--vote-shadow-color": config.fontShadowColor || "#000000",
      "--font-opacity": config.fontOpacity ?? 1,
      "--pk-background-opacity": config.pkBackgroundOpacity ?? 1,
      "--vote-area-scale": scaleOverride ?? config.voteAreaScale ?? 1,
      "--vs-scale": config.voteScale ?? 1,
      "--rescue-gift-icon-scale": config.rescueGiftIconScale ?? 1,
      "--vote-gift-icon-scale": config.voteGiftIconScale ?? 1
    })) shell.style.setProperty(name, value);
    $(".pk-battle").className = `pk-battle font-position-${config.fontPosition || "below"}`;
    for (const [side, prefix] of [["left", "free"], ["right", "jail"]]) {
      const votes = Number(next[prefix + "Votes"]) || 0;
      const limit = Number(config[prefix + "Limit"]) || 100;
      $(`.pk-label-${side} span`).textContent = config[prefix + "Label"] || (side === "left" ? "放过" : "关进监狱");
      updateGiftIcon($(`.pk-label-${side} img`), config[prefix + "GiftIcon"], config[prefix + "GiftName"], config[prefix + "IconScaleOverride"]);
      $(`.pk-count-${side}`).textContent = `${votes} / ${limit}票`;
      $(`.pk-fill-${side}`).style.setProperty("--progress", String(Math.min(1, votes / limit)));
    }
    stage.style.setProperty("--speed", next.transition?.animationSpeed ?? config.animationSpeed ?? 1);
    stage.style.setProperty("--release-duration", `${next.transition?.releaseDurationMs ?? next.releaseDurationMs ?? config.releaseDurationMs ?? 1488}ms`);
    stage.style.setProperty("--transition-fade", `${next.transitionFadeMs ?? 250}ms`);
    shell.style.setProperty("--transition-fade", `${next.transitionFadeMs ?? 250}ms`);
    stage.style.setProperty("--font-opacity", config.fontOpacity ?? 1);
    stage.style.setProperty("--bar-opacity", config.barOpacity ?? 1);
    stage.style.setProperty("--result-scale", config.resultScale ?? 1);
    stage.style.setProperty("--bars-scale", config.barsScale ?? 1);
    renderTimeline();
  }

  function renderTimeline() {
    clearTimeout(timer);
    drawFrame();
    const view = prisonPresentation(current);
    const config = current.config || {};
    for (const [selector, name] of [[".pk-battle", "vote"], [".rescue-progress", "rescue"]]) {
      const panel = $(selector);
      panel.hidden = view.panel !== name;
      panel.dataset.motion = view.panel === name ? view.panelMotion : "";
    }
    for (const [channel, enabled, label, count, target] of [
      ["gifts", config.rescueGiftEnabled, "解救", current.rescueGifts ?? 0, config.rescueGiftCount ?? 1],
      ["guard", config.guardEnabled === true, "呼叫狱警", current.guardGiftProgress ?? 0, config.guardGiftCount ?? 1],
      ["likes", config.rescueLikesEnabled, "点赞越狱", current.rescueLikes ?? 0, config.rescueLikeTarget ?? 10000]
    ]) {
      const row = $(`.rescue-${channel}`);
      row.hidden = enabled === false;
      const icon = row.querySelector(".rescue-gift-icon");
      if (icon) updateGiftIcon(icon, channel === "guard" ? config.guardGiftIcon : config.rescueGiftIcon, channel === "guard" ? config.guardGiftName : config.rescueGiftName, channel === "guard" ? config.guardIconScaleOverride : config.rescueIconScaleOverride);
      row.querySelector(".rescue-label").textContent = label;
      row.querySelector(".rescue-count").textContent = `${count} / ${target}`;
      const ratio = Number(count) / Number(target);
      const progress = Number.isFinite(ratio) ? Math.max(0, Math.min(1, ratio)) : 0;
      const track = row.querySelector(".rescue-track");
      track.setAttribute("aria-label", `${label}：${count} / ${target}`);
      track.setAttribute("aria-valuenow", String(progress * 100));
      row.querySelector(".rescue-fill").style.setProperty("--progress", String(progress));
    }
    stage.className = view.phase;
    const cardClass = view.phase === "freed" ? "message-card free" : view.phase === "rescuing" ? "message-card rescued" : "message-card";
    card.className = `${cardClass}${view.fading ? " fading-out" : ""}`;
    $("#prison-message").textContent = view.phase === "freed" ? "夸奖" : view.phase === "rescuing" ? "解救成功" : "你被捕了";
    $("#prison-subtitle").textContent = "";
    // Seek native animations, rather than recreating them or accumulating a
    // local delay. This also restores late subscribers and pause/resume exactly.
    for (const [node, start] of [[$(".bars"), view.animationStartedAt], [card, view.cardStartedAt], [$(".pk-battle"), view.panelStartedAt], [$(".rescue-progress"), view.panelStartedAt]]) {
      for (const animation of node.getAnimations()) {
        if (current.paused) animation.pause();
        else if (animation.playState === "paused") animation.play();
        animation.currentTime = Math.max(0, view.now - start);
      }
    }
    if (view.nextIn) timer = setTimeout(renderTimeline, view.nextIn);
    giftAnimation.render(current);
  }

  function setPosition(position = {}) {
    shell.style.left = `${(position.x ?? .5) * 100}%`;
    shell.style.top = `${(position.y ?? .5) * 100}%`;
    shell.style.transform = `translate(-50%,-50%) rotate(${angles.vote}deg)`;
    giftAnimation.remeasure();
  }
  const resizeObserver = new ResizeObserver(() => host.dispatchEvent(new Event("vote-layout")));
  resizeObserver.observe(shell);
  addEventListener("resize",drawFrame);
  render();
  return { render, setGiftIcons(rules = []) {
    if (JSON.stringify(rules) === JSON.stringify(iconRules)) return;
    iconRules = rules;
    if (originalState) render(originalState);
  }, setPosition, setAngles(value){angles=value;shell.style.transform=`translate(-50%,-50%) rotate(${angles.vote}deg)`;drawFrame();giftAnimation.remeasure();}, setScale(value){scaleOverride=value;shell.style.setProperty('--vote-area-scale',value??current.config?.voteAreaScale??1);giftAnimation.remeasure();}, setSawEditing(enabled,layout){sawEditing=enabled;sawLayout=layout;drawFrame();}, setGuardEditing(enabled,layout){guardEditing=enabled;guardLayout=layout;drawFrame();}, bounds: () => (root.querySelector('.pk-battle:not([hidden]),.rescue-progress:not([hidden])')||shell).getBoundingClientRect(), dispose() { clearTimeout(timer); cancelAnimationFrame(interactionRequest); resizeObserver.disconnect(); removeEventListener("resize",drawFrame); giftAnimation.dispose(); } };
}
