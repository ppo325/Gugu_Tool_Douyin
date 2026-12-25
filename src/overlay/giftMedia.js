import {previewLayout,endLayoutPreview} from '/overlay/layoutSync.js';
import { decorateEditor, isEditorLocked, editorAngle } from '/overlay/editorAppearance.js';
import {rotationBox,resizeRotatedBox} from '/shared/editorAngles.js';
import { mediaCanvas, mediaRect, setMediaLayout } from '/giftMedia/giftMediaLayout.js';
import { createGiftMediaBanner } from '/overlay/giftMediaBanner.js';
import { createMediaClock, createMediaSurface } from '/overlay/mediaPlayback.js';

export function createGiftMediaView({ events, withToken }) {
  const layer=document.createElement('div');layer.id='giftMediaLayer';layer.hidden=true;
  const editorLayer=document.createElement('div');editorLayer.className='gift-media-editor-layer';editorLayer.hidden=true;
  const hitLayer=document.createElement('div');hitLayer.className='gift-media-editor-hits';hitLayer.hidden=true;
  document.body.append(layer,hitLayer,editorLayer);
  const lockControls=document.createElement('details');
  lockControls.className='gift-media-lock-controls';lockControls.hidden=true;
  // Keep the desktop window drag handler from capturing pointer input on the list.
  lockControls.dataset.giftRegion='media-lock-controls';
  lockControls.innerHTML='<summary>媒体锁定</summary><div class="gift-media-lock-list"></div>';
  lockControls.addEventListener('dblclick',event=>event.stopPropagation());
  const lockList=lockControls.querySelector('.gift-media-lock-list');
  document.body.append(lockControls);
  const video=document.createElement('video');video.className='gift-media-video';video.muted=true;video.playsInline=true;video.preload='auto';layer.append(video);
  const mediaClock=createMediaClock(video);
  const status=document.createElement('p');status.className='gift-media-editor-status';status.hidden=true;status.setAttribute('role','status');document.body.append(status);
  const entries=new Map(),pendingLayouts=new Map(),layoutHistory=new Map();
  let config={},playback={},playingId='',editing=false,drag,raf,zIndex=10;
  let canvas=mediaCanvas(),viewportScale=1;
  const mediaUrl=path=>{const u=new URL(withToken('/media'));u.searchParams.set('path',path);return u.toString();};
  const mediaSurface=createMediaSurface(video,mediaUrl);
  const rules=()=>config.giftMedia?.rules||[];
  const getRule=id=>rules().find(rule=>rule.id===id);
  const locatedId=()=>getRule(config.giftMediaPreviewId)?.video?config.giftMediaPreviewId:'';
  const effectiveRule=rule=>pendingLayouts.has(rule.id)?{...rule,layout:pendingLayouts.get(rule.id)}:rule;
  const ruleLayout=rule=>rule?.layout;
  const sameLayout=(a,b)=>Boolean(a&&b&&['x','y','width','height'].every(key=>Math.abs(a[key]-b[key])<1e-8));
  const report=message=>{status.textContent=message||'';status.hidden=!message;};
  async function control(path,body){
    try{
      const response=await fetch(withToken('/control/'+path),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!response.ok)throw Error('操作未保存，请重试');
    }finally{endLayoutPreview(path,body);}
  }
  const banner=createGiftMediaBanner({parent:layer,editorParent:editorLayer,control,mediaUrl});

  function applyConfig(next, nextEditing, nextZIndex=zIndex){
    const nextRule=next.giftMedia?.rules?.find(rule=>rule.id===drag?.id);
    // Accept acknowledgments for our previous drag while a follow-up drag is in progress.
    if(drag){
      const previous=getRule(drag.id),size=mediaCanvas(next.windows?.stage);
      const known=sameLayout(ruleLayout(nextRule),ruleLayout(previous))||(layoutHistory.get(drag.id)||[]).some(value=>sameLayout(ruleLayout(nextRule),value));
      if(!nextEditing||(next.giftMediaPreviewId&&next.giftMediaPreviewId!==drag.id)||size.width!==canvas.width||size.height!==canvas.height||!nextRule||JSON.stringify(nextRule.video)!==JSON.stringify(previous?.video)||!known)cancelDrag(false);
    }
    for(const [id,history]of layoutHistory){
      const nextLayout=ruleLayout(next.giftMedia?.rules?.find(rule=>rule.id===id));
      const acknowledged=history.findLastIndex(value=>sameLayout(nextLayout,value));
      if(acknowledged>=0)history.splice(0,acknowledged+1);
      else if(!nextLayout||!sameLayout(nextLayout,ruleLayout(getRule(id))))history.length=0;
      if(history.length)pendingLayouts.set(id,history.at(-1));
      else{layoutHistory.delete(id);pendingLayouts.delete(id);}
    }
    config=next;editing=nextEditing;zIndex=nextZIndex;render();
  }
  events.addEventListener('gift-media',event=>{playback=JSON.parse(event.data)||{};render();});
  window.addEventListener('output-editor-locks-changed',()=>{
    if(drag&&isEditorLocked('gift-media:'+drag.id))cancelDrag();
    for(const [id,entry]of entries)updateLock(id,entry);
  });
  addEventListener('resize',()=>{cancelDrag(false);render();});

  function updateLock(id,entry){
    const locked=isEditorLocked('gift-media:'+id);
    entry.windowHit.hidden=entry.frame.hidden||!locked;
    entry.lockRow.hidden=entry.frame.hidden;
    entry.lockAction.textContent=locked?'解锁':'锁定';
  }

  function layout(element,rule,isFrame=false){
    const rect=mediaRect(rule,canvas);
    const angle=editorAngle('gift-media:'+rule.id),box=isFrame?rotationBox(rect,angle):rect;
    Object.assign(element.style,{left:`${rect.x/canvas.width*100}%`,top:`${rect.y/canvas.height*100}%`,width:`${box.width/canvas.width*100}%`,height:`${box.height/canvas.height*100}%`,transform:isFrame?'translate(-50%,-50%)':`translate(-50%,-50%) rotate(${angle}deg)`});
    return rect;
  }
  function layoutEntry(entry,rule){
    const rect=layout(entry.frame,rule,true);
    layout(entry.windowHit,rule,true);
    layout(entry.preview,rule);
    entry.metrics.textContent=`位置 ${Math.round(rect.x-rect.width/2)}, ${Math.round(rect.y-rect.height/2)} · 尺寸 ${Math.round(rect.width)} × ${Math.round(rect.height)}`;
  }
  function updateBanner(){
    const enabled=config.outputModules?.enabled?.['gift-media']===true;
    const locating=editing&&locatedId();
    banner.update({config:enabled?config:{},playback:locating?{}:playback,editing:editing&&!locating,canvas,viewportScale});
  }
  addEventListener('output-editor-angles-changed',()=>{
    if(playback.current?.rule.video){const current=rules().find(r=>r.id===playback.current.rule.id)||playback.current.rule;layout(video,effectiveRule({...current,video:playback.current.rule.video}));}
    for(const [id,entry]of entries){const rule=getRule(id);if(rule)layoutEntry(entry,drag?.id===id?{...rule,layout:drag.value}:effectiveRule(rule));}
    updateBanner();mediaSurface.update();
  });
  function createEntry(rule){
    const preview=document.createElement('video');preview.className='gift-media-video gift-media-preview';preview.muted=true;preview.volume=0;preview.playsInline=true;preview.preload='metadata';
    preview.addEventListener('loadedmetadata',()=>{preview.pause();if(Number.isFinite(preview.duration)&&preview.duration>0)preview.currentTime=Math.min(.1,preview.duration/4);});
    const frame=document.createElement('div');frame.className='gift-media-editor';
    const windowHit=document.createElement('div');windowHit.className='gift-media-window-hit';windowHit.hidden=true;
    frame.innerHTML='<button type="button" class="browser-resize-handle south-east" data-media-resize aria-label="等比调整媒体大小"></button>';
    decorateEditor(frame,{id:'gift-media:'+rule.id,label:rule.name||'礼物媒体'});
    const metrics=document.createElement('small');metrics.className='gift-media-metrics';frame.append(metrics);
    const frameLock=frame.querySelector('.output-editor-lock');
    const lockRow=document.createElement('button');lockRow.type='button';lockRow.dataset.giftMediaLock=rule.id;
    const lockName=document.createElement('span'),lockAction=document.createElement('strong');
    lockRow.append(lockName,lockAction);
    lockRow.addEventListener('click',()=>frameLock.click());
    lockList.append(lockRow);
    layer.append(preview);hitLayer.append(windowHit);editorLayer.append(frame);
    const entry={preview,frame,windowHit,metrics,lockRow,lockName,lockAction,source:''};entries.set(rule.id,entry);
    frame.addEventListener('pointerdown',event=>{
      if(!editing||isEditorLocked('gift-media:'+rule.id)||event.button!==0||event.target.closest('.output-editor-lock'))return;
      event.preventDefault();event.stopPropagation();
      const current=effectiveRule(getRule(rule.id)),rect=mediaRect(current,canvas);
      drag={id:rule.id,pointer:event.pointerId,x:event.clientX,y:event.clientY,rect,rule:current,value:current.layout,resize:Boolean(event.target.closest('[data-media-resize]')),moved:false};
      frame.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointermove',move);
    frame.addEventListener('pointerup',event=>{
      if(!drag||event.pointerId!==drag.pointer)return;
      const value=drag;drag=null;
      if(frame.hasPointerCapture(event.pointerId))frame.releasePointerCapture(event.pointerId);
      if(!value.moved)return;
      const history=layoutHistory.get(value.id)||[];history.push(value.value);layoutHistory.set(value.id,history);
      pendingLayouts.set(value.id,value.value);
      void control('gift-media-layout',{id:value.id,layout:value.value}).then(()=>report('')).catch(error=>{
        const history=layoutHistory.get(value.id)||[],index=history.indexOf(value.value);if(index>=0)history.splice(index,1);
        if(history.length)pendingLayouts.set(value.id,history.at(-1));else{layoutHistory.delete(value.id);pendingLayouts.delete(value.id);}
        report(error.message);render();
      });
    });
    frame.addEventListener('pointercancel',cancelDrag);frame.addEventListener('lostpointercapture',()=>{if(drag?.id===rule.id)cancelDrag();});
    return entry;
  }

  function render(){
    canvas=mediaCanvas(config.windows?.stage);
    viewportScale=Math.min(innerWidth/canvas.width,innerHeight/canvas.height);
    const geometry={left:(innerWidth-canvas.width*viewportScale)/2+'px',top:(innerHeight-canvas.height*viewportScale)/2+'px',width:canvas.width+'px',height:canvas.height+'px',transform:'scale('+viewportScale+')'};
    Object.assign(layer.style,geometry,{zIndex:String(zIndex)});
    Object.assign(editorLayer.style,geometry);
    Object.assign(hitLayer.style,geometry);
    const enabled=config.outputModules?.enabled?.['gift-media']===true;
    if(!enabled)playback={};
    const active=playback.current;
    const current=rules().find(rule=>rule.id===active?.rule.id)||active?.rule;
    layer.hidden=!enabled;
    editorLayer.hidden=hitLayer.hidden=!editing;
    layer.classList.toggle('is-media-editing',editing);
    updateBanner();
    video.hidden=!enabled||!active?.rule.video||editing;
    if(active?.id!==playingId){
      playingId=active?.id||'';mediaClock.stop();mediaClock.reset();video.style.opacity='0';
      mediaSurface.set(active?.rule.video||null);
    }
    if(active?.rule.video){
      const selected=effectiveRule({...current,video:active.rule.video});
      const value=setMediaLayout(selected,{},canvas);
      layout(video,{...selected,layout:value});video.style.zIndex=String((current.zIndex||0)*2);
    }
    for(const [id,entry]of entries)if(!rules().some(rule=>rule.id===id&&rule.video)){
      entry.preview.pause();entry.preview.removeAttribute('src');entry.preview.load();entry.preview.remove();entry.frame.remove();entry.windowHit.remove();entry.lockRow.remove();entries.delete(id);
    }
    const selectedId=locatedId();
    const visibleRules=editing?rules().filter(rule=>rule.video&&(!selectedId||rule.id===selectedId)):[];
    lockControls.hidden=visibleRules.length<2;
    if(lockControls.hidden)lockControls.open=false;
    for(const rule of visibleRules){
      const entry=entries.get(rule.id)||createEntry(rule),value=drag?.id===rule.id?{...rule,layout:drag.value}:effectiveRule(rule);
      const src=mediaUrl(rule.video.path);
      if(entry.source!==src){entry.source=src;entry.preview.src=src;entry.preview.load();}
      entry.preview.hidden=false;entry.frame.hidden=false;
      entry.frame.dataset.editorLabel=rule.name;
      entry.frame.querySelector('.output-editor-label').textContent=rule.name;
      entry.lockName.textContent=rule.name;
      entry.lockName.title=rule.name;
      layoutEntry(entry,value);
      entry.preview.style.zIndex=String((rule.zIndex||0)*2);entry.frame.style.zIndex=String((rule.zIndex||0)*2+1);
    }
    for(const [id,entry] of entries){
      if(!editing||(selectedId&&id!==selectedId)){
        entry.preview.hidden=true;entry.preview.pause();entry.frame.hidden=true;
        if(entry.source){entry.source='';entry.preview.removeAttribute('src');entry.preview.load();}
      }
      updateLock(id,entry);
    }
    mediaSurface.update();
    if(active?.rule.video&&!raf)raf=requestAnimationFrame(animate);
    if(!active?.rule.video&&raf){cancelAnimationFrame(raf);raf=null;}
  }

  function move(event){
    if(!drag||drag.pointer!==event.pointerId)return;
    if(isEditorLocked('gift-media:'+drag.id))return cancelDrag();
    const dx=(event.clientX-drag.x)/viewportScale,dy=(event.clientY-drag.y)/viewportScale;
    if(!drag.moved&&Math.hypot(dx,dy)<3)return;
    drag.moved=true;
    let patch;
    if(drag.resize){
      const next=resizeRotatedBox(drag.rect,editorAngle('gift-media:'+drag.id),dx,dy);
      patch={width:next.width/canvas.width,x:next.x/canvas.width,y:next.y/canvas.height};
    }else patch={x:(drag.rect.x+dx)/canvas.width,y:(drag.rect.y+dy)/canvas.height};
    drag.value=setMediaLayout(drag.rule,patch,canvas);
    layoutEntry(entries.get(drag.id),{...drag.rule,layout:drag.value});
    previewLayout('gift-media-layout',{id:drag.id,layout:drag.value});
  }
  function cancelDrag(redraw=true){
    const previous=drag;drag=null;
    if(previous)endLayoutPreview('gift-media-layout',{id:previous.id,layout:previous.value});
    const frame=entries.get(previous?.id)?.frame;
    if(previous&&frame?.hasPointerCapture(previous.pointer))frame.releasePointerCapture(previous.pointer);
    if(redraw)render();
  }
  addEventListener('blur',()=>cancelDrag());
  addEventListener('keydown',event=>{if(event.key==='Escape')cancelDrag();});

  function animate(){
    raf=null;const current=playback.current;if(!current?.rule.video)return;
    const elapsed=(Date.now()-current.startAt)/1000,duration=current.duration;
    if(elapsed>=duration){video.style.opacity='0';mediaClock.stop();mediaSurface.update();mediaSurface.stop();return;}
    const fadeIn=Math.min(current.rule.fadeIn,duration/2),fadeOut=Math.min(current.rule.fadeOut,duration/2);
    video.style.opacity=String(Math.max(0,Math.min(1,fadeIn?elapsed/fadeIn:1,fadeOut?(duration-elapsed)/fadeOut:1)));
    mediaClock.sync(elapsed,duration);mediaSurface.update();
    raf=requestAnimationFrame(animate);
  }
  return { update: applyConfig };
}
