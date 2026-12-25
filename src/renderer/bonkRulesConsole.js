import { normalizeBonkRules, DEFAULT_BONK_RULE_IMAGE } from '../bonk/bonkRules.js';
import { createGiftPicker } from './giftLibrary.js';

const TYPES = [['gift', '指定礼物'], ['follow', '关注'], ['like', '点赞'], ['chat', '弹幕'], ['enter', '进场']];
const stateRules = state => Array.isArray(state) ? state : state?.config?.impact?.rules ?? state?.impact?.rules ?? state?.rules ?? [];

/** save receives the complete rules array. chooseImage receives a rule ID and may
 * return an application snapshot, an image path, or {image}. onState receives IPC snapshots.
 * render accepts the application snapshot (or {rules}) plus the shared gift catalog.
 */
export function createBonkRulesConsole(host, { save, saveSettings, chooseImage, pickGift, resolveImage = path => path, onState = () => {} }) {
  let rules = [], catalog = [], signature = '', tail = Promise.resolve(), destroyed = false;
  let pickers = [], errorMessage = '', sequence = 0;
  const open = new Set();
  const node = (tag, className, text) => {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  };
  host.classList.add('bonk-rules-console');
  const panel = node('section', 'panel');
  const heading = node('div', 'card-heading'); heading.append(node('h2', '', '事件规则'));
  const add = button('添加规则', 'add', () => {
    const id = globalThis.crypto?.randomUUID?.() || `bonk-${Date.now()}-${++sequence}`;
    open.add(id); commit([...rules, { id, name: '新规则', type: 'gift', enabled: true }]);
  });
  heading.append(add);
  const hint = node('p', 'muted', '四种互动模式共用此处规则和图片。每条事件使用第一条启用且匹配的规则。');
  const onlyRow = node('div', 'card-heading');
  const onlyLabel = node('span', '', '只有规则内的礼物触发互动');
  const onlySwitch = node('label', 'apple-switch'), onlyInput = node('input');
  onlyInput.type = 'checkbox'; onlyInput.dataset.bonkRulesOnly = ''; onlyInput.setAttribute('aria-label', onlyLabel.textContent);
  onlySwitch.append(onlyInput); onlyRow.append(onlyLabel, onlySwitch);
  onlyInput.disabled = !saveSettings;
  function paintOnly(value) {
    onlyInput.checked = value === true;
    hint.textContent = value === true ? '礼物仅按第一条启用且匹配的指定礼物规则触发；未匹配的礼物不砸头。关注、点赞、弹幕、进场规则照常生效。' : '只执行第一条启用且匹配的规则。未匹配的礼物继续使用上方倍率。';
  }
  onlyInput.onchange = () => {
    const value = onlyInput.checked; paintOnly(value); onlyInput.disabled = true;
    void queue(async () => {
      try { return await saveSettings({rulesOnlyGifts:value}); }
      catch (error) { paintOnly(!value); throw error; }
      finally { onlyInput.disabled = false; }
    });
  };
  const error = node('p', 'error'); error.setAttribute('role', 'alert'); error.hidden = true;
  const list = node('div', 'bonk-rules-list');
  panel.append(heading, onlyRow, hint, error, list); host.append(panel);

  function button(text, action, run) {
    const value = node('button', 'quiet', text); value.type = 'button'; value.dataset.bonkAction = action;
    value.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); run(); });
    return value;
  }
  function queue(run) {
    tail = tail.catch(() => {}).then(async () => {
      if (destroyed) return;
      try {
        const result = await run();
        errorMessage = ''; error.hidden = true; error.textContent = '';
        if (result && typeof result === 'object' && (result.config || result.impact || result.rules)) onState(result);
        return result;
      } catch (failure) {
        errorMessage = failure?.message || String(failure); error.hidden = false; error.textContent = errorMessage;
        throw failure;
      }
    });
    // UI events report failures in the inline status; flush still rejects for preset saving.
    tail.catch(() => {});
    return tail;
  }
  function commit(next) {
    rules = normalizeBonkRules(next); signature = JSON.stringify(rules); paint();
    const snapshot = structuredClone(rules);
    queue(() => save(snapshot));
  }
  function update(id, patch) { commit(rules.map(rule => rule.id === id ? { ...rule, ...patch } : rule)); }
  function imageAction(id) {
    queue(async () => {
      const result = await chooseImage?.(id);
      if (result?.config || result?.impact || result?.rules) {
        rules = normalizeBonkRules(stateRules(result)); signature = JSON.stringify(rules); paint();
      } else if (typeof result === 'string' || typeof result?.image === 'string') {
        rules = normalizeBonkRules(rules.map(rule => rule.id === id ? { ...rule, image: typeof result === 'string' ? result : result.image } : rule));
        signature = JSON.stringify(rules); paint();
        const state = await save(structuredClone(rules)); if (state) onState(state);
      }
      return result;
    });
  }
  function field(parent, rule, key, label, { type = 'text', choices, min, max, step = '1', value = rule[key], change } = {}) {
    const row = node('label', 'parameter-line'); row.append(node('span', '', label));
    const input = node(choices ? 'select' : 'input'); input.dataset.bonkField = key;
    if (choices) for (const [value, name] of choices) { const option = node('option', '', name); option.value = value; input.append(option); }
    else { input.type = type; if (min !== undefined) input.min = min; if (max !== undefined) input.max = max; if (type === 'number') input.step = step; }
    input.value = value ?? '';
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; });
    input.addEventListener('change', () => {
      if (composing) return;
      if (change) return change(input.value, input);
      if (key === 'keyword' && rule.chatMode === 'keyword' && !input.value.trim()) {
        input.setCustomValidity('请输入非空关键词'); input.reportValidity(); return;
      }
      if (type === 'number' && !input.checkValidity()) { input.reportValidity(); return; }
      input.setCustomValidity(''); update(rule.id, { [key]: type === 'number' ? Number(input.value) : input.value });
    });
    row.append(input); parent.append(row); return input;
  }
  function paint() {
    for (const details of list.children) details.open ? open.add(details.dataset.bonkRule) : open.delete(details.dataset.bonkRule);
    for (const picker of pickers) picker.destroy(); pickers = [];
    list.replaceChildren(); add.disabled = rules.length >= 128;
    for (const [index, rule] of rules.entries()) {
      const details = node('details', 'parameter-section'); details.dataset.bonkRule = rule.id; details.open = open.has(rule.id);
      const summary = node('summary'); summary.append(node('span', '', `${index + 1}. ${rule.name || TYPES.find(([type]) => type === rule.type)?.[1] || '新规则'}`));
      const enabled = node('input'); enabled.type = 'checkbox'; enabled.checked = rule.enabled; enabled.dataset.bonkField = 'enabled'; enabled.setAttribute('aria-label', '启用此规则');
      enabled.addEventListener('click', event => event.stopPropagation());
      enabled.addEventListener('change', () => update(rule.id, { enabled: enabled.checked }));
      const toggle = node('span', 'apple-switch'); toggle.append(enabled); summary.append(toggle); details.append(summary);
      const body = node('div', 'bonk-rule-fields');
      field(body, rule, 'name', '规则名称');
      field(body, rule, 'type', '触发类型', { choices: TYPES });
      if (rule.type === 'gift') {
        const input = field(body, rule, 'giftName', '指定礼物', { change: () => {} });
        pickers.push(createGiftPicker(input, {
          getEntries: () => catalog,
          getSelection: () => { const current = rules.find(value => value.id === rule.id) || rule; return { id: current.giftId, name: current.giftName, icon: catalog.find(entry => String(entry.id) === current.giftId)?.icon || '' }; },
          onSelect: entry => update(rule.id, { giftId: String(entry.id), giftName: entry.name })
        }));
        if (pickGift) body.append(button('选择礼物', 'gift', () => queue(async () => { const entry = await pickGift(rule.id); if (entry) { rules = normalizeBonkRules(rules.map(value => value.id === rule.id ? { ...value, giftId: String(entry.id), giftName: entry.name } : value)); signature = JSON.stringify(rules); paint(); return save(structuredClone(rules)); } })));
      }
      field(body, rule, 'hitCount', '每次砸击数量', { type: 'number', min: 1, max: 512 });
      if (rule.type === 'like') field(body, rule, 'likeThreshold', '累计点赞触发数量', { type: 'number', min: 1, max: 1e9 });
      if (rule.type === 'chat') {
        field(body, rule, 'chatMode', '弹幕条件', { choices: [['any', '任意弹幕'], ['keyword', '包含关键词']] });
        if (rule.chatMode === 'keyword') field(body, rule, 'keyword', '关键词');
      }
      field(body, rule, 'cooldownMs', '触发间隔（秒）', { type: 'number', min: 0, max: 3600, step: '0.001', value: rule.cooldownMs / 1000, change: (value, input) => { if (input.checkValidity()) update(rule.id, { cooldownMs: Number(value) * 1000 }); else input.reportValidity(); } });
      const imageRow = node('div', 'sound-actions');
      imageRow.append(button(rule.image ? '更换图片' : '上传图片', 'image', () => imageAction(rule.id)));
      imageRow.lastChild.disabled = !chooseImage;
      imageRow.append(button('恢复默认图片', 'reset-image', () => update(rule.id, { image: '' })));
      body.append(imageRow);
      if (rule.image) body.append(node('p', 'muted', rule.image));
      else body.append(node('p', 'muted', rule.type === 'gift' ? '默认使用礼物图标' : '默认使用小心心砸击图'));
      let image = '';
      try { image = rule.image ? resolveImage(rule.image, rule) : rule.type === 'gift' ? catalog.find(entry => String(entry.id) === rule.giftId)?.icon : resolveImage(DEFAULT_BONK_RULE_IMAGE, rule); } catch { /* Use the default when the saved asset is unavailable. */ }
      if (image) {
        try {
          const url = new URL(image, document.baseURI);
          if (['http:', 'https:', 'file:'].includes(url.protocol)) {
            const preview = node('img'); preview.dataset.bonkPreview = ''; preview.alt = '砸击图片预览'; preview.src = image;
            preview.style.cssText = 'display:block;max-width:96px;max-height:96px;object-fit:contain';
            preview.addEventListener('error', () => { if (preview.dataset.fallback) { preview.remove(); return; } preview.dataset.fallback = 'true'; preview.src = resolveImage(DEFAULT_BONK_RULE_IMAGE, rule); });
            body.append(preview);
          }
        } catch { /* Ignore malformed URLs. */ }
      }
      const actions = node('div', 'sound-actions');
      const move = direction => { const next = [...rules]; [next[index], next[index + direction]] = [next[index + direction], next[index]]; commit(next); };
      const up = button('上移', 'up', () => move(-1)); up.disabled = index === 0;
      const down = button('下移', 'down', () => move(1)); down.disabled = index === rules.length - 1;
      actions.append(up, down, button('删除', 'delete', () => { open.delete(rule.id); commit(rules.filter(value => value.id !== rule.id)); }));
      body.append(actions); details.append(body); list.append(details);
    }
    error.hidden = !errorMessage; error.textContent = errorMessage;
  }
  return {
    render(state, giftCatalog) {
      if (destroyed) return;
      if (!onlyInput.disabled) paintOnly((state?.config?.impact ?? state?.impact ?? state)?.rulesOnlyGifts);
      if (giftCatalog) catalog = Array.isArray(giftCatalog) ? giftCatalog : giftCatalog.entries || [];
      const next = normalizeBonkRules(stateRules(state)), nextSignature = JSON.stringify(next);
      if (signature !== nextSignature && !host.contains(document.activeElement)) { rules = next; signature = nextSignature; paint(); }
      else for (const picker of pickers) picker.refresh();
    },
    flush: () => tail,
    destroy() { destroyed = true; for (const picker of pickers) picker.destroy(); pickers = []; panel.remove(); }
  };
}

