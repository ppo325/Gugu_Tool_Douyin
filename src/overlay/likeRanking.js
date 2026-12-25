import {previewLayout,endLayoutPreview} from './layoutSync.js';
import {normalizeLikeRankingConfig,safeRankingAvatar,resolveLikeRankingTextStyle,LIKE_RANKING_TEXT_PARTS} from '../likeRanking/likeRankingConfig.js';
import {roundedTextOutline} from '../modules/danmaku/legacy/dist/renderer/assets/textOutline.js';
import {decorateEditor,editorAngle,isEditorLocked} from './editorAppearance.js';

const crown='<svg viewBox="0 0 90 65" aria-hidden="true"><path fill="#f3cf77" d="M18 53Q13 53 12 47L6 18Q5 12 11 15L29 28 40 8Q45 1 50 8L61 28 79 15Q85 12 84 18L78 47Q77 53 72 53Z"/></svg>';
const fallback='<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="20" r="11" fill="currentColor"/><path d="M9 53Q9 34 30 34T51 53" fill="currentColor"/></svg>';
const format=value=>BigInt(value).toLocaleString('en-US');
export function createLikeRankingView(host){
 host.classList.add('like-ranking-host');const board=document.createElement('div');board.className='like-ranking-board';const title=document.createElement('div');title.className='like-ranking-title';board.append(title);host.append(board);
 const outline=document.createElement('div');outline.className='like-ranking-outline';outline.innerHTML='<button type="button" class="like-ranking-resize browser-resize-handle" aria-label="点赞榜等比缩放"></button><button type="button" class="like-ranking-width browser-resize-handle" aria-label="点赞榜宽度"></button>';document.body.append(outline);
 decorateEditor(outline,{id:'like-ranking',label:'点赞榜 · 拖动移动 / 右侧宽度 / 右下缩放',rotationPivot:()=>({x:host.offsetLeft+host.offsetWidth/2,y:host.offsetTop})});
 let config=normalizeLikeRankingConfig(),options={enabled:false,canvasWidth:1280,zIndex:15},state={revision:-1,rows:[]},signature='',k=1,editing=false,drag,pendingLayout,disposed=false,raf=0,settleTimer,height=400;
 const records=new Map(),effectsSeen=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function textStyle(node,style){Object.assign(node.style,{fontFamily:style.fontFamily,fontSize:style.fontSize+'px',color:style.color,textShadow:roundedTextOutline(style.strokeWidth,style.strokeColor)});}
 function animation(record,node,frames,settings){
  const a=node.animate(frames,settings);record.animations.add(a);a.finished.then(()=>record.animations.delete(a),()=>record.animations.delete(a));return a;
 }
 function removeEffects(record){clearTimeout(record.effectTimer);for(const a of record.effects)a.cancel();record.effects.clear();record.effectsHost.replaceChildren();}
 function cancelRecord(record){for(const a of record.animations)a.cancel();record.animations.clear();removeEffects(record);record.tween=null;}
 function stopAnimation(){clearTimeout(settleTimer);cancelAnimationFrame(raf);raf=0;for(const record of records.values()){cancelRecord(record);record.shown=record.target;record.number.textContent=record.empty?'—':format(record.target);}}
 function updateOutline(){const r=host.getBoundingClientRect();Object.assign(outline.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});outline.hidden=!options.enabled;}
 function geometry(){k=Math.max(.01,innerWidth/(options.canvasWidth||1280))*config.layout.scale;Object.assign(host.style,{left:config.layout.x*100+'%',top:config.layout.y*100+'%',width:config.layout.width*k+'px',height:height*k+'px',transform:'rotate('+editorAngle('like-ranking')+'deg)',zIndex:String(options.zIndex)});Object.assign(board.style,{width:config.layout.width+'px',height:height+'px',transform:'scale('+k+')'});updateOutline();}
 function create(row,empty){
  const entry=document.createElement('div');entry.className='like-ranking-entry';entry.innerHTML='<div class="like-ranking-podium-body"></div><span class="like-ranking-ordinal"></span><div class="like-ranking-identity"><span class="like-ranking-crown">'+crown+'</span><span class="like-ranking-avatar">'+fallback+'</span><span class="like-ranking-nickname"></span></div><div class="like-ranking-score"><span class="like-ranking-number"></span><small>点赞</small></div><div class="like-ranking-effects"></div>';
  const record={entry,identity:entry.querySelector('.like-ranking-identity'),avatar:entry.querySelector('.like-ranking-avatar'),name:entry.querySelector('.like-ranking-nickname'),number:entry.querySelector('.like-ranking-number'),effectsHost:entry.querySelector('.like-ranking-effects'),animations:new Set(),effects:new Set(),empty,shown:BigInt(row.count),target:BigInt(row.count),x:0,y:0,tween:null};
  board.append(entry);return record;
 }
 function tick(now){raf=0;if(disposed||!options.enabled||document.hidden){stopAnimation();return;}let active=false;
  for(const r of records.values())if(r.tween){const t=Math.min(1,(now-r.tween.at)/550),p=BigInt(Math.round((1-(1-t)**3)*10000));r.shown=r.tween.from+(r.target-r.tween.from)*p/10000n;r.number.textContent=format(r.shown);if(t===1){r.shown=r.target;r.tween=null;r.number.textContent=format(r.target);}else active=true;}
  if(active)raf=requestAnimationFrame(tick);
 }
 function render(animate=false){
  if(disposed)return;host.hidden=!options.enabled;
  const width=config.layout.width,s=config.textStyle,font=s.fontSize,col=(width-30)/3,avatar=Math.min(config.spacing.avatarSize,col*.7),gap=config.spacing.identityGap;
  const styles=Object.fromEntries(LIKE_RANKING_TEXT_PARTS.map(part=>[part.key,resolveLikeRankingTextStyle(config,part.key)]));
  const titleHeight=Math.max(36,styles.title.fontSize*1.4),header=config.showTitle?titleHeight+22:0;
  const identityTop=avatar*.48,identityBottom=identityTop+avatar*1.1+gap+styles.podiumName.fontSize*1.4,bodyTop=identityBottom+14;
  const scoreHeight=styles.podiumCount.fontSize*1.3+styles.podiumUnit.fontSize*1.75;
  // The third podium is shorter. Reserve enough room in it for both rank and score.
  const podiumHeight=Math.max(config.spacing.podiumHeight,(scoreHeight+styles.podiumRank.fontSize*1.4+50)/.634),podiumBottom=bodyTop+podiumHeight;
  const rowHeight=Math.max(config.spacing.rowHeight,Math.max(styles.rowName.fontSize,styles.rowCount.fontSize,styles.rowRank.fontSize)*1.4+12),sectionTop=header+podiumBottom+config.spacing.sectionGap;
  const rows=(state.rows||[]).slice(0,config.displayCount).map(r=>({...r,empty:false}));
  while(rows.length<3)rows.push({id:'empty-'+rows.length,nickname:'虚位以待',count:'0',empty:true});
  height=sectionTop+Math.max(0,rows.length-3)*(rowHeight+config.spacing.rowGap)+10;
  board.style.setProperty('--ranking-font',s.fontFamily);board.style.setProperty('--ranking-color',s.color);board.style.setProperty('--ranking-podium-opacity',config.podiumOpacity/100);board.style.fontSize=font+'px';board.style.textShadow=roundedTextOutline(s.strokeWidth,s.strokeColor);title.textContent=config.title;title.hidden=!config.showTitle;title.style.height=titleHeight+'px';textStyle(title,styles.title);geometry();
  const keys=new Set(rows.map(row=>(row.empty?'p:':'u:')+row.id));
  for(const [key,r]of records)if(!keys.has(key)){cancelRecord(r);r.entry.remove();records.delete(key);}
  for(const [i,row]of rows.entries()){
   const key=(row.empty?'p:':'u:')+row.id,rank=i+1;let r=records.get(key),fresh=!r;if(!r){r=create(row,row.empty);records.set(key,r);}
   let previousX=r.x,previousY=r.y;
   if(r.move&&r.move.playState==='running'){const m=new DOMMatrix(getComputedStyle(r.entry).transform);previousX+=m.m41;previousY+=m.m42;r.move.cancel();}
   const x=rank<=3?({1:(width-col)/2,2:0,3:width-col})[rank]:15,y=rank<=3?header+({1:0,2:podiumHeight*.233,3:podiumHeight*.366})[rank]:sectionTop+(rank-4)*(rowHeight+config.spacing.rowGap);
   r.x=x;r.y=y;r.entry.className='like-ranking-entry '+(rank<=3?'podium p'+rank:'row')+(row.empty?' empty':'');r.entry.dataset.rankingUser=row.empty?'':row.id;r.entry.dataset.rank=rank;
   Object.assign(r.entry.style,{left:x+'px',top:y+'px',width:(rank<=3?col:width-30)+'px',height:(rank<=3?header+podiumBottom-y:rowHeight)+'px'});
   textStyle(r.name,styles[rank<=3?'podiumName':'rowName']);textStyle(r.number,styles[rank<=3?'podiumCount':'rowCount']);
   textStyle(r.entry.querySelector('.like-ranking-ordinal'),styles[rank<=3?'podiumRank':'rowRank']);
   textStyle(r.entry.querySelector('.like-ranking-score small'),styles.podiumUnit);
   r.entry.querySelector('.like-ranking-ordinal').textContent=String(rank).padStart(2,'0');r.entry.querySelector('.like-ranking-ordinal').style.top=rank<=3?bodyTop+11+'px':'';
   r.entry.querySelector('.like-ranking-podium-body').style.top=bodyTop+'px';
   Object.assign(r.identity.style,{top:rank<=3?identityTop+'px':'0',gap:gap+'px',left:rank<=3?'0':Math.max(60,25+styles.rowRank.fontSize*1.7)+'px'});const size=rank===1?avatar*1.1:avatar;r.avatar.style.width=r.avatar.style.height=size+'px';
   const crownNode=r.entry.querySelector('.like-ranking-crown');Object.assign(crownNode.style,{width:avatar*.78+'px',height:avatar*.59+'px',top:-avatar*.4+'px',left:'calc(50% - '+avatar*.39+'px)'});
   r.name.textContent=row.nickname||row.id;r.name.title=row.nickname||row.id;
   const avatarUrl=safeRankingAvatar(row.avatarUrl);if(r.avatarUrl!==avatarUrl){r.avatarUrl=avatarUrl;r.avatar.innerHTML=fallback;if(avatarUrl){const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.onerror=()=>img.remove();img.src=avatarUrl;r.avatar.append(img);}}
   const target=BigInt(row.count||'0');if(target!==r.target){r.target=target;if(animate&&options.enabled&&!document.hidden&&!reduced.matches&&!fresh)r.tween={from:r.shown,at:performance.now()};else{r.shown=target;r.tween=null;}}
   r.number.title=format(target);if(!r.tween)r.number.textContent=row.empty?'—':format(target);
   if(animate&&options.enabled&&!reduced.matches&&!document.hidden){
    if(!fresh&&(Math.abs(previousX-x)+Math.abs(previousY-y)>1))r.move=animation(r,r.entry,[{transform:`translate(${previousX-x}px,${previousY-y}px)`,opacity:.7},{transform:'translate(0,0)',opacity:1}],{duration:700,easing:'cubic-bezier(.2,.8,.2,1)'});
    else if(fresh&&!row.empty)animation(r,r.entry,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:400,easing:'ease-out'});
   }
  }
  if(!options.enabled)stopAnimation();else if([...records.values()].some(r=>r.tween)){
   if(!raf)raf=requestAnimationFrame(tick);clearTimeout(settleTimer);
   settleTimer=setTimeout(()=>{cancelAnimationFrame(raf);raf=0;for(const r of records.values())if(r.tween){r.tween=null;r.shown=r.target;r.number.textContent=format(r.target);}},700);
  }
 }
 function playEffects(effects){
  if(disposed||!options.enabled||document.hidden)return;
  for(const effect of Array.isArray(effects)?effects:[]){
   if(!effect?.id||effectsSeen.has(effect.id)||Math.abs(Date.now()-Number(effect.at))>2000)continue;effectsSeen.add(effect.id);if(effectsSeen.size>512)effectsSeen.delete(effectsSeen.values().next().value);
   const r=records.get('u:'+effect.userId);if(!r)continue;removeEffects(r);r.effectTimer=setTimeout(()=>removeEffects(r),1300);
   r.bounce?.cancel();r.numberBounce?.cancel();
   if(!reduced.matches){r.bounce=animation(r,r.identity,[{transform:'translateY(0) scale(1)'},{transform:'translateY(-10px) scale(1.04)',offset:.28},{transform:'translateY(2px) scale(.99)',offset:.65},{transform:'translateY(0) scale(1)'}],{duration:600,easing:'cubic-bezier(.22,.7,.25,1)'});r.numberBounce=animation(r,r.number,[{transform:'scale(1)'},{transform:'scale(1.13)',offset:.3},{transform:'scale(1)'}],{duration:600});}
   const plus=document.createElement('span');plus.className='like-ranking-plus';plus.textContent='+'+format(effect.delta||'1');r.effectsHost.append(plus);
   textStyle(plus,resolveLikeRankingTextStyle(config,'increment'));
   const a=plus.animate(reduced.matches?[{opacity:1},{opacity:0}]:[{opacity:0,transform:'translate(-5px,8px) scale(.65)'},{opacity:1,transform:'translate(0,-3px) scale(1.1)',offset:.2},{opacity:1,offset:.65},{opacity:0,transform:'translate(7px,-39px) scale(.95)'}],{duration:1000,easing:'cubic-bezier(.15,.6,.25,1)'});r.effects.add(a);a.finished.then(()=>{plus.remove();r.effects.delete(a)},()=>{plus.remove();r.effects.delete(a)});
   if(!reduced.matches)for(let i=0;i<3;i++){const h=document.createElement('span');h.className='like-ranking-heart';h.textContent='♥';h.style.color=['#ffb4b5','#ffe0a6','#e8bdce'][i];r.effectsHost.append(h);const dx=-15+Math.random()*66,dy=-40-Math.random()*35,rotate=-30+Math.random()*60;
    const a=h.animate([{opacity:0,transform:'translate(0,8px) scale(.3)'},{opacity:1,offset:.22},{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${rotate}deg) scale(.65)`}],{duration:1000,delay:i*65,easing:'cubic-bezier(.12,.5,.25,1)'});r.effects.add(a);a.finished.then(()=>{h.remove();r.effects.delete(a)},()=>{h.remove();r.effects.delete(a)});
   }
  }
 }
 async function saveLayout(previous){
  const entry={previous,next:{...config.layout}};pendingLayout=entry;const url=new URL('/control/like-ranking-layout',location.href),access=window['__OVERLAY_'+'TOKEN__']||new URLSearchParams(location.search).get('token');if(access)url.searchParams.set('token',access);
  try{const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry.next)});if(!response.ok)throw Error('点赞榜位置保存失败');outline.removeAttribute('data-error');}
  catch(error){if(pendingLayout===entry){config.layout=previous;pendingLayout=null;render();}outline.dataset.error='true';outline.title=error.message;}
  finally{endLayoutPreview('like-ranking-layout',entry.next);}
 }
 function cancel(){if(!drag)return;endLayoutPreview('like-ranking-layout',config.layout);const old=drag;drag=null;config.layout=old.layout;if(outline.hasPointerCapture(old.id))outline.releasePointerCapture(old.id);render();}
 outline.addEventListener('pointerdown',event=>{if(!editing||isEditorLocked('like-ranking')||event.button!==0||event.target.closest('.output-editor-lock,.output-editor-angle'))return;event.preventDefault();event.stopPropagation();drag={id:event.pointerId,x:event.clientX,y:event.clientY,layout:{...config.layout},kind:event.target.closest('.like-ranking-resize')?'scale':event.target.closest('.like-ranking-width')?'width':'move'};outline.setPointerCapture(event.pointerId);});
 outline.addEventListener('pointermove',event=>{if(drag?.id!==event.pointerId)return;const dx=event.clientX-drag.x,dy=event.clientY-drag.y,a=editorAngle('like-ranking')*Math.PI/180;
  if(drag.kind==='move'){config.layout.x=Math.max(-1,Math.min(1,drag.layout.x+dx/innerWidth));config.layout.y=Math.max(0,Math.min(1,drag.layout.y+dy/innerHeight));}
  else if(drag.kind==='width')config.layout.width=Math.max(240,Math.min(3840,drag.layout.width+(dx*Math.cos(a)+dy*Math.sin(a))/k));
  else config.layout.scale=Math.max(.1,Math.min(5,drag.layout.scale*(1+(dx*Math.cos(a)+dy*Math.sin(a))/(drag.layout.width*k))));render();previewLayout('like-ranking-layout',config.layout);
 });
 outline.addEventListener('pointerup',event=>{if(drag?.id!==event.pointerId)return;const previous=drag.layout;drag=null;if(outline.hasPointerCapture(event.pointerId))outline.releasePointerCapture(event.pointerId);void saveLayout(previous);});
 for(const type of ['lostpointercapture','pointercancel'])outline.addEventListener(type,cancel);
 const resized=()=>render(),angles=()=>geometry(),editor=event=>{editing=Boolean(event.detail.enabled??event.detail.editing??editing);if(!editing||isEditorLocked('like-ranking'))cancel();},escape=event=>{if(event.key==='Escape')cancel();},visibility=()=>{if(document.hidden)stopAnimation();};
 const listeners=[['resize',resized],['output-editor-angles-changed',angles],['output-editor-state',editor],['blur',cancel],['keydown',escape]];for(const [type,fn]of listeners)addEventListener(type,fn);document.addEventListener('visibilitychange',visibility);
 return {setConfig(value,next={}){
  const incoming=normalizeLikeRankingConfig(value),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(drag){if(equal(incoming.layout,drag.layout))incoming.layout={...config.layout};else cancel();}
  if(pendingLayout){if(equal(incoming.layout,pendingLayout.previous))incoming.layout={...pendingLayout.next};else pendingLayout=null;}
  const opts={...options,...next},key=JSON.stringify([incoming,opts]);if(key===signature)return;signature=key;config=incoming;options=opts;if(!options.enabled){cancel();stopAnimation();}render();
 },setState(value){if(disposed||!value||value.revision<state.revision)return;state=value;render(true);},playEffects,debug:()=>({raf,records:records.size,layout:{...config.layout}}),dispose(){if(disposed)return;cancel();stopAnimation();disposed=true;for(const [type,fn]of listeners)removeEventListener(type,fn);document.removeEventListener('visibilitychange',visibility);host.replaceChildren();outline.remove();records.clear();}};
}
