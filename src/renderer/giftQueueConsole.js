import {refreshFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';
import { giftTotemSettings, updateGiftTotemScale } from './giftTotemSettings.js';
import { createGiftRuleAdder } from './giftLibrary.js';
import { defaultGiftQueueConfig, normalizeGiftQueueConfig, validateGiftQueueConfig, formatGiftQueueCoins } from '../giftQueue/giftQueueConfig.js';

const styleFields = [
  ['字体', 'fontFamily', 'font'], ['字号', 'fontSize', 'number', 8, 160],
  ['文字颜色', 'color', 'color'], ['描边颜色', 'strokeColor', 'color'], ['描边粗细', 'strokeWidth', 'range', 0, 12, .5]
];
function field(label, key, type = 'number', min = 0, max = 100, step = 1) {
  if (type === 'color') {
    return `<div class="gift-queue-field"><span>${label}</span><input type="color" data-queue-field="${key}" aria-label="${label}"></div>`;
  }
  return `<label class="gift-queue-field"><span>${label}</span>${type === 'font'
    ? `<select data-queue-field="${key}" data-queue-font aria-label="${label}"></select>`
    : `<input data-queue-field="${key}" type="${type}" ${['number','range'].includes(type) ? `min="${min}" max="${max}" step="${step}"` : ''}>${type === 'range' ? '<output></output>' : ''}`}</label>`;
}

export function createGiftQueueConsole(host, { save, action, onState = () => {} }) {
  let config = defaultGiftQueueConfig(), catalog = [], snapshot = {}, pending = 0, tail = Promise.resolve(), error;
  let fontsLoaded = false, fontsLoading = false, disposed = false;
  const ruleRows = new Map(), dirty = new Set();
  const fonts = new Set(['Microsoft YaHei UI','Microsoft YaHei','SimHei','KaiTi','Arial','Impact']);
  host.innerHTML = `<header class="module-workspace-header"><div><p class="eyebrow">礼物排队</p><h2>礼物排队</h2><small class="gift-queue-sponsor">此模块由 <strong class="gift-queue-sponsor-name">野狗殿下</strong> 赞助制作</small></div></header>
    <div class="module-workspace-body gift-queue-content">
      <article class="panel gift-queue-live-panel"><div class="gift-queue-heading"><div><h3>当前队列</h3><p class="muted" data-queue-status>模块关闭，开启后收集符合规则的礼物。</p></div><div class="gift-queue-actions"><button type="button" data-queue-action="complete">完成当前项</button><button type="button" class="danger" data-queue-action="clear">清空队列</button></div></div><p class="gift-queue-notice muted" data-queue-notice role="status">队列自动保存到当前配置。</p><div class="gift-queue-live-list" data-queue-list></div><p class="gift-queue-empty muted" data-queue-empty>暂无排队礼物</p></article>
      <article class="panel gift-queue-rules-panel"><h3>参与排队的礼物</h3><p class="muted">只累计列表中礼物的抖币价值。同一观众一行，按累计抖币从高到低排列。</p><div class="gift-queue-rule-list" data-queue-rules></div><div class="gift-icon-add" data-queue-rule-adder></div></article>
      <details class="panel gift-queue-settings" data-queue-section="display"><summary>展示数量与间距</summary><div class="gift-queue-fields"><label class="gift-queue-switch"><span>显示送礼人头像</span><input type="checkbox" data-queue-field="showAvatar"></label>${field('同时显示条数','displayCount','range',1,100,1)}${field('头像大小','spacing.avatarSize','range',16,160,1)}${field('队列行间距','spacing.rowGap','range',0,120,1)}${field('头像、昵称与抖币间距','spacing.identityGap','range',0,80,1)}</div><p class="muted">展示框只显示排序后的队首项目；超出的队列项会在前面的项目完成后补入。</p></details>
      <details class="panel gift-queue-settings" data-queue-section="style"><summary>昵称与抖币文字样式</summary><p class="muted">昵称和抖币数共用以下样式。</p><div class="gift-queue-fields">${styleFields.map(([label,key,type,min,max,step])=>field(label,'textStyle.'+key,type,min,max,step)).join('')}</div></details>
      <details class="panel gift-queue-settings" data-queue-section="title"><summary>排队标题</summary><div class="gift-queue-fields">
        <label class="gift-queue-field"><span>标题文字</span><input type="text" maxlength="120" placeholder="排队列表" data-queue-field="title.text"></label>
        ${styleFields.map(([label,key,type,min,max,step])=>field(label,'title.'+key,type,min,max,step)).join('')}
      </div></details>
      <details class="panel gift-queue-settings" data-queue-section="animation">
        <summary>礼物图腾动画</summary>
        ${giftTotemSettings('queue')}
        <p class="muted">达到单价门槛的新观众在礼物砸中队列时入场。</p>
      </details>
    </div>`;
  const $ = selector => host.querySelector(selector), notice = $('[data-queue-notice]');

  function report(message = '') {
    notice.textContent = message?.message || String(message || '已自动保存');
    notice.classList.toggle('error', Boolean(message));
  }
  function syncFont(select, value, rebuild = false) {
    const name = String(value || config.textStyle.fontFamily);
    if (rebuild || !select.options.length) select.replaceChildren(...[...new Set([name, ...fonts])].map(font => new Option(font === 'system-ui' ? '系统默认' : font, font)));
    else if (![...select.options].some(option => option.value === name)) select.prepend(new Option(name === 'system-ui' ? '系统默认' : name, name));
    select.value = name;
    refreshFontPicker(select);
  }
  async function loadFonts() {
    if (fontsLoaded || fontsLoading || disposed) return;
    fontsLoading = true;
    try {
      const result = await window.zazale?.danmaku?.listFonts?.();
      for (const font of Array.isArray(result) ? result : result?.fonts || []) {
        const name = (typeof font === 'string' ? font : font?.name)?.trim();
        if (name && !/[\u0000-\u001f\u007f-\u009f]/.test(name)) fonts.add(name);
      }
      fontsLoaded = true;
      for (const select of host.querySelectorAll('[data-queue-font]')) syncFont(select, select.value, true);
    } catch (reason) { report('字体读取失败：' + (reason.message || reason)); }
    finally { fontsLoading = false; }
  }
  function enqueue(operation) {
    pending++;
    tail = tail.catch(() => {}).then(operation).then(next => {
      error = null; report('');
      if (next?.config) { snapshot = next; if (pending === 1) config = normalizeGiftQueueConfig(next.config.giftQueue); onState(next); paint(); }
      return true;
    }).catch(reason => { error = reason; report(reason); return false; }).finally(() => pending--);
    return tail;
  }
  function persist(next, patch) {
    try { next = validateGiftQueueConfig(next); }
    catch (reason) { error = reason; report(reason); return Promise.resolve(false); }
    config = next; paint();
    const captured = structuredClone(patch);
    return enqueue(() => save(captured));
  }
  function setValue(key, value) {
    const [section, field] = key.split('.');
    const patch = { [section]: field ? { [field]: value } : value };
    const next = { ...config, [section]: field ? { ...config[section], [field]: value } : value };
    return persist(next, patch);
  }
  function setField(input) {
    const key = input.dataset.queueField;
    if (!key) return;
    let value = input.type === 'checkbox' ? input.checked : input.value;
    if (input.type === 'number' || input.type === 'range') {
      if (!input.value.trim() || !input.validity.valid) { report('请先完成范围内的数值'); return; }
      value = Number(input.value);
    }
    if (key === 'giftAnimation.minDiamonds' && !/^\d{1,50}$/.test(value)) {
      report('单件礼物最低价格请输入非负整数');
      return;
    }
    if (input.hasAttribute('data-queue-font')) void loadFonts();
    dirty.delete(input);
    void setValue(key, value);
  }
  for (const input of host.querySelectorAll('[data-queue-field]')) {
    if (input.hasAttribute('data-queue-font')) input.addEventListener('focus', () => void loadFonts());
    input.addEventListener('input', () => {
      dirty.add(input);
      const output = input.parentElement.querySelector('output');
      if (input.dataset.queueField === 'giftAnimation.scale') updateGiftTotemScale(input);
      else if (output) output.textContent = input.value;
      if (input.type === 'range') setField(input);
    });
    input.addEventListener('change', () => setField(input));
    input.addEventListener('blur', () => { if (dirty.has(input)) setField(input); });
  }

  const adder = createGiftRuleAdder($('[data-queue-rule-adder]'), {
    getEntries: () => catalog,
    label: '添加排队礼物',
    add(gift) {
      const rules = [...config.rules, {
        id: crypto.randomUUID(), giftId: String(gift.id ?? ''), giftName: gift.name,
        giftIcon: gift.icon, diamondCount: gift.diamondCount
      }];
      return persist({ ...config, rules }, { rules });
    }
  });

  function createQueueRow(entry, isCurrent) {
    const row = document.createElement('div'); row.className = 'gift-queue-console-row'; row.dataset.entryId = entry.id;
    const avatar = document.createElement('span'); avatar.className = 'gift-queue-console-avatar';
    const name = document.createElement('span'); name.className = 'gift-queue-console-name';
    const count = document.createElement('b'); count.className = 'gift-queue-console-count';
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'quiet'; remove.dataset.removeEntry = entry.id; remove.setAttribute('aria-label', '移除 ' + entry.nickname + ' 的队列项'); remove.textContent = '移除';
    row.append(avatar, name, count, remove);
    if (entry.avatarUrl) { const img = document.createElement('img'); img.alt=''; img.referrerPolicy='no-referrer'; img.src=entry.avatarUrl; img.onerror=()=>img.remove(); avatar.append(img); }
    name.textContent = entry.nickname || '神秘观众'; name.title = name.textContent;
    count.textContent = formatGiftQueueCoins(entry.totalValue);
    remove.onclick = () => void enqueue(() => action('remove', entry.id));
    if (isCurrent) row.classList.add('is-current');
    return row;
  }

  function paint() {
    const ruleList = $('[data-queue-rules]');
    for (const [id, row] of ruleRows) {
      if (!config.rules.some(rule => rule.id === id)) { row.remove(); ruleRows.delete(id); }
    }
    for (const rule of config.rules) {
      let row = ruleRows.get(rule.id);
      if (!row) {
        row = document.createElement('div');
        row.className = 'gift-queue-rule';
        row.innerHTML = '<span data-rule-name></span><button type="button" class="danger" data-rule-remove>删除规则</button>';
        row.querySelector('button').onclick = () => {
          const rules = config.rules.filter(item => item.id !== rule.id);
          void persist({ ...config, rules }, { rules });
        };
        ruleRows.set(rule.id, row);
        ruleList.append(row);
      }
      row.querySelector('[data-rule-name]').textContent = rule.giftName || rule.giftId;
    }
    for (const input of host.querySelectorAll('[data-queue-field]')) {
      const value = input.dataset.queueField === 'showAvatar' ? config.showAvatar : input.dataset.queueField.split('.').reduce((v, part) => v?.[part], config);
      if (document.activeElement !== input) {
        if (input.hasAttribute('data-queue-font')) syncFont(input, value);
        else if (input.type === 'checkbox') input.checked = value !== false;
        else input.value = value ?? '';
      }
      const output = input.parentElement.querySelector('output');
      if (input.dataset.queueField === 'giftAnimation.scale') updateGiftTotemScale(input);
      else if (output) output.textContent = input.value + (input.dataset.queueField === 'displayCount' ? ' 项' : '');
    }
    renderCounts(snapshot.giftQueue);
  }

  function renderCounts(value) {
    if (!value) return;
    snapshot = { ...snapshot, giftQueue: value };
    const entries = value.entries || [];
    const list = $('[data-queue-list]');
    const existing = new Map([...list.children].map(row => [row.dataset.entryId, row]));
    const motion = !host.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const before = new Map();
    if (motion) [...list.children].forEach((row, index) => before.set(row.dataset.entryId, {
      index, top: row.getBoundingClientRect().top
    }));
    const ids = new Set(entries.map(entry => entry.id));
    for (const [id, row] of existing) if (!ids.has(id)) row.remove();
    for (const [index, entry] of entries.entries()) {
      const current = index === 0;
      let row = existing.get(entry.id);
      const signature = JSON.stringify(entry);
      if (!row || row.dataset.signature !== signature) {
        const updated = createQueueRow(entry, current);
        updated.dataset.signature = signature;
        row?.replaceWith(updated);
        row = updated;
      }
      if (row.parentElement !== list || list.children[index] !== row) list.insertBefore(row, list.children[index] || null);
      row.classList.toggle('is-current', current);
    }
    if (motion) [...list.children].forEach((row, index) => {
      const previous = before.get(row.dataset.entryId);
      if (!previous || previous.index === index) return;
      row.getAnimations().forEach(animation => animation.cancel());
      const delta = previous.top - row.getBoundingClientRect().top;
      const keyframes = previous.index > index ? [
        { transform: 'translateY(' + delta + 'px)' },
        { transform: 'translate(8px,' + (delta - 4) + 'px)', offset: .25 },
        { transform: 'translate(8px,-4px)', offset: .78 },
        { transform: 'translateY(0)' }
      ] : [{ transform: 'translateY(' + delta + 'px)' }, { transform: 'translateY(0)' }];
      row.animate(keyframes, { duration: 440, easing: 'ease-in-out' });
    });
    const pendingCount = value.pendingCount || 0;
    const empty = $('[data-queue-empty]');
    empty.hidden = entries.length > 0;
    empty.textContent = pendingCount ? '正在播放入队动画' : '暂无排队礼物';
    $('[data-queue-action="complete"]').disabled = entries.length === 0;
    $('[data-queue-action="clear"]').disabled = entries.length === 0 && !pendingCount;
    $('[data-queue-status]').textContent = value.enabled ? `${entries.length} 项待处理，显示设置最多显示 ${config.displayCount} 项。` : `模块关闭，已保留 ${entries.length} 项；开启后继续收集。`;
    for (const button of list.querySelectorAll('[data-remove-entry]')) button.disabled = false;
    if (value.error) report(value.error);
  }

  for (const button of host.querySelectorAll('[data-queue-action]')) button.onclick = () => {
    const kind = button.dataset.queueAction;
    if (kind === 'clear' && !window.confirm('确定清空当前配置的全部礼物队列吗？此操作不能撤销。')) return;
    button.disabled = true; void enqueue(() => action(kind)).finally(() => renderCounts(snapshot.giftQueue));
  };
  return {
    render(next) {
      snapshot = next || {};
      if (!pending && !dirty.size) config = normalizeGiftQueueConfig(next?.config?.giftQueue);
      paint();
    },
    renderCounts,
    setGiftCatalog(entries) { catalog = Array.isArray(entries) ? entries : []; adder.refresh(); },
    report,
    async flush() {
      for (const input of [...dirty]) setField(input);
      await tail;
      if (error) throw error;
    },
    dispose() { disposed = true; adder.destroy(); ruleRows.clear(); }
  };
}
