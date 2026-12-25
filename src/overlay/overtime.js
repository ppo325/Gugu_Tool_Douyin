import { giftIconOverride } from "../shared/giftIconRules.js";
import { DEFAULT_DETACHED_COUNTDOWN_TITLE, formatDuration, ruleLabel, giftRuleLabel } from "../overtime/time.js";
import { createOvertimeGiftAnimation } from "./overtimeGiftAnimation.js";
import { roundedTextOutline } from "../modules/danmaku/legacy/dist/renderer/assets/textOutline.js";

// A presentation only: the main-process module owns the clock and all rules.
export function createOvertimeView(host) {
  const card = document.createElement("section");
  card.className = "overtime-view";
  card.setAttribute("aria-label", "加班机");
  card.innerHTML = '<div class="overtime-frame"><div class="overtime-frame-title"></div><div class="overtime-frame-body"><div class="overtime-rules"></div><div class="overtime-likes" hidden></div><div class="overtime-timer"><div class="overtime-detached-title"></div><div class="overtime-time"></div></div></div></div><div class="overtime-history" hidden></div>';
  host.replaceChildren(card);
  const frame = card.querySelector(".overtime-frame");
  const title = card.querySelector(".overtime-frame-title");
  const rules = card.querySelector(".overtime-rules");
  const likes = card.querySelector(".overtime-likes");
  const history = card.querySelector(".overtime-history");
  const time = card.querySelector(".overtime-time");
  const giftAnimation = createOvertimeGiftAnimation(host, { card, time, rules });
  const timer = card.querySelector('.overtime-timer');
  const timerTitle = timer.querySelector('.overtime-detached-title');
  const body = card.querySelector('.overtime-frame-body');
  let iconRules = [], current, timerLayout = { x: .5, y: .55, scale: 1 };
  const prisonNotice = document.createElement('div');
  prisonNotice.className = 'overtime-prison-notice';
  prisonNotice.textContent = '入狱期间停止倒计时';
  prisonNotice.hidden = true;
  time.after(prisonNotice);
  let ruleSignature = "";
  let historySignature = "";

  let layout = { position: { x: .5, y: .25 }, scale: 1 };
  let angle=0;
  const notify = () => host.dispatchEvent(new Event("overtime-layout"));
  const observer = new ResizeObserver(notify);
  observer.observe(card);
  observer.observe(timer);
  function setLayout(next = {}) {
    layout = { ...layout, ...next };
    card.style.left = (layout.position.x * 100) + "%";
    card.style.top = (layout.position.y * 100) + "%";
    card.style.transform = "translateX(-50%) scale(" + layout.scale + ")"+(angle?" rotate("+angle+"deg)":"");
    card.style.transformOrigin = "center top";
    card.style.width = Number.isFinite(layout.width) ? layout.width + "px" : "";
    notify();
  }
  function setTimerLayout(next, split = timer.parentElement === host) {
    timerLayout = { ...next };
    const parent = split ? host : body;
    if (timer.parentElement !== parent) parent.append(timer);
    timer.classList.toggle('is-detached', split);
    timer.style.left = split ? timerLayout.x * 100 + '%' : '';
    timer.style.top = split ? timerLayout.y * 100 + '%' : '';
    const fixedWidth = split && Number.isFinite(timerLayout.width);
    timer.style.width = fixedWidth ? timerLayout.width + 'px' : '';
    timer.style.maxWidth = fixedWidth ? 'none' : '';
    timer.style.transform = split ? 'translateX(-50%) scale(' + timerLayout.scale + ')' : '';
    notify();
  }
  function render(state = {}) {
    current = state;
    const config = state.config || {};
    const display = config.display || {};
    const frameStyle = { enabled: true, title: "加班机", color: "#ff42de", width: 3, radius: 12, ...display.frame };
    frame.dataset.enabled = String(frameStyle.enabled);
    title.hidden = !frameStyle.enabled || !frameStyle.title.trim();
    title.textContent = frameStyle.title;
    frame.style.setProperty("--overtime-frame-color", frameStyle.color);
    frame.style.setProperty("--overtime-frame-width", frameStyle.width + "px");
    frame.style.setProperty("--overtime-frame-radius", frameStyle.radius + "px");
    card.style.setProperty("--overtime-font-size", (display.fontSize || 64) + "px");
    card.style.color = display.color || "#ffffff";
    const titleStyle = display.title || {};
    const timerTitleStyle = display.detachedTitle || {};
    timerTitle.textContent = timerTitleStyle.text ?? DEFAULT_DETACHED_COUNTDOWN_TITLE;
    timerTitle.hidden = !timerTitle.textContent;
    timerTitle.style.fontSize = (timerTitleStyle.fontSize ?? 28) + "px";
    title.style.fontSize = (titleStyle.fontSize ?? 22) + "px";
    title.style.color = titleStyle.color || display.color || "#ffffff";
    card.style.setProperty("--overtime-rule-scale", display.rules?.scale ?? 1);
    timer.style.setProperty("--overtime-font-size", (display.fontSize || 64) + "px");
    const prisonNoticeStyle = display.prisonNotice || {};
    prisonNotice.style.setProperty("--overtime-prison-notice-font-size", (prisonNoticeStyle.fontSize ?? 36) + "px");
    prisonNotice.style.fontFamily = prisonNoticeStyle.fontFamily || '"Microsoft YaHei UI", "Segoe UI", sans-serif';
    prisonNotice.style.color = prisonNoticeStyle.color || display.color || "#ffffff";
    const prisonNoticeOutline = roundedTextOutline(prisonNoticeStyle.outlineEnabled ? prisonNoticeStyle.outlineWidth ?? 2 : 0, prisonNoticeStyle.outlineColor || "#000000");
    prisonNotice.style.textShadow = prisonNoticeOutline === "none" ? "" : `${prisonNoticeOutline}, 0 2px 5px #000b`;
    for (const [elements, style = {}] of [[[rules, likes], display.rules], [[time], display.countdown], [[title], titleStyle], [[timerTitle], timerTitleStyle], [[history], display.history]]) {
      for (const element of elements) {
        element.style.color = style.color || display.color || "#ffffff";
        element.style.fontFamily = style.fontFamily || '"Microsoft YaHei UI", "Segoe UI", sans-serif';
        const outline = roundedTextOutline(style.outlineEnabled ? style.outlineWidth ?? 2 : 0, style.outlineColor || "#000000");
        element.style.textShadow = outline === "none" ? "" : `${outline}, 0 2px 5px #000b`;
      }
    }
    // Explicit typography is independent; raw legacy snapshots retain their old look.
    likes.style.color = display.likes?.color || display.color || "#ffffff";
    likes.style.fontFamily = display.likes?.fontFamily || display.rules?.fontFamily || '"Microsoft YaHei UI", "Segoe UI", sans-serif';
    likes.style.fontSize = (display.likes?.fontSize ?? 18 * (display.rules?.scale ?? 1)) + "px";
    const enabledRules = (config.giftRules || []).filter(rule => rule.enabled !== false);
    const perRow = Number.isFinite(display.rules?.perRow) && display.rules.perRow > 0 ? Math.max(1, Math.floor(display.rules.perRow)) : 0;
    const signature = JSON.stringify([enabledRules, perRow, iconRules]);
    if (signature !== ruleSignature) {
      ruleSignature = signature;
      const items = enabledRules.map(rule => {
        const item = document.createElement("span");
        item.className = "overtime-gift-rule";
        item.dataset.ruleId = rule.id;
        item.title = rule.giftName || rule.giftId || "礼物";
        const image = document.createElement("img");
        image.alt = rule.giftName || "礼物";
        image.referrerPolicy = "no-referrer";
        image.addEventListener("error", () => { image.hidden = true; item.classList.add("missing-icon"); });
        const replacement = giftIconOverride(iconRules, rule.giftId, rule.giftName);
        const icon = String(replacement?.image || rule.giftIcon || '');
        if (replacement) image.style.setProperty('--overtime-icon-override', replacement.scale);
        if (/^(https?:|data:image\/(?:png|jpeg|webp|gif);base64,)/i.test(icon)) image.src = icon;
        else { image.hidden = true; item.classList.add("missing-icon"); }
        const label = document.createElement("b");
        label.textContent = giftRuleLabel(rule);
        const placeholder = document.createElement("span");
        placeholder.className = "overtime-gift-placeholder";
        placeholder.textContent = "🎁";
        placeholder.setAttribute("aria-hidden", "true");
        item.append(image, placeholder, label);
        return item;
      });
      if (perRow) {
        const rows = [];
        for (let index = 0; index < items.length; index += perRow) {
          const row = document.createElement("div");
          row.className = "overtime-rule-row";
          row.append(...items.slice(index, index + perRow));
          rows.push(row);
        }
        rules.replaceChildren(...rows);
      } else rules.replaceChildren(...items);
    }
    const likeRule = config.likeRule || {};
    likes.hidden = !likeRule.enabled;
    const prefix = typeof likeRule.label === "string" ? likeRule.label : "♡";
    likes.textContent = likeRule.enabled ? (prefix ? prefix + " " : "") + (state.likesProgress || "0") + " / " + likeRule.threshold + "  " + ruleLabel(likeRule) : "";
    const historyRows = display.showHistory === false ? [] : (state.history || []).slice(0, display.historyCount ?? 2);
    history.hidden = historyRows.length === 0;
    history.style.fontSize = (display.history?.fontSize ?? 18) + "px";
    const nextHistory = JSON.stringify(historyRows);
    if (nextHistory !== historySignature) {
      historySignature = nextHistory;
      history.replaceChildren(...historyRows.map(({ text }) => {
        const row = document.createElement("div");
        row.textContent = text;
        return row;
      }));
    }
    card.dataset.status = state.status || "idle";
    time.textContent = formatDuration(state.status === "finished" ? "0" : state.remainingSeconds || config.initialSeconds || "0", display.finishedText,config.customUnits);
    prisonNotice.hidden = state.countdownBlocked !== true;
    const replaceGift = effect => {
      if (!effect) return null;
      const replacement = giftIconOverride(iconRules, effect.giftId, effect.giftName);
      return replacement ? { ...effect, giftIcon: replacement.image, iconScale: replacement.scale } : effect;
    };
    giftAnimation.render(state.enabled === false ? null : replaceGift(state.giftAnimation), config.giftAnimation,
      state.enabled === false ? [] : state.giftAnimations?.map(replaceGift));
    notify();
  }
  setLayout(layout);
  return { render, setLayout, setTimerLayout, timerBounds: () => timer.getBoundingClientRect(), timerGeometry: () => ({ width: timer.offsetWidth }),
    setGiftIcons(rules = []) {
      if (JSON.stringify(rules) === JSON.stringify(iconRules)) return;
      iconRules = rules;
      if (current) render(current);
    },
    setAngle(value){angle=value;setLayout();}, geometry:()=>({width:card.offsetWidth,height:card.offsetHeight}), bounds: () => card.getBoundingClientRect(), dispose: () => { observer.disconnect(); giftAnimation.dispose(); } };
}
