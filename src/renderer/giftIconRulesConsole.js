import { createGiftRuleAdder } from './giftLibrary.js';
import { giftIconModules } from '../shared/giftIconRules.js';

const workspaceIds = { 'gift-menu': 'gift-menuWorkspace', 'vote-prison': 'vote-prisonWorkspace', overtime: 'overtimeWorkspace' };
const key = rule => rule.giftId || rule.giftName;

function iconPreview(node, text, src) {
  const signature = JSON.stringify([text, src]);
  if (node.dataset.preview === signature) return;
  node.dataset.preview = signature;
  node.textContent = text;
  if (!src) return;
  const image = document.createElement('img');
  image.alt = '';
  image.referrerPolicy = 'no-referrer';
  image.onerror = () => image.remove();
  image.src = src;
  node.prepend(image);
}

export function createGiftIconRulesConsoles({ api, getCatalog, onState }) {
  return giftIconModules.map(module => {
    const host = document.createElement('details');
    host.className = 'panel gift-icon-rules';
    host.innerHTML = '<summary>自定义礼物图标</summary><p class="muted">添加要替换的礼物，再为这条规则上传图片。</p><div data-icon-rules></div><div class="gift-icon-add" data-icon-adder></div><p class="muted" data-icon-notice role="status"></p>';
    const workspace = document.getElementById(workspaceIds[module]);
    (workspace.querySelector('.module-workspace-body') || workspace).append(host);
    const list = host.querySelector('[data-icon-rules]');
    const notice = host.querySelector('[data-icon-notice]');
    const nodes = new Map();
    let rows = [], preset, tail = Promise.resolve();

    function submit(operation) {
      const requestedPreset = preset;
      notice.textContent = '正在处理…';
      tail = tail.then(async () => {
        if (preset !== requestedPreset) throw Error('配置已切换，请重试');
        const next = await operation();
        if (next?.config) onState(next);
        notice.textContent = '';
        return true;
      }).catch(error => {
        notice.textContent = error.message || String(error);
        return false;
      });
      return tail;
    }

    const save = change => submit(() => api.save({ giftIconRules: { [module]: change(rows) } }));
    const adder = createGiftRuleAdder(host.querySelector('[data-icon-adder]'), {
      getEntries: getCatalog,
      label: '添加图标规则',
      add(gift) {
        return save(latest => {
          const rule = { giftId: String(gift.id ?? ''), giftName: gift.name, original: gift.icon, image: '', scale: 1 };
          if (latest.some(item => key(item) === key(rule))) throw Error('已添加这个礼物');
          return [...latest, rule];
        });
      }
    });

    function createRow(id) {
      const row = document.createElement('div');
      row.className = 'gift-icon-rule-row';
      row.innerHTML = '<span data-original></span><span data-replacement></span><label>大小（倍） <input type="number" min=".25" max="4" step=".05" aria-label="替换图标大小"></label><button type="button" data-choose>上传替换图</button><button type="button" data-reset>恢复原图</button><button type="button" class="danger" data-icon-remove>删除规则</button>';
      const scale = row.querySelector('input');
      scale.onchange = () => {
        if (!scale.reportValidity() || !scale.value) {
          scale.value = rows.find(item => key(item) === id)?.scale ?? 1;
          return;
        }
        const value = Number(scale.value);
        void save(latest => latest.map(item => key(item) === id ? { ...item, scale: value } : item));
      };
      const choose = action => submit(() => api.chooseModuleImage('gift-icon:' + module, id, action));
      row.querySelector('[data-choose]').onclick = () => void choose('choose');
      row.querySelector('[data-reset]').onclick = () => void choose('reset');
      row.querySelector('[data-icon-remove]').onclick = () => void save(latest => latest.filter(item => key(item) !== id));
      return row;
    }

    return {
      render(state) {
        const nextPreset = state.config?.activeConfigurationPreset;
        if (preset !== nextPreset) adder.close();
        preset = nextPreset;
        rows = state.config?.giftIconRules?.[module] || [];
        const ids = new Set(rows.map(key));
        for (const [id, node] of nodes) {
          if (!ids.has(id)) { node.remove(); nodes.delete(id); }
        }
        for (const [index, rule] of rows.entries()) {
          const id = key(rule);
          let row = nodes.get(id);
          if (!row) { row = createRow(id); nodes.set(id, row); }
          if (list.children[index] !== row) list.insertBefore(row, list.children[index] || null);
          iconPreview(row.querySelector('[data-original]'), rule.giftName || rule.giftId, /^https?:\/\//i.test(rule.original) ? rule.original : '');
          let replacement = '';
          if (rule.image && state.moduleImageBaseUrl) {
            const url = new URL(state.moduleImageBaseUrl);
            url.searchParams.set('path', rule.image);
            replacement = url.href;
          }
          iconPreview(row.querySelector('[data-replacement]'), rule.image ? '替换图' : '使用原图', replacement);
          const scale = row.querySelector('input');
          if (document.activeElement !== scale) scale.value = rule.scale;
          row.querySelector('[data-reset]').disabled = !rule.image;
        }
      },
      refresh: () => adder.refresh()
    };
  });
}
