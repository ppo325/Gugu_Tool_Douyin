import { normalizeGiftMediaConfig } from '../giftMedia/giftMediaConfig.js';
import { mediaRect, setMediaLayout } from '../giftMedia/giftMediaLayout.js';
import { setBannerLayout } from '../giftMedia/giftMediaBanner.js';
import { keyEventToHotkey } from '../keySound/keySoundHotkey.js';
import { createGiftPicker } from './giftLibrary.js';

export function createGiftMediaConsole(host,{api,onState=()=>{}}){
  let config=normalizeGiftMediaConfig(),catalog=[],pending=0,tail=Promise.resolve(),saveError=null,enabled=false,importing=false;
  let canvas={width:1280,height:720},resizing=false,activeImport=null,cacheProgress=null,latestSnapshot;
  const rows=new Map(),pickers=new Map(),dirty=new Set();
  host.innerHTML=`<header class="module-workspace-header"><div><p class="eyebrow">礼物媒体</p><h2>礼物媒体控制台</h2><p>收到指定礼物或按下快捷键，播放视频与音频。不同规则统一排队。</p></div></header>
  <div class="module-workspace-body gift-media-content"><div class="gift-media-toolbar"><h3>媒体规则</h3><button type="button" data-media-add>添加媒体规则</button><span class="muted" data-media-save role="status">修改自动保存</span><button type="button" data-media-retry hidden>重试保存</button></div><p class="muted" data-media-empty>尚无规则，点击“添加媒体规则”开始设置。</p><div data-media-rules></div>
  <section class="panel"><div class="card-heading"><h3>播放状态</h3><strong data-media-status role="status">等待触发</strong></div><p class="muted" data-media-queue>等待 0 次</p><div class="sound-actions"><button type="button" data-media-command="skip">跳过当前</button><button type="button" data-media-command="clear">清空队列并停止</button></div><p class="muted">关闭模块会停止播放并清空队列。视频显示在所属图层，声音由软件输出。</p><p data-media-error class="error" role="alert" hidden></p></section></div>`;
  const $=selector=>host.querySelector(selector);
  const importPanel=document.createElement('div');importPanel.className='panel gift-media-import';importPanel.dataset.mediaImport='';importPanel.hidden=true;
  importPanel.innerHTML='<p data-media-import-detail role="status" aria-live="polite"></p><progress data-media-import-progress max="100" aria-label="当前素材处理进度"></progress><p class="muted" data-media-import-counts></p><progress data-media-import-overall max="100" aria-label="文件夹导入总进度" hidden></progress><button type="button" data-media-import-cancel>取消导入</button>';
  $('.gift-media-toolbar').after(importPanel);
  const importBar=$('[data-media-import-progress]'),overallBar=$('[data-media-import-overall]'),cancelImport=$('[data-media-import-cancel]');
  cancelImport.hidden=!api.giftMediaCancelImport;
  const bannerSettings=document.createElement('details');bannerSettings.className='gift-media-banner-settings';bannerSettings.dataset.mediaBannerSettings='';
  bannerSettings.innerHTML=`<summary>礼物宣传栏设置</summary><div class="gift-media-banner-settings-body"><div class="gift-media-banner-switch"><label class="apple-switch"><input type="checkbox" data-media-banner-field="enabled" aria-label="开启礼物宣传栏"></label><span>开启礼物宣传栏</span></div><div class="gift-media-fields">${[['水平位置（%）','x',0,100],['垂直位置（%）','y',0,100],['宣传栏宽度（%）','width',2,100]].map(([label,key,min,max])=>`<label class="gift-media-field"><span>${label}</span><input type="number" data-media-banner-field="layout.${key}" min="${min}" max="${max}" step="0.1"></label>`).join('')}</div><p class="muted">所有规则共用位置和大小。在所属输出窗口开启「调整内容位置」后可拖动或等比缩放宣传栏；实际礼物触发时显示，快捷键播放时隐藏，测试使用“咕咕大王”。</p></div>`;
  $('.gift-media-content').prepend(bannerSettings);
  bannerSettings.addEventListener('toggle',()=>{if(config.banner.open!==bannerSettings.open){config.banner.open=bannerSettings.open;void save();}});
  for(const input of bannerSettings.querySelectorAll('[data-media-banner-field]')){
    input.addEventListener('blur',()=>paint());
    input.addEventListener('change',()=>{
    if(!input.validity.valid)return report('请填写有效的宣传栏数值');
    const key=input.dataset.mediaBannerField;
    if(key==='enabled')config.banner.enabled=input.checked;
    else config.banner.layout=setBannerLayout({...config.banner.layout,[key.split('.')[1]]:Number(input.value)/100},canvas);
    report('');void save();paint();
    });
  }
  const report=error=>{const node=$('[data-media-error]');node.textContent=String(error?.message||error||'');node.hidden=!error;};
  const current=id=>config.rules.find(rule=>rule.id===id);
  function lockRules(locked){for(const region of [$('[data-media-rules]'),$('.gift-media-toolbar'),bannerSettings])region.inert=locked;}
  function paintImport(progress){
    const operation=activeImport||cacheProgress;
    const stage={checking:'正在检查素材',cached:'复用已有素材',copying:'正在复制素材',converting:'正在转换视频',audio:'正在处理音频',ready:'素材已就绪'}[progress.stage]||'正在处理素材';
    const percent=Number.isFinite(progress.percent)?Math.max(0,Math.min(100,progress.percent)):null;
    const overallPercent=Number.isFinite(progress.overallPercent)?Math.max(0,Math.min(100,progress.overallPercent)):null;
    if(percent===null)importBar.removeAttribute('value');else importBar.value=percent;
    if(overallPercent===null)overallBar.removeAttribute('value');else overallBar.value=overallPercent;
    $('[data-media-import-detail]').textContent=[stage,progress.file,percent===null?'':`${Math.round(percent)}%`].filter(Boolean).join(' · ');
    const counts=progress.total?`已完成 ${progress.completed||0} / ${progress.total} · 失败 ${progress.failedCount||0} 个`:'正在扫描文件夹…';
    const countNode=$('[data-media-import-counts]');countNode.hidden=!operation?.folder;overallBar.hidden=!operation?.folder;
    countNode.textContent=counts+(overallPercent===null?'':` · 总进度 ${Math.round(overallPercent)}%`);
    $('[data-media-save]').textContent=progress.total?`正在处理 ${progress.completed||0} / ${progress.total}：${progress.file||''} · 失败 ${progress.failedCount||0} 个`:operation?.folder?'正在扫描文件夹…':stage+'…';
  }
  api.onGiftMediaImportProgress?.(progress=>{
    if(progress.background){
      if(activeImport)return;
      if(progress.done){cacheProgress=null;importPanel.hidden=true;$('[data-media-save]').textContent=saveError?'保存失败':'修改自动保存';return;}
      cacheProgress={id:progress.id,kind:progress.kind,folder:progress.total>1};
      importPanel.hidden=false;cancelImport.disabled=false;paintImport(progress);return;
    }
    if(!activeImport||progress.id!==activeImport.id||progress.kind!==activeImport.kind)return;
    paintImport(progress);
  });
  cancelImport.onclick=async()=>{
    const operation=activeImport||cacheProgress;if(!operation||cancelImport.disabled)return;
    cancelImport.disabled=true;
    try{await api.giftMediaCancelImport?.(operation.id,operation.kind);}
    catch(error){report(error);}
    finally{if(activeImport===operation||cacheProgress===operation)cancelImport.disabled=false;}
  };
  function save(){
    pending++;$('[data-media-save]').textContent='正在保存…';
    const giftMedia=structuredClone(config);
    tail=tail.then(async()=>{
      try{const result=await api.save({giftMedia});saveError=null;if(result?.config)onState(result);}
      catch(error){saveError=error;report(error);}
      finally{pending--; $(`[data-media-retry]`).hidden=!saveError;$('[data-media-save]').textContent=saveError?'保存失败':pending?'正在保存…':'已自动保存';}
    });
    return tail;
  }
  function update(id,patch){config.rules=config.rules.map(rule=>rule.id===id?{...rule,...patch}:rule);void save();paint();}
  function field(label,key,type='number',min=0,max=60,step=.1){return `<label class="gift-media-field${type==='range'?' range-line':''}"><span>${label}${type==='range'?` <output data-media-volume-output="${key}"></output>`:''}</span><input data-media-field="${key}" type="${type}" ${['number','range'].includes(type)?`min="${min}" max="${max}" step="${step}"`:''}></label>`;}
  function createRow(rule){
    const row=document.createElement('details');row.className='panel gift-media-rule';row.dataset.mediaRule=rule.id;
    row.innerHTML=`<summary><strong data-media-title></strong><span class="muted" data-media-summary></span></summary><div class="gift-media-rule-body">
    <div class="gift-media-fields">${field('规则名称','name','text')}<label class="apple-switch"><input type="checkbox" data-media-field="enabled">启用本规则</label></div>
    <fieldset><legend>触发条件</legend><div class="gift-media-fields"><label class="apple-switch"><input type="checkbox" data-media-field="randomGift">随机礼物（按价值）</label><label class="gift-media-field" data-media-named-gift><span>礼物名称</span><input data-media-gift autocomplete="off" placeholder="搜索礼物；留空可仅用快捷键"></label><label class="gift-media-field" data-media-count-threshold><span>累计数量（个）</span><input data-media-field="threshold" type="text" inputmode="numeric" pattern="[1-9][0-9]{0,99}"></label><label class="gift-media-field" data-media-value-threshold><span>单件价值最低（抖币）</span><input data-media-field="giftValueThreshold" type="text" inputmode="numeric" pattern="[1-9][0-9]{0,99}" value="1"></label><label class="gift-media-field" data-media-value-max><span>单件价值最高（抖币）</span><input data-media-field="giftValueMax" type="text" inputmode="numeric" pattern="[1-9][0-9]{0,99}" placeholder="留空不限"></label><label class="gift-media-field"><span>全局快捷键</span><button type="button" data-media-key>未设置</button></label><button type="button" data-media-clear-key>清除快捷键</button><button type="button" data-media-clear-gift>清除礼物</button></div><p class="muted" data-media-trigger-note>所有观众共同累计，每达到一次数量门槛就排队播放一次，余数保留。长按快捷键只触发一次。</p></fieldset>
    <fieldset><legend>视频与音频</legend><div class="gift-media-file"><span data-media-video>未选择视频</span><button type="button" data-media-file="video">选择视频</button><button type="button" data-media-folder="video">选择视频文件夹</button><button type="button" data-media-remove="video">移除</button></div><p class="error" data-media-video-errors hidden></p><div class="gift-media-file"><span data-media-audio>未选择独立音频</span><button type="button" data-media-file="audio">选择音频</button><button type="button" data-media-folder="audio">选择音频文件夹</button><button type="button" data-media-remove="audio">移除</button></div><p class="error" data-media-audio-errors hidden></p><p class="muted">文件夹可选随机播放或顺序循环。随机模式避免连续重复；顺序模式按文件名依次播放，播完从头循环。支持带透明通道的 MOV、WebM 和普通视频。首次导入需要处理，完成后保留透明背景；重新选择文件夹只处理新增或变化的素材，未变化的素材复用缓存；不选择视频即可使用纯音频。</p><div class="gift-media-fields">${field('视频原声音量','videoVolume','range',0,100,1)}${field('独立音频音量','audioVolume','range',0,100,1)}</div></fieldset>
    <fieldset><legend>渐入渐出</legend><div class="gift-media-fields">${field('视频渐显（秒）','fadeIn')}${field('视频渐隐（秒）','fadeOut')}${field('音频渐入（秒）','audioFadeIn')}${field('音频渐出（秒）','audioFadeOut')}</div><p class="muted">视频结束时，独立音频同步淡出；纯音频则完整播放。淡入淡出过长时自动适配素材时长。</p></fieldset>
    <fieldset><legend>宣传栏时间</legend><div class="gift-media-fields">${field('开始后几秒进场','bannerDelay')}${field('结束前几秒收回','bannerLead')}</div><p class="muted">当前规则单独保存时间，短片会自动压缩动效。宣传栏的位置和大小在上方统一设置。</p></fieldset>
    <fieldset><legend>画面位置与大小</legend><div class="gift-media-fields">${field('水平位置（%）','layout.x','number',0,100,1)}${field('垂直位置（%）','layout.y','number',0,100,1)}${field('画面宽度（%）','layout.width','number',2,200,1)}${field('画面高度（%）','layout.height','number',2,200,1)}</div><p class="muted">以整个输出窗口为准，素材保持原始比例。点击上方“调整媒体位置”在画面中拖动或缩放；编辑预览不发出声音。</p></fieldset>
    <div class="sound-actions"><button type="button" data-media-action="locate" aria-pressed="false">定位媒体</button><button type="button" data-media-action="test">测试播放</button><button type="button" class="danger" data-media-delete>删除规则</button></div><p class="muted" data-media-remainder></p></div>`;
    for(const kind of ['video','audio']){
      const mode=document.createElement('label');mode.className='gift-media-field';mode.dataset.mediaPlaybackMode=kind;
      mode.innerHTML=`<span>${kind==='video'?'视频':'音频'}文件夹播放模式</span><select data-media-field="${kind}PlaybackMode"><option value="random">随机播放</option><option value="sequence">顺序循环</option></select>`;
      row.querySelector('[data-media-'+kind+'-errors]').before(mode);
    }
    const layers=document.createElement('div');layers.className='sound-actions';
    layers.innerHTML='<button type="button" data-media-layer="up">上移一层</button><button type="button" data-media-layer="down">下移一层</button>';
    row.querySelector('fieldset:last-of-type').append(layers);
    for(const button of layers.querySelectorAll('[data-media-layer]'))button.onclick=()=>moveLayer(rule.id,button.dataset.mediaLayer==='up'?1:-1);
    for(const input of row.querySelectorAll('[data-media-field]')){
      input.addEventListener('input',()=>{dirty.add(input);if(input.type==='range')commit(input,rule.id);});
      input.addEventListener('change',()=>{if(input.type!=='range'||dirty.has(input))commit(input,rule.id);});
      input.addEventListener('blur',()=>{if(dirty.has(input))commit(input,rule.id);});
    }
    row.addEventListener('toggle',()=>{if(current(rule.id)&&current(rule.id).open!==row.open)update(rule.id,{open:row.open});});
    const picker=createGiftPicker(row.querySelector('[data-media-gift]'),{getEntries:()=>catalog,getSelection:()=>({id:current(rule.id)?.giftId,name:current(rule.id)?.giftName,icon:current(rule.id)?.giftIcon}),onSelect:gift=>update(rule.id,{giftId:gift.id,giftName:gift.name,giftIcon:gift.icon})});
    pickers.set(rule.id,picker);
    row.querySelector('[data-media-clear-key]').onclick=()=>update(rule.id,{accelerator:'',displayHotkey:'未设置'});
    row.querySelector('[data-media-clear-gift]').onclick=()=>update(rule.id,{giftId:'',giftName:'',giftIcon:''});
    const key=row.querySelector('[data-media-key]');
    const stopRecording=()=>{delete key.dataset.recording;api.prisonSawTyping?.(false);};
    key.onclick=()=>{key.dataset.recording='true';key.textContent='按下快捷键，Esc 取消';key.focus();api.prisonSawTyping?.(true);};
    key.addEventListener('blur',()=>{if(key.dataset.recording==='true'){stopRecording();paint();}});
    key.addEventListener('keydown',event=>{
      if(key.dataset.recording!=='true')return;
      event.preventDefault();event.stopPropagation();if(event.repeat)return;
      if(event.key==='Escape'){stopRecording();paint();return;}
      const hotkey=keyEventToHotkey(event);if(hotkey.error)return;
      stopRecording();update(rule.id,{accelerator:hotkey.accelerator,displayHotkey:hotkey.display});
    });
    for(const button of row.querySelectorAll('[data-media-file],[data-media-folder]'))button.onclick=async()=>{
      if(importing||resizing)return;
      importing=true;cacheProgress=null;activeImport={id:rule.id,kind:button.dataset.mediaFolder||button.dataset.mediaFile,folder:Boolean(button.dataset.mediaFolder)};
      importPanel.hidden=false;cancelImport.disabled=true;paintImport({stage:'checking'});
      lockRules(true);host.classList.add('is-importing');
      try{await flush();$('[data-media-save]').textContent=button.dataset.mediaFolder?'正在扫描文件夹…':'正在导入和处理素材…';
        cancelImport.disabled=false;
        const result=await api.giftMediaChoose(rule.id,activeImport.kind,button.dataset.mediaFolder?'folder':'file');
        if(result?.config){latestSnapshot=result;config=normalizeGiftMediaConfig(result.config.giftMedia);onState(result);}report('');
      }catch(error){report(error);}finally{importing=false;activeImport=null;importPanel.hidden=true;importBar.removeAttribute('value');overallBar.removeAttribute('value');if(latestSnapshot&&!pending&&!dirty.size&&!saveError)config=normalizeGiftMediaConfig(latestSnapshot.config?.giftMedia);lockRules(false);host.classList.remove('is-importing');$('[data-media-save]').textContent=saveError?'保存失败':'修改自动保存';paint();}
    };
    for(const button of row.querySelectorAll('[data-media-remove]'))button.onclick=()=>{const kind=button.dataset.mediaRemove;update(rule.id,{[kind]:null,[kind+'Folder']:null});};
    for(const button of row.querySelectorAll('[data-media-action]'))button.onclick=()=>void command(button.dataset.mediaAction,rule.id);
    row.querySelector('[data-media-delete]').onclick=()=>{config.rules=config.rules.filter(r=>r.id!==rule.id);void save();paint();};
    $('[data-media-rules]').append(row);rows.set(rule.id,row);return row;
  }
  function commit(input,id){
    if(input.matches(':invalid')){report('请填写有效的数值');return;}
    const key=input.dataset.mediaField;let value=input.type==='checkbox'?input.checked:input.value;
    if(key==='threshold'&&!/^[1-9]\d{0,99}$/.test(value)){report('累计数量必须是正整数');return;}
    if(key==='giftValueThreshold'||key==='giftValueMax'){
      const row=input.closest('[data-media-rule]'),lower=row.querySelector('[data-media-field="giftValueThreshold"]'),upper=row.querySelector('[data-media-field="giftValueMax"]');
      if(!/^[1-9]\d{0,99}$/.test(lower.value)||upper.value&&!/^[1-9]\d{0,99}$/.test(upper.value)){report('礼物价值须为正整数，最高值可留空');return;}
      if(upper.value&&BigInt(upper.value)<BigInt(lower.value)){report('礼物价值最高值不能小于最低值');return;}
      dirty.delete(lower);dirty.delete(upper);report('');update(id,{giftValueThreshold:lower.value,giftValueMax:upper.value});return;
    }
    if(key==='randomGift')value=input.checked;
    if(input.type==='number'||input.type==='range')value=Number(value);
    dirty.delete(input);report('');
    if(key.startsWith('layout.')){const field=key.split('.')[1],layout=setMediaLayout(current(id),{[field]:value/100},canvas);update(id,{layout});}
    else update(id,{[key]:value});
  }
  function videoLayers(){return config.rules.map((rule,index)=>({rule,index,rank:Number.isInteger(rule.zIndex)?rule.zIndex:index})).filter(entry=>entry.rule.video).sort((a,b)=>a.rank-b.rank||a.index-b.index);}
  function moveLayer(id,direction){
    const layers=videoLayers(),index=layers.findIndex(entry=>entry.rule.id===id),neighbor=index+direction;
    if(index<0||neighbor<0||neighbor>=layers.length)return;
    if(new Set(layers.map(entry=>entry.rank)).size!==layers.length)layers.forEach((entry,index)=>{entry.rank=index;});
    [layers[index].rank,layers[neighbor].rank]=[layers[neighbor].rank,layers[index].rank];
    const ranks=new Map(layers.map(entry=>[entry.rule.id,entry.rank]));
    config.rules=config.rules.map(rule=>ranks.has(rule.id)?{...rule,zIndex:ranks.get(rule.id)}:rule);void save();paint();
  }
  function paint(){
    bannerSettings.open=config.banner.open;
    for(const input of bannerSettings.querySelectorAll('[data-media-banner-field]')){
      if(document.activeElement===input)continue;
      const key=input.dataset.mediaBannerField;
      if(key==='enabled')input.checked=config.banner.enabled;
      else input.value=Math.round(config.banner.layout[key.split('.')[1]]*1000)/10;
    }
    const layers=videoLayers();
    for(const [id,row]of rows)if(!current(id)){for(const input of row.querySelectorAll('[data-media-field]'))dirty.delete(input);pickers.get(id)?.destroy();pickers.delete(id);rows.delete(id);row.remove();}
    for(const rule of config.rules){
      const row=rows.get(rule.id)||createRow(rule);
      row.open=rule.open;
      row.querySelector('[data-media-title]').textContent=rule.name;
      row.querySelector('[data-media-summary]').textContent=rule.enabled?(rule.randomGift?`随机礼物 ${rule.giftValueMax?`${rule.giftValueThreshold}–${rule.giftValueMax}`:`≥ ${rule.giftValueThreshold}`} 抖币 · ${rule.displayHotkey}`:`${rule.giftName||'仅快捷键'} · ${rule.displayHotkey}`):'已关闭';
      row.querySelector('[data-media-named-gift]').hidden=rule.randomGift;
      row.querySelector('[data-media-count-threshold]').hidden=rule.randomGift;
      row.querySelector('[data-media-value-threshold]').hidden=!rule.randomGift;
      row.querySelector('[data-media-value-max]').hidden=!rule.randomGift;
      row.querySelector('[data-media-trigger-note]').textContent=rule.randomGift?'任意礼物单件价值在区间内时触发一次，包含最低和最高值；最高值留空表示不限。指定礼物规则优先，礼物数量不会重复触发。':'所有观众共同累计，每达到一次数量门槛就排队播放一次，余数保留。长按快捷键只触发一次。';
      const rect=mediaRect(rule,canvas);
      for(const input of row.querySelectorAll('[data-media-field]')){
        if(input.type==='range')row.querySelector(`[data-media-volume-output="${input.dataset.mediaField}"]`).textContent=`${rule[input.dataset.mediaField]}%`;
        if(dirty.has(input)||document.activeElement===input)continue;
        const key=input.dataset.mediaField,field=key.split('.')[1];let value=key.startsWith('layout.')?Math.round(rect[field]/canvas[field==='x'||field==='width'?'width':'height']*1000)/10:rule[key];
        if(input.type==='checkbox')input.checked=value;else input.value=value;
      }
      for(const kind of ['video','audio']){
        const folder=rule[kind+'Folder'],errors=row.querySelector('[data-media-'+kind+'-errors]');
        row.querySelector('[data-media-playback-mode="'+kind+'"]').hidden=!folder;
        row.querySelector('[data-media-'+kind+']').textContent=folder?folder.name+' · 可播放 '+folder.items.length+' 个 · 失败 '+folder.failed.length+' 个':rule[kind]?.name||(kind==='video'?'未选择视频':'未选择独立音频');
        errors.textContent=folder?.failed.map(file=>file.name+'：'+file.error).join('；')||'';errors.hidden=!errors.textContent;
      }
      if(row.querySelector('[data-media-key]').dataset.recording!=='true')row.querySelector('[data-media-key]').textContent=rule.displayHotkey;
      row.querySelector('[data-media-action="test"]').disabled=!enabled||!rule.enabled||(!rule.video&&!rule.audio&&!rule.videoFolder&&!rule.audioFolder);
      const locate=row.querySelector('[data-media-action="locate"]');
      locate.disabled=!enabled||(!rule.video&&!rule.videoFolder);
      locate.setAttribute('aria-pressed',String(latestSnapshot?.giftMediaPreviewId===rule.id));
      row.querySelector('[data-media-layer="up"]').disabled=!rule.video||layers.at(-1)?.rule.id===rule.id;
      row.querySelector('[data-media-layer="down"]').disabled=!rule.video||layers[0]?.rule.id===rule.id;
      pickers.get(rule.id)?.refresh();
    }
    $('[data-media-empty]').hidden=config.rules.length>0;
  }
  async function flush(){
    for(const input of dirty)commit(input,input.closest('[data-media-rule]').dataset.mediaRule);
    if(dirty.size)throw Error('媒体规则中有未完成或无效的输入');
    await tail;if(saveError)throw saveError;
  }
  async function command(action,id){try{await flush();report('');const result=await api.giftMediaAction(action,id);if(result?.config)onState(result);}catch(error){report(error);}}
  async function resizeWithPendingEdits(resize) {
    if (importing) throw Error('请等待礼物媒体导入完成');
    resizing = true;
    lockRules(true);
    try {
      await flush();
      return await resize();
    } finally {
      resizing = false;
      lockRules(false);
    }
  }
  $('[data-media-add]').onclick=()=>{config=normalizeGiftMediaConfig({...config,rules:[...config.rules,{id:crypto.randomUUID(),name:`媒体规则 ${config.rules.length+1}`,open:true}]});void save();paint();};
  $('[data-media-retry]').onclick=()=>void save();
  for(const button of host.querySelectorAll('[data-media-command]'))button.onclick=()=>void command(button.dataset.mediaCommand);
  return {
    render(snapshot) {
      latestSnapshot = snapshot;
      canvas = snapshot.config?.windows?.stage || { width: 1280, height: 720 };
      enabled = snapshot.config?.outputModules?.enabled?.['gift-media'] === true;
      if (!pending && !dirty.size && !importing) config = normalizeGiftMediaConfig(snapshot.config?.giftMedia);
      paint();
      this.renderPlayback(snapshot.giftMedia);
    },
    resizeWithPendingEdits,
    renderPlayback(value){if(!value)return;$('[data-media-status]').textContent=!value.enabled?'模块已关闭':value.current?`正在播放：${value.current.rule.name}`:value.preparing?'准备素材中…':'等待触发';$('[data-media-queue]').textContent=`等待 ${value.queueCount} 次`;if(value.error)report(value.error);for(const rule of config.rules)rows.get(rule.id)?.querySelector('[data-media-remainder]').replaceChildren(document.createTextNode(`礼物累计余数：${value.remainders?.[rule.id]||0} / ${rule.threshold}`));},
    setGiftCatalog(entries){catalog=entries||[];for(const picker of pickers.values())picker.refresh();},flush
  };
}
