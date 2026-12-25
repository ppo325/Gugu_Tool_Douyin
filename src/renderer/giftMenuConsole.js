import {refreshFontPicker,removeFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';
import {menuClock,MENU_COUNT_TRIGGERS,normalizeGiftMenuConfig,normalizeMenuTextStyle,validateGiftMenuConfig} from '../giftMenu/giftMenuConfig.js';
import {createGiftPicker} from './giftLibrary.js';
import {keyEventToHotkey} from '../keySound/keySoundHotkey.js';

const fields=[['字体','fontFamily','text'],['字号','fontSize','number',8,200],['文字颜色','color','color'],['描边颜色','strokeColor','color'],['描边粗细','strokeWidth','range',0,12,.5]];
function field(label,key,type='number',min=0,max=3840,step=1){return `<label class="gift-menu-field"><span>${label}</span>${key.endsWith('.fontFamily')?`<select data-menu-field="${key}" data-menu-font></select>`:`<input data-menu-field="${key}" type="${type}" ${type==='number'||type==='range'?`min="${min}" max="${max}" step="${step}"`:''}>`}</label>`;}
export function createGiftMenuConsole(host,{save,action,onState=()=>{}}){
 const clock=menuClock();
 let config=normalizeGiftMenuConfig(),catalog=[],snapshot={},pending=0,tail=Promise.resolve(),saveError,collapseTail=Promise.resolve(),collapseError;const rows=new Map(),pickers=new Map(),dirty=new Set(),collapseOverrides=new Map();
 host.innerHTML=`<header class="module-workspace-header"><div><p class="eyebrow">礼物菜单</p><h2>礼物菜单</h2><p>可单独开启计数和倒计时，两项都关闭时只播放送礼动画。</p></div></header><div class="module-workspace-body gift-menu-content"><article class="panel gift-menu-rules-panel"><div class="gift-menu-heading"><div><h3>礼物规则</h3><p class="muted">上移或下移规则，直播画面同步排序。</p></div><div class="gift-menu-buttons"><button type="button" class="danger" data-menu-clear-all disabled>清空全部未完成数</button><button type="button" class="primary" data-menu-add>添加礼物规则</button></div></div><p class="gift-menu-notice muted" data-menu-notice role="status">规则与样式跟随配置方案，未完成数量独立保存。</p><p class="gift-menu-empty muted" data-menu-empty>添加一条礼物规则，开始制作你的互动菜单。</p><div data-menu-rules></div></article><details class="panel gift-menu-settings" data-menu-section="spacing"><summary>尺寸与间距</summary><div class="gift-menu-fields">${field('菜单宽度','layout.width','number',160,3840)}${field('整体缩放','layout.scale','range',.1,5,.05)}${field('水平位置（%）','layout.x','number',-100,100,.1)}${field('垂直位置（%）','layout.y','number',0,100,.1)}${field('内边距','spacing.padding','range',0,120)}${field('行间距','spacing.rowGap','range',0,160)}${field('礼物图标大小','spacing.iconSize','range',16,240)}${field('图标与文字间距','spacing.iconTextGap','range',0,120)}</div><p class="muted">位置与大小也可在插件展示的编辑模式中调整；长文字换行，菜单向下延伸。</p></details><details class="panel gift-menu-settings" data-menu-section="style"><summary>统一文字样式</summary><div class="gift-menu-fields">${fields.map(f=>field(f[0],'textStyle.'+f[1],...f.slice(2))).join('')}</div><p class="muted">每条规则可覆盖统一样式；高亮和粒子跟随该行文字颜色。</p></details><details class="panel gift-menu-settings" data-menu-section="feedback"><summary>互动反馈</summary><div class="gift-menu-fields">${field('加减音效音量','feedback.volume','range',0,1,.05)}</div><p class="muted">0 为静音；跟随百宝箱音频输出。收到礼物时，计数右侧短暂显示观众头像和昵称。</p></details></div>`;
 const $=selector=>host.querySelector(selector),notice=$('[data-menu-notice]');
 const triggerLabels={clearGift:'清空',doubleGift:'翻倍',halfGift:'减半'};
 const draftTriggers=new Set();
 const list=$('[data-menu-rules]');
 const arrows='<button type="button" data-menu-move="up" title="上移规则">上移</button><button type="button" data-menu-move="down" title="下移规则">下移</button>';
 notice.insertAdjacentHTML('afterend','<div class="gift-menu-buttons menuKinds"><span>整体操作</span>'+Object.keys(triggerLabels).map(key=>'<button type="button" data-add-trigger="'+key+'">＋ '+triggerLabels[key]+'</button>').join("")+'</div>');
 list.insertAdjacentHTML('beforeend',Object.entries(MENU_COUNT_TRIGGERS).map(([key,placeholder])=>{
  const label=triggerLabels[key];
  const clearAttributes=key==='clearGift'?' data-menu-clear-gift':'';
  return '<details class="gift-menu-rule" data-menu-trigger="'+key+'"><summary class="gift-menu-rule-summary"><span>整体'+label+'</span><span class="muted" data-trigger-title></span></summary><div class="gift-menu-buttons gift-menu-rule-buttons">'+arrows+'<button class="danger" type="button" data-menu-trigger-remove>删除</button></div><div class="gift-menu-clear-trigger">'
   +'<label class="gift-menu-field"><span>'+label+'触发礼物</span><input data-menu-trigger-gift'+clearAttributes+' autocomplete="off" placeholder="从礼物库选择"></label>'
   +'<label class="gift-menu-field"><span>直播展示文字</span><input data-menu-field="'+key+'.displayText" type="text" maxlength="120" autocomplete="off" placeholder="'+placeholder+'"></label>'
   +'<div class="gift-menu-buttons"><button type="button" data-menu-trigger-test>测试'+label+'</button></div></div><p class="muted">仅作用于开启计数的规则，每次赠送执行一次。'+(key==="halfGift"?"奇数减半向下取整。":"")+'</p></details>';
 }).join(''));
 function bindOrder(row,id){
  for(const b of row.querySelectorAll('[data-menu-move]'))b.onclick=()=>{
   const order=[...config.order],index=order.indexOf(id),target=index+(b.dataset.menuMove==='up'?-1:1);
   if(index<0||target<0||target>=order.length)return;
   [order[index],order[target]]=[order[target],order[index]];
   const indexById=new Map(order.map((k,n)=>[k,n]));
   void persist({...config,order,rules:[...config.rules].sort((a,b)=>indexById.get(a.id)-indexById.get(b.id))});
  };
 }
 const clearAll=$('[data-menu-clear-all]');
 const triggers=Object.keys(MENU_COUNT_TRIGGERS).map(key=>{
  const row=host.querySelector('[data-menu-trigger="'+key+'"]');
  const text=row.querySelector('[data-menu-field]');
  const remove=row.querySelector('[data-menu-trigger-remove]');
  const test=row.querySelector('[data-menu-trigger-test]');
  const picker=createGiftPicker(row.querySelector('[data-menu-trigger-gift]'),{
   getEntries:()=>catalog,
   getSelection:()=>{
    const gift=config[key];
    return gift&&{...gift,name:gift.name||gift.id,icon:gift.icon||catalog.find(entry=>entry.id===gift.id)?.icon};
   },
   onSelect:({id,name,icon})=>void persist({...config,[key]:{id,name,icon,displayText:config[key]?.displayText}})
  });
  test.onclick=()=>void command('test-trigger',key);
  const add=host.querySelector('[data-add-trigger="'+key+'"]');
  row.dataset.collapseKey="giftMenuTrigger:"+key;row.ontoggle=()=>saveCollapse(row);
  bindOrder(row,'@'+key);
  add.onclick=()=>{draftTriggers.add(key);paint();row.open=true;row.scrollIntoView({block:'nearest'});row.querySelector('[data-menu-trigger-gift]').focus();};
  remove.onclick=()=>{draftTriggers.delete(key);dirty.delete(text);void persist({...config,[key]:null});};
  return {key,text,remove,test,picker,row,add};
 });
 const fontNames=new Set(['Microsoft YaHei UI','Microsoft YaHei','SimHei','KaiTi','Arial','Impact']);
 let fontsLoaded=false,fontsLoading=false,disposed=false;
 function syncFontOptions(select,value,rebuild=false){
  const name=String(value||config.textStyle.fontFamily);
  if(rebuild||!select.options.length)select.replaceChildren(...[...new Set([name,...fontNames])].map(font=>new Option(font === 'system-ui' ? '系统默认' : font, font)));
  else if(![...select.options].some(option=>option.value===name))select.prepend(new Option(name === 'system-ui' ? '系统默认' : name, name));
  select.value=name;
  refreshFontPicker(select);
 }
 async function loadFonts(){
  if(fontsLoading||fontsLoaded||disposed)return;fontsLoading=true;
  try{
   if(!window.zazale?.danmaku?.listFonts)throw Error('本机字体接口不可用');
   const result=await window.zazale.danmaku.listFonts();if(disposed)return;
   for(const font of Array.isArray(result)?result:result?.fonts||[]){const name=(typeof font==='string'?font:font?.name)?.trim();if(name&&!/[\u0000-\u001f\u007f-\u009f]/.test(name))fontNames.add(name);}
   fontsLoaded=true;for(const select of host.querySelectorAll('[data-menu-font]'))syncFontOptions(select,select.value,true);report('');
  }catch(error){if(!disposed)report(new Error(`字体读取失败：${error.message||error}。请再次点击字体选择框重试。`));}
  finally{fontsLoading=false;}
 }
 function report(error){notice.textContent=error?.message||String(error||'已自动保存');notice.classList.toggle('error',Boolean(error));}
 function enqueue(operation){pending++;tail=tail.catch(()=>{}).then(operation).then(next=>{saveError=null;report('');if(next?.config){snapshot=next;if(pending===1){config=normalizeGiftMenuConfig(next.config.giftMenu);paint();}onState(next);}}).catch(error=>{saveError=error;report(error);}).finally(()=>{pending--;});return tail;}
 function persist(next=config){try{next=validateGiftMenuConfig(next);}catch(error){report(error);saveError=error;return Promise.resolve();}config=next;lastSettings=undefined;const captured=structuredClone(config);paint();return enqueue(()=>save(captured));}
 function setRule(id,patch){const next={...config,rules:config.rules.map(rule=>rule.id===id?{...rule,...patch}:rule)};return persist(next);}
 function valueOf(input,rule){const key=input.dataset.menuField;const base=rule||config;return key.split('.').reduce((value,part)=>value?.[part],base);}
 function setInput(input,value){if(dirty.has(input)||document.activeElement===input)return;if(input.hasAttribute('data-menu-font'))syncFontOptions(input,value);else input.value=value??'';const output=input.parentElement.querySelector('output');if(output)output.textContent=input.value;}
 function attachField(input,id){
  if(input.hasAttribute('data-menu-font'))for(const event of ['focus','pointerdown'])input.addEventListener(event,()=>{void loadFonts();});
  if(input.type==='range'){const output=document.createElement('output');input.parentElement.querySelector('span').append(output);}
  input.addEventListener('input',()=>{dirty.add(input);input.setCustomValidity('');if(input.type==='range'){const output=input.parentElement.querySelector('output');if(output)output.textContent=input.value;commit(input,id);}});
  input.addEventListener('change',()=>commit(input,id));input.addEventListener('blur',()=>{if(dirty.has(input))commit(input,id);});
  input.addEventListener('keydown',event=>{if(event.key==='Escape'){dirty.delete(input);input.blur();paint();}else if(event.key==='Enter'){commit(input,id);input.blur();}});
 }
 function commit(input,id){
  const key=input.dataset.menuField;if(!key)return;let value=input.value;
  if(input.type==='number'||input.type==='range'){if(!value.trim()||!input.validity.valid){input.setCustomValidity('请输入范围内的数值');report('请先完成数值输入');return;}value=Number(value);}
  if(key==='fontSize'||key==='fontFamily'||key==='actionText'){if(!String(value).trim()){input.setCustomValidity('此项不能为空');report('请填写文字');return;}}
  dirty.delete(input);
  if(id){const rule=config.rules.find(rule=>rule.id===id);if(!rule)return;
   if(key.startsWith('style.'))void setRule(id,{style:{...rule.style,[key.slice(6)]:value}});else void setRule(id,{[key]:value});
  }else{const [section,part]=key.split('.');if(Object.hasOwn(MENU_COUNT_TRIGGERS,section)&&!config[section])return;if(section==='layout'&&['x','y'].includes(part))value/=100;void persist({...config,[section]:{...config[section],[part]:value}});}
 }
 function command(kind,id,value){return enqueue(()=>action(kind,id,value));}
 function createRow(rule){
  const row=document.createElement('details');row.className='gift-menu-rule';row.dataset.menuRule=rule.id;
  row.dataset.collapseKey='giftMenuEntry:'+rule.id;row.ontoggle=()=>saveCollapse(row);
  row.innerHTML=`<summary class="gift-menu-rule-summary"><span data-menu-title></span><span class="menuProgress"><span class="muted" data-menu-summary-count>待完成 0</span><span class="muted" hidden data-menu-remaining></span></span></summary><div class="gift-menu-buttons gift-menu-rule-buttons"><span class="menuCountSwitch" title="关闭后保留原数量，倒计时独立运行">累计数量 <label class="apple-switch"><input type="checkbox" data-menu-count-enabled aria-label="累计数量"></label></span><span class="menuCountSwitch">惩罚倒计时 <label class="apple-switch"><input type="checkbox" data-menu-timer-enabled aria-label="惩罚倒计时"></label></span>${arrows}<button type="button" class="danger" data-menu-delete>删除</button></div><p hidden class="muted" data-menu-conflict></p><div class="gift-menu-fields"><label class="gift-menu-field"><span>对应礼物</span><input data-menu-gift autocomplete="off"></label><label class="gift-menu-field"><span>规则名称（选填）</span><input data-menu-field="name" type="text" maxlength="120" autocomplete="off" placeholder="默认用礼物名"></label>${field('执行动作文字','actionText','text')}<label class="gift-menu-field"><span>当前待完成数量</span><input data-menu-quantity type="text" inputmode="numeric" pattern="[0-9]{1,100}" value="0"></label><div class="gift-menu-field"><span>全局快捷键 · 按一次减一</span><div class="gift-menu-buttons"><button type="button" data-menu-key>设置快捷键</button><button type="button" data-menu-clear-key>清除</button></div></div></div><div class="menuTimerFields" hidden>
   ${field('每个礼物增加（秒）','timerSeconds','number',1,9007199254740)}
   <p class="muted">按送礼数量叠加，归零自动隐藏。关闭此开关会结束本条倒计时。</p>
   <button type="button" data-menu-command="clear-timer">结束倒计时</button>
  </div><div class="gift-menu-buttons gift-menu-actions"><button type="button" data-menu-command="decrement">完成一次 −1</button><button type="button" data-menu-command="test">测试礼物 +1</button><button type="button" data-menu-command="clear">数量清零</button></div><details class="gift-menu-rule-style"><summary>此规则文字样式</summary><div class="gift-menu-override"><span>单独设置文字样式</span><label class="apple-switch"><input type="checkbox" data-menu-override aria-label="单独设置此规则文字样式"></label></div><div class="gift-menu-fields" data-menu-style-fields>${fields.map(f=>field(f[0],'style.'+f[1],...f.slice(2))).join('')}</div></details>`;
  pickers.set(rule.id,createGiftPicker(row.querySelector('[data-menu-gift]'),{getEntries:()=>catalog,getSelection:()=>{const r=config.rules.find(r=>r.id===rule.id);return r?{id:r.giftId,name:r.giftName,icon:r.giftIcon}:null;},onSelect:entry=>{const current=config.rules.find(r=>r.id===rule.id);if(config.rules.some(r=>r.id!==rule.id&&(r.giftId===entry.id||!r.giftId&&r.giftName===entry.name))){report('同一种礼物只能添加一条菜单规则');pickers.get(rule.id)?.refresh();return;}const newId=current.giftId&&current.giftId!==entry.id?crypto.randomUUID():rule.id;void persist({...config,order:config.order.map(k=>k===rule.id?newId:k),rules:config.rules.map(r=>r.id===rule.id?{...r,id:newId,giftId:entry.id,giftName:entry.name,giftIcon:entry.icon}:r)});}}));
  for(const input of row.querySelectorAll('[data-menu-field]'))attachField(input,rule.id);
  const quantity=row.querySelector('[data-menu-quantity]');quantity.addEventListener('input',()=>{dirty.add(quantity);quantity.setCustomValidity('');});
  const commitQuantity=()=>{if(!dirty.has(quantity))return;if(!/^\d{1,100}$/.test(quantity.value)){quantity.setCustomValidity('请输入非负整数（最多100位）');report('请先完成数量输入');return;}dirty.delete(quantity);void command('set-count',rule.id,quantity.value);};
  quantity.addEventListener('change',commitQuantity);quantity.addEventListener('blur',commitQuantity);quantity.addEventListener('keydown',event=>{if(event.key==='Enter'){commitQuantity();quantity.blur();}if(event.key==='Escape'){dirty.delete(quantity);quantity.blur();renderCounts(snapshot.giftMenu);}});
  const key=row.querySelector('[data-menu-key]');let recording=false;
  key.onclick=()=>{recording=true;key.dataset.recording='true';key.textContent='请按快捷键…';window.zazale?.prisonSawTyping?.(true);key.focus();};
  key.onkeydown=event=>{if(!recording)return;event.preventDefault();event.stopPropagation();if(event.key==='Escape'){recording=false;delete key.dataset.recording;paint();return;}const value=keyEventToHotkey(event);if(value.error)return;recording=false;delete key.dataset.recording;void setRule(rule.id,{accelerator:value.accelerator});};
  key.onblur=()=>{recording=false;delete key.dataset.recording;window.zazale?.prisonSawTyping?.(false);paint();};
  row.querySelector('[data-menu-clear-key]').onclick=()=>void setRule(rule.id,{accelerator:''});
  for(const button of row.querySelectorAll('[data-menu-command]'))button.onclick=()=>void command(button.dataset.menuCommand,rule.id);
  row.querySelector('[data-menu-delete]').onclick=()=>{for(const input of row.querySelectorAll('input,select'))dirty.delete(input);void persist({...config,rules:config.rules.filter(r=>r.id!==rule.id)});};
  bindOrder(row,rule.id);
  row.querySelector('[data-menu-timer-enabled]').onchange=e=>void setRule(rule.id,{timerEnabled:e.target.checked});
  row.querySelector('[data-menu-count-enabled]').onchange=e=>void setRule(rule.id,{countEnabled:e.target.checked});
  row.querySelector('[data-menu-override]').onchange=event=>void setRule(rule.id,{style:event.target.checked?normalizeMenuTextStyle(config.textStyle):null});
  const details=row.querySelector('details');details.dataset.collapseKey='giftMenuRule:'+rule.id;details.ontoggle=()=>saveCollapse(details);
  row.menuState={quantity,summary:row.querySelector('[data-menu-summary-count]'),remaining:row.querySelector('[data-menu-remaining]'),count:row.querySelector('[data-menu-count-enabled]'),timer:row.querySelector('[data-menu-timer-enabled]')};
  return row;
 }
 let applyingCollapse=false;
 const collapseKey=details=>details.dataset.collapseKey||'giftMenu:'+details.dataset.menuSection;
 const isOpen=(details,key)=>collapseOverrides.get(key)??snapshot.config?.uiState?.collapse?.[key]??details.hasAttribute('data-menu-rule');
 function saveCollapse(details){
  if(applyingCollapse)return;const key=collapseKey(details),open=details.open;
  if(isOpen(details,key)===open)return;collapseOverrides.set(key,open);
  collapseTail=collapseTail.catch(()=>{}).then(async()=>{
   const next=await window.zazale?.save?.({uiState:{...snapshot.config?.uiState,collapse:{...snapshot.config?.uiState?.collapse,[key]:open}}});
   collapseError=null;if(next?.config){snapshot=next;if(collapseOverrides.get(key)===open)collapseOverrides.delete(key);onState(next);}
  }).catch(error=>{collapseError=error;report(error);});
 }
 for(const details of host.querySelectorAll('[data-menu-section]'))details.ontoggle=()=>saveCollapse(details);
 function paint(){
  const positioned=new Map(),ids=new Set(config.rules.map(r=>r.id));
  for(const {key,text,remove,test,picker,row,add} of triggers){
   if(config[key])draftTriggers.delete(key);
   row.hidden=!config[key]&&!draftTriggers.has(key);add.hidden=!row.hidden;
   row.querySelector('[data-trigger-title]').textContent=config[key]?.name||'请选择礼物';
   positioned.set('@'+key,row);
   picker.refresh();
   test.disabled=text.disabled=!config[key];
   setInput(text,config[key]?.displayText);
  }
  for(const [id,row] of rows)if(!ids.has(id)){pickers.get(id)?.destroy();pickers.delete(id);for(const input of row.querySelectorAll('input,select'))dirty.delete(input);for(const select of row.querySelectorAll('[data-menu-font]'))removeFontPicker(select);row.remove();rows.delete(id);}
  for(const rule of config.rules){
   let row=rows.get(rule.id);if(!row){row=createRow(rule);rows.set(rule.id,row);}
   positioned.set(rule.id,row);
   row.querySelector('[data-menu-title]').textContent=rule.name||rule.giftName||'选择礼物';
   const trigger=triggers.find(({key})=>rule.giftId&&rule.giftId===config[key]?.id);
   const conflict=row.querySelector('[data-menu-conflict]');
   conflict.hidden=!trigger;
   conflict.textContent=trigger?'此礼物已用于整体'+triggerLabels[trigger.key]+'，收到后会优先执行整体操作。':'';
   row.querySelector('[data-menu-command="test"]').textContent=trigger?'测试'+triggerLabels[trigger.key]:'测试礼物 +1';
   const toggle=row.querySelector('[data-menu-count-enabled]');toggle.checked=rule.countEnabled;
   row.querySelector('[data-menu-timer-enabled]').checked=rule.timerEnabled;
   row.querySelector('.menuTimerFields').hidden=!rule.timerEnabled;
   if(rule.timerEnabled&&!trigger)row.querySelector('[data-menu-command="test"]').textContent='测试送礼 1 个';
   if(!rule.timerEnabled&&!rule.countEnabled&&!trigger)row.querySelector('[data-menu-command="test"]').textContent='测试动画';
   for(const el of row.querySelectorAll('[data-menu-command="decrement"],[data-menu-command="clear"]'))el.hidden=!rule.countEnabled;
   for(const el of row.querySelectorAll('[data-menu-quantity],[data-menu-key]'))el.closest('.gift-menu-field').hidden=!rule.countEnabled;
   for(const input of row.querySelectorAll('[data-menu-field]'))setInput(input,valueOf(input,rule));
   const override=row.querySelector('[data-menu-override]');override.checked=Boolean(rule.style);row.querySelector('[data-menu-style-fields]').hidden=!rule.style;
   const key=row.querySelector('[data-menu-key]');if(!key.dataset.recording)key.textContent=rule.accelerator||'设置快捷键';pickers.get(rule.id)?.refresh();
  }
  for(const input of host.querySelectorAll('[data-menu-section] [data-menu-field]')){let value=valueOf(input);if(['layout.x','layout.y'].includes(input.dataset.menuField))value*=100;setInput(input,value);}
  const order=[...config.order,...Array.from(draftTriggers,key=>'@'+key)];
  order.forEach((id,index)=>{
   const row=positioned.get(id);
   if(list.children[index]!==row)list.insertBefore(row,list.children[index]||null);
   row.querySelector('[data-menu-move="up"]').disabled=index===0||index>=config.order.length;
   row.querySelector('[data-menu-move="down"]').disabled=index>=config.order.length-1;
  });
  $('[data-menu-empty]').hidden=order.length>0;renderCounts(snapshot.giftMenu);
  applyingCollapse=true;for(const details of host.querySelectorAll('details')){const open=isOpen(details,collapseKey(details));if(details.open!==open)details.open=open;}applyingCollapse=false;
 }
 function renderCounts(value){
  if(!value)return;
  snapshot={...snapshot,giftMenu:value};
  let hasCounts=false;
  const timers=[];
  for(const {id,count,timerEnd} of value.rows||[]){
   const row=rows.get(id);if(!row)continue;
   const {quantity,summary,remaining,count:toggle,timer}=row.menuState;
   if(toggle.checked&&count!=='0')hasCounts=true;
   if(quantity.value!==count)setInput(quantity,count);
   const text=toggle.checked?'待完成 '+count:timer.checked?'倒计时':'仅动画';
   if(summary.textContent!==text)summary.textContent=summary.title=text;
   if(timer.checked&&timerEnd)timers.push({element:remaining,end:timerEnd});
  }
  const disabled=clearingCounts||!hasCounts;
  if(clearAll.disabled!==disabled)clearAll.disabled=disabled;
  clock.show(timers);
  if(value.error)report(value.error);
 }
 let clearingCounts=false;
 clearAll.onclick=async()=>{
  clearingCounts=true;clearAll.disabled=true;
  for(const row of rows.values()){
   const input=row.querySelector('[data-menu-quantity]');
   dirty.delete(input);input.setCustomValidity('');
  }
  try{await command('clear-all');}
  finally{clearingCounts=false;renderCounts(snapshot.giftMenu);}
 };
 for(const input of host.querySelectorAll('[data-menu-section] [data-menu-field]'))attachField(input);
 for(const {text} of triggers)attachField(text);
 $('[data-menu-add]').onclick=()=>{
  if(config.rules.length>=200){report('菜单最多支持 200 条礼物规则');return;}
  const id=crypto.randomUUID();
  void persist({...config,rules:[...config.rules,{id,giftId:'',giftName:'',giftIcon:'',actionText:'待执行动作',accelerator:'',style:null}]});
  rows.get(id)?.scrollIntoView({block:'nearest'});
 };
 let lastSettings;
 function render(next){
  snapshot=next;
  const key=JSON.stringify([next.config?.giftMenu,next.config?.uiState?.collapse]);
  if(key===lastSettings){renderCounts(next.giftMenu);return;}
  if(!pending&&!dirty.size){config=normalizeGiftMenuConfig(next.config?.giftMenu);lastSettings=key;}
  else lastSettings=undefined;
  paint();
 }
 return {render,renderCounts,setGiftCatalog(entries){catalog=entries||[];for(const trigger of triggers)trigger.picker.refresh();for(const picker of pickers.values())picker.refresh();},async flush(){for(const input of [...dirty]){const row=input.closest('[data-menu-rule]');if(input.matches('[data-menu-quantity]'))input.dispatchEvent(new Event('change'));else commit(input,row?.dataset.menuRule);}await tail;await collapseTail;if(dirty.size)throw Error('礼物菜单中有未完成或无效的输入');if(saveError)throw saveError;if(collapseError)throw collapseError;},dispose(){disposed=true;clock.reset();for(const trigger of triggers)trigger.picker.destroy();for(const picker of pickers.values())picker.destroy();for(const select of host.querySelectorAll('[data-menu-font]'))removeFontPicker(select);rows.clear();}};
}
