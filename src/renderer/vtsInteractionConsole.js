import {refreshFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';
import {MAX_ORBIT_GIFTS} from '../vtsOrbit/orbitConfig.js';
import {normalizeInteractionConfig,mergeInteractionConfig,orbitEndPolicy} from '../vtsInteraction/interactionConfig.js';
import {vtsSetupPanel,renderVtsSetup} from './vtsSetupPanel.js';
import {normalizeCalibration} from '../vtsOrbit/orbitConfig.js';
import {createGiftPicker} from './giftLibrary.js';
import {keyEventToHotkey} from '../keySound/keySoundHotkey.js';

function number(label,key,min,max,step=1){return `<label class="orbit-field"><span>${label}</span><div class="orbit-pair"><input type="range" data-interaction-range="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label}滑块"><input type="number" data-interaction-field="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label}"></div></label>`;}
function check(label,key){return `<label class="check-row"><input type="checkbox" data-interaction-field="${key}"><span>${label}</span></label>`;}
import {calibrationField} from './calibrationField.js';

export function createVtsInteractionConsole(host,{save,action,chooseSound,onState=()=>{},legacyRulesHost}){
  const legacy=[...document.querySelectorAll('#zazaleWorkspace .panel')];
  let config=normalizeInteractionConfig(),runtime={},catalog=[],tail=Promise.resolve(),pending=0,recording=false,ruleSignature='';
  const dirty=new Set(),fonts=new Set(['Microsoft YaHei','Microsoft YaHei UI','SimHei','Arial','Impact']);
  let calibrationModel='',calibrationDraft={},calibrationPatch={},calibrationTimer,calibrationJob;
  const cal=[['headX','碰撞区中心 X',-3,3],['headY','碰撞区中心 Y',-3,3],['headWidth','碰撞区宽度',.02,3],['headHeight','碰撞区高度',.02,3],['centerX','轨道中心 X',-3,3],['centerY','轨道中心 Y',-3,3],['width','轨道宽度',.05,4],['height','轨道高度',.02,4]];
  host.innerHTML=`<header class="module-workspace-header interaction-header"><div class="interaction-header-main"><p class="eyebrow">VTube Studio</p><h2>礼物砸头&环绕</h2><p>砸头、环绕、环绕后砸头、砸头后环绕四选一，共用连接、图片授权和模型标定。</p><label class="interaction-header-mode"><span>互动模式</span><select data-interaction-field="mode" aria-label="互动模式"><option value="bonk">砸头</option><option value="orbit">环绕</option><option value="orbit-impact">环绕后砸头</option><option value="bonk-orbit">砸头后环绕</option></select></label></div><div class="interaction-header-actions"><span class="interaction-header-label">功能测试</span><button data-interaction-test="1">测试 ×1</button><button data-interaction-test="10">测试 ×10</button></div></header>
  <div class="module-workspace-body orbit-content interaction-content">
  ${vtsSetupPanel({prefix:'interaction',urlAttribute:'id="vtsUrl"',disclosureAttribute:'data-collapse-id="vtsInteractionSetup"',fields:`<p class="muted interaction-calibration-help" data-interaction-calibration-help></p><div class="interaction-calibration-group"><h3>头部碰撞范围</h3>${cal.slice(0,4).map(([key,label,min,max])=>calibrationField(key,label,min,max)).join('')}</div><div class="interaction-calibration-group"><h3>环绕轨道</h3>${cal.slice(4,8).map(([key,label,min,max])=>calibrationField(key,label,min,max)).join('')}</div>`})}
  <p data-interaction-notice class="muted" role="status">设置自动保存。普通砸头碰到椭圆外沿即命中；环绕后砸头在同一椭圆内部随机命中。标定范围只在标定时显示。</p>
  <div data-interaction-orbit-exit class="panel interaction-orbit-exit"><label class="orbit-field"><span>环绕结束方式</span><select data-interaction-field="orbitExit" aria-label="环绕结束方式"><option value="turns">环绕数圈后消失</option><option value="value">持续环绕，高价值礼物替换低价值礼物</option><option value="newest">持续环绕，新礼物替换旧礼物</option></select></label><p class="muted" data-interaction-replacement-help></p><div data-interaction-turns>${number('环绕圈数','orbitTurns',1,100)}</div></div>
  <div data-interaction-bonk-controls class="interaction-stack"></div>
  <details class="panel" data-interaction-section="triggers" open data-interaction-orbit-controls><summary>触发礼物</summary><label class="orbit-field"><span>触发范围</span><select data-interaction-field="triggerMode"><option value="all">全部礼物</option><option value="specified">指定礼物</option></select></label>${number('最低单件礼物价值','minimumValue',0,1000000)}<div data-interaction-specified><label class="orbit-field"><span>添加指定礼物</span><input data-interaction-picker></label><div data-interaction-rules></div></div></details>
  <details class="panel" data-interaction-section="animation" open><summary>动画设置</summary>
  <div class="orbit-fields" data-interaction-bonk-direction>
    ${check('固定礼物飞来方向','bonkDirectionEnabled')}
    <label class="orbit-field"><span>礼物飞来方向</span><select data-interaction-field="bonkDirection"><option value="left">仅左边飞来礼物</option><option value="right">仅右边飞来礼物</option></select></label>
  </div>
  <div class="orbit-fields">${number('同时显示数量','maxConcurrent',1,MAX_ORBIT_GIFTS)}<div data-interaction-orbit-controls>${number('横向角度 · 轨道转向（°）','orbitHorizontalAngle',-180,180)}</div><div data-interaction-orbit-controls>${number('纵向角度 · 前后倾斜（°）','orbitVerticalAngle',-75,75)}</div><div data-interaction-orbit-controls>${number('两圈环绕时长（秒）','orbitDurationMs',2,30,.1)}<p class="muted">100% 为基准转速；数值越小转得越慢。可在下方独立设置随机速度与轨道倾角。</p></div><div data-interaction-orbit-controls>${number('礼物大小（全程）','itemSize',.03,.6,.01)}<p class="muted">环绕与砸头后环绕全程使用此大小；单独砸头模式使用砸头规则中的礼物大小。</p></div><div data-interaction-orbit-controls>${number('命中力度','impactStrength',.1,5,.1)}</div><div data-interaction-orbit-controls>${number('命中力度上限','impactMaxStrength',.1,10,.1)}</div></div><div data-interaction-orbit-controls class="interaction-calibration-group"><h3>引力牵引</h3>${check('启用引力牵引 · 两侧慢、中间快','gravityEnabled')}<div class="orbit-fields" data-interaction-random-range="gravityEnabled">${number('牵引强度','gravityStrength',0,.85,.01)}</div><p class="muted">沿轨道平滑加减速，保留各礼物随机转速差异。</p></div><div data-interaction-orbit-controls class="interaction-calibration-group"><h3>随机环绕高度</h3>${check('新礼物随机 Y 轴高度','randomHeightEnabled')}<div class="orbit-fields" data-interaction-random-range="randomHeightEnabled">${number('最低高度偏移','randomHeightMin',-2,2,.01)}${number('最高高度偏移','randomHeightMax',-2,2,.01)}</div><p class="muted">相对标定轨道上下偏移，每次入场抽取一次，环绕时保持。</p></div><div data-interaction-orbit-controls class="interaction-calibration-group"><h3>随机速度</h3>${check('启用每个礼物的随机速度','randomSpeedEnabled')}<div class="orbit-fields" data-interaction-random-range="randomSpeedEnabled">${number('最小转速（%）','randomSpeedMin',10,300)}${number('最大转速（%）','randomSpeedMax',10,300)}</div><p class="muted">关闭后统一使用 100% 基准转速。每次入场随机一次，合并数量不改变速度。</p></div><div data-interaction-orbit-controls class="interaction-calibration-group"><h3>随机倾角（横向＋纵向）</h3>${check('启用横向和纵向随机倾角','randomTiltEnabled')}<div class="orbit-fields" data-interaction-random-range="randomTiltEnabled">${number('最小额外倾角（°）','randomTiltMin',-90,90,.1)}${number('最大额外倾角（°）','randomTiltMax',-90,90,.1)}</div><p class="muted">横向、纵向分别独立随机，均使用以上同一组区间，并叠加整体轨道角度。关闭后两个方向均不增加随机倾角。以上随机设置只对新入场礼物生效，替换后重新随机。</p></div></details>
  <details class="panel" data-interaction-section="sender" data-interaction-orbit-controls><summary>送礼者头像与昵称</summary><p class="muted">礼物下方横排显示头像和昵称，数量角标位于礼物右下。同一观众送同款礼物才合并。</p>${check('显示头像','senderStyle.avatarEnabled')}${check('显示昵称','senderStyle.nameEnabled')}<div class="orbit-fields">${number('头像大小','senderStyle.avatarSize',16,120)}${number('昵称字号','senderStyle.nameSize',12,72)}<label class="orbit-field"><span>昵称字体</span><select data-interaction-field="senderStyle.fontFamily" data-interaction-font aria-label="昵称字体"></select></label><label class="orbit-field"><span>昵称颜色</span><input type="color" data-interaction-field="senderStyle.nameColor" aria-label="昵称颜色"></label><label class="orbit-field"><span>描边颜色</span><input type="color" data-interaction-field="senderStyle.strokeColor" aria-label="描边颜色"></label>${number('描边粗细','senderStyle.strokeWidth',0,8,.5)}${number('头像昵称间距','senderStyle.gap',0,48)}${number('信息水平偏移','senderStyle.offsetX',-160,160)}${number('信息垂直偏移','senderStyle.offsetY',-160,160)}</div></details>
  <p class="muted interaction-test-hint">按当前模式测试，请先启用模块并保存模型标定。</p>
  <div data-interaction-bonk-sound></div>
  <details class="panel" data-interaction-section="sounds" data-interaction-orbit-controls><summary>飞行与命中音效</summary>${['flight','impact'].map((kind,index)=>`<div class="orbit-sound"><h4>${index?'命中':'飞行'}音效</h4><label class="check-row"><input type="checkbox" data-interaction-sound="${kind}" data-property="enabled"><span>启用</span></label><label class="orbit-field"><span>音量</span><input type="range" min="0" max="1" step=".05" data-interaction-sound="${kind}" data-property="volume" aria-label="${index?'命中':'飞行'}音量"></label><p data-interaction-path="${kind}" class="muted"></p><div class="orbit-buttons"><button data-interaction-choose="${kind}">选择文件</button><button data-interaction-reset="${kind}">恢复默认</button></div></div>`).join('')}</details>
  <div data-interaction-model-impact></div>
  <article class="panel"><h3>当前礼物与队列</h3><div class="orbit-buttons"><button data-interaction-key>设置清空快捷键</button><button data-interaction-clear-key>清除快捷键</button><button data-interaction-action="clear">清空全部（含队列）</button></div><p data-interaction-counts></p><div data-interaction-active></div><div data-interaction-queued></div></article></div>`;
  const $=selector=>host.querySelector(selector),notice=$('[data-interaction-notice]');
  for(const panel of legacy){
    if(panel.classList.contains('zazale-settings-panel'))$('[data-interaction-bonk-controls]').append(panel);
    else if(panel.classList.contains('zazale-test-panel')){panel.hidden=true;$('[data-interaction-bonk-controls]').append(panel);}
    else if(panel.classList.contains('zazale-sound-panel'))$('[data-interaction-bonk-sound]').append(panel);
    else if(panel.classList.contains('zazale-impact-panel'))$('[data-interaction-model-impact]').append(panel);
  }
  if (legacyRulesHost) $('[data-interaction-bonk-controls]').after(legacyRulesHost);
  // Reuse existing controls and bindings inside the same shared disclosure skin.
  for(const panel of host.querySelectorAll('.zazale-settings-panel,.zazale-sound-panel,.zazale-impact-panel,.bonk-rules-console > .panel')){
    const heading=panel.querySelector('.card-heading,h2,h3');
    const details=document.createElement('details');details.className=panel.className;details.open=true;
    const summary=document.createElement('summary');summary.textContent=heading?.querySelector('h2,h3')?.textContent.trim()||heading?.textContent.trim()||'事件规则';
    const controls=heading?[...heading.querySelectorAll('button')]:[];heading?.remove();
    details.append(summary,...controls,...panel.childNodes);panel.replaceWith(details);
  }
  document.getElementById('zazaleWorkspace')?.remove();
  document.querySelector('[data-module-controls="zazale"]')?.remove();
  function report(error){notice.textContent=error?.message||String(error||'已自动保存');notice.classList.toggle('error',Boolean(error));}
  function enqueue(work){pending++;const job=tail.catch(()=>{}).then(work).then(next=>{report('');if(next?.config){onState(next);if(pending===1){config=normalizeInteractionConfig(next.config.vtsInteraction);paint(next);}}}).catch(report).finally(()=>pending--);tail=job;return job;}
  const persist=patch=>{config=mergeInteractionConfig(config,patch);paint();return enqueue(()=>save({vtsInteraction:structuredClone(patch)}));};
  function resetCalibrationDraft(){clearTimeout(calibrationTimer);calibrationTimer=undefined;calibrationPatch={};calibrationDraft={};for(const input of host.querySelectorAll('[data-interaction-cal]'))dirty.delete(input);}
  function flushCalibration(){
    clearTimeout(calibrationTimer);calibrationTimer=undefined;
    if(calibrationJob)return calibrationJob;
    if(!Object.keys(calibrationPatch).length)return tail;
    const patch=calibrationPatch,model=calibrationModel,preview=runtime.calibrating;calibrationPatch={};
    if(!model)return tail;
    if(!preview)config=mergeInteractionConfig(config,{calibrations:{[model]:{...normalizeCalibration(config.calibrations[model]||runtime.calibration||{reference:runtime.modelPosition}),...patch}}});
    const job=enqueue(async()=>{
      if(model!==calibrationModel)return;
      const next=await (preview?action('preview-calibration',patch):save({vtsInteraction:{calibrations:{[model]:{...config.calibrations[model],...patch}}}}));
      // Once acknowledged, the saved/runtime state owns this value again.
      // Keep only newer edits so presets and external updates remain visible.
      if(model===calibrationModel)for(const [key,value] of Object.entries(patch)){
        if(calibrationDraft[key]===value&&!Object.hasOwn(calibrationPatch,key))delete calibrationDraft[key];
      }
      return next;
    });
    calibrationJob=job;
    job.finally(()=>{if(calibrationJob===job)calibrationJob=undefined;if(Object.keys(calibrationPatch).length)flushCalibration();});
    return job;
  }
  async function drainCalibration(){do{await flushCalibration();}while(calibrationJob||Object.keys(calibrationPatch).length);}
  function queueCalibration(key,value){calibrationDraft[key]=value;calibrationPatch[key]=value;clearTimeout(calibrationTimer);calibrationTimer=setTimeout(flushCalibration,65);renderRuntime(runtime);}
  const command=async(name,value)=>{
    if(name==='cancel-calibration')resetCalibrationDraft();else await drainCalibration();
    return enqueue(async()=>{const next=await action(name,value);if(['calibrate','save-calibration','cancel-calibration'].includes(name))resetCalibrationDraft();return next;});
  };
  const picker=createGiftPicker($('[data-interaction-picker]'),{getEntries:()=>catalog,onSelect:entry=>{if(config.rules.some(rule=>rule.giftId===entry.id))return;void persist({rules:[...config.rules,{giftId:entry.id,giftName:entry.name,enabled:true}]});}});
  function get(key){if(key==='orbitExit')return orbitEndPolicy(config);return key.split('.').reduce((value,part)=>value?.[part],config);}
  function setValue(input,value){if(document.activeElement===input||dirty.has(input))return;if(input.type==='checkbox')input.checked=Boolean(value);else input.value=value??'';}
  function commit(input){
    if(!dirty.has(input))return;
    let value=input.type==='checkbox'?input.checked:input.value;
    if(input.type==='number'||input.type==='range'){if(!input.value.trim()||!input.validity.valid){report('请输入范围内的数值');return;}value=Number(value);}
    const key=input.dataset.interactionField;
    const bounds={randomHeightMin:['randomHeightMax',true],randomHeightMax:['randomHeightMin',false],randomSpeedMin:['randomSpeedMax',true],randomSpeedMax:['randomSpeedMin',false],randomTiltMin:['randomTiltMax',true],randomTiltMax:['randomTiltMin',false]};
    if(bounds[key]){const [other,isMin]=bounds[key];if(isMin?value>get(other):value<get(other)){report('最小值不能大于最大值，请先调整另一侧范围');return;}}
    dirty.delete(input);
    if(key){if(key==='orbitDurationMs')value*=1000;const [parent,child]=key.split('.');void persist(child?{[parent]:{[child]:value}}:{[key]:value});}
    else if(input.dataset.interactionCal)queueCalibration(input.dataset.interactionCal,Number(value));
  }
  for(const input of host.querySelectorAll('[data-interaction-field],[data-interaction-cal]')){
    input.oninput=()=>dirty.add(input);input.onchange=()=>{dirty.add(input);commit(input);};input.onblur=()=>commit(input);
    input.onkeydown=event=>{if(event.key==='Enter'){commit(input);input.blur();}if(event.key==='Escape'){dirty.delete(input);input.blur();paint();}};
  }
  for(const slider of host.querySelectorAll('[data-interaction-range]'))slider.oninput=()=>{const input=$(`[data-interaction-field="${slider.dataset.interactionRange}"]`);input.value=slider.value;dirty.add(input);commit(input);};
  for(const slider of host.querySelectorAll('[data-interaction-cal-range]'))slider.oninput=()=>{const input=$(`[data-interaction-cal="${slider.dataset.interactionCalRange}"]`);input.value=slider.value;dirty.add(input);commit(input);};
  for(const button of host.querySelectorAll('[data-interaction-cal-nudge]'))button.onclick=event=>{const input=$(`[data-interaction-cal="${button.dataset.interactionCalNudge}"]`),step=event.shiftKey ? .1 : .01;input.value=String(Math.max(Number(input.min),Math.min(Number(input.max),Math.round((Number(input.value)+Number(button.dataset.direction)*step)*1e8)/1e8)));dirty.add(input);commit(input);};
  for(const button of host.querySelectorAll('[data-interaction-action]'))button.onclick=()=>void command(button.dataset.interactionAction);
  for(const button of host.querySelectorAll('[data-interaction-test]'))button.onclick=()=>void command('test',Number(button.dataset.interactionTest));
  for(const input of host.querySelectorAll('[data-interaction-sound]'))input.onchange=()=>void persist({sounds:{[input.dataset.interactionSound]:{[input.dataset.property]:input.type==='checkbox'?input.checked:Number(input.value)}}});
  for(const button of host.querySelectorAll('[data-interaction-choose]'))button.onclick=()=>void enqueue(()=>chooseSound(button.dataset.interactionChoose));
  for(const button of host.querySelectorAll('[data-interaction-reset]'))button.onclick=()=>void persist({sounds:{[button.dataset.interactionReset]:{path:''}}});
  for(const details of host.querySelectorAll('[data-interaction-section]'))details.querySelector('summary').onclick=event=>{event.preventDefault();details.open=!details.open;void persist({ui:{[details.dataset.interactionSection]:details.open}});};
  const keyButton=$('[data-interaction-key]');keyButton.onclick=()=>{recording=true;keyButton.textContent='请按快捷键（Esc 取消）';keyButton.focus();};
  keyButton.onkeydown=event=>{if(!recording)return;event.preventDefault();event.stopPropagation();if(event.key==='Escape'){recording=false;paint();return;}const parsed=keyEventToHotkey(event);if(parsed.error){report(parsed.error);return;}recording=false;void persist({clearHotkey:parsed.accelerator});};
  keyButton.onblur=()=>{recording=false;paint();};$('[data-interaction-clear-key]').onclick=()=>void persist({clearHotkey:''});
  function syncFonts(){const select=$('[data-interaction-font]'),value=config.senderStyle.fontFamily;fonts.add(value);select.replaceChildren(...[...fonts].sort().map(font=>new Option(font === 'system-ui' ? '系统默认' : font, font)));setValue(select,value);refreshFontPicker(select);}
  let fontsLoaded=false,fontsPending=false;async function loadFonts(){if(fontsLoaded||fontsPending)return;fontsPending=true;try{const result=await window.zazale.danmaku.listFonts();for(const entry of Array.isArray(result)?result:result?.fonts||[]){const name=(typeof entry==='string'?entry:entry?.name)?.trim();if(name)fonts.add(name);}fontsLoaded=true;syncFonts();}catch(error){report(error);}finally{fontsPending=false;}}
  $('[data-interaction-font]').onpointerdown=()=>void loadFonts();$('[data-interaction-font]').onfocus=()=>void loadFonts();syncFonts();
  function paintRules(){const signature=JSON.stringify(config.rules);if(signature===ruleSignature)return;ruleSignature=signature;const list=$('[data-interaction-rules]');list.replaceChildren();config.rules.forEach((rule,index)=>{const row=document.createElement('div');row.className='orbit-rule';const label=document.createElement('label'),enabled=document.createElement('input');enabled.type='checkbox';enabled.checked=rule.enabled!==false;enabled.onchange=()=>void persist({rules:config.rules.map((entry,i)=>i===index?{...entry,enabled:enabled.checked}:entry)});label.append(enabled,document.createTextNode(rule.giftName||rule.giftId));const remove=document.createElement('button');remove.textContent='移除';remove.onclick=()=>void persist({rules:config.rules.filter((_,i)=>i!==index)});row.append(label,remove);list.append(row);});}
  function renderRuntime(value={}){
    runtime=value||{};renderVtsSetup(host,runtime);
    const model=runtime.model?.id||'';if(model!==calibrationModel){resetCalibrationDraft();calibrationModel=model;}
    $('[data-interaction-model]').textContent=`模型：${runtime.model?.name||'未加载'} · ${runtime.calibrating?'正在标定':runtime.model?.calibrated?'已标定':'未标定'}${runtime.error?' · '+runtime.error:''}`;
    const calibration={...normalizeCalibration(runtime.calibration||config.calibrations[model]),...calibrationDraft};
    for(const input of host.querySelectorAll('[data-interaction-cal],[data-interaction-cal-range],[data-interaction-cal-nudge]')){input.disabled=!model;const key=input.dataset.interactionCal||input.dataset.interactionCalRange;if(key)setValue(input,calibration[key]);}
    $('[data-interaction-calibration-help]').textContent=!model?'请先连接 VTS 并加载模型，再调整范围。':runtime.calibrating?'正在实景标定：修改即时预览，点击保存标定生效；取消恢复原值。':'数值修改后自动保存到当前模型。拖动滑块快速调整，＋／− 微调 0.01（Shift 为 0.1）；开始标定可显示实景标记。';
    for(const name of ['save-calibration','cancel-calibration'])$(`[data-interaction-action="${name}"]`).disabled=!runtime.calibrating;
    $('[data-interaction-counts]').textContent=`正在显示 ${(runtime.active||[]).length} / ${config.maxConcurrent} · 等待 ${(runtime.queued||[]).length}`;
    const showValue=['orbit','bonk-orbit'].includes(config.mode)&&orbitEndPolicy(config)==='value';
    for(const group of ['active','queued']){const list=$(`[data-interaction-${group}]`);const signature=JSON.stringify([showValue,runtime[group]||[]]);if(list.dataset.signature===signature)continue;list.dataset.signature=signature;list.replaceChildren();for(const item of runtime[group]||[]){const row=document.createElement('div');row.className='orbit-rule';const text=document.createElement('span');text.textContent=`${item.nickname||item.senderName||'观众'} · ${item.giftName||item.giftId} ×${item.count}${showValue?` · 本批价值 ${item.batchValue??0} 抖币`:''}${item.loading?' · 加载中':''}`;const remove=document.createElement('button');remove.textContent='清除';remove.onclick=()=>void command('clear',item.id);row.append(text,remove);list.append(row);}}
  }
  function paint(snapshot){
    for(const input of host.querySelectorAll('[data-interaction-field]')){const key=input.dataset.interactionField;setValue(input,key==='orbitDurationMs'?get(key)/1000:get(key));if(input.hasAttribute('data-interaction-font'))refreshFontPicker(input);}
    for(const input of host.querySelectorAll('[data-interaction-range]')){const key=input.dataset.interactionRange;setValue(input,key==='orbitDurationMs'?get(key)/1000:get(key));}
    for(const group of host.querySelectorAll('[data-interaction-random-range]'))for(const input of group.querySelectorAll('input'))input.disabled=!get(group.dataset.interactionRandomRange);
    const legacySize=document.getElementById('size')?.closest('.range-line');if(legacySize)legacySize.hidden=config.mode==='bonk-orbit';
    const bonk=['bonk','bonk-orbit'].includes(config.mode);$('[data-interaction-bonk-controls]').hidden=!bonk;$('[data-interaction-bonk-sound]').hidden=!bonk;
    $('[data-interaction-bonk-direction]').hidden=!bonk;
    $('[data-interaction-field="bonkDirection"]').disabled=!config.bonkDirectionEnabled;
    for(const node of host.querySelectorAll('[data-interaction-orbit-controls]'))node.hidden=config.mode==='bonk';
    $('[data-interaction-section=sounds]').hidden=bonk;
    const policy=orbitEndPolicy(config);
    const help=$('[data-interaction-replacement-help]');
    help.textContent={
      turns:'礼物转完设定圈数后消失，等待中的礼物依次补位。',
      value:'满员时按本批数量 × 单价比较。价值更高的礼物优先补位，同价或低价礼物等待。',
      newest:'满员时，新礼物替换最早进入环绕的礼物，不比较价值。'
    }[policy];
    if(config.mode==='bonk-orbit'&&policy!=='turns')help.textContent+='正在砸头或下落的礼物先完成动作。';
    $('[data-interaction-orbit-exit]').hidden=!['orbit','bonk-orbit'].includes(config.mode);$('[data-interaction-turns]').hidden=config.orbitExit!=='turns';$('[data-interaction-specified]').hidden=config.triggerMode!=='specified';
    for(const input of host.querySelectorAll('[data-interaction-sound]'))setValue(input,config.sounds[input.dataset.interactionSound][input.dataset.property]);
    for(const kind of ['flight','impact'])$(`[data-interaction-path="${kind}"]`).textContent=config.sounds[kind].path||'默认音效';
    for(const details of host.querySelectorAll('[data-interaction-section]'))if(typeof config.ui[details.dataset.interactionSection]==='boolean')details.open=config.ui[details.dataset.interactionSection];
    if(!recording)keyButton.textContent=config.clearHotkey||'设置清空快捷键';
    if(snapshot)setValue($('#vtsUrl'),snapshot.config?.vts?.url);
    $('[data-interaction-section=triggers]').hidden=bonk;paintRules();renderRuntime(runtime);
  }
  return {render(snapshot,gifts){catalog=Array.isArray(gifts)?gifts:gifts?.entries||catalog;if(!pending)config=normalizeInteractionConfig(snapshot.config?.vtsInteraction);runtime=snapshot.vtsInteraction||runtime;fonts.add(config.senderStyle.fontFamily);const font=$('[data-interaction-font]');if(![...font.options].some(option=>option.value===config.senderStyle.fontFamily))font.add(new Option(config.senderStyle.fontFamily === 'system-ui' ? '系统默认' : config.senderStyle.fontFamily, config.senderStyle.fontFamily));picker.refresh();paint(snapshot);},renderRuntime,report,whenIdle:async()=>{await drainCalibration();await tail;}};
}
