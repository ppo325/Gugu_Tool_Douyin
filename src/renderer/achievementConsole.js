import {conditions, frames, durationSeconds, overtimeUnits, formatOvertimeProgress} from '../achievements/achievementRules.js';
import {createGiftPicker} from './giftLibrary.js';

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(label, action) {
  const node = element('button', label, 'quiet');
  node.type = 'button';
  node.onclick = action;
  return node;
}
function label(title, control) {
  const node = element('label', '', 'achievement-field');
  node.append(element('span', title), control);
  return node;
}
function section(title, content, open = true) {
  const panel = element('details', '', 'advancedBox achievement-panel');
  panel.open = open;
  panel.append(element('summary', title), content);
  return panel;
}
function achievementSwitch(title, checked, change) {
  const control = element('div', '', 'apple-switch achievement-switch');
  const input = element('input');
  input.type = 'checkbox';
  input.setAttribute('role', 'switch');
  input.setAttribute('aria-label', title);
  input.title = title;
  input.checked = checked;
  input.onchange = () => change(input);
  control.append(input);
  return control;
}
function select(choices, value, update) {
  const node = element('select');
  for (const [key, name] of choices) node.add(new Option(name, key));
  node.value = value;
  node.onchange = () => update(node.value);
  return node;
}
function input(value, update, type = 'text') {
  const node = element('input');
  node.type = type;
  node.value = value;
  node.oninput = () => update(node.value);
  return node;
}
const createRule = () => ({
  id:crypto.randomUUID(), name:'', description:'', icon:'', frame:'task',
  repeat:false, showSender:false, scope:'session', match:'all', seconds:5, conditions:[]
});

