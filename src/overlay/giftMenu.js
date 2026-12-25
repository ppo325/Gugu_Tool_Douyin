import {giftIconOverride} from '../shared/giftIconRules.js';
import {previewLayout,endLayoutPreview} from './layoutSync.js';
import {menuClock,MENU_COUNT_TRIGGERS,normalizeGiftMenuConfig} from '../giftMenu/giftMenuConfig.js';
import {roundedTextOutline} from '../modules/danmaku/legacy/dist/renderer/assets/textOutline.js';
import {decorateEditor,editorAngle,isEditorLocked} from './editorAppearance.js';

export function createGiftMenuView(host){
 host.classList.add('gift-menu-host');const surface=document.createElement('div');surface.className='gift-menu-surface';
 const outline=document.createElement('div');outline.className='gift-menu-outline';outline.innerHTML='<button type="button" class="gift-menu-resize browser-resize-handle" aria-label="礼物菜单等比缩放"></button><button type="button" class="gift-menu-width browser-resize-handle" aria-label="礼物菜单宽度"></button>';
 host.append(surface);document.body.append(outline);decorateEditor(outline,{id:'gift-menu',label:'礼物菜单 · 拖动移动 / 右侧宽度 / 右下缩放',rotationPivot:()=>({x:host.offsetLeft+host.offsetWidth/2,y:host.offsetTop})});
 let config=normalizeGiftMenuConfig(),options={enabled:false,canvasWidth:1280},state={revision:-1,rows:[]},editing=false,drag,pendingLayout,disposed=false,k=1,signature='';
 const clock=menuClock();
 const rows=new Map(),particles=new Set(),popups=new Set(),seen=new Set();
 const triggerRows=Object.fromEntries(Object.keys(MENU_COUNT_TRIGGERS).map(key=>[key,Symbol(key)]));
 function clearPopups(id){for(const item of [...popups])if(!id||item.ruleId===id){clearTimeout(item.timer);item.animation.cancel();item.node.remove();popups.delete(item);}}
 function senderPopup(record,effect){
  if(!effect.sender)return;
  while(popups.size>=16){const item=popups.values().next().value;item.animation.cancel();item.node.remove();popups.delete(item);}
  let hash=2166136261;for(const ch of effect.id)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
  let slot=hash%7;if(slot===record.lastPopupSlot)slot=(slot+1+(hash>>>5)%6)%7;record.lastPopupSlot=slot;
  const node=document.createElement('span');node.className='gift-menu-sender';node.dataset.popupSlot=String(slot);
  const avatar=document.createElement('span');avatar.className='gift-menu-sender-avatar';avatar.textContent='👤';
  if(effect.sender.avatarUrl&&/^(https?:|data:image\/(?:png|webp|jpeg|gif);base64,|\/)/i.test(effect.sender.avatarUrl)){const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=effect.sender.avatarUrl;avatar.append(img);}
  const name=document.createElement('span');name.className='gift-menu-sender-name';name.textContent=effect.sender.nickname||'神秘观众';
  const delta=document.createElement('b');delta.textContent=effect.animationOnly?'×'+effect.quantity:'+'+(effect.delta||'1');node.append(avatar,name,delta);
  const size=Math.max(12,Math.min(28,22*k));Object.assign(node.style,{left:'calc(100% + '+(12+(hash>>>8)%22)*k+'px)',top:'calc(50% + '+((slot-3)*12*k)+'px)',fontSize:size+'px',gap:6*k+'px',padding:5*k+'px '+9*k+'px',maxWidth:260*k+'px'});avatar.style.width=avatar.style.height=30*k+'px';record.row.append(node);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animation=node.animate(reduced?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}]:[{opacity:0,transform:'translate(-8px, -35%) scale(.85)'},{opacity:1,transform:'translate(0, -50%) scale(1)',offset:.16},{opacity:1,transform:'translate(3px, -55%) scale(1)',offset:.72},{opacity:0,transform:'translate(10px, -90%) scale(.96)'}],{duration:1550,easing:'ease-out',fill:'both'});
  const item={ruleId:record.ruleId,node,animation};popups.add(item);const remove=()=>{clearTimeout(item.timer);node.remove();popups.delete(item);};item.timer=setTimeout(remove,1650);animation.finished.then(remove,remove);
 }
 function clearRow(record){for(const animation of record.animations)animation.cancel();record.animations=[];for(const item of [...particles])if(item.ruleId===record.ruleId){item.animation.cancel();item.node.remove();particles.delete(item);}}
 function updateOutline(){const rect=host.getBoundingClientRect();Object.assign(outline.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',zIndex:'10001'});outline.hidden=!options.enabled;}
 function setGeometry(){k=Math.max(.01,innerWidth/(options.canvasWidth||1280))*config.layout.scale;Object.assign(host.style,{left:config.layout.x*100+'%',top:config.layout.y*100+'%',width:config.layout.width*k+'px',transform:'rotate('+editorAngle('gift-menu')+'deg)',zIndex:String(options.zIndex||15)});surface.style.padding=config.spacing.padding*k+'px';surface.style.gap=config.spacing.rowGap*k+'px';updateOutline();}
 function render(){
  setGeometry();host.hidden=!options.enabled;
  const indexed=new Map(config.rules.map(r=>[r.id,r]));
  for(const [key,label] of Object.entries(MENU_COUNT_TRIGGERS)){
   const gift=config[key];
   if(gift)indexed.set('@'+key,{
    id:triggerRows[key], trigger:key, giftId:gift.id, giftName:gift.name,
    giftIcon:gift.icon||config.rules.find(rule=>rule.giftId===gift.id)?.giftIcon,
    actionText:gift.displayText||label
   });
  }
  const displayRules=config.order.map(key=>indexed.get(key)),active=new Set(displayRules.map(r=>r.id));
  for(const [id,record] of rows)if(!active.has(id)){clearRow(record);clearPopups(id);record.row.remove();rows.delete(id);}
  for(const [index,rule] of displayRules.entries()){
   const isTrigger=Boolean(rule.trigger);
   let record=rows.get(rule.id);if(!record){const row=document.createElement('div');row.className='gift-menu-row';if(isTrigger){row.dataset.menuCountTrigger=rule.trigger;if(rule.trigger==='clearGift')row.dataset.menuClearTrigger='';}else row.dataset.menuRow=rule.id;const icon=document.createElement('span');icon.className='gift-menu-icon';icon.textContent='🎁';const action=document.createElement('span');action.className='gift-menu-action';const count=document.createElement('span');count.className='gift-menu-count';count.dataset.menuCount='';const glow=document.createElement('i');glow.className='gift-menu-glow';const timer=document.createElement('span');timer.className='gift-menu-time';timer.hidden=true;row.append(icon,action,count,timer,glow);record={row,icon,action,count,timer,glow,ruleId:rule.id,animations:[]};rows.set(rule.id,record);}
   const {row,icon,action,count}=record,style=rule.style||config.textStyle;
   if(surface.children[index]!==row)surface.insertBefore(row,surface.children[index]||null);
   count.hidden=isTrigger||!rule.countEnabled;
   record.timed=rule.timerEnabled===true;
   const replacement = giftIconOverride(options.iconRules, rule.giftId, rule.giftName);
   const iconUrl = replacement?.image || rule.giftIcon;
   const iconSize = config.spacing.iconSize * k * (replacement?.scale || 1);
   row.style.setProperty('--menu-color',style.color);row.style.gridTemplateColumns=iconSize+'px minmax(0,1fr)';row.style.setProperty('--menu-slot',style.fontSize*k*2.5+'px');row.style.columnGap=config.spacing.iconTextGap*k+'px';
   icon.style.width=icon.style.height=iconSize+'px';
   if(record.iconUrl!==iconUrl){record.iconUrl=iconUrl;icon.replaceChildren(document.createTextNode('🎁'));if(iconUrl){const image=document.createElement('img');image.alt=rule.giftName;image.referrerPolicy='no-referrer';image.onerror=()=>{if(record.iconUrl===iconUrl)icon.replaceChildren(document.createTextNode('🎁'));};image.src=iconUrl;icon.replaceChildren(image);}}
   action.textContent=rule.actionText;const outlineText=roundedTextOutline(style.strokeWidth*k,style.strokeColor);
   for(const element of [action,count,record.timer])Object.assign(element.style,{fontFamily:style.fontFamily,fontSize:style.fontSize*k+'px',color:style.color,textShadow:outlineText});
  }
  updateRows();
 }
 function updateRows(){
  if(!options.enabled){clock.reset();return;}
  const timers=[];
  for(const {id,count,timerEnd} of state.rows){
   const record=rows.get(id);if(!record)continue;
   if(record.value!==count){
    record.value=count;record.count.textContent='×'+count;record.count.title='待完成 '+count+' 次';
   }
   if(record.timed&&timerEnd)timers.push({element:record.timer,end:timerEnd});
  }
  clock.show(timers);
 }
 function setState(value){if(!value||value.revision<state.revision)return;state=value;updateRows();}
 function playEffect(effect){
  if(disposed||!options.enabled||!effect||seen.has(effect.id)||Math.abs(Date.now()-effect.at)>1800)return;seen.add(effect.id);if(seen.size>512)seen.delete(seen.values().next().value);
  const record=rows.get(effect.ruleId);if(!record)return;clearRow(record);
  const animate=(element,keyframes,settings)=>{const animation=element.animate(keyframes,settings);record.animations.push(animation);animation.finished.then(()=>{record.animations=record.animations.filter(a=>a!==animation);},()=>{});return animation;};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(effect.kind==='gift')senderPopup(record,effect);
   animate(record.glow,[{opacity:0},{opacity:.42},{opacity:0}],{duration:520});
   return;
  }
  if(!record.count.hidden)animate(record.count,[{transform:'scale(1)'},{transform:'scale(1.23)',opacity:effect.kind==='gift'?1:.5},{transform:'scale(1)',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'});
  if(effect.kind!=='gift')return;senderPopup(record,effect);
  const now=Date.now(),intensity=Math.min(1,(now-(record.lastAt||0)<500?(record.strength||.45)+.15:.45)+Math.log2(Number(effect.delta)||1)/8),duration=700;record.lastAt=now;record.strength=intensity;
  animate(record.icon,[{transform:'scale(1) rotate(0)'},{transform:'scale(1.14) rotate(-4deg)'},{transform:'scale(1.06) rotate(3deg)'},{transform:'scale(1) rotate(0)'}],{duration:420,easing:'ease-out'});
  animate(record.row,[{transform:'translate(0,0)'},{transform:`translate(${-3*intensity}px,${intensity}px)`},{transform:`translate(${3*intensity}px,${-intensity}px)`},{transform:`translate(${-intensity}px,${intensity}px)`},{transform:'translate(0,0)'}],{duration:380,easing:'ease-out'});
  animate(record.glow,[{opacity:0,transform:'scale(.96)'},{opacity:.75,offset:.15,transform:'scale(1.02)'},{opacity:0,transform:'scale(1.05)'}],{duration,easing:'ease-out'});
  const number=Math.min(24,Math.round(12+12*intensity),96-particles.size);
  for(let i=0;i<number;i++){
   const node=document.createElement('i');node.className='gift-menu-particle';const angle=Math.random()*Math.PI*2,distance=(20+Math.random()*65)*k;Object.assign(node.style,{left:(10+Math.random()*75)+'%',top:(25+Math.random()*50)+'%',background:record.row.style.getPropertyValue('--menu-color')});record.row.append(node);
   const animation=node.animate([{opacity:0,transform:'translate(0,0) scale(.3)'},{opacity:1,offset:.15},{opacity:0,transform:`translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px) rotate(${Math.random()*220}deg) scale(0)`}],{duration:duration+Math.random()*160,easing:'cubic-bezier(.1,.5,.3,1)'});
   const item={ruleId:effect.ruleId,node,animation};particles.add(item);const remove=()=>{node.remove();particles.delete(item);};animation.finished.then(remove,remove);
  }
 }
 async function saveLayout(previous){
  const entry={previous,next:{...config.layout}};pendingLayout=entry;
  const url=new URL('/control/gift-menu-layout',location.href),access=window['__OVERLAY_'+'TOKEN__']||new URLSearchParams(location.search).get('token');if(access)url.searchParams.set('token',access);
  try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry.next)});if(!response.ok)throw Error('菜单位置保存失败');outline.removeAttribute('data-error');}
  catch(error){if(pendingLayout===entry){config.layout=entry.previous;pendingLayout=null;render();}outline.dataset.error='true';outline.title=error.message;}
  finally{endLayoutPreview('gift-menu-layout',entry.next);}
 }
 outline.addEventListener('pointerdown',event=>{if(!editing||isEditorLocked('gift-menu')||event.button!==0||event.target.closest('.output-editor-lock,.output-editor-angle'))return;event.preventDefault();event.stopPropagation();drag={id:event.pointerId,x:event.clientX,y:event.clientY,layout:{...config.layout},kind:event.target.closest('.gift-menu-resize')?'scale':event.target.closest('.gift-menu-width')?'width':'move'};outline.setPointerCapture(event.pointerId);});
 outline.addEventListener('pointermove',event=>{if(drag?.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y,r=editorAngle('gift-menu')*Math.PI/180;
  if(drag.kind==='move'){config.layout.x=Math.max(-1,Math.min(1,drag.layout.x+dx/innerWidth));config.layout.y=Math.max(0,Math.min(1,drag.layout.y+dy/innerHeight));}
  else if(drag.kind==='width')config.layout.width=Math.max(160,Math.min(3840,drag.layout.width+(dx*Math.cos(r)+dy*Math.sin(r))/k));
  else config.layout.scale=Math.max(.1,Math.min(5,drag.layout.scale*(1+(dx*Math.cos(r)+dy*Math.sin(r))/(drag.layout.width*k))));render();previewLayout('gift-menu-layout',config.layout);
 });
 function cancel(){if(!drag)return;endLayoutPreview('gift-menu-layout',config.layout);const old=drag;drag=null;config.layout=old.layout;if(outline.hasPointerCapture(old.id))outline.releasePointerCapture(old.id);render();}
 outline.addEventListener('pointerup',event=>{if(drag?.id!==event.pointerId)return;const previous=drag.layout;drag=null;if(outline.hasPointerCapture(event.pointerId))outline.releasePointerCapture(event.pointerId);void saveLayout(previous);});
 outline.addEventListener('lostpointercapture',cancel);outline.addEventListener('pointercancel',cancel);
 const resize=()=>render(),angleChanged=()=>setGeometry(),editorChanged=event=>{editing=Boolean(event.detail.enabled??event.detail.editing??editing);if(!editing||isEditorLocked('gift-menu'))cancel();},escape=event=>{if(event.key==='Escape')cancel();};
 addEventListener('resize',resize);addEventListener('output-editor-angles-changed',angleChanged);addEventListener('output-editor-state',editorChanged);addEventListener('blur',cancel);addEventListener('keydown',escape);
 const observer=new ResizeObserver(updateOutline);observer.observe(surface);
 return {setConfig(value,next={}){
  const incoming=normalizeGiftMenuConfig(value),sameLayout=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(drag){if(sameLayout(incoming.layout,drag.layout))incoming.layout={...config.layout};else cancel();}
  if(pendingLayout){if(sameLayout(incoming.layout,pendingLayout.previous))incoming.layout={...pendingLayout.next};else pendingLayout=null;}
  const nextOptions={...options,...next},key=JSON.stringify([incoming,nextOptions]);if(key===signature)return;signature=key;config=incoming;options=nextOptions;
  if(!options.enabled){clearPopups();cancel();for(const record of rows.values())clearRow(record);}render();
 },setState,playEffect,dispose(){disposed=true;clock.reset();clearPopups();cancel();observer.disconnect();for(const record of rows.values())clearRow(record);for(const [type,listener] of [['resize',resize],['output-editor-angles-changed',angleChanged],['output-editor-state',editorChanged],['blur',cancel],['keydown',escape]])removeEventListener(type,listener);host.replaceChildren();outline.remove();}};
}
