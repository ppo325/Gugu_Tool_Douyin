import {refreshFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';
import { giftTotemSettings, updateGiftTotemScale } from './giftTotemSettings.js';
import { formatDuration, OVERTIME_TIME_UNITS, RANDOM_FIXED_DEFAULTS, ruleLabel } from "../overtime/time.js";
import { overtimeDecimal, formatOvertimeDecimal, overtimeRange } from "../overtime/decimal.js";
import { normalizeOvertimeConfig, validateOvertimeConfig } from "../overtime/overtimeConfig.js";
import { createGiftPicker } from "./giftLibrary.js";

const OPERATIONS = [["add", "增加"], ["subtract", "减少"], ["multiply", "乘以"], ["divide", "除以"], ["randomMultiply", "随机乘以"], ["randomDivide", "随机除以"], ["randomFixed", "随机增减固定值"], ["clear", "清零"]];
const DEFAULTS = normalizeOvertimeConfig();
const clone = value => structuredClone(value);
const merge = (base, patch) => ({ ...base, ...patch,
  ...("display" in patch && { display: { ...base.display, ...patch.display,
    ...Object.fromEntries(["rules", "countdown", "history", "likes", "frame", "title", "prisonNotice", "detachedTitle"].filter(key => key in patch.display)
      .map(key => [key, { ...base.display?.[key], ...patch.display[key] }])) } }),
  ...("likeRule" in patch && { likeRule: { ...base.likeRule, ...patch.likeRule } }),
  ...("giftAnimation" in patch && { giftAnimation: {
    ...base.giftAnimation, ...patch.giftAnimation,
    ...("senderStyle" in patch.giftAnimation && {
      senderStyle: { ...base.giftAnimation?.senderStyle, ...patch.giftAnimation.senderStyle }
    })
  } }),
  ...("ui" in patch && { ui: { ...base.ui, ...patch.ui, collapse: { ...base.ui?.collapse, ...patch.ui?.collapse } } })
});
const operationOptions = (gift = false) => [...OPERATIONS, ...(gift ? [["random", "随机增减"]] : [])].map(([value, text]) => `<option value="${value}">${text}</option>`).join("");
const unitOptions = '<option value="seconds">秒</option><option value="minutes">分钟</option>';
const fixedUnitOptions = Object.entries(OVERTIME_TIME_UNITS).map(([unit, { name }]) => `<option value="${unit}">${name}</option>`).join("");
const fontField = region => `<label class="overtime-field">字体<select data-overtime-field="display.${region}.fontFamily" data-overtime-font></select></label>`;
const styleFields = (region, title, size) => `<fieldset class="overtime-style-group" data-overtime-appearance="${region}"><legend>${title}</legend><div class="overtime-display-fields">
  ${size}
  ${region!=="title"?`<label class="overtime-field">文字颜色<input type="color" data-overtime-field="display.${region}.color"></label>`:""}
  ${fontField(region)}
  <label class="apple-switch"><input type="checkbox" data-overtime-field="display.${region}.outlineEnabled">文字描边</label>
  <label class="overtime-field">描边粗细（px）<input type="number" min="0" step="any" data-overtime-field="display.${region}.outlineWidth"></label>
  <label class="overtime-field">描边颜色<input type="color" data-overtime-field="display.${region}.outlineColor"></label>
  </div></fieldset>`;
const deltaKeys = ["randomMin", "randomMax"];
const factorKeys = ["factorMin", "factorMax"];
const rangeKeys = [...deltaKeys, ...factorKeys];
const fixedKeys = Object.keys(RANDOM_FIXED_DEFAULTS);
const operationFieldKeys = [...rangeKeys, ...fixedKeys];
const randomRangeHint = '<p class="overtime-hint" data-rule-range-hint hidden>区间包含正负值时，增加和减少各 50%，只抽非零值。同一方向内各时长等概率。单侧区间等概率抽取，包含两个端点。</p>';
const activeRange = operation => operation === "random" ? deltaKeys : ["randomMultiply", "randomDivide"].includes(operation) ? factorKeys : [];
const activeOperationFields = operation => operation === "randomFixed" ? fixedKeys : activeRange(operation);
const fieldIn = (scope, attribute, key) => scope.querySelector(`[${attribute}="${key}"]`);
const rangeFields = (attribute, keys, labels, defaults, prefix = "") => keys.map((key, index) =>
  `<label class="overtime-field" hidden>${labels[index]}<input type="text" inputmode="${keys === deltaKeys ? "text" : "decimal"}" value="${defaults[index]}" ${attribute}="${prefix + key}" autocomplete="off" disabled></label>`).join("");
const randomFields = attribute => rangeFields(attribute, deltaKeys, ["随机最小值", "随机最大值"], ["-30", "30"]);
const factorFields = (attribute, prefix) => rangeFields(attribute, factorKeys, ["最小倍率", "最大倍率"], ["1", "2"], prefix);
const fixedFields = (attribute, prefix = "") => [
  ["fixedAdd", "增加时长"], ["fixedAddUnit", "增加单位"],
  ["fixedSubtract", "减少时长"], ["fixedSubtractUnit", "减少单位"],
  ["fixedAddProbability", "增加概率（%）"]
].map(([key, label]) => {
  const field = `${attribute}="${prefix + key}" disabled`;
  return `<label class="overtime-field" hidden>${label}${key.endsWith("Unit")
    ? `<select ${field}>${fixedUnitOptions}</select>`
    : `<input type="text" inputmode="decimal" value="${RANDOM_FIXED_DEFAULTS[key]}" ${field} autocomplete="off">`}</label>`;
}).join("");
const decimalText = (value, label, positive = false) => formatOvertimeDecimal(overtimeDecimal(value, label, { positive }));
const readRange = (scope, attribute, operation, prefix = "") => {
  const keys = activeRange(operation);
  if (!keys.length) return {};
  const factor = keys === factorKeys;
  const [min, max] = keys.map(key => fieldIn(scope, attribute, prefix + key).value);
  const values = overtimeRange(min, max, factor ? "随机倍率" : "随机", factor ? { positive: true } : { signed: true });
  return Object.fromEntries(keys.map((key, index) => [key, values[index]]));
};

/** save receives an overtime config patch; action receives (action, value).
 * Only complete app snapshots are forwarded to onState. flush rejects on unsaved
 * settings/IME so a caller can safely await it before saving a configuration slot.
 */
export function createOvertimeConsole(host, { save, action, onState = () => {} }) {
  host.classList.add("overtime-console");
  host.innerHTML = `
    <header class="module-workspace-header overtime-header"><div><p class="eyebrow">加班机</p><h2>加班机控制台</h2><p>设置倒计时与互动规则，将本轮加班状态同步到直播画面。</p></div></header>
    <div class="module-workspace-body overtime-content">
    <div class="overtime-notice" role="alert" hidden></div>
    <div class="overtime-notice error" data-overtime-error role="alert" hidden></div>
    <div class="overtime-save-bar"><span data-overtime-save-status role="status">设置自动保存</span><button type="button" data-overtime-action="retry" hidden>重试保存</button></div>
    <div class="overtime-top-grid">
      <section class="panel overtime-timer-panel" aria-label="当前轮次">
        <div class="overtime-heading"><h3>当前轮次</h3><span class="overtime-status" data-overtime-status></span></div>
        <output class="overtime-remaining" data-overtime-remaining aria-label="剩余时间"></output>
        <p class="overtime-hint" data-overtime-enabled></p>
        <div class="overtime-actions">
          <button type="button" class="primary" data-overtime-action="start">开始本轮</button>
          <button type="button" data-overtime-action="pause">暂停</button>
          <button type="button" data-overtime-action="resume">继续</button>
          <button type="button" class="quiet" data-overtime-action="restart">重置</button>
        </div>
        <p class="overtime-hint">重置恢复初始时长，清空本轮点赞与历史，保留规则。点击“开始本轮”后才会计时。</p>
        <label class="overtime-field">初始时长（总秒数）<input type="text" inputmode="decimal" data-overtime-field="initialSeconds" autocomplete="off"></label>
        <label class="apple-switch"><input type="checkbox" data-overtime-field="resumeOnGift">下班后收到礼物继续加班</label>
        <p class="overtime-hint">开启后，下班时收到符合现有规则且能增加时间的礼物，从零重新计时；不抵扣下班后的时间。手动暂停时保持暂停。</p>
      </section>
      <section class="panel overtime-manual-panel" aria-label="手动调整">
        <div class="overtime-heading"><h3>手动调整</h3></div>
        <div class="overtime-manual-fields">
          <label class="overtime-field">调整数值<input type="text" inputmode="decimal" value="60" data-overtime-manual="value" autocomplete="off"></label>
          <label class="overtime-field">单位<select data-overtime-manual="unit">${unitOptions}</select></label>
        </div>
        <div class="overtime-actions">
          <button type="button" data-overtime-action="add">增加</button>
          <button type="button" data-overtime-action="subtract">减少</button>
          <button type="button" data-overtime-action="set">设为剩余</button>
        </div>
        <p class="overtime-hint">调整保持当前计时状态，归零即下班。开启礼物续班后，可由后续加时礼物恢复倒计时。</p>
        <div class="overtime-split-controls">
          <label class="apple-switch"><input type="checkbox" data-overtime-field="display.splitCountdown" aria-describedby="overtimeSplitHint">分离倒计时</label>
          <p class="overtime-hint" id="overtimeSplitHint">开启后，在插件展示的编辑模式中分别移动和缩放礼物菜单与倒计时。倒计时标题可在「画面外观」中编辑。</p>
        </div>
      </section>
    </div>
    <details class="panel overtime-rules-panel overtime-collapsible-panel" data-overtime-collapse="rules" aria-label="礼物规则">
      <summary class="overtime-heading"><h3>礼物规则</h3><span class="overtime-caption">一个礼物一条规则</span></summary>
      <div class="overtime-collapsible-body">
      <p class="overtime-hint">从共享礼物库搜索并选择礼物。乘除按本批数量计算，结果有小数时向上取整到秒。图标缺失时收到匹配礼物自动学习直播礼物图标。</p>
      <div class="overtime-rule-list" data-overtime-rules></div>
      <p class="overtime-empty" data-overtime-empty>暂无礼物规则，在下方添加。</p>
      <form class="overtime-new-rule" data-overtime-new-form>
        <h4>添加礼物规则</h4>
        <div class="overtime-rule-identity">
          <label class="overtime-field">规则名称（可选）<input type="text" data-overtime-new="name" autocomplete="off"></label>
          <input type="hidden" data-overtime-new="giftId">
          <label class="overtime-field">触发礼物<input type="text" data-overtime-new="giftName" autocomplete="off"></label>
          <input type="hidden" data-overtime-new="giftIcon">
        <label class="apple-switch"><input type="checkbox" data-overtime-new="showGiftName">显示礼物名</label>
        <label class="overtime-field" hidden>直播显示名<input type="text" maxlength="80" placeholder="留空使用原礼物名" data-overtime-new="giftDisplayName"></label>
          <label class="overtime-field">直播时间说明<input type="text" data-overtime-new="displayText" placeholder="留空使用默认规则说明" autocomplete="off"></label>
        </div>
        <div class="overtime-rule-controls">
          <label class="overtime-field overtime-rule-operation">操作<select data-overtime-new="operation">${operationOptions(true)}</select></label>
          <label class="overtime-field">数值<input type="text" inputmode="decimal" value="30" data-overtime-new="value" autocomplete="off"></label>
          ${randomFields("data-overtime-new")}
          ${factorFields("data-overtime-new")}
          ${fixedFields("data-overtime-new")}
          <label class="overtime-field">单位<select data-overtime-new="unit">${unitOptions}</select></label>
          <label class="apple-switch"><input type="checkbox" data-overtime-new="enabled" checked>启用</label>
          <button type="submit" class="primary" data-overtime-action="addRule">添加规则</button>
        </div>
        ${randomRangeHint}
      </form>
      </div>
    </details>
    <details class="panel overtime-like-panel overtime-collapsible-panel" data-overtime-collapse="like" aria-label="点赞循环规则">
      <summary class="overtime-heading"><h3>点赞循环规则</h3><label class="apple-switch"><input type="checkbox" data-overtime-field="likeRule.enabled">启用</label></summary>
      <div class="overtime-collapsible-body">
      <div class="overtime-like-fields">
        <label class="overtime-field">每新增多少赞<input type="text" inputmode="decimal" data-overtime-field="likeRule.threshold" autocomplete="off"></label>
        <label class="overtime-field">操作<select data-overtime-field="likeRule.operation">${operationOptions()}</select></label>
        <label class="overtime-field">数值<input type="text" inputmode="decimal" data-overtime-field="likeRule.value" autocomplete="off"></label>
        ${factorFields("data-overtime-field", "likeRule.")}
        ${fixedFields("data-overtime-field", "likeRule.")}
        <label class="overtime-field">单位<select data-overtime-field="likeRule.unit">${unitOptions}</select></label>
      </div>
      <p class="overtime-hint">本轮开始后只累计新增点赞，达到门槛循环执行并保留余数；暂停期间不累计、不补算。</p>

      </div>
    </details>
    <details class="panel overtime-collapsible-panel" data-overtime-collapse="giftAnimation" aria-label="礼物图腾动画">
      <summary class="overtime-heading"><h3>礼物图腾动画</h3></summary>
      <div class="overtime-collapsible-body">
        ${giftTotemSettings('overtime')}
        <fieldset class="overtime-style-group"><legend>送礼人头像与昵称</legend>
          <div class="overtime-display-fields">
            <label class="apple-switch"><input type="checkbox" data-overtime-field="giftAnimation.senderStyle.enabled">显示送礼人</label>
            <label class="overtime-field">头像大小（px）<input type="number" min="8" max="160" step="any" data-overtime-field="giftAnimation.senderStyle.avatarSize"></label>
            <label class="overtime-field">昵称字体<select data-overtime-field="giftAnimation.senderStyle.fontFamily" data-overtime-font></select></label>
            <label class="overtime-field">昵称字号（px）<input type="number" min="1" max="512" step="any" data-overtime-field="giftAnimation.senderStyle.fontSize"></label>
            <label class="overtime-field">昵称颜色<input type="color" data-overtime-field="giftAnimation.senderStyle.color"></label>
            <label class="apple-switch"><input type="checkbox" data-overtime-field="giftAnimation.senderStyle.outlineEnabled">昵称描边</label>
            <label class="overtime-field">描边粗细（px）<input type="number" min="0" step="any" data-overtime-field="giftAnimation.senderStyle.outlineWidth"></label>
            <label class="overtime-field">描边颜色<input type="color" data-overtime-field="giftAnimation.senderStyle.outlineColor"></label>
          </div>
        </fieldset>
        <p class="overtime-hint">达到单价门槛的礼物飞起后砸中倒计时，单条礼物规则的「测试」按钮可预览。</p>
      </div>
    </details>
    <details class="panel overtime-appearance-panel overtime-collapsible-panel" data-overtime-collapse="appearance" aria-label="画面外观">
      <summary class="overtime-heading"><h3>画面外观</h3><span class="overtime-caption">桌面 / 浏览器源同步</span></summary>
      <div class="overtime-collapsible-body">
      <fieldset class="overtime-style-group" data-overtime-appearance="overall"><legend>整体画面</legend>
        <div class="overtime-display-fields">
          
          <label class="overtime-field">整体缩放<input type="number" min="0.1" max="5" step="any" data-overtime-field="scale"></label>
        </div>
      </fieldset>
      <fieldset class="overtime-style-group overtime-frame-appearance" data-overtime-appearance="frame"><legend>外框</legend>
        <div class="overtime-display-fields">
          <label class="apple-switch"><input type="checkbox" data-overtime-field="display.frame.enabled">显示外框</label>
          <label class="overtime-field">边框颜色<input type="color" data-overtime-field="display.frame.color"></label>
          <label class="overtime-field">边框粗细（px）<input type="number" min="0" max="20" step="any" data-overtime-field="display.frame.width"></label>
          <label class="overtime-field">边框圆角（px）<input type="number" min="0" max="100" step="any" data-overtime-field="display.frame.radius"></label>
        </div>
      </fieldset>
        ${styleFields("title", "标题文字", '<label class="overtime-field overtime-field-wide">标题（留空隐藏标题框）<input type="text" maxlength="120" data-overtime-field="display.frame.title" autocomplete="off"></label><label class="overtime-field">标题字号（px）<input type="number" min="1" max="512" step="any" data-overtime-field="display.title.fontSize"></label><label class="overtime-field">标题文字颜色<input type="color" data-overtime-field="display.title.color"></label>')}
        ${styleFields("countdown", "倒计时与结束提示", '<label class="overtime-field">倒计时字号（px）<input type="number" min="1" step="any" data-overtime-field="display.fontSize"></label><label class="overtime-field">结束提示文字（留空使用“下班啦~”）<input type="text" maxlength="120" data-overtime-field="display.finishedText" autocomplete="off"></label>')}
        ${styleFields("detachedTitle", "分离倒计时标题", '<label class="overtime-field overtime-field-wide">标题文字（留空隐藏）<input type="text" maxlength="120" data-overtime-field="display.detachedTitle.text" autocomplete="off"></label><label class="overtime-field">标题字号（px）<input type="number" min="1" max="512" step="any" data-overtime-field="display.detachedTitle.fontSize"></label>')}
        ${styleFields("rules", "礼物图标规则", '<label class="overtime-field">规则缩放<input type="number" min="0.1" max="5" step="any" data-overtime-field="display.rules.scale"></label><label class="overtime-field">每行最多条数（0 自动）<input type="number" min="0" step="any" data-overtime-field="display.rules.perRow"></label>')}
        ${styleFields("history", "加班记录", '<label class="overtime-field">记录条数<input type="number" min="0" step="1" data-overtime-field="display.historyCount"></label><label class="overtime-field">记录字号（px）<input type="number" min="1" step="any" data-overtime-field="display.history.fontSize"></label><label class="overtime-field">文字颜色<input type="color" data-overtime-field="display.history.color"></label>')}
      <fieldset class="overtime-style-group overtime-likes-appearance" data-overtime-appearance="likes"><legend>点赞进度</legend><div class="overtime-display-fields">
        <label class="overtime-field">进度前缀（可留空）<input type="text" data-overtime-field="likeRule.label" autocomplete="off"></label>
        ${fontField("likes")}<label class="overtime-field">文字颜色<input type="color" data-overtime-field="display.likes.color"></label>
        <label class="overtime-field">点赞字号（px）<input type="number" min="0" step="any" data-overtime-field="display.likes.fontSize"></label>
      </div></fieldset>
        ${styleFields("prisonNotice", "入狱暂停计时", '<label class="overtime-field">字号（px）<input type="number" min="1" max="512" step="any" data-overtime-field="display.prisonNotice.fontSize"></label><label class="overtime-field">文字颜色<input type="color" data-overtime-field="display.prisonNotice.color"></label>')}
      </div>
    </details>
    <details class="panel overtime-units-panel overtime-collapsible-panel" data-overtime-collapse="units" aria-label="超大时间单位">
      <summary class="overtime-heading"><h3>超大时间单位</h3></summary>
      <div class="overtime-collapsible-body">
        <p class="overtime-hint">从「无量大数」后继续，每级为前一级的一万倍。按从左到右、从上到下的顺序进位。</p>
        <div class="overtime-unit-grid" data-overtime-unit-list></div>
        <form class="overtime-unit-add" data-overtime-unit-form>
          <label class="overtime-field"><input type="text" data-overtime-unit-new maxlength="40" placeholder="新单位名称" aria-label="新单位名称"></label>
          <button type="submit" data-overtime-unit-add>添加单位</button>
        </form>
      </div>
    </details>
      <section class="panel overtime-live-panel" aria-label="本轮反馈">
        <div class="overtime-heading"><h3>本轮反馈</h3><label class="apple-switch"><input type="checkbox" data-overtime-field="display.showHistory">显示加班记录</label></div>
        <h4>本轮点赞进度</h4><p class="overtime-likes" data-overtime-likes></p>
        <div data-overtime-history-panel>
          <h4>加班记录</h4><ol class="overtime-history" data-overtime-history></ol>
          <p class="overtime-empty" data-overtime-history-empty>本轮暂无记录</p>
        </div>
        <p class="overtime-hint">此开关同步控制直播画面。隐藏时继续记录，重开会显示最近记录。</p>
      </section>
    </div>`;

  const $ = selector => host.querySelector(selector);
  const fontSelects = [...host.querySelectorAll("[data-overtime-font]")];
  const fontNames = new Set(["Microsoft YaHei UI", "Microsoft YaHei", "SimHei", "KaiTi", "Arial", "Impact"]);
  let fontsLoaded = false, fontsLoading = false, fontError = null;
  function syncFontOptions(select, value, rebuild = false) {
    const name = String(value ?? "");
    if (rebuild || !select.options.length) {
      const names = [...new Set([name, ...fontNames])].filter(Boolean);
      select.replaceChildren(...names.map(font => new Option(font === 'system-ui' ? '系统默认' : font, font)));
      select.value = name;
    } else if (name && select.value !== name && ![...select.options].some(option => option.value === name)) {
      select.prepend(new Option(name === 'system-ui' ? '系统默认' : name, name));
    }
  }
  async function loadFonts() {
    if (fontsLoading || fontsLoaded) return;
    fontsLoading = true;
    try {
      if (!window.zazale?.danmaku?.listFonts) throw new Error("本机字体接口不可用");
      const result = await window.zazale.danmaku.listFonts();
      for (const font of Array.isArray(result) ? result : result?.fonts || []) {
        const name = (typeof font === "string" ? font : font?.name)?.trim();
        if (name && !/[\u0000-\u001f\u007f-\u009f]/.test(name)) fontNames.add(name);
      }
      fontsLoaded = true;
      for (const select of fontSelects) {
        syncFontOptions(select, select.value, true);
        refreshFontPicker(select);
      }
      fontError = null; clearNotice();
    } catch (error) {
      fontError = new Error(`字体读取失败：${error.message || error}。请再次聚焦字体选择框重试。`);
      report(fontError);
    } finally { fontsLoading = false; }
  }
  for (const select of fontSelects) select.addEventListener("focus", () => { void loadFonts(); });
  const notice = $('[role="alert"]');
  const collapsePanels = new Map([...host.querySelectorAll("[data-overtime-collapse]")].map(panel => [panel.dataset.overtimeCollapse, panel]));
  const giftScale = $('[data-overtime-field="giftAnimation.scale"]');
  giftScale.addEventListener("input", () => updateGiftTotemScale(giftScale));
  const saveStatus = $("[data-overtime-save-status]");
  const likePanel = $('[data-overtime-collapse="like"]');
  const ruleList = $("[data-overtime-rules]");
  const bindings = new Map();
  const rows = new Map();
  const pickers = new Map();
  let giftEntries = [], newGift = null;
  const invalid = new Map();
  let config = clone(DEFAULTS);
  let state = { enabled: false, status: "idle", remainingSeconds: "3600", likesProgress: "0", history: [] };
  let historySignature = "";
  let tail = Promise.resolve(), pending = 0, failedPatch = {}, saveError = null, busy = false;
  const saveCollapseAfterInteraction = (key, panel) => setTimeout(() => {
    if (panel.open === Boolean(config.ui?.collapse?.[key])) return;
    savePatch({ ui: { collapse: { [key]: panel.open } } });
  }, 0);
  for (const [key, panel] of collapsePanels) {
    panel.querySelector("summary")?.addEventListener("click", () => saveCollapseAfterInteraction(key, panel));
    panel.querySelector("summary")?.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") saveCollapseAfterInteraction(key, panel);
    });
  }

  function report(error) {
    notice.textContent = error.message || String(error);
    notice.hidden = false;
    notice.classList.add("error");
  }
  function clearNotice() {
    if (invalid.size || saveError || fontError) return;
    notice.hidden = true; notice.textContent = "";
  }
  function setValidity(element, error) {
    if (error) { invalid.set(element, error); element.setAttribute("aria-invalid", "true"); report(error); }
    else { invalid.delete(element); element.removeAttribute("aria-invalid"); clearNotice(); }
  }
  function read(element) { return element.type === "checkbox" ? element.checked : element.value; }
  function updateInput(element, value) {
    if (element.hasAttribute("data-overtime-font")) syncFontOptions(element, value);
    const binding = bindings.get(element);
    if (element === element.ownerDocument.activeElement || binding?.dirty || binding?.composing) return;
    if (element.type === "checkbox") element.checked = Boolean(value);
    else if (element.value !== String(value ?? "")) element.value = String(value ?? "");
    if (element.hasAttribute("data-overtime-font")) refreshFontPicker(element);
  }
  function validateGifts(rules) {
    return validateOvertimeConfig({ giftRules: rules }).giftRules;
  }
  function configPatch(path, value) {
    const [key, subkey, field] = path.split(".");
    if (path === "initialSeconds") value = decimalText(value, "初始时长");
    if (path === "giftAnimation.minDiamonds") value = decimalText(value, "礼物价格门槛");
    if (key === "giftAnimation" && subkey === "senderStyle") {
      if (["avatarSize", "fontSize", "outlineWidth"].includes(field)) {
        if (!String(value).trim()) throw new Error("请填写送礼人样式数值");
        value = Number(value);
      }
      const { giftAnimation } = validateOvertimeConfig({
        giftAnimation: { senderStyle: { ...config.giftAnimation.senderStyle, [field]: value } }
      });
      return { giftAnimation: { senderStyle: giftAnimation.senderStyle } };
    }
    if (key === "giftAnimation" && ["scale", "centerX", "centerY", "regionWidth", "regionHeight", "volume"].includes(subkey)) {
      if (!String(value).trim()) throw new Error("礼物图腾大小与位置不能为空");
      const giftAnimation = validateOvertimeConfig({ giftAnimation: { ...config.giftAnimation, [subkey]: Number(value) } }).giftAnimation;
      return { giftAnimation: { [subkey]: giftAnimation[subkey] } };
    }
    if (path === "likeRule.threshold") value = decimalText(value, "点赞门槛", true);
    if (["scale", "display.rules.scale"].includes(path)) {
      if (!String(value).trim() || !Number.isFinite(Number(value)) || Number(value) < 0.1 || Number(value) > 5) throw new Error("缩放必须在 0.1 到 5 之间");
      value = Number(value);
    }
    if (["display.historyCount", "display.history.fontSize", "display.fontSize", "display.title.fontSize", "display.prisonNotice.fontSize", "display.detachedTitle.fontSize", "display.rules.perRow"].includes(path)) {
      const label = path === "display.historyCount" ? "记录条数" : path === "display.rules.perRow" ? "每行规则数" : "字号";
      value = Number(decimalText(value, label, path.endsWith("fontSize")));
      if (!Number.isFinite(value) || value > Number.MAX_SAFE_INTEGER) throw new Error("显示设置数值过大");
      if (path === "display.historyCount" && !Number.isSafeInteger(value)) throw new Error("记录条数必须为非负整数");
      if (path === "display.prisonNotice.fontSize" && value > 512) throw new Error("入狱提示字号必须在1到512之间");
      if (["display.title.fontSize", "display.detachedTitle.fontSize"].includes(path) && value > 512) throw new Error("标题字号必须在1到512之间");
    }
    if (path === "display.likes.fontSize") {
      if (!String(value).trim() || !Number.isFinite(Number(value)) || Number(value) <= 0) throw new Error("点赞字号必须为正有限数字");
      value = Number(value);
    }
    if (path === "display.color" && !/^#[\da-f]{6}$/i.test(value)) throw new Error("请选择有效颜色");
    if (key === "display" && ["prisonNotice", "title", "detachedTitle"].includes(subkey) && field === "color" && !/^#[\da-f]{6}$/i.test(value)) throw new Error("请选择有效颜色");
    if (path === "display.detachedTitle.text") return {
      display: { detachedTitle: { text: validateOvertimeConfig({ display: { detachedTitle: { text: value } } }).display.detachedTitle.text } }
    };
    if (path === "display.finishedText") return { display: { finishedText: validateOvertimeConfig({ display: { finishedText: value } }).display.finishedText } };
    if (field === "fontFamily") {
      value = String(value).trim();
      if (!value || /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(value)) throw new Error("请输入有效字体名称");
    }
    if (field === "outlineWidth") {
      if (!String(value).trim() || !Number.isFinite(Number(value)) || Number(value) < 0) throw new Error("描边粗细必须为非负数字");
      value = Number(value);
    }
    if (field === "outlineColor" && !/^#[\da-f]{6}$/i.test(value)) throw new Error("请选择有效描边颜色");
    if (key === "display" && subkey === "frame") {
      if (["width", "radius"].includes(field)) {
        if (!String(value).trim()) throw new Error("外框数值不能为空");
        value = Number(value);
      }
      const { display } = validateOvertimeConfig({ display: { frame: { ...config.display.frame, [field]: value } } });
      return { display: { frame: display.frame } };
    }
    if (key === "likeRule") {
      const attribute = "data-overtime-field", prefix = "likeRule.";
      const operation = fieldIn(likePanel, attribute, prefix + "operation").value;
      if (subkey === "operation") ruleControls(likePanel, attribute, prefix);
      const editingRange = factorKeys.includes(subkey);
      const range = editingRange ? readRange(likePanel, attribute, operation, prefix) : {};
      const { likeRule } = validateOvertimeConfig({ likeRule: { ...config.likeRule, operation, [subkey]: value, ...range } });
      const keys = activeOperationFields(operation);
      for (const key of [...factorKeys, ...fixedKeys]) {
        if (keys.includes(key) && !(editingRange && factorKeys.includes(key))) continue;
        clearDraft(fieldIn(likePanel, attribute, prefix + key), likeRule[key]);
      }
      if (subkey === "operation") {
        clearDraft(fieldIn(likePanel, attribute, prefix + "operation"), operation);
        if (operation === "clear" || keys.length) clearDraft(fieldIn(likePanel, attribute, prefix + "value"), likeRule.value);
      }
      return { likeRule };
    }
    return subkey ? { [key]: { [subkey]: field ? { [field]: value } : value } } : { [key]: value };
  }
  function accept(result) {
    if (result?.config && result?.overtime) {
      render(result);
      try { onState(result); } catch (error) { report(error); }
    }
  }
  function savePatch(patch) {
    config = merge(config, patch);
    pending++;
    paint();
    const operation = tail.then(async () => {
      const payload = merge(failedPatch, patch);
      let result;
      try {
        result = await save(clone(payload));
        failedPatch = {}; saveError = null;
      } catch (error) {
        failedPatch = payload; saveError = error; report(error);
      } finally { pending--; }
      if (!saveError) { accept(result); clearNotice(); }
      paint();
    });
    // The queue remains usable after a rejection. flush exposes the saved error.
    tail = operation.catch(error => { pending = Math.max(0, pending - 1); saveError = error; report(error); paint(); });
  }
  function bind(element, commit, getValue, liveSize = false) {
    const binding = { dirty: false, composing: false, commit, getValue, liveSize };
    bindings.set(element, binding);
    element.addEventListener("input", () => {
      binding.dirty = true;
      if (liveSize && element.value !== "" && element.validity.valid) commitBinding(element);
    });
    element.addEventListener("compositionstart", () => { binding.composing = true; binding.dirty = true; });
    element.addEventListener("compositionend", () => { binding.composing = false; binding.dirty = true; commitBinding(element); });
    element.addEventListener("change", () => { binding.dirty = true; if (!binding.composing) commitBinding(element); });
    element.addEventListener("blur", () => { if (binding.dirty && !binding.composing) commitBinding(element); });
  }
  function commitBinding(element) {
    const binding = bindings.get(element);
    if (!binding?.dirty || binding.composing || element.disabled) return;
    const value = read(element), saved = binding.getValue();
    if (value === saved || (binding.liveSize && value !== "" && Number(value) === saved)) {
      binding.dirty = false; setValidity(element); return;
    }
    if (element.hasAttribute("data-overtime-font") && !fontNames.has(String(value))) {
      setValidity(element, new Error("请输入有效字体名称"));
      return;
    }
    const rangeKey = element.dataset.ruleField ?? element.dataset.overtimeField?.split(".").at(-1);
    if (rangeKeys.includes(rangeKey)) {
      const scope = element.closest("article") ?? likePanel;
      const attribute = element.dataset.ruleField ? "data-rule-field" : "data-overtime-field";
      const prefix = element.dataset.ruleField ? "" : "likeRule.";
      const siblings = factorKeys.includes(rangeKey) ? factorKeys : deltaKeys;
      if (siblings.some(key => bindings.get(fieldIn(scope, attribute, prefix + key))?.composing)) return;
    }
    try {
      const patch = binding.commit(value);
      binding.dirty = false;
      setValidity(element);
      if (patch) savePatch(patch);
    } catch (error) { setValidity(element, error); }
  }
  for (const element of host.querySelectorAll("[data-overtime-field]")) {
    const path = element.dataset.overtimeField;
    const liveSize = path === "giftAnimation.senderStyle.avatarSize" || path === "giftAnimation.senderStyle.fontSize";
    bind(element, value => configPatch(path, value), () => path.split(".").reduce((value, key) => value?.[key], config), liveSize);
  }

  function createRow(rule) {
    const row = document.createElement("article");
    row.className = "overtime-rule"; row.dataset.overtimeRule = rule.id;
    row.innerHTML = `
      <div class="overtime-heading"><strong data-rule-label></strong></div>
      <div class="overtime-rule-identity">
        <label class="overtime-field">规则名称（可选）<input type="text" data-rule-field="name" autocomplete="off"></label>
        <input type="hidden" data-rule-field="giftId">
        <label class="overtime-field">触发礼物<input type="text" data-rule-field="giftName" autocomplete="off"></label>
        <input type="hidden" data-rule-field="giftIcon">
        <label class="apple-switch"><input type="checkbox" data-rule-field="showGiftName">显示礼物名</label>
        <label class="overtime-field" hidden>直播显示名<input type="text" maxlength="80" placeholder="留空使用原礼物名" data-rule-field="giftDisplayName"></label>
        <label class="overtime-field">直播时间说明<input type="text" data-rule-field="displayText" placeholder="留空使用默认规则说明" autocomplete="off"></label>
      </div>
      <div class="overtime-rule-controls">
        <label class="overtime-field overtime-rule-operation">操作<select data-rule-field="operation">${operationOptions(true)}</select></label>
        <label class="overtime-field">数值<input type="text" inputmode="decimal" data-rule-field="value" autocomplete="off"></label>
        ${randomFields("data-rule-field")}
        ${factorFields("data-rule-field")}
        ${fixedFields("data-rule-field")}
        <label class="overtime-field">单位<select data-rule-field="unit">${unitOptions}</select></label>
        <div class="overtime-row-actions"><button type="button" class="quiet" data-rule-action="toggle"></button>
        <button type="button" class="quiet" data-rule-action="up">上移</button><button type="button" class="quiet" data-rule-action="down">下移</button>
        <button type="button" data-rule-action="test" title="会改变当前轮次的时间与历史">测试礼物（改变本轮）</button><button type="button" class="quiet" data-rule-action="delete">删除</button></div>
      </div>
      ${randomRangeHint}`;
    const rowField = key => row.querySelector(`[data-rule-field="${key}"]`);
    for (const element of row.querySelectorAll("[data-rule-field]")) {
      const key = element.dataset.ruleField;
      if (["giftName", "giftId", "giftIcon"].includes(key)) continue;
      bind(element, value => {
        if (key === "operation" || key === "showGiftName") ruleControls(row, "data-rule-field");
        const index = config.giftRules.findIndex(item => item.id === rule.id);
        if (index < 0) return;
        const next = clone(config.giftRules);
        next[index].operation = rowField("operation").value;
        next[index][key] = typeof value === "string" ? value.trim() : value;
        const operation = next[index].operation;
        const range = activeRange(operation);
        const keys = activeOperationFields(operation);
        const editingRange = range.includes(key);
        if (editingRange) Object.assign(next[index], readRange(row, "data-rule-field", operation));
        const giftRules = validateGifts(next);
        for (const field of operationFieldKeys) {
          if (editingRange && range.includes(field) || !keys.includes(field)) clearDraft(rowField(field), giftRules[index][field]);
        }
        clearDraft(rowField("operation"), operation);
        if (key === "operation" && (operation === "clear" || keys.length)) clearDraft(rowField("value"), giftRules[index].value);
        return { giftRules };
      }, () => config.giftRules.find(item => item.id === rule.id)?.[key]);
    }
    const giftInput = row.querySelector('[data-rule-field="giftName"]');
    pickers.set(rule.id, createGiftPicker(giftInput, {
      getEntries: () => giftEntries,
      getSelection: () => {
        const current = config.giftRules.find(item => item.id === rule.id);
        return current && { id: current.giftId, name: current.giftName, icon: current.giftIcon };
      },
      onSelect: entry => {
        try {
          const next = config.giftRules.map(item => item.id === rule.id ? { ...item, giftId: entry.id, giftName: entry.name, giftIcon: entry.icon } : item);
          const giftRules = validateGifts(next);
          setValidity(giftInput); savePatch({ giftRules });
        } catch (error) { setValidity(giftInput, error); }
      }
    }));
    row.querySelector('[data-rule-action="delete"]').addEventListener("click", () => {
      removeRow(rule.id);
      savePatch({ giftRules: config.giftRules.filter(item => item.id !== rule.id) });
    });
    row.querySelector('[data-rule-action="test"]').addEventListener("click", () => { void runAction("testRule", rule.id); });
    row.querySelector('[data-rule-action="toggle"]').addEventListener("click", () => {
      const current = config.giftRules.find(item => item.id === rule.id);
      if (!current) return;
      savePatch({ giftRules: config.giftRules.map(item => item.id === rule.id ? { ...item, enabled: !current.enabled } : item) });
    });
    for (const [key, direction] of [["up", -1], ["down", 1]]) {
      row.querySelector(`[data-rule-action="${key}"]`).addEventListener("click", () => {
        const index = config.giftRules.findIndex(item => item.id === rule.id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= config.giftRules.length) return;
        const giftRules = [...config.giftRules];
        [giftRules[index], giftRules[target]] = [giftRules[target], giftRules[index]];
        savePatch({ giftRules });
      });
    }
    ruleList.append(row); rows.set(rule.id, row);
    return row;
  }
  function removeRow(id) {
    const row = rows.get(id);
    if (!row) return;
    pickers.get(id)?.destroy(); pickers.delete(id);
    for (const element of row.querySelectorAll("[data-rule-field]")) { bindings.delete(element); invalid.delete(element); }
    row.remove(); rows.delete(id);
  }
  function clearDraft(input, value) {
    if (!input) return;
    bindings.get(input).dirty = false;
    setValidity(input);
    input.value = String(value ?? "");
  }
  function ruleControls(scope, attribute, prefix = "") {
    const find = key => fieldIn(scope, attribute, prefix + key);
    if (find("giftDisplayName")) find("giftDisplayName").closest("label").hidden = !find("showGiftName").checked;
    const operation = find("operation").value, keys = activeOperationFields(operation);
    const value = find("value");
    value.disabled = operation === "clear" || keys.length > 0;
    value.closest("label").hidden = value.disabled;
    const unit = find("unit");
    unit.disabled = !["add", "subtract", "random"].includes(operation);
    unit.closest("label").hidden = unit.disabled;
    for (const key of operationFieldKeys) {
      const input = find(key);
      if (!input) continue;
      input.disabled = !keys.includes(key);
      input.closest("label").hidden = input.disabled;
    }
    const hint = scope.querySelector("[data-rule-range-hint]");
    if (hint) hint.hidden = operation !== "random";
  }
  function paint() {
    paintUnits();
    const status = { idle: "未开始", running: "计时中", paused: "已暂停", finished: "已结束" }[state.status] || "未开始";
    $("[data-overtime-status]").textContent = status;
    $("[data-overtime-status]").dataset.status = state.status;
    $("[data-overtime-remaining]").textContent = formatDuration(state.status === "finished" ? "0" : state.remainingSeconds, config.display.finishedText,config.customUnits);
    $("[data-overtime-enabled]").textContent = state.enabled ? "主进程计时 · 修改规则不会重置本轮" : "模块已关闭，计时暂停；开启后请手动继续。";
    $("[data-overtime-likes]").textContent = config.likeRule.enabled ? `${config.likeRule.label ? `${config.likeRule.label} ` : ""}${state.likesProgress} / ${config.likeRule.threshold} 赞 · ${ruleLabel(config.likeRule)}` : "点赞循环未启用";
    const history = config.display.showHistory ? (state.history || []).slice(0, config.display.historyCount) : [];
    $("[data-overtime-history-panel]").hidden = !config.display.showHistory;
    $("[data-overtime-history-empty]").hidden = history.length > 0;
    const nextHistory = JSON.stringify(history);
    if (nextHistory !== historySignature) {
      historySignature = nextHistory;
      $("[data-overtime-history]").replaceChildren(...history.map(({ text }) => {
        const item = document.createElement("li");
        item.textContent = text;
        return item;
      }));
    }
    saveStatus.textContent = pending ? "正在保存…" : saveError ? "保存失败，设置尚未保存" : "设置自动保存";
    $('[data-overtime-action="retry"]').hidden = !saveError;
    for (const [element, binding] of bindings) updateInput(element, binding.getValue());
    updateGiftTotemScale(giftScale);
    for (const id of rows.keys()) if (!config.giftRules.some(rule => rule.id === id)) removeRow(id);
    for (const [index, rule] of config.giftRules.entries()) {
      const row = rows.get(rule.id) || createRow(rule);
      // Preserve focused fields and active IME while moving the existing row.
      if (ruleList.children[index] !== row) ruleList.moveBefore(row, ruleList.children[index] || null);
      row.querySelector('[data-rule-action="up"]').disabled = index === 0;
      row.querySelector('[data-rule-action="down"]').disabled = index === config.giftRules.length - 1;
      const label = ruleLabel(rule);
      row.querySelector("[data-rule-label]").textContent = `${rule.name || rule.giftName || rule.giftId} · ${label}`;
      for (const element of row.querySelectorAll("[data-rule-field]")) {
        if (element.dataset.ruleField !== "giftName") updateInput(element, rule[element.dataset.ruleField]);
      }
      pickers.get(rule.id)?.refresh();
      ruleControls(row, "data-rule-field");
      row.querySelector('[data-rule-action="test"]').disabled = busy || !state.enabled || state.status !== "running" || !rule.enabled;
      const toggle = row.querySelector('[data-rule-action="toggle"]');
      toggle.textContent = rule.enabled ? "隐藏" : "显示";
      toggle.title = rule.enabled ? "隐藏此规则并暂停礼物效果" : "显示此规则并恢复礼物效果";
      toggle.setAttribute("aria-label", `${toggle.textContent}礼物规则：${rule.name || rule.giftName || rule.giftId}`);
      toggle.setAttribute("aria-pressed", String(!rule.enabled));
    }
    $("[data-overtime-empty]").hidden = config.giftRules.length > 0;
    ruleControls(likePanel, "data-overtime-field", "likeRule.");
    for (const element of host.querySelectorAll("[data-overtime-action]")) {
      const key = element.dataset.overtimeAction;
      if (["addRule", "retry"].includes(key)) continue;
      element.disabled = busy || !state.enabled
        || (key === "start" && state.status !== "idle")
        || (key === "pause" && state.status !== "running")
        || (key === "resume" && state.status !== "paused")
        || (key === "testLike" && (state.status !== "running" || !config.likeRule.enabled));
    }

  }

  const newForm = $("[data-overtime-new-form]");
  const newGiftInput = $('[data-overtime-new="giftName"]');
  const newPicker = createGiftPicker(newGiftInput, {
    getEntries: () => giftEntries,
    getSelection: () => newGift,
    onSelect: entry => {
      newGift = entry;
      $('[data-overtime-new="giftId"]').value = entry.id;
      $('[data-overtime-new="giftIcon"]').value = entry.icon;
    }
  });
  newForm.addEventListener("submit", event => {
    event.preventDefault();
    if ([...newForm.querySelectorAll("input")].some(element => element.dataset.composing === "true")) return;
    try {
      if (!newGift || newGiftInput.value !== newGift.name) throw new Error("请从共享礼物库选择礼物后添加规则");
      const rule = { id: crypto.randomUUID() };
      for (const element of newForm.querySelectorAll("[data-overtime-new]")) {
        const key = element.dataset.overtimeNew;
        if (element.disabled && fixedKeys.includes(key)) continue;
        const value = read(element);
        rule[key] = typeof value === "string" ? value.trim() : value;
      }
      const giftRules = validateGifts([...clone(config.giftRules), rule]);
      clearNotice(); savePatch({ giftRules }); newGift = null; newForm.reset(); newPicker.refresh();
      ruleControls(newForm, "data-overtime-new");
    } catch (error) { report(error); }
  });
  newForm.querySelector('[data-overtime-new="showGiftName"]').onchange=()=>ruleControls(newForm,"data-overtime-new");
  newForm.addEventListener("compositionstart", event => { event.target.dataset.composing = "true"; });
  newForm.addEventListener("compositionend", event => { delete event.target.dataset.composing; });
  $('[data-overtime-new="operation"]').addEventListener("change", () => {
    ruleControls(newForm, "data-overtime-new");
    clearNotice();
  });
  async function flush() {
    if ([...bindings.values()].some(binding => binding.composing) || newForm.querySelector('[data-composing="true"]') || newPicker.isComposing() || [...pickers.values()].some(picker => picker.isComposing())) {
      const error = new Error("请先完成中文输入，再保存配置或操作本轮"); report(error); throw error;
    }
    for (const [element, binding] of bindings) {
      if (element === element.ownerDocument.activeElement && read(element) !== binding.getValue()) binding.dirty = true;
      if (binding.dirty) commitBinding(element);
    }
    try { readRange(newForm, "data-overtime-new", $('[data-overtime-new="operation"]').value); }
    catch (error) { report(error); throw error; }
    let observed;
    do { observed = tail; await observed; } while (observed !== tail);
    const error = invalid.values().next().value || saveError;
    if (error) { report(error); throw error; }
  }
  async function runAction(key, value) {
    if (busy || !state.enabled) return;
    busy = true; paint();
    try {
      await flush();
      if (["add", "subtract", "set"].includes(key)) {
        const amount = overtimeDecimal(read($('[data-overtime-manual="value"]')), "调整数值");
        value = formatOvertimeDecimal(amount * (read($('[data-overtime-manual="unit"]')) === "minutes" ? 60n : 1n));
      }
      if (key === "testLike") value = decimalText(read($("[data-overtime-test-likes]")), "模拟点赞数", true);
      accept(await action(key, value));
      clearNotice();
    } catch (error) { report(error); }
    finally { busy = false; paint(); }
  }
  for (const element of host.querySelectorAll("[data-overtime-action]")) {
    const key = element.dataset.overtimeAction;
    if (key === "addRule") continue;
    element.addEventListener("click", () => {
      if (key === "retry") { if (saveError) savePatch({}); }
      else void runAction(key);
    });
  }
  const unitList = $("[data-overtime-unit-list]");
  const unitRows = [];
  function paintUnits() {
    const length = config.customUnits.length;
    if (length === unitRows.length) return;
    while (unitRows.length > length) {
      const { row, input } = unitRows.pop();
      bindings.delete(input);
      invalid.delete(input);
      row.remove();
    }
    for (let index = unitRows.length; index < length; index++) {
      const row = document.createElement("div");
      row.className = "overtime-unit-row";
      row.innerHTML = '<label class="overtime-field"><input type="text" maxlength="40"></label><button type="button" data-unit-up>↑</button><button type="button" data-unit-down>↓</button><button type="button" data-unit-remove>×</button>';
      const input = row.querySelector("input");
      const up = row.querySelector("[data-unit-up]"), down = row.querySelector("[data-unit-down]");
      input.setAttribute("aria-label", "扩展单位 " + (index + 1));
      bind(input, value => {
        const name = value.trim();
        if (!name) throw Error("单位名称不能为空");
        const customUnits = [...config.customUnits];
        customUnits[index] = name;
        return { customUnits };
      }, () => config.customUnits[index]);
      for (const [button, label, step] of [[up, "上移", -1], [down, "下移", 1], [row.querySelector("[data-unit-remove]"), "删除", 0]]) {
        button.title = label;
        button.setAttribute("aria-label", label + "扩展单位 " + (index + 1));
        button.onclick = () => {
          const customUnits = [...config.customUnits];
          if (step) [customUnits[index], customUnits[index + step]] = [customUnits[index + step], customUnits[index]];
          else customUnits.splice(index, 1);
          savePatch({ customUnits });
        };
      }
      unitRows.push({ row, input, up, down });
      unitList.append(row);
    }
    unitRows.forEach(({ up, down }, index) => {
      up.disabled = index === 0;
      down.disabled = index === length - 1;
    });
  }
  $("[data-overtime-unit-form]").onsubmit = event => {
    event.preventDefault();
    const input = $("[data-overtime-unit-new]");
    const name = input.value.trim();
    if (!name) { report(Error("请填写新单位名称")); return; }
    input.value = "";
    savePatch({ customUnits: [...config.customUnits, name] });
  };
  function render(snapshot) {
    if (!snapshot?.overtime) return;
    if (Object.hasOwn(snapshot, "overtimeError")) {
      const runtimeNotice = $("[data-overtime-error]");
      runtimeNotice.textContent = snapshot.overtimeError || "";
      runtimeNotice.hidden = !snapshot.overtimeError;
    }
    state = { ...state, ...snapshot.overtime };
    const incoming = snapshot.overtime.config || snapshot.config?.overtime;
    if (incoming && !pending && !saveError) config = normalizeOvertimeConfig(incoming);
    if (incoming?.ui?.collapse && typeof incoming.ui.collapse === "object") {
      for (const [key, panel] of collapsePanels) panel.open = Boolean(config.ui?.collapse?.[key]);
    }
    paint();
  }
  paint();
  void loadFonts();
  return { render, flush, setGiftCatalog(entries) {
    giftEntries = entries || [];
    newPicker.refresh(); for (const picker of pickers.values()) picker.refresh();
  } };
}
