import {vtsSetupPanel,vtsCalibrationField,renderVtsSetup} from './vtsSetupPanel.js';

export function createVtsBonkConsole(host,{action,onState=()=>{}}){
  host.innerHTML=vtsSetupPanel({prefix:'bonk',urlAttribute:'id="vtsUrl"',disclosureAttribute:'data-collapse-id="bonkVtsCalibration"',
    fields:[['headX','头顶 X'],['headY','头顶 Y']].map(([key,label])=>vtsCalibrationField('bonk',key,label)).join('')})+
    '<p data-bonk-notice class="muted" role="status">设置自动保存</p><div class="orbit-buttons"><button data-bonk-action="clear">清除飞行礼物与队列</button></div>';
  let runtime={},tail=Promise.resolve();const $=s=>host.querySelector(s),notice=$('[data-bonk-notice]');
  function report(error){notice.textContent=error?.message||String(error);notice.classList.toggle('error',true);}
  function command(name,value){const job=tail.catch(()=>{}).then(()=>action(name,value)).then(next=>{
    notice.textContent='操作已完成；标定保存后可在“即时测试”中试砸。';notice.classList.remove('error');
    if(next?.config){onState(next);renderRuntime(next.vtsBonk);}return next;
  }).catch(error=>{report(error);});tail=job;return job;}
  for(const button of host.querySelectorAll('[data-bonk-action]'))button.onclick=()=>command(button.dataset.bonkAction);
  for(const input of host.querySelectorAll('[data-bonk-head]'))input.onchange=()=>{
    if(!input.value.trim()||!input.validity.valid){report('请输入 -3 到 3 之间的坐标');return;}
    const patch=Object.fromEntries([...host.querySelectorAll('[data-bonk-head]')].map(el=>[el.dataset.bonkHead,Number(el.value)]));
    return command('preview-calibration',patch);
  };
  function renderRuntime(value={}){
    runtime=value||{};const labels={disconnected:'未连接 VTS','no-model':'请加载模型','needs-calibration':'请完成头顶标定',ready:'已就绪',disabled:'模块已关闭',calibrating:'正在标定',stopped:'已停止'};
    renderVtsSetup(host,runtime);
    $('[data-bonk-model]').textContent=`${labels[runtime.status]||'等待连接'} · ${runtime.model?.name||'未加载模型'} · 飞行 ${(runtime.active||[]).length} / 等待 ${(runtime.queued||[]).length}${runtime.error?' · '+runtime.error:''}`;
    for(const input of host.querySelectorAll('[data-bonk-head]')){
      input.disabled=!runtime.calibrating;
      if(document.activeElement!==input)input.value=runtime.calibration?.[input.dataset.bonkHead]??'';
    }
    for(const name of ['save-calibration','cancel-calibration'])$(`[data-bonk-action="${name}"]`).disabled=!runtime.calibrating;
  }
  return {renderRuntime,report,whenIdle:()=>tail};
}
