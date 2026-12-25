// Shared console form; each module keeps its own configuration and save handler.
export function giftTotemSettings(module) {
  const prison = module === 'vote-prison';
  const queue = module === 'queue';
  const bind = (key, suffix, id = suffix) => prison
    ? `id="votePrisonGiftAnimation${id}" data-vote-prison-field="giftAnimation${suffix}"`
    : `data-${module}-field="giftAnimation.${key}"`;
  const coordinate = (label, key, suffix, value) =>
    `<label class="gift-totem-field"><span>${label}（%）</span><input ${bind(key,suffix)} type="number" min="0" max="100" step="any" value="${value}" required></label>`;
  const volume = prison ? '0.8' : '1';

  return `<div class="gift-totem-fields">
    <label class="apple-switch"><span>启用礼物图腾动画</span><input ${bind('enabled','Enabled')} type="checkbox" ${queue ? '' : 'checked'}></label>
    <label class="apple-switch"><span>快速连砸（关闭后依次排队）</span><input ${bind('rapid','Rapid')} type="checkbox"></label>
    <label class="gift-totem-field"><span>礼物展示大小 <output data-gift-totem-scale-value ${prison ? 'id="votePrisonGiftAnimationScaleOut"' : ''}>100%</output></span>
      <input ${bind('scale','Scale')} data-unit="percent" type="range" min="0.1" max="5" step="0.05" value="1"></label>
    <div class="gift-totem-field"><span>动画总音量（0～1）</span><div class="gift-totem-volume">
      <input ${bind('volume','Volume')} type="range" min="0" max="1" step=".01" value="${volume}" aria-label="动画总音量滑条">
      <input ${bind('volume','Volume','VolumeValue')} type="number" min="0" max="1" step="${module === 'overtime' ? 'any' : '.01'}" value="${volume}" required aria-label="动画总音量数值">
    </div></div>
    ${coordinate('展示区域中心 X','centerX','X',50)}
    ${coordinate('展示区域中心 Y','centerY','Y',50)}
    ${coordinate('随机区域宽度','regionWidth','RegionWidth',30)}
    ${coordinate('随机区域高度','regionHeight','RegionHeight',24)}
    ${prison ? '' : `<label class="gift-totem-field"><span>单件礼物最低价格（抖币）</span><input ${bind('minDiamonds')} type="text" inputmode="${module === 'overtime' ? 'decimal' : 'numeric'}" ${module === 'overtime' ? '' : 'pattern="[0-9]{1,50}"'} autocomplete="off"></label>`}
    ${queue ? `<label class="gift-totem-field"><span>入场方向</span><select ${bind('side')}><option value="left">从左侧</option><option value="right">从右侧</option></select></label>` : ''}
  </div>
  <p class="muted">礼物在区域内随机展示。进入输出编辑模式可拖动、缩放区域。</p>`;
}

export function updateGiftTotemScale(input) {
  input.closest('label').querySelector('[data-gift-totem-scale-value]').textContent =
    `${Math.round(Number(input.value) * 100)}%`;
}
