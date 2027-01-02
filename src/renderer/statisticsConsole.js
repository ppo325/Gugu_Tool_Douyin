import {types,modes,shapes,palettes,fields,theme,newRule,normalize,sourceKey,viewDefaults,realtime,keyword,specified,fmt} from '../statistics/model.js';
import {createCard} from '../statistics/card.js';
import {createGiftPicker} from './giftLibrary.js';

const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const choices=(list,active)=>Object.entries(list).map(([k,v])=>'<option value="'+esc(k)+'" '+(String(active)===k?'selected':'')+'>'+esc(v)+'</option>').join('');
const button=(id,label,css='')=>'<button type="button" class="'+css+'" data-do="'+id+'">'+label+'</button>';
const fold=(title,body,open=false)=>'<details class="st-fold" '+(open?'open':'')+'><summary>'+title+'</summary><div class="st-grid">'+body+'</div></details>';
const note=t=>'<p class="st-note st-wide">'+t+'</p>';
const row=t=>'<div class="st-row st-wide">'+t+'</div>';
const toggle=(key,value,label)=>'<span class="st-check"><input type="checkbox" aria-label="'+label+'" data-key="'+key+'" '+(value?'checked':'')+'>'+label+'</span>';
const coin= /bilibili/i.test(document.title)?'元':'抖币';
export function createStatisticsConsole(host,api,getGifts,getMedia){
 let data={rules:[],styles:[]},draft,profile,card,currentKey='',pickers=[],fonts=[],fontReady=false,demoTimer;
 const $=s=>host.querySelector(s);
 host.innerHTML='<header class="module-workspace-header"><div><p class="eyebrow">互动目标</p><h2>数据统计</h2></div></header>'+
 '<div class="module-workspace-body st-body"><div class="st-row st-tools"><div><b data-total>统计项</b><p data-status></p></div>'+button('resetAll','全部清零')+button('new','＋ 新建统计','primary')+'</div>'+
 '<div role="status" class="st-note" data-tip hidden></div><div data-editor hidden></div><div data-list></div></div>'+
 '<dialog class="st-dialog"><h3>统计条件已变更</h3><p>是否保留已有进度、完成次数和去重记录？</p><form method="dialog">'+
 '<button value="cancel" autofocus>取消修改</button><button value="reset" class="danger">清空重算</button><button value="keep" class="primary">保留进度</button></form></dialog>';
 const list=$('[data-list]'),editor=$('[data-editor]'),dialog=$('dialog');
 function tip(message=''){
  const box=$('[data-tip]');box.classList.toggle('st-ok',message.startsWith('已保存'));box.textContent=message;box.hidden=!message;
 }
 const fail=e=>tip((e.message||String(e)).replace(/^.*?Error: /,''));
 function refresh(next){
  if(!next)return;
  if(draft&&profile!==next.profile){close();tip('已切换配置，请重新打开统计项。');}
  data={...data,...next};
  if(draft&&realtime(draft.type)&&!demoTimer)preview();
  if(host.hidden&&!draft)return;
  $('[data-status]').textContent=(data.enabled?'统计中':'模块已关闭，开启后开始统计')+' · '+(data.profile==='portrait'?'配置二':'配置一')+' · 进度共用，布局独立';
  $('[data-total]').textContent='统计项  '+data.rules.length;
  if(data.error)tip(data.error);
  const key=JSON.stringify(data.rules.map(r=>[r.id,r.name,r.type,r.enabled,r.visible,r.hidden,r.view.shape,r.view.group,r.view.start,r.view.end]));
  if(key!==currentKey){
   currentKey=key;
   list.innerHTML=data.rules.map(r=>'<article class="panel st-item" data-id="'+esc(r.id)+'"><div class="st-row"><div class="st-grow"><h3>'+esc(r.name)+'</h3><p>'+types[r.type]+' · '+shapes[r.view.shape]+(r.view.group?' · '+esc(r.view.group):'')+(r.hidden?' · 达成隐藏':'')+'</p></div>'+
    toggle('enabled',r.enabled,'启用')+toggle('visible',r.visible,'显示')+button('edit','编辑')+'</div>'+
    '<div class="st-row"><b data-reading></b><div class="st-meter"><i></i></div><span data-times></span></div>'+
    '<div class="st-row st-adjust">'+(realtime(r.type)?'<small>实时快照 · 等待平台返回时显示 —</small>':
     '<input type="number" aria-label="调整数值" min="0" step="any" value="1">'+button('subtract','减')+button('add','加')+button('set','设为')+toggle('trigger',false,'触发联动')+button('reset','清零'))+
    button('copy','复制')+button('delete','删除','danger')+'</div></article>').join('')||
    '<section class="panel st-empty"><h3>设置第一个直播目标</h3><p>从常用模板开始，或新建自定义统计。</p><div class="st-row">'+button('giftTotal','礼物总价值')+button('fans','粉丝目标')+button('keywordUsers','口令参与人数')+'</div></section>';
  }
  for(const [i,r] of data.rules.entries()){
   const node=list.children[i],meter=node.querySelector('i');
   node.querySelector('[data-reading]').textContent=fmt(r.value)+' / '+fmt(r.goal);
   node.querySelector('[data-times]').textContent='达成 '+r.times+' 次';
   meter.style.width=Math.min(100,100*r.value/r.goal)+'%';
   meter.style.background='linear-gradient(90deg,'+r.view.start+','+r.view.end+')';
  }
 }
 async function run(action,v){
  const state=await api.statisticsAction(action,v);refresh(state);return state;
 }
 function dispose(){
  clearTimeout(demoTimer);demoTimer=null;for(const p of pickers)p.destroy();pickers=[];card?.dispose();card=null;
 }
 function close(){dispose();draft=null;editor.replaceChildren();editor.hidden=true;list.hidden=false;$('.st-tools').hidden=false;}
 function edit(item,copy=false,type='giftTotal'){
  tip();profile=data.profile;
  const id=crypto.randomUUID();
  draft=item?structuredClone(item):{...newRule(id),view:viewDefaults(data.rules.length,profile)};
  if(!item){
   draft.type=type;draft.name=type==='giftTotal'?'礼物目标':types[type];
   if(type==='keywordUsers'){draft.keywords='咕咕大王';draft.target=100;}
  }
  if(copy){draft.id=id;draft.name+=' 副本';draft.times=0;draft.value=0;draft.view.y=Math.min(.94,draft.view.y+.14);}
  draft.baseLayout={x:draft.view.x,y:draft.view.y,scale:draft.view.scale};
  editor.hidden=false;list.hidden=true;$('.st-tools').hidden=true;renderEditor();
  editor.scrollIntoView({block:'nearest'});
  if(!fontReady){
   fontReady=true;Promise.resolve(api.danmaku?.listFonts?.()).then(result=>{
    fonts=(Array.isArray(result)?result:result?.fonts||[]).map(f=>typeof f==='string'?f:f.name).filter(Boolean);
    renderFonts();
   }).catch(()=>fontReady=false);
  }
 }
 function renderFonts(){const box=$('#statFonts');if(box)box.replaceChildren(...fonts.map(f=>new Option(f,f)));}
 function preview(test=false){
  if(!draft||!card)return;
  const r=data.rules.find(r=>r.id===draft.id),v=draft.view;
  const goal=r&&draft.target===r.target?r.goal:draft.target||1;
  const live=realtime(draft.type);
  const source=live&&data.enabled&&data.rules.find(row=>row.type===draft.type&&row.enabled&&row.value!=null);
  const value=test?goal:live?(source?source.value:null):goal*.68;
  $('.st-scene>span').textContent=test?'模拟达成':!live?'样式预览 · 示例数据':source?'实时预览':!data.enabled?'统计模块未开启':!data.rules.some(row=>row.type===draft.type&&row.enabled)?'保存并启用规则后同步':'等待直播间数据';
  card.update({...draft,value,goal,times:test?1:live?r?.times??0:0,pulse:test?{at:Date.now(),hits:1,delta:goal*.32}:null});
  const box=$('.st-scene');
  const factor=Math.min(1,(box.clientWidth-44)/(v.width+36),210/Math.max(60,card.el.offsetHeight));
  card.el.style.transformOrigin='center';card.el.style.zoom=Math.max(.05,factor);
 }
 function renderEditor(){
  const opened=[...editor.querySelectorAll('details[open]')].map(x=>x.querySelector('summary').textContent);
  dispose();
  const d=draft,v=d.view;
  const field=(key,label,kind='text',min=0,max=1e9,step='any')=>{
   const val=Object.hasOwn(v,key)?v[key]:d[key];
   if(kind==='check')return toggle(key,val,label);
   const attrs=' aria-label="'+label+'" data-key="'+key+'"';
   const input=typeof kind==='object'?'<select'+attrs+'>'+choices(kind,val)+'</select>':
     '<input'+attrs+' type="'+(kind==='font'?'text':kind)+'" value="'+esc(val)+'" '+(kind==='font'?'list="statFonts"':'')+' min="'+min+'" max="'+max+'" step="'+step+'">';
   return '<div class="st-field"><span>'+label+'</span>'+input+'</div>';
  };
  const num=(key,label,min=0,max=1e9,step='any')=>field(key,label,'number',min,max,step);
  const check=(key,label)=>field(key,label,'check');
  const color=(key,label)=>field(key,label,'color');
  const textStyle=(k,label)=>fold(label,check(k+'On','显示'+label)+field(k,'文字模板')+field(k+'Font','字体','font')+num(k+'Size','字号',6,180)+color(k+'Color','文字颜色')+num(k+'Stroke','描边粗细',0,20)+color(k+'Edge','描边颜色')+
    row(fields.map(s=>button('insert',s,'st-chip').replace('data-do','data-target="'+k+'" data-do')).join('')));
  const opts=(items,id)=>({'':'不联动',...(id?{[id]:'原规则已失效'}:{}),...Object.fromEntries((items||[]).map(r=>[r.id,r.name||r.ruleName||r.giftName||r.id]))});
  const metric=specified(d.type);
  const count=d.type==='giftCount';
  const available=realtime(d.type)?{over:modes.over,hide:modes.hide}:modes;
  const top='<div class="st-row st-top"><h3 class="st-grow">'+(data.rules.some(r=>r.id===d.id)?'编辑统计项':'新建统计项')+'</h3>'+button('cancel','取消')+button('save','保存统计项','primary')+'</div>';
  const typeSettings=field('name','统计名称')+field('type','统计类型',types)+num('target','目标数值',.001,1e12)+field('mode','达成后',available)+
    (d.mode==='raise'?num('step','每轮增加目标',.001,1e12):'')+row(check('enabled','启用统计')+check('visible','在输出中显示'))+
    (keyword(d.type)?'<div class="st-wide">'+field('keywords','关键词 · 多个用逗号分隔')+'</div>'+check('contains','包含关键词（关闭为完全匹配）')+check('unique','每人只记一次')+note('忽略首尾空格和英文大小写。匹配多个词只记一次，循环挑战每轮重新开放。'):'')+
    (count?check('points','自定义积分折算'):'')+
    (metric?'<div class="st-wide"><input data-gifts aria-label="选择统计礼物"><div data-selected></div></div>':'')+
    (['giftValue','giftTotal'].includes(d.type)?note('按本次实际收到的礼物价值累计，单位为'+coin+'。'):'')+
    (realtime(d.type)||d.type==='peak'?note('依赖平台提供真实读数。当前值未取得时显示 —，不会用软件在线数或人气值代替。'):'')+
    (d.type==='follows'?note('根据直播间收到的关注事件累计，不扣除取关。'):'');
  const templates=row(Object.entries(palettes).map(([name,[a,b]])=>'<button data-do="palette" class="st-swatch" aria-pressed="'+(name===v.theme)+'"><i style="background:linear-gradient(120deg,'+a+','+b+')"></i>'+name+'</button>').join(''));
  const custom='<div class="st-row st-wide"><input placeholder="样式名称" data-style-name maxlength="30">'+button('saveStyle','保存当前样式')+'</div>'+
    (data.styles.length?row(data.styles.map((s,i)=>'<button data-do="loadStyle" data-index="'+i+'">'+esc(s.name)+'</button><button aria-label="删除样式" data-do="removeStyle" data-index="'+i+'">×</button>').join('')):'');
  const appearance=field('shape','展示形式',shapes)+num('width',v.shape==='vertical'?'纵条长度':'组件宽度',100,1800)+
    (v.shape==='number'||v.shape==='image'?'':num('height','进度条粗细',4,360))+(v.shape==='steps'?num('segments','分段数量',2,100,1):'')+
    (v.shape==='image'?row(button('image',v.image?'更换填充图片':'上传透明图片')):'')+templates+color('start','进度色')+check('gradient','渐变填充')+
    color('end','渐变尾色')+color('bg','背景色')+num('opacity','背景不透明度 %',0,100)+num('radius','圆角',0,200)+num('glow','光晕',0,50)+check('showTimes','显示完成次数')+custom;
  const layout='<div class="st-field"><span>分组名称</span><input aria-label="分组名称" data-key="group" list="statGroups" placeholder="留空独立展示" value="'+esc(v.group)+'"></div><datalist id="statGroups">'+[...new Set(data.rules.map(r=>r.view.group).filter(Boolean))].map(s=>'<option>'+esc(s)+'</option>').join('')+'</datalist>'+
    field('axis','组内排列',{column:'纵向',row:'横向'})+num('order','排列顺序',0,4000,1)+num('gap','组内间距',0,500)+num('scale','整体缩放',.1,5)+
    note('同名分组可整体拖动、缩放。数值越小越靠前。打开输出窗口的「调整内容位置」移动组件，拖动右下角等比缩放。');
  editor.innerHTML=top+'<div class="st-scene"><span>样式预览 · 示例数据</span>'+button('demo','模拟达成')+'</div>'+
   fold('统计规则',typeSettings,true)+fold('展示形式与主题',appearance)+fold('分组与布局',layout)+
   textStyle('title','标题')+textStyle('value','进度数值')+textStyle('percent','百分比')+
   fold('装饰图标',check('iconOn','显示图标')+field('iconPlace','图标位置',{end:'跟随进度',left:'固定左侧',right:'固定右侧'})+
    '<div class="st-wide"><input data-icon-gift aria-label="选择装饰礼物"></div>'+row(button('icon',v.icon?'更换自定义图片':'上传图片 / GIF'))+
    num('iconSize','图标大小',4,500)+num('angle','旋转角度',-360,360)+num('dx','左右偏移',-1000,1000)+num('dy','上下偏移',-1000,1000))+
   fold('进度动画',check('smooth','平滑增长与数字滚动')+check('bounce','弹性回弹')+check('float','增量飘字')+check('shine','流光扫过')+check('particles','星光粒子')+
    field('feedback','图标反馈',{none:'关闭',pop:'放大',jump:'弹跳',spin:'旋转'})+num('speed','动画速度倍数',.25,4))+
   fold('达成反馈与联动',check('celebrate','达成动画')+field('notice','达成文字 · 留空关闭')+check('sound','达成提示音')+num('volume','音量 %',0,100)+
    field('media','礼物媒体',opts(getMedia(),d.media))+field('achievement','指定成就',opts(data.achievements,d.achievement))+num('seconds','加减班秒数',-1e9,1e9,1)+
    note('正数加班，负数减班，0 不联动。请开启对应模块。隐藏统计项后仍会执行联动。'))+
   '<datalist id="statFonts"></datalist>'+row(button('cancel','取消')+button('save','保存统计项','primary'));
  if(opened.length)for(const el of editor.querySelectorAll('details'))el.open=opened.includes(el.querySelector('summary').textContent);
  renderFonts();
  card=createCard(data.imageUrl);$('.st-scene').append(card.el);preview();
  const picker=(node,select)=>pickers.push(createGiftPicker(node,{inline:true,getEntries:getGifts,onSelect:select}));
  if(metric){
   picker($('[data-gifts]'),gift=>{
    if(!d.gifts.some(g=>g.id===String(gift.id)))d.gifts.push({id:String(gift.id),name:gift.name,points:1});
    renderGifts();
   });
   renderGifts();
  }
  picker($('[data-icon-gift]'),gift=>{
   if(!gift.icon)return tip('这份礼物没有可用的图片。');
   v.icon=gift.icon;v.iconOn=true;$('[data-key=iconOn]').checked=true;preview();
  });
 }
 function renderGifts(){
  $('[data-selected]').innerHTML=draft.gifts.map((g,i)=>'<div class="st-row"><span class="st-grow">'+esc(g.name)+' · '+esc(g.id)+'</span>'+
    (draft.type==='giftCount'&&draft.points?'每个 <input aria-label="每个礼物积分" type="number" min=".001" step="any" data-point="'+i+'" value="'+g.points+'"> 分':'')+
    '<button data-do="removeGift" data-index="'+i+'">移除</button></div>').join('');
 }
 function decide(){
  return new Promise(resolve=>{dialog.returnValue='cancel';dialog.addEventListener('close',()=>resolve(dialog.returnValue),{once:true});dialog.showModal();});
 }
 editor.addEventListener('input',e=>{
  const node=e.target,k=node.dataset.key;
  if(node.dataset.point!=null){draft.gifts[node.dataset.point].points=node.valueAsNumber;return;}
  if(!k||!draft)return;
  const obj=Object.hasOwn(draft.view,k)?draft.view:draft;
  obj[k]=node.type==='checkbox'?node.checked:node.type==='number'?node.valueAsNumber:node.value;
  if(k==='shape'){
   if(['ring','image','vertical'].includes(node.value)&&draft.view.width===350)draft.view.width=190;
   if(['bar','steps','number'].includes(node.value)&&draft.view.width===190)draft.view.width=350;
   if(node.value==='number'&&draft.view.valueSize===16)draft.view.valueSize=38;
   else if(node.value!=='number'&&draft.view.valueSize===38)draft.view.valueSize=16;
  }
  if(k==='type'){
   if(['礼物目标',...Object.values(types)].includes(draft.name))draft.name=types[draft.type];
   draft.unique=draft.type!=='keyword';
   if(realtime(draft.type)&&!['over','hide'].includes(draft.mode))draft.mode='over';
  }
  if(['shape','mode','type','points'].includes(k)){renderEditor();return;}
  if(node.type!=='number'||node.value&&node.checkValidity())preview();
 });
 list.addEventListener('change',e=>{
  const field=e.target.dataset.key;
  if(['visible','enabled'].includes(field))run('toggle',{id:e.target.closest('[data-id]').dataset.id,field,value:e.target.checked}).catch(err=>{e.target.checked=!e.target.checked;fail(err);});
 });
 async function click(btn){
  const action=btn.dataset.do,index=Number(btn.dataset.index),wrap=btn.closest('[data-id]'),id=wrap?.dataset.id;
  const item=data.rules.find(r=>r.id===id);
  tip();
  if(action==='new'||Object.hasOwn(types,action))return edit(null,false,action==='new'?'giftTotal':action);
  if(['copy','edit'].includes(action))return edit(item,action==='copy');
  if(action==='cancel')return close();
  if(['delete','reset','resetAll'].includes(action)){
   const q=action==='delete'?'删除统计项和进度？':action==='reset'?'清零当前进度、完成次数和去重记录？':'清零全部可累计的进度、完成次数和去重记录？';
   if(confirm(q))await run(action,{id});return;
  }
  if(['set','add','subtract'].includes(action)){
   await run('adjust',{id,op:action,value:wrap.querySelector('input[type=number]').valueAsNumber,trigger:wrap.querySelector('[data-key=trigger]').checked});
   return;
  }
  if(!draft)return;
  const v=draft.view;
  if(action==='save'){
   for(const node of editor.querySelectorAll('input[type=number]')){
    if(!node.value||!node.checkValidity()){
     node.closest('details').open=true;node.focus();return tip('请检查数值范围 · '+node.getAttribute('aria-label'));
    }
   }
   if(v.shape==='image'&&!v.image)throw Error('请上传填充图片');
   v.group=v.group.trim();
   const rule=normalize(draft),old=data.rules.find(r=>r.id===rule.id);
   const decision=old&&sourceKey(old)!==sourceKey(rule)?await decide():'keep';
   if(decision==='cancel')return;
   const state=await run('save',{rule,view:v,profile,decision,baseLayout:draft.baseLayout});close();refresh(state);
   tip(state.error||'已保存 · '+(state.enabled?'统计规则已更新':'打开数据统计模块开关后开始统计。'));return;
  }
  if(action==='demo'){clearTimeout(demoTimer);preview(true);demoTimer=setTimeout(()=>{demoTimer=null;preview();},2300);return;}
  if(action==='insert'){
   const k=btn.dataset.target,node=$('[data-key="'+k+'"]');
   node.setRangeText('{'+btn.textContent+'}',node.selectionStart,node.selectionEnd,'end');node.focus();v[k]=node.value;preview();return;
  }
  if(action==='removeGift'){draft.gifts.splice(index,1);renderGifts();return;}
  if(action==='image'||action==='icon'){
   const key=await api.statisticsAction('image');
   if(!key||draft?.view!==v)return;
   v[action]=key;if(action==='icon')v.iconOn=true;
  }else if(action==='palette')Object.assign(v,theme(btn.textContent));
  else if(action==='saveStyle')await run('style',{name:$('[data-style-name]').value,view:v});
  else if(action==='loadStyle')Object.assign(v,data.styles[index].style);
  else if(action==='removeStyle'){if(!confirm('删除此样式？'))return;await run('style',{name:data.styles[index].name,remove:true});}
  else return;
  if(draft)renderEditor();
 }
 host.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]');if(!btn||btn.disabled)return;
  btn.disabled=true;click(btn).catch(fail).finally(()=>btn.disabled=false);
 });
 api.onStatisticsState?.(refresh);
 return {async open(){try{await run('state');if(draft)preview();}catch(e){fail(e);}}};
}
