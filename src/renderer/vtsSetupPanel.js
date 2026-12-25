export function vtsCalibrationField(prefix,key,label,min=-3,max=3){
  const attribute=prefix==='bonk'?'head':'cal';
  return `<label class="orbit-field"><span>${label}</span><input data-${prefix}-${attribute}="${key}" aria-label="${label}" type="number" min="${min}" max="${max}" step=".01" disabled></label>`;
}

export function vtsSetupPanel({prefix,fields,extra='',urlAttribute='',disclosureAttribute=''}){
  const action=name=>`data-${prefix}-action="${name}"`;
  return `<details class="panel vts-setup-panel" ${disclosureAttribute} open><summary>VTS 连接与标定</summary>
    ${extra}<label class="orbit-field"><span>共享 VTS 地址</span><input ${urlAttribute} aria-label="共享 VTS 地址" autocomplete="off" spellcheck="false" placeholder="ws://localhost:8001"></label>
    <p data-vts-connection-status role="status">VTS：等待连接</p><p data-${prefix}-model role="status">模型：未加载</p><p data-vts-image-status role="status">图片权限：正在检查</p>
    <div class="orbit-buttons"><button ${action('connect')}>连接／检查 VTS</button><button ${action('authorize')}>授权自定义图片</button><button ${action('refresh-model')}>刷新模型与权限</button></div>
    <p class="muted">三种模式共用连接与图片权限，授权一次即可。每个模型单独保存标定，落点跟随模型整体移动、旋转和缩放。</p>
    <div class="orbit-buttons"><button ${action('calibrate')}>开始标定</button><button ${action('save-calibration')}>保存标定</button><button ${action('cancel-calibration')}>取消标定</button></div>
    <div class="orbit-fields">${fields}</div>
  </details>`;
}

export function renderVtsSetup(host,runtime={}){
  const status=runtime.connectionStatus||'disconnected';
  const labels={connected:'已连接',connecting:'正在连接',authorizing:'等待 VTS 连接授权',unauthorized:'连接未授权',disconnected:'未连接',error:'连接异常'};
  host.querySelector('[data-vts-connection-status]').textContent=`VTS：${labels[status]||status}`;
  const granted=runtime.permission==='granted';
  host.querySelector('[data-vts-image-status]').textContent=`图片权限：${granted?'已授权 · 三种模式共用':runtime.permission==='denied'?'未授权，请点击授权自定义图片':'连接后自动检查'}`;
  const authorize=host.querySelector('[data-bonk-action="authorize"],[data-orbit-action="authorize"],[data-interaction-action="authorize"]');
  authorize.disabled=granted||status!=='connected';
  authorize.textContent=granted?'自定义图片已授权':'授权自定义图片';
}