export function createAchievementConsole(host, {api, toggle, menus, gifts}) {
  let state, draft, imageUrl, iconCatalog, catalogRequest, iconPicker, pickers = [], newRule, saving = false;
  const iconIndex = new Map();
  const drafts = new Map();
  const cards = new Map();
  const header = element('header', '', 'module-workspace-header');
  const body = element('div', '', 'module-workspace-body achievement-page');
  const list = element('div', '', 'achievement-rule-list');
  const creation = element('section', '', 'achievement-rule-row achievement-creation');
  creation.hidden = true;
  creation.append(element('h3', '新建成就'));
  const editor = element('form', '', 'achievement-editor');
  editor.id = 'achievementRuleEditor';
  const status = element('p', '', 'muted achievement-status');
  const editorStatus = element('p', '', 'muted achievement-status');
  const empty = element('p', '还没有成就规则', 'muted');
  const session = element('p', '', 'muted');
  const headerControls = element('div', '', 'achievement-header-controls');
  const heading = element('div');
  const reset = button('重置成就状态', async () => {
    if (!confirm('重置本场成就的进度和解锁状态？跨场记录将保留。')) return;
    reset.disabled = true;
    try { await run('new-session', null, '本场成就状态已重置'); }
    finally { reset.disabled = false; }
  });
  headerControls.append(session, reset);
  heading.append(element('p', '成就系统', 'eyebrow'), element('h2', '成就展示控制台'), headerControls);
  header.append(heading);
  const tools = element('div', '', 'achievement-toolbar');
  const newButton = button('新建成就', () => {
    if (saving) return;
    newRule ??= createRule();
    if (draft?.id !== newRule.id) selectRule(newRule, true);
    else editor.querySelector('input')?.focus();
  });
  newButton.setAttribute('aria-expanded', 'false');
  newButton.setAttribute('aria-controls', editor.id);
  tools.append(newButton);
  status.setAttribute('role', 'status');
  editorStatus.setAttribute('role', 'status');
  const volume = input(100, value => { level.value = value + '%'; }, 'range');
  volume.min = '0';
  volume.max = '100';
  volume.step = '1';
  const level = element('output', '100%');
  const soundField = label('成就提示音音量', volume);
  soundField.classList.add('achievement-volume', 'simpleSlider');
  soundField.firstChild.append(level);
  let savedVolume = 100, savingVolume = false;
  function setVolume(value) {
    savedVolume = value;
    if (savingVolume || document.activeElement === volume) return;
    volume.value = value;
    level.value = value + '%';
  }
  volume.onchange = async () => {
    savingVolume = true;
    const result = await run('volume', Number(volume.value));
    savingVolume = false;
    volume.value = result?.volume ?? savedVolume;
    level.value = volume.value + '%';
  };
  volume.onblur = () => setVolume(savedVolume);
  const outputFields = element('div', '', 'objectSettingsFields achievement-fields');
  outputFields.append(soundField);
  const outputSettings = element('div', '', 'advancedStack');
  outputSettings.append(outputFields, element('p', '在成就系统所在的输出窗口开启「调整内容位置」后拖动成就框，拖角可缩放。用「保存当前设置」把位置和大小存入对应配置。', 'muted'));
  const library = element('div', '', 'advancedStack achievement-library');
  library.append(tools, creation, list, empty);
  body.append(status, section('输出设置', outputSettings), section('成就规则', library));
  host.append(header, body);

  async function run(action, value, message, notice = status) {
    try {
      const next = await api.achievementAction(action, value);
      if (next?.rules) update(next);
      notice.textContent = message || next?.error || '';
      return next;
    } catch (error) { notice.textContent = error.message; return null; }
  }
  function update(next) {
    state = next;
    toggle.checked = next.enabled;
    if (next.error) status.textContent = next.error;
    session.textContent = '本场开始于 ' + new Date(next.sessionStartedAt).toLocaleString('zh-CN');
    if (host.hidden) return;
    paintList();
    paintProgress();
  }
  toggle.onchange = async () => {
    const checked = toggle.checked;
    if (!await run('enable', checked)) toggle.checked = state?.enabled ?? !checked;
  };
  api.onAchievements?.(update);

  function createCard(id) {
    const row = element('article', '', 'achievement-rule-row');
    row.dataset.achievementRule = id;
    const bar = element('div', '', 'achievement-rule-bar');
    const name = element('strong');
    const details = element('small');
    const text = element('span', '', 'achievement-rule-label');
    text.append(name, details);
    const pick = button('', () => {
      const rule = state?.rules.find(rule => rule.id === id);
      selectRule(draft?.id === id ? null : rule);
    });
    pick.append(element('span', '', 'achievement-rule-chevron'), text);
    const control = achievementSwitch('参与自动触发', false, async input => {
      input.disabled = true;
      const result = await run('enable-rule', {id, enabled:input.checked});
      const saved = (result ?? state)?.rules.find(rule => rule.id === id);
      input.checked = saved?.enabled === true;
      input.disabled = false;
    });
    bar.append(pick, control);
    row.append(bar);
    return {row, pick, name, details, input:control.firstChild};
  }

  function paintList() {
    const rows = state?.rules ?? [];
    const ids = new Set(rows.map(rule => rule.id));
    empty.hidden = rows.length > 0;
    for (const [id, card] of cards) {
      if (!ids.has(id)) {
        card.row.remove();
        cards.delete(id);
        drafts.delete(id);
      }
    }
    for (const [index, rule] of rows.entries()) {
      const {id, name, scope, frame, enabled, repeat} = rule;
      if (!cards.has(id)) cards.set(id, createCard(id));
      const card = cards.get(id);
      if (list.children[index] !== card.row) list.insertBefore(card.row, list.children[index] ?? null);
      const expanded = draft?.id === id;
      card.row.classList.toggle('is-selected', expanded);
      card.pick.setAttribute('aria-expanded', String(expanded));
      if (expanded) card.pick.setAttribute('aria-controls', editor.id);
      else card.pick.removeAttribute('aria-controls');
      card.name.textContent = name;
      const record = state?.progress[id];
      const unlocked = Boolean(record?.unlockedAt);
      card.details.textContent = [
        frames[frame], scope === 'session' ? '本场' : '跨场', repeat ? '可重复' : unlocked ? '已解锁' : '未解锁',
        rule.showSender && record?.completedBy ? '达成者 ' + record.completedBy : ''
      ].filter(Boolean).join(' · ');
      const switchLabel = '参与自动触发 · ' + name;
      card.input.title = switchLabel;
      card.input.setAttribute('aria-label', switchLabel);
      if (!card.input.disabled) card.input.checked = enabled === true;
    }
  }
  function paintProgress() {
    if (!draft) return;
    const record = state?.progress[draft.id];
    const savedRule = state?.rules.find(rule => rule.id === draft.id);
    for (const node of editor.querySelectorAll('[data-condition]')) {
      const row = draft.conditions.find(row => row.id === node.dataset.condition);
      const saved = savedRule?.conditions.find(item => item.id === row.id);
      const same = savedRule?.scope === draft.scope && saved && saved.type === row.type && saved.target === row.target;
      const progress = same ? record?.conditions[row.id]?.value ?? 0 : 0;
      const unit = row.thresholdUnit ?? 'seconds';
      node.textContent = row.type === 'overtime'
        ? formatOvertimeProgress(progress, unit) + ' / ' + (row.threshold || '—') + ' ' + overtimeUnits[unit].label
        : progress + ' / ' + (row.threshold || '—');
    }
    const unlocked = editor.querySelector('[data-unlocked]');
    if (unlocked) unlocked.textContent = record?.unlockedAt
      ? (draft.repeat ? '上次触发 ' : '解锁于 ') + new Date(record.unlockedAt).toLocaleString('zh-CN') +
        (savedRule?.showSender && record.completedBy ? ' · 达成者 ' + record.completedBy : '') : '';
  }
  function selectRule(rule, focusEditor = false) {
    if (saving) return;
    draft = !rule || rule === newRule ? rule : drafts.get(rule.id) ?? structuredClone(rule);
    if (draft && draft !== newRule) drafts.set(draft.id, draft);
    editorStatus.textContent = '';
    paintList();
    paintEditor();
    if (focusEditor) editor.querySelector('input')?.focus();
  }
  function iconSource(key) {
    if (!imageUrl) return '';
    const url = new URL(imageUrl);
    url.searchParams.set('key', key || 'item/diamond');
    return url.href;
  }
  function conditionRow(row) {
    const group = element('div', '', 'achievement-condition');
    group.append(label('条件类型', select(Object.entries(conditions), row.type, value => {
      row.type = value;
      row.target = '';
      if (value === 'giftScore') row.threshold = 1000;
      delete row.thresholdUnit;
      paintEditor();
    })));
    if (row.type.startsWith('menu')) {
      const entries = menus().map(menu => [menu.id, menu.giftName + ' · ' + menu.actionText]);
      if (row.target && !entries.some(([id]) => id === row.target)) entries.push([row.target, '已移除的菜单项']);
      entries.unshift(['', row.type === 'menuPeak' ? '任意菜单项' : '选择礼物菜单项']);
      group.append(label('菜单项', select(entries, row.target, value => { row.target = value; paintProgress(); })));
    } else if (row.type === 'giftCount') {
      const gift = input('', value => {
        const name = value.trim();
        const exact = gifts().find(entry => entry.name === name || entry.id === name);
        row.target = exact?.id ?? (/^\d+$/.test(name) ? name : name ? 'name:' + name : '');
        paintProgress();
      });
      group.append(label('礼物名称或 ID', gift));
      const getSelection = () => gifts().find(entry => entry.id === row.target) ??
        (row.target ? {name:row.target.replace(/^name:/, '')} : null);
      const picker = createGiftPicker(gift, {getEntries:gifts, getSelection, onSelect:entry => { row.target = entry.id; paintProgress(); }});
      pickers.push(picker.destroy);
    } else if (row.type === 'keyword') {
      group.append(label('关键词', input(row.target, value => { row.target = value; paintProgress(); })));
    }
    const threshold = input(row.threshold, value => { row.threshold = value; paintProgress(); }, row.type === 'overtime' ? 'text' : 'number');
    if (row.type === 'overtime') {
      threshold.inputMode = 'numeric';
      threshold.pattern = '[0-9]{1,240}';
      threshold.maxLength = 240;
      const unit = select(Object.entries(overtimeUnits).map(([key, unit]) => [key, unit.label]), row.thresholdUnit ?? 'seconds',
        value => { row.thresholdUnit = value; paintProgress(); });
      unit.setAttribute('aria-label', '加班机剩余时间单位');
      group.append(label('时间单位', unit));
    } else threshold.min = '1';
    threshold.required = true;
    const meter = element('output', '', 'achievement-meter');
    meter.dataset.condition = row.id;
    const thresholdLabel = row.type === 'giftValue' ? '至少（抖币）' : row.type === 'giftScore' ? '至少（礼物积分）' : '门槛';
    group.append(label(thresholdLabel, threshold), label(row.type === 'giftScore' ? '最高个人积分' : '当前进度', meter), button('移除', () => {
      draft.conditions = draft.conditions.filter(condition => condition !== row);
      paintEditor();
    }));
    if (row.type === 'giftScore') group.append(element('small', '按观众累计收到的礼物金额，1 抖币计 1 分。', 'muted achievement-condition-hint'));
    return group;
  }

  function paintEditor() {
    for (const dispose of pickers) dispose?.();
    pickers = [];
    iconPicker = undefined;
    editor.replaceChildren();
    const creating = Boolean(draft && draft === newRule);
    creation.hidden = !creating;
    newButton.textContent = newRule && !creating ? '继续新建成就' : '新建成就';
    newButton.setAttribute('aria-expanded', String(creating));
    if (!draft) { editor.remove(); return; }
    (creating ? creation : cards.get(draft.id)?.row)?.append(editor);
    const fields = element('div', '', 'objectSettingsFields achievement-fields');
    const editingRule = draft;
    const name = input(draft.name, value => {
      editingRule.name = value;
      name.setCustomValidity('');
    });
    name.required = true;
    name.maxLength = 120;
    const description = element('textarea', draft.description);
    description.maxLength = 1000;
    description.rows = 2;
    description.oninput = () => { draft.description = description.value; };
    const displayDuration = seconds => draft.durationUnit === 'minutes' ? Number((seconds / 60).toFixed(6)) : seconds;
    const duration = input(displayDuration(draft.seconds), value => {
      duration.setCustomValidity('');
      const units = draft.durationUnit === 'minutes' ? 60 : 1;
      draft.seconds = value === '' ? '' : Math.round(Number(value) * units);
    }, 'number');
    duration.required = true;
    duration.step = draft.durationUnit === 'minutes' ? 'any' : '1';
    duration.setAttribute('aria-label', '展示时间数值');
    const unit = select([['seconds','秒'], ['minutes','分钟']], draft.durationUnit ?? 'seconds', value => {
      draft.durationUnit = value;
      duration.step = value === 'minutes' ? 'any' : '1';
      duration.value = draft.seconds === '' ? '' : displayDuration(draft.seconds);
      duration.setCustomValidity('');
    });
    unit.setAttribute('aria-label', '展示时间单位');
    const durationControl = element('div', '', 'achievement-duration');
    durationControl.append(duration, unit);
    description.placeholder = '填写成就弹窗中展示的文字';
    fields.append(label('规则名称', name), label('级别', select(Object.entries(frames), draft.frame, value => { draft.frame = value; })),
      label('展示内容', description));
    const ruleOptions = element('div', '', 'achievement-rule-options');
    for (const [key, title] of [['repeat','允许重复触发'], ['showSender','显示达成观众昵称']]) {
      const option = element('div', '', 'achievement-rule-option');
      option.append(element('span', title), achievementSwitch(title, draft[key], input => {
        draft[key] = input.checked;
        paintProgress();
      }));
      ruleOptions.append(option);
    }

    const iconFields = element('div', '', 'achievement-toolbar achievement-icon-toolbar');
    const iconQuery = element('input');
    iconQuery.type = 'text';
    iconQuery.setAttribute('aria-label', '搜索成就图标');
    iconFields.append(label('成就图标', iconQuery));
    const picker = createGiftPicker(iconQuery, {
      getEntries: () => iconCatalog ?? [],
      getSelection: () => {
        const key = editingRule.icon || 'item/diamond';
        return iconIndex.get(key) ?? {id:key, name:key.startsWith('upload/') ? '自定义图片' : key === 'item/diamond' ? '钻石' : '原版图标', icon:iconSource(key)};
      },
      onSelect: entry => { editingRule.icon = entry.id; },
      language: {
        results:'图标搜索结果', placeholder:'搜索原版图标名称', filter:'图标名称', empty:'暂无匹配图标。',
        details: entry => entry.id.startsWith('item/') ? '物品' : '方块'
      }
    });
    iconPicker = picker;
    pickers.push(picker.destroy);
    iconFields.append(button('上传图片', async () => {
      const key = await run('choose-icon', undefined, '', editorStatus);
      if (key && draft === editingRule) { draft.icon = key; picker.restore(); }
    }), button('恢复默认图标', () => { draft.icon = ''; picker.restore(); }));
    const conditionTools = element('div', '', 'achievement-toolbar');
    conditionTools.append(
      label('统计范围', select([['session','本场'],['lifetime','跨场']], draft.scope, value => { draft.scope = value; paintProgress(); })),
      label('触发条件', select([['all','满足全部'],['any','满足任意一项']], draft.match, value => { draft.match = value; })),
      button('添加条件', () => {
        if (draft.conditions.length >= 24) { editorStatus.textContent = '每条成就最多设置 24 个条件'; return; }
        draft.conditions.push({id:crypto.randomUUID(), type:'chat', target:'', threshold:1});
        paintEditor();
      }));
    const rows = element('div', '', 'achievement-condition-list');
    rows.append(...draft.conditions.map(conditionRow));
    if (!draft.conditions.length) rows.append(element('p', '未添加触发条件，可手动解锁。', 'muted'));
    const unlocked = element('small', '', 'muted');
    unlocked.dataset.unlocked = '';
    const actions = element('div', '', 'achievement-toolbar');
    const save = element('button', creating ? '创建成就' : '保存修改', 'primary');
    save.type = 'submit';
    function validateName() {
      name.setCustomValidity(name.value.trim() ? '' : '请输入规则名称');
      return name.reportValidity();
    }
    const preview = button('预览通知', () => {
      if (!validateName()) return;
      void run('preview-draft', {...draft, conditions:[]}, '已加入预览队列', editorStatus);
    });
    actions.append(save, preview);
    if (creating) {
      actions.append(button('取消', () => {
        newRule = undefined;
        selectRule(null);
        newButton.focus();
      }));
    } else {
      actions.append(button('手动解锁', () => void run('unlock', editingRule.id, '已解锁', editorStatus)), button('删除', async () => {
        if (confirm('删除此成就及其进度？') && await run('remove', editingRule.id, '已删除') && draft === editingRule) selectRule(null);
      }));
    }
    const visual = element('div', '', 'advancedStack achievement-section-body');
    visual.append(label('展示时间（5 秒–5 分钟）', durationControl), iconFields);
    const activation = element('div', '', 'advancedStack achievement-section-body');
    activation.append(ruleOptions, conditionTools, rows, unlocked);
    editor.append(section('成就信息', fields), section('通知样式', visual), section('触发条件', activation), actions, editorStatus);
    editor.onsubmit = async event => {
      event.preventDefault();
      if (saving || !validateName()) return;
      try { durationSeconds(draft.seconds); }
      catch (error) { duration.setCustomValidity(error.message); duration.reportValidity(); return; }
      const {enabled, ...settings} = draft;
      saving = true;
      editor.inert = true;
      const next = await run('save', settings, creating ? '成就已创建' : '修改已保存', editorStatus);
      saving = false;
      editor.inert = false;
      const saved = next?.rules.find(rule => rule.id === editingRule.id);
      if (saved) {
        if (creating) newRule = undefined;
        drafts.delete(saved.id);
        selectRule(saved);
        editorStatus.textContent = creating ? '成就已创建' : '修改已保存';
        if (creating) cards.get(saved.id)?.pick.focus();
      }
    };
    paintProgress();
  }
  return {setPresentation(presentation) {
    setVolume(presentation?.volume ?? 100);
  }, async open() {
    const next = await run('state');
    if (!next) return;
    imageUrl = next.imageUrl;
    if (!iconCatalog && !catalogRequest) {
      catalogRequest = run('icon-catalog');
      const entries = await catalogRequest;
      catalogRequest = undefined;
      if (entries) {
        iconCatalog = entries.map(entry => ({...entry, icon:iconSource(entry.id)}))
          .sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}));
        for (const entry of iconCatalog) iconIndex.set(entry.id, entry);
      }
    }
    iconPicker?.refresh();
  }};
}
