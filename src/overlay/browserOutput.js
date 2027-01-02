import {createLayoutSync,previewLayout,endLayoutPreview} from '/overlay/layoutSync.js';
import { createGiftMediaView } from '/overlay/giftMedia.js';
import {createGiftFlightRegion} from '/overlay/giftFlightRegion.js';
import {createLikeRankingView} from '/overlay/likeRanking.js';
import {createGiftMenuView} from '/overlay/giftMenu.js';
import {createStatisticsView} from '/overlay/statistics.js';
import {createGiftQueueView} from '/overlay/giftQueue.js';
import {createAchievementOutput} from '/overlay/achievementOutput.js';
import { normalizeDanmakuRect } from "/shared/danmaku-rect-bounds.js";
import { createVotePrisonView } from "/overlay/vote-prison.js";
import { createOvertimeView } from "/overlay/overtime.js";
import { decorateEditor, isEditorLocked, editorAngle } from "/overlay/editorAppearance.js";
import {rotateTargetPoints,rotationBox,moveRotatedTargetPoint} from '/shared/editorAngles.js';

const danmakuRoot = document.querySelector("#root");
const danmakuMoveOutline = document.querySelector("#danmakuMoveOutline");
const targetEditor = document.querySelector("#targetEditor");
const targetPolygon = targetEditor.querySelector("polygon");
const targetHandles = document.querySelector("#targetHandles");
const votePrisonHost = document.querySelector("#votePrisonHost");
const votePrisonOutline = document.querySelector("#votePrisonOutline");
const voteView = createVotePrisonView(votePrisonHost);
const overtimeHost = document.querySelector("#overtimeHost");
const overtimeOutline = document.querySelector("#overtimeOutline");
const overtimeTimeOutline = document.querySelector('#overtimeTimeOutline');
const overtimeView = createOvertimeView(overtimeHost);
const giftMenuView=createGiftMenuView(document.querySelector('#giftMenuHost'));
const statisticsView=createStatisticsView(document.querySelector('#statisticsHost'),withToken);
const giftQueueView=createGiftQueueView(document.querySelector('#giftQueueHost'));
const likeRankingView=createLikeRankingView(document.querySelector('#likeRankingHost'));
const saveGiftRegion=async data=>{const response=await fetch(withToken('/control/gift-flight-region'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!response.ok)throw Error('区域保存失败：'+response.status);};
const overtimeRegion=createGiftFlightRegion({module:'overtime',label:'加班机礼物展示区域',save:saveGiftRegion});
const queueRegion=createGiftFlightRegion({module:'gift-queue',label:'礼物排队展示区域',save:saveGiftRegion});
const prisonRegion=createGiftFlightRegion({module:'vote-prison',label:'监狱礼物展示区域',save:saveGiftRegion});
let overtimeTimeLayout = { x: .5, y: .55, scale: 1 }, overtimeTimeDrag, overtimeTimePending;
let overtimeLayout = { position: { x: .5, y: .25 }, scale: 1 };
let overtimeDrag;
let votePosition = { x:.5, y:.5 };
let voteAreaScale = 1;
let voteDrag;
let guardEnabled=false;
let guardLayout={guardX:.75,guardY:.65,guardScale:1,guardHitX:.5,guardHitY:.35},guardDrag;
const guardEditor=document.createElement('div');guardEditor.id='prisonGuardEditor';
guardEditor.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:10000';
guardEditor.innerHTML='<div data-guard="move" style="position:absolute;border:2px dashed #ffcc75;width:160px;height:220px;transform:translate(-50%,-75%);pointer-events:auto;touch-action:none;cursor:move;color:#ffcc75;font:14px sans-serif">狱警位置<button data-guard="scale" style="position:absolute;right:-10px;bottom:-10px;cursor:nwse-resize;touch-action:none" aria-label="狱警大小">↔</button></div><button data-guard="hit" style="position:absolute;transform:translate(-50%,-50%);pointer-events:auto;touch-action:none;cursor:crosshair;border:2px solid #ffcc75;border-radius:50%;background:#251c1399;color:#ffcc75;width:36px;height:36px" aria-label="狱警敲击落点">＋</button>';
document.body.append(guardEditor);
guardEditor.addEventListener('pointerdown',event=>{
 if(!editMode||isEditorLocked('prison-guard')||event.button!==0||!event.target.dataset.guard)return;
 event.preventDefault();event.stopPropagation();guardDrag={pointerId:event.pointerId,kind:event.target.dataset.guard,x:event.clientX,y:event.clientY,layout:{...guardLayout}};guardEditor.setPointerCapture(event.pointerId);
});
guardEditor.addEventListener('pointermove',event=>{
 if(guardDrag?.pointerId!==event.pointerId)return;const d=guardDrag;
 if(d.kind==='scale')guardLayout.guardScale=Math.max(.25,Math.min(3,d.layout.guardScale+(event.clientX-d.x+event.clientY-d.y)/250));
 else {const x=d.kind==='hit'?'guardHitX':'guardX',y=d.kind==='hit'?'guardHitY':'guardY';guardLayout[x]=Math.max(0,Math.min(1,d.layout[x]+(event.clientX-d.x)/innerWidth));guardLayout[y]=Math.max(0,Math.min(1,d.layout[y]+(event.clientY-d.y)/innerHeight));}
 renderGuardEditor();renderSawEditor();
 previewLayout('prison-guard-layout',guardLayout);
});
function cancelGuardDrag(){if(!guardDrag)return;endLayoutPreview('prison-guard-layout',guardLayout);const pointerId=guardDrag.pointerId;guardLayout=guardDrag.layout;guardDrag=undefined;if(guardEditor.hasPointerCapture(pointerId))guardEditor.releasePointerCapture(pointerId);renderGuardEditor();renderSawEditor();}
guardEditor.addEventListener('lostpointercapture',cancelGuardDrag);addEventListener('blur',cancelGuardDrag);addEventListener('keydown',event=>{if(event.key==='Escape')cancelGuardDrag();});
function renderGuardEditor(){
 guardEditor.hidden=!editMode||votePrisonHost.hidden||!guardEnabled;
 const move=guardEditor.querySelector('[data-guard="move"]'),hit=guardEditor.querySelector('[data-guard="hit"]');
 Object.assign(move.style,{left:guardLayout.guardX*100+'%',top:guardLayout.guardY*100+'%',width:160*guardLayout.guardScale+'px',height:220*guardLayout.guardScale+'px'});
 Object.assign(hit.style,{left:guardLayout.guardHitX*100+'%',top:guardLayout.guardHitY*100+'%'});
 move.style.transform=`translate(-50%,-75%) rotate(${editorAngle('prison-guard')}deg)`;move.style.transformOrigin='50% 75%';
 voteView.setGuardEditing?.(!guardEditor.hidden,guardLayout);
}
let sawEnabled=false;
let sawLayout={sawX:.52,sawY:.54,sawScale:1},sawDrag;
const sawEditor=document.createElement('div');sawEditor.id='prisonSawEditor';
sawEditor.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:10000';
sawEditor.innerHTML='<div data-saw="move" style="position:absolute;border:2px dashed #ffcc75;width:110px;height:65px;transform:translate(-50%,-50%);pointer-events:auto;touch-action:none;cursor:move;color:#ffcc75;font:14px sans-serif">锯子位置<button data-saw="scale" style="position:absolute;right:-10px;bottom:-10px;cursor:nwse-resize;touch-action:none" aria-label="锯子大小">↔</button></div>';
document.body.append(sawEditor);
sawEditor.addEventListener('pointerdown',event=>{
 if(!editMode||isEditorLocked('prison-saw')||event.button!==0||!event.target.dataset.saw)return;
 event.preventDefault();event.stopPropagation();sawDrag={pointerId:event.pointerId,kind:event.target.dataset.saw,x:event.clientX,y:event.clientY,layout:{...sawLayout}};sawEditor.setPointerCapture(event.pointerId);
});
sawEditor.addEventListener('pointermove',event=>{
 if(sawDrag?.pointerId!==event.pointerId)return;const d=sawDrag;
 if(d.kind==='scale')sawLayout.sawScale=Math.max(.25,Math.min(20,d.layout.sawScale+(event.clientX-d.x+event.clientY-d.y)/250));
 else {const x='sawX',y='sawY';sawLayout[x]=Math.max(0,Math.min(1,d.layout[x]+(event.clientX-d.x)/innerWidth));sawLayout[y]=Math.max(0,Math.min(1,d.layout[y]+(event.clientY-d.y)/innerHeight));}
 renderSawEditor();
 previewLayout('prison-saw-layout',sawLayout);
});
function cancelSawDrag(){if(!sawDrag)return;endLayoutPreview('prison-saw-layout',sawLayout);const pointerId=sawDrag.pointerId;sawLayout=sawDrag.layout;sawDrag=undefined;if(sawEditor.hasPointerCapture(pointerId))sawEditor.releasePointerCapture(pointerId);renderSawEditor();}
sawEditor.addEventListener('lostpointercapture',cancelSawDrag);addEventListener('blur',cancelSawDrag);addEventListener('keydown',event=>{if(event.key==='Escape')cancelSawDrag();});
function renderSawEditor(){
 sawEditor.hidden=!editMode||votePrisonHost.hidden||!sawEnabled;
 if(sawEditor.hidden&&sawDrag)cancelSawDrag();
 const move=sawEditor.querySelector('[data-saw="move"]');
 const width=Math.min(110*sawLayout.sawScale,innerWidth-32),height=Math.min(65*sawLayout.sawScale,innerHeight-32);
 const x=Math.max(width/2+16,Math.min(innerWidth-width/2-16,sawLayout.sawX*innerWidth));
 const y=Math.max(height/2+16,Math.min(innerHeight-height/2-16,sawLayout.sawY*innerHeight));
 Object.assign(move.style,{left:x/innerWidth*100+'%',top:y/innerHeight*100+'%',width:width+'px',height:height+'px'});
 move.style.transform=`translate(-50%,-50%) rotate(${editorAngle('prison-saw')}deg)`;
 voteView.setSawEditing?.(!sawEditor.hidden,sawLayout);
}
const resizeHandles = [...danmakuMoveOutline.querySelectorAll(".browser-resize-handle")];
let state = {};
let stageSize = { width: 1280, height: 720 };
let stageDanmakuRect = {};
let danmakuRect = normalizeRectangle();
let hasDanmakuRect = false;
let targetPoints = [];
let editMode = false;
let danmakuDrag;
let danmakuResize;
let targetDrag;
let targetHandleDrag;
const targetCaption = document.createElement('div');
targetCaption.id = 'targetCaption';
targetCaption.className = 'output-editor-caption';
document.body.append(targetCaption);
decorateEditor(danmakuMoveOutline, { id: 'danmaku', label: '弹幕姬' });
decorateEditor(targetCaption, { id: 'zazale', label: '砸砸乐', rotationPivot:()=>targetPoints.reduce((center,p)=>({x:center.x+p.x*innerWidth/targetPoints.length,y:center.y+p.y*innerHeight/targetPoints.length}),{x:0,y:0}) });
decorateEditor(votePrisonOutline, { id: 'vote-prison', label: '投票监禁' });
decorateEditor(overtimeTimeOutline, { id: 'overtime-time', label: '加班机倒计时 · 两侧调整宽度 / 右下等比缩放', rotate: false });
decorateEditor(overtimeOutline, { id: 'overtime', label: '加班机', rotationPivot:()=>({x:overtimeLayout.position.x*innerWidth,y:overtimeLayout.position.y*innerHeight}) });
decorateEditor(guardEditor.querySelector('[data-guard="move"]'), { id: 'prison-guard', label: '狱警', rotationPivot:()=>({x:guardLayout.guardX*innerWidth,y:guardLayout.guardY*innerHeight}) });
decorateEditor(sawEditor.querySelector('[data-saw="move"]'), { id: 'prison-saw', label: '锯子' });
for (const element of [targetEditor, targetHandles]) element.dataset.editorId = 'zazale';
guardEditor.querySelector('[data-guard="hit"]').dataset.editorId = 'prison-guard';
addEventListener('output-editor-locks-changed', () => {
  if (isEditorLocked('danmaku')) cancelDanmakuDrag();
  if (isEditorLocked('zazale')) cancelTargetDrag();
  if (isEditorLocked('vote-prison')) cancelVoteDrag();
  if (isEditorLocked('overtime')) cancelOvertimeDrag();
  if (isEditorLocked('prison-guard')) cancelGuardDrag();
  if (isEditorLocked('prison-saw')) cancelSawDrag();
});
const nativeOutput = new URLSearchParams(location.search).get('nativeOutput')==='1';
const isDesktopOutput = new URLSearchParams(location.search).get("desktop") === "1";
let windowDragPointer;
document.body.classList.toggle("is-desktop-output", isDesktopOutput && !nativeOutput);
const accessToken = window.__OVERLAY_TOKEN__ || new URLSearchParams(location.search).get("token") || "";
const outputRole = window.__OUTPUT_ROLE__;
addEventListener('output-editor-angles-changed',()=>{
  danmakuRoot.style.transform=`rotate(${editorAngle('danmaku')}deg)`;
  applyDanmakuRect();
  overtimeView.setAngle(editorAngle('overtime'));
  voteView.setAngles({vote:editorAngle('vote-prison'),saw:editorAngle('prison-saw'),guard:editorAngle('prison-guard')});
  renderOvertimeOutline();renderVoteOutline();renderTargetEditor();renderGuardEditor();renderSawEditor();
});

const events = new (window.__OVERLAY_EVENT_SOURCE__ || EventSource)(withToken("/events"));
const achievementOutput = createAchievementOutput({events, withToken, saveLayout:payload => postControl('/control/achievement-layout', payload)});
let giftMediaView;
let contentReady = false;
addEventListener('pagehide', () => events.close(), { once: true });
let savedOutputState={},lastConfigFrame;
const layoutSync=createLayoutSync(events,()=>applyOutputState(layoutSync.apply(savedOutputState)));
events.addEventListener('config',event=>{
  if(event.data===lastConfigFrame&&editMode===Boolean(savedOutputState.outputEditMode))return;
  savedOutputState=JSON.parse(event.data);
  applyOutputState(layoutSync.apply(savedOutputState));
  lastConfigFrame=event.data;
});
events.addEventListener('open',()=>{lastConfigFrame=undefined;});
events.addEventListener("prison", event => {const next=JSON.parse(event.data);next.config=layoutSync.apply({votePrison:next.config}).votePrison;guardEnabled=next.enabled!==false&&next.config?.guardEnabled===true;if(!guardEnabled)cancelGuardDrag();sawEnabled=next.enabled!==false&&next.config?.rescueLikesEnabled!==false;if(!sawEnabled)cancelSawDrag();if(!voteDrag){voteAreaScale=next.config?.voteAreaScale??1;voteView.setScale(voteAreaScale);}voteView.render(next);renderVoteOutline();if(!sawDrag)for(const key of Object.keys(sawLayout))sawLayout[key]=next.config?.[key]??sawLayout[key];if(!guardDrag)for(const key of Object.keys(guardLayout))guardLayout[key]=next.config?.[key]??guardLayout[key];renderGuardEditor();renderSawEditor();});
events.addEventListener('like-ranking',event=>likeRankingView.setState(JSON.parse(event.data)));
events.addEventListener('like-ranking-effects',event=>likeRankingView.playEffects(JSON.parse(event.data)));
events.addEventListener('gift-menu',event=>giftMenuView.setState(JSON.parse(event.data)));
events.addEventListener('gift-menu-effect',event=>giftMenuView.playEffect(JSON.parse(event.data)));
events.addEventListener('statistics',event=>statisticsView.update(JSON.parse(event.data)));
events.addEventListener('gift-queue',event=>giftQueueView.setState(JSON.parse(event.data)));
events.addEventListener("overtime", event => overtimeView.render(JSON.parse(event.data)));

overtimeHost.addEventListener("overtime-layout", renderOvertimeOutline);
function resizeOvertimeWidth(startWidth, scale, side, dx, dy, angle = 0) {
  const radians = angle * Math.PI / 180, c = Math.cos(radians), s = Math.sin(radians);
  const direction = side === 'west' ? -1 : 1;
  const width = Math.max(160, Math.min(3840, startWidth + direction * (dx * c + dy * s) / scale));
  const shift = direction * (width - startWidth) * scale / 2;
  return { width, shiftX: shift * c / innerWidth, shiftY: shift * s / innerHeight };
}
overtimeTimeOutline.addEventListener('pointerdown', event => {
  if (!editMode || event.button !== 0 || isEditorLocked('overtime-time') || event.target.closest('.output-editor-lock')) return;
  event.preventDefault(); event.stopPropagation();
  overtimeTimeDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, layout: { ...overtimeTimeLayout },
    widthSide: event.target.dataset.overtimeWidth, resize: event.target.closest('.browser-resize-handle') !== null,
    width: overtimeView.timerGeometry().width, bounds: overtimeView.timerBounds() };
  overtimeTimeOutline.setPointerCapture(event.pointerId);
});
function updateOvertimeTimeDrag(event) {
  const drag = overtimeTimeDrag;
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  overtimeTimeLayout = { ...drag.layout };
  if (drag.widthSide) {
    const { width, shiftX } = resizeOvertimeWidth(drag.width, drag.layout.scale, drag.widthSide, dx, dy);
    overtimeTimeLayout.width = width;
    overtimeTimeLayout.x = Math.max(0, Math.min(1, drag.layout.x + shiftX));
  } else if (drag.resize) {
    const sx = dx / Math.max(1, drag.bounds.width), sy = dy / Math.max(1, drag.bounds.height);
    overtimeTimeLayout.scale = Math.max(.1, Math.min(5, drag.layout.scale * (1 + 2 * (Math.abs(sx) > Math.abs(sy) ? sx : sy))));
  } else {
    overtimeTimeLayout.x = Math.max(0, Math.min(1, drag.layout.x + dx / innerWidth));
    overtimeTimeLayout.y = Math.max(0, Math.min(1, drag.layout.y + dy / innerHeight));
  }
  overtimeView.setTimerLayout(overtimeTimeLayout);
  previewLayout('overtime-time-layout', overtimeTimeLayout);
}
function cancelOvertimeTimeDrag() {
  if (!overtimeTimeDrag) return;
  const drag = overtimeTimeDrag;
  overtimeTimeDrag = undefined;
  endLayoutPreview('overtime-time-layout', overtimeTimeLayout);
  overtimeTimeLayout = drag.layout;
  overtimeView.setTimerLayout(overtimeTimeLayout);
  if (overtimeTimeOutline.hasPointerCapture(drag.id)) overtimeTimeOutline.releasePointerCapture(drag.id);
}
overtimeTimeOutline.addEventListener('pointercancel', cancelOvertimeTimeDrag);
overtimeTimeOutline.addEventListener('lostpointercapture', cancelOvertimeTimeDrag);
function finishOvertimeTimeDrag(event) {
  if (overtimeTimeDrag?.id !== event.pointerId) return;
  overtimeTimeDrag = undefined;
  const pending = overtimeTimePending = { ...overtimeTimeLayout };
  void postControl('/control/overtime-time-layout', pending).finally(() => {
    if (overtimeTimePending === pending) {
      overtimeTimePending = undefined;
      applyOutputState(layoutSync.apply(savedOutputState));
    }
  });
}
addEventListener('blur', cancelOvertimeTimeDrag);
addEventListener('keydown', event => { if (event.key === 'Escape') cancelOvertimeTimeDrag(); });
addEventListener('output-editor-locks-changed', () => { if (isEditorLocked('overtime-time')) cancelOvertimeTimeDrag(); });
overtimeOutline.addEventListener("pointerdown", event => {
  if (!editMode || event.button !== 0) return;
  event.preventDefault(); event.stopPropagation();
  overtimeDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, layout: structuredClone(overtimeLayout), widthSide: event.target.dataset.overtimeWidth, resize: event.target.id === "overtimeResize", bounds: overtimeView.bounds(), geometry:overtimeView.geometry(), angle:editorAngle("overtime") };
  overtimeOutline.setPointerCapture(event.pointerId);
});
overtimeOutline.addEventListener("pointermove", event => {
  if (overtimeDrag?.pointerId !== event.pointerId) return;
  const drag = overtimeDrag;
  if (drag.widthSide) {
    const { width, shiftX, shiftY } = resizeOvertimeWidth(drag.geometry.width, drag.layout.scale, drag.widthSide,
      event.clientX - drag.startX, event.clientY - drag.startY, drag.angle);
    overtimeLayout.width = width;
    overtimeLayout.position = { x: Math.max(0, Math.min(1, drag.layout.position.x + shiftX)), y: Math.max(0, Math.min(1, drag.layout.position.y + shiftY)) };
  } else if (drag.resize) {
    // Use the dominant pointer displacement, retaining one uniform scale.
    const dx = (event.clientX - drag.startX) / Math.max(1, drag.bounds.width);
    const dy = (event.clientY - drag.startY) / Math.max(1, drag.bounds.height);
    overtimeLayout.scale = Math.max(.1, Math.min(5, drag.layout.scale * (1 + 2 * (Math.abs(dx) > Math.abs(dy) ? dx : dy))));
  } else {
    overtimeLayout.position = { x: Math.max(0, Math.min(1, drag.layout.position.x + (event.clientX - drag.startX) / innerWidth)), y: Math.max(0, Math.min(1, drag.layout.position.y + (event.clientY - drag.startY) / innerHeight)) };
  }
  overtimeView.setLayout(overtimeLayout);
  previewLayout('overtime-layout',overtimeLayout);
});
overtimeOutline.addEventListener("lostpointercapture", event => { if (overtimeDrag?.pointerId === event.pointerId) cancelOvertimeDrag(); });
addEventListener("blur", cancelOvertimeDrag);
addEventListener("keydown", event => { if (event.key === "Escape") cancelOvertimeDrag(); });
function cancelOvertimeDrag() {
  if (!overtimeDrag) return;
  endLayoutPreview('overtime-layout',overtimeLayout);
  overtimeLayout = overtimeDrag.layout;
  const pointerId = overtimeDrag.pointerId;
  overtimeDrag = undefined;
  overtimeView.setLayout(overtimeLayout);
  if (overtimeOutline.hasPointerCapture(pointerId)) overtimeOutline.releasePointerCapture(pointerId);
}
function renderOvertimeOutline() {
  overtimeTimeOutline.hidden = !editMode || overtimeHost.hidden || state?.overtime?.display?.splitCountdown !== true;
  if (!overtimeTimeOutline.hidden) {
    const timer = overtimeView.timerBounds();
    Object.assign(overtimeTimeOutline.style, { left: timer.left + 'px', top: timer.top + 'px', width: timer.width + 'px', height: timer.height + 'px' });
  }
  if (!editMode || overtimeHost.hidden) return;
  const rect = overtimeView.bounds();
  Object.assign(overtimeOutline.style, { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" });
  const geometry=overtimeView.geometry(),a=editorAngle('overtime')*Math.PI/180,c=Math.cos(a),s=Math.sin(a),scale=overtimeLayout.scale;
  for(const [side,direction] of [['West',-1],['East',1]]){
    const x=direction*geometry.width*scale/2,y=geometry.height*scale/2;
    Object.assign(document.querySelector('#overtimeWidthResize'+side).style,{left:(overtimeLayout.position.x*innerWidth+x*c-y*s-rect.left-10)+'px',top:(overtimeLayout.position.y*innerHeight+x*s+y*c-rect.top-2)+'px',right:'auto'});
  }
}
votePrisonHost.addEventListener("vote-layout", renderVoteOutline);
votePrisonOutline.addEventListener("pointerdown", event => {
  if (!editMode || event.button !== 0) return;
  event.preventDefault(); event.stopPropagation();
  voteDrag = { pointerId:event.pointerId, startX:event.clientX, startY:event.clientY, position:{...votePosition}, scale:voteAreaScale, resize:event.target.id==='votePrisonResize', bounds:voteView.bounds() };
  votePrisonOutline.setPointerCapture(event.pointerId);
});
votePrisonOutline.addEventListener("pointermove", event => {
  if (voteDrag?.pointerId !== event.pointerId) return;
  if(voteDrag.resize){
    const dx=(event.clientX-voteDrag.startX)/Math.max(1,voteDrag.bounds.width),dy=(event.clientY-voteDrag.startY)/Math.max(1,voteDrag.bounds.height);
    voteAreaScale=Math.max(.5,Math.min(3,voteDrag.scale*(1+2*(Math.abs(dx)>Math.abs(dy)?dx:dy))));
    voteView.setScale(voteAreaScale);
  }else votePosition = { x:Math.max(0,Math.min(1,voteDrag.position.x + (event.clientX-voteDrag.startX)/innerWidth)), y:Math.max(0,Math.min(1,voteDrag.position.y + (event.clientY-voteDrag.startY)/innerHeight)) };
  voteView.setPosition(votePosition);
  renderVoteOutline();
  previewLayout(voteDrag.resize?'vote-scale':'vote-position',voteDrag.resize?{scale:voteAreaScale}:votePosition);
});
votePrisonOutline.addEventListener('lostpointercapture',cancelVoteDrag);
addEventListener('blur',cancelVoteDrag);
addEventListener('keydown',event=>{if(event.key==='Escape')cancelVoteDrag();});
function cancelVoteDrag(){
  if(!voteDrag)return;
  endLayoutPreview(voteDrag.resize?'vote-scale':'vote-position',voteDrag.resize?{scale:voteAreaScale}:votePosition);
  const drag=voteDrag;voteDrag=undefined;votePosition=drag.position;voteAreaScale=drag.scale;
  voteView.setPosition(votePosition);voteView.setScale(voteAreaScale);renderVoteOutline();
  if(votePrisonOutline.hasPointerCapture(drag.pointerId))votePrisonOutline.releasePointerCapture(drag.pointerId);
}
function renderVoteOutline() {
  if (!editMode || votePrisonHost.hidden) return;
  const rect = voteView.bounds();
  Object.assign(votePrisonOutline.style, { left:rect.left+"px", top:rect.top+"px", width:rect.width+"px", height:rect.height+"px" });
  Object.assign(document.querySelector('#votePrisonResize').style, {
    left:Math.max(8,Math.min(innerWidth-28,rect.right-10))+'px',
    top:Math.max(8,Math.min(innerHeight-28,rect.bottom-10))+'px'
  });
}
document.body.addEventListener("dblclick", toggleEditMode);
addEventListener('keydown', event => {
  if (event.key === 'Escape' && editMode && state.outputModules?.enabled?.['gift-media'] &&
      !danmakuDrag && !danmakuResize && !voteDrag && !overtimeDrag && !overtimeTimeDrag && !guardDrag && !sawDrag) {
    changeEditMode(false);
  }
});
if (isDesktopOutput) {
  document.body.addEventListener("pointerdown", beginDesktopWindowDrag, true);
  document.body.addEventListener("pointerup", endDesktopWindowDrag, true);
  document.body.addEventListener("pointercancel", endDesktopWindowDrag, true);
  document.body.addEventListener("lostpointercapture", endDesktopWindowDrag, true);
  addEventListener("blur", endDesktopWindowDrag);
}
danmakuMoveOutline.addEventListener("pointerdown", beginDanmakuDrag);
danmakuMoveOutline.addEventListener("pointermove", updateDanmakuDrag);
targetPolygon.addEventListener("pointerdown", beginTargetDrag);
resizeHandles.forEach(handle => handle.addEventListener("pointerdown", beginDanmakuResize));
document.addEventListener("pointermove", updateEditorDrag);
document.addEventListener("pointerup", finishEditorDrag);
document.addEventListener("pointercancel", finishEditorDrag);
addEventListener("resize", () => { if (hasDanmakuRect) danmakuRect = fromStageRectangle(stageDanmakuRect); applyDanmakuRect(); renderTargetEditor(); renderVoteOutline(); renderOvertimeOutline(); renderGuardEditor();renderSawEditor(); });

function applyOutputState(next = {}) {
  const changed = key => JSON.stringify(state[key]) !== JSON.stringify(next[key]);
  if (changed('danmakuStage')) cancelDanmakuDrag();
  if (changed('target')) cancelTargetDrag();
  if (changed('votePrisonPosition')) cancelVoteDrag();
  if (changed('overtime')) cancelOvertimeDrag();
  if (changed('votePrison')) { cancelGuardDrag(); cancelSawDrag(); }
  state = nativeOutput?{...next,outputEditMode:false}:next;
  window.dispatchEvent(new CustomEvent('output-editor-state', { detail: { locks: state.editorLocks || {}, angles:state.editorAngles||{}, enabled: editMode } }));
  if(!sawDrag)for(const key of Object.keys(sawLayout))sawLayout[key]=state.votePrison?.[key]??sawLayout[key];
  if(!guardDrag)for(const key of Object.keys(guardLayout))guardLayout[key]=state.votePrison?.[key]??guardLayout[key];
  const outputModules = state.outputModules || {};
  const enabled = outputModules.enabled || {};
  const animation=state.overtime?.giftAnimation||{},prison=state.votePrison||{};
  overtimeRegion.setConfig({x:animation.centerX,y:animation.centerY,width:animation.regionWidth,height:animation.regionHeight},enabled.overtime===true&&animation.enabled!==false);
  prisonRegion.setConfig({x:prison.giftAnimationX,y:prison.giftAnimationY,width:prison.giftAnimationRegionWidth,height:prison.giftAnimationRegionHeight},enabled['vote-prison']===true&&prison.giftAnimationEnabled!==false);
  const queueAnimation = state.giftQueue?.giftAnimation || {};
  queueRegion.setConfig({x:queueAnimation.centerX,y:queueAnimation.centerY,width:queueAnimation.regionWidth,height:queueAnimation.regionHeight},enabled['gift-queue']===true&&queueAnimation.enabled===true);
  likeRankingView.setConfig(state.likeRanking,{enabled:enabled['like-ranking']===true,canvasWidth:state.windows?.stage?.width||1280,zIndex:layerIndex('like-ranking')});
  giftMenuView.setConfig(state.giftMenu,{iconRules:state.giftIconRules?.['gift-menu'] || [],enabled:enabled['gift-menu']===true,canvasWidth:state.windows?.stage?.width||1280,zIndex:layerIndex('gift-menu')});
  statisticsView.configure(enabled.statistics===true,state.outputEditMode,layerIndex('statistics'),state.windows?.stage?.width,outputRole);
  giftQueueView.setConfig(state.giftQueue,{enabled:enabled['gift-queue']===true,canvasWidth:state.windows?.stage?.width||1280,zIndex:layerIndex('gift-queue')});
  danmakuRoot.hidden = enabled.danmaku !== true;
  if (danmakuRoot.hidden) cancelDanmakuDrag();
  danmakuRoot.style.zIndex = String(layerIndex('danmaku'));
  votePrisonHost.hidden = enabled["vote-prison"] !== true;
  if(votePrisonHost.hidden){cancelVoteDrag();cancelGuardDrag();cancelSawDrag();}
  votePrisonHost.style.zIndex = String(layerIndex('vote-prison'));
  document.body.classList.toggle("is-vote-prison-visible", enabled["vote-prison"] === true);
  if (!voteDrag) {votePosition = state.votePrisonPosition || { x:.5, y:.5 };voteAreaScale=state.votePrison?.voteAreaScale??voteAreaScale;voteView.setScale(voteAreaScale);}
  voteView.setPosition(votePosition);
  renderVoteOutline();
  overtimeHost.hidden = enabled.overtime !== true;
  overtimeHost.style.zIndex = String(layerIndex('overtime'));
  if (overtimeHost.hidden) cancelOvertimeDrag();
  document.body.classList.toggle("is-overtime-visible", enabled.overtime === true);
  if (!overtimeDrag) overtimeLayout = { position: state.overtime?.position || { x: .5, y: .25 }, scale: state.overtime?.scale || 1, width: state.overtime?.width };
  const splitCountdown = state.overtime?.display?.splitCountdown === true;
  if (overtimeHost.hidden || !splitCountdown) cancelOvertimeTimeDrag();
  if (!overtimeTimeDrag) overtimeTimeLayout = overtimeTimePending || state.overtime?.countdownLayout || { x: .5, y: .55, scale: 1 };
  overtimeView.setTimerLayout(overtimeTimeLayout, splitCountdown);
  overtimeView.setGiftIcons(state.giftIconRules?.overtime);
  voteView.setGiftIcons(state.giftIconRules?.['vote-prison']);
  overtimeView.setLayout(overtimeLayout);
  window.__OUTPUT_MODULE_ENABLED__ = { ...enabled, zazale: false };
  document.body.classList.toggle("is-danmaku-visible", enabled.danmaku === true);
  document.body.classList.remove("is-zazale-visible");
  stageSize = normalizeStageSize(state.windows?.stage);
  stageDanmakuRect = state.danmakuStage || {};
  hasDanmakuRect = isValidStageRectangle(stageDanmakuRect);
  document.body.classList.toggle("has-danmaku-rect", hasDanmakuRect);
  if (hasDanmakuRect && !danmakuDrag && !danmakuResize) danmakuRect = fromStageRectangle(stageDanmakuRect);
  if (!targetDrag && !targetHandleDrag) targetPoints = normalizeTargetPoints(state.target?.points);
  applyDanmakuRect();
  renderTargetEditor();
  renderGuardEditor();renderSawEditor();
  setEditMode(state.outputEditMode);
  const ready = window.__SET_DANMAKU_ENABLED__(enabled.danmaku === true);
  if (!contentReady) {
    contentReady = true;
    void ready.catch(console.error).then(() => window.stageOverlay?.notifyContentReady?.("merged"));
  } else void ready.catch(console.error);
}

function layerIndex(module) {
  const order = state.outputModules?.[outputRole] || [];
  const index = order.indexOf(module);
  return 10 + (index < 0 ? 0 : order.length - index);
}

function toggleEditMode(event) {
  if(nativeOutput)return;
  if (event.target.closest?.(".browser-resize-handle, .output-editor-lock, .output-editor-angle") || event.target.closest?.("#targetHandles, #votePrisonResize")) return;
  event.preventDefault();
  event.stopPropagation();
  changeEditMode(!editMode);
}

function changeEditMode(enabled) {
  setEditMode(enabled);
  void postControl('/control/editor-mode', { enabled });
}

function updateDesktopBoundary() {
  if (isDesktopOutput && !nativeOutput && window.stageOverlay) {
    document.documentElement.classList.toggle("show-desktop-boundary", state.connected !== true || editMode);
  }
}

function setEditMode(enabled) {
  if (!enabled) {cancelOvertimeTimeDrag();cancelOvertimeDrag();cancelGuardDrag();cancelSawDrag();cancelVoteDrag();cancelDanmakuDrag();cancelTargetDrag();}
  editMode = !nativeOutput && Boolean(enabled);
  document.body.classList.toggle("is-editing", editMode);
  if (!editMode && windowDragPointer !== undefined) endDesktopWindowDrag();
  const modules = state.outputModules?.enabled || {};
  const mediaEnabled = modules['gift-media'] === true;
  achievementOutput.update(state.achievementPresentation, editMode, modules.achievements, layerIndex('achievements'));
  if (mediaEnabled && !giftMediaView) giftMediaView = createGiftMediaView({ events, withToken });
  giftMediaView?.update(state, mediaEnabled && editMode, layerIndex('gift-media'));
  updateDesktopBoundary();
  window.dispatchEvent(new CustomEvent('output-editor-state', { detail: { enabled: editMode } }));
  if (!editMode) { danmakuDrag = undefined; danmakuResize = undefined; targetDrag = undefined; targetHandleDrag = undefined; voteDrag = undefined; overtimeDrag = undefined; }
  renderVoteOutline();
  renderOvertimeOutline();
  renderGuardEditor();renderSawEditor();
}
window.stageOverlay?.onDanmakuMoveMode(setEditMode);

function beginDesktopWindowDrag(event) {
  if (event.button !== 0 || windowDragPointer !== undefined || event.target.closest?.("[data-gift-region], [data-editor-id], #danmakuMoveOutline, #targetEditor, #targetHandles, #votePrisonOutline, #overtimeOutline, #prisonGuardEditor, #prisonSawEditor")) return;
  windowDragPointer = event.pointerId;
  if (event.isTrusted) document.body.setPointerCapture(event.pointerId);
  window.stageOverlay?.startWindowDrag();
}

function endDesktopWindowDrag(event) {
  const pointer = windowDragPointer;
  if (pointer === undefined || (event?.type !== "blur" && event && event.pointerId !== pointer)) return;
  windowDragPointer = undefined;
  if (document.body.hasPointerCapture(pointer)) document.body.releasePointerCapture(pointer);
  window.stageOverlay?.endWindowDrag();
}

function beginDanmakuDrag(event) {
  if (!editMode || isEditorLocked('danmaku') || event.button !== 0 || event.target.closest?.(".browser-resize-handle, .output-editor-lock")) return;
  event.preventDefault();
  event.stopPropagation();
  danmakuDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, rectangle: { ...danmakuRect } };
  danmakuMoveOutline.setPointerCapture(event.pointerId);
}

function updateDanmakuDrag(event) {
  if (!danmakuDrag || event.pointerId !== danmakuDrag.pointerId) return;
  danmakuRect = normalizeRectangle({ ...danmakuDrag.rectangle, x: danmakuDrag.rectangle.x + event.clientX - danmakuDrag.startX, y: danmakuDrag.rectangle.y + event.clientY - danmakuDrag.startY });
  applyDanmakuRect();
  previewLayout('danmaku-rect',toStageRectangle(danmakuRect));
}

function beginDanmakuResize(event) {
  if (!editMode || isEditorLocked('danmaku') || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  danmakuResize = { pointerId: event.pointerId, direction: event.currentTarget.dataset.direction, startX: event.clientX, startY: event.clientY, rectangle: { ...danmakuRect } };
  event.currentTarget.setPointerCapture(event.pointerId);
}

function beginTargetDrag(event) {
  if (!editMode || isEditorLocked('zazale') || event.button !== 0 || targetPoints.length < 3) return;
  event.preventDefault();
  event.stopPropagation();
  targetDrag = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, points: targetPoints.map(point => ({ ...point })) };
  targetPolygon.setPointerCapture(event.pointerId);
}

function beginTargetHandleDrag(event) {
  if (!editMode || isEditorLocked('zazale') || event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  targetHandleDrag = { pointerId: event.pointerId, index: Number(event.currentTarget.dataset.index), points: targetPoints.map(point => ({ ...point })) };
  event.currentTarget.setPointerCapture(event.pointerId);
}

function updateEditorDrag(event) {
  updateOvertimeTimeDrag(event);
  if (danmakuResize?.pointerId === event.pointerId) {
    danmakuRect = resizeRectangle(danmakuResize, event.clientX - danmakuResize.startX, event.clientY - danmakuResize.startY);
    applyDanmakuRect();
    previewLayout('danmaku-rect',toStageRectangle(danmakuRect));
  }
  if (targetDrag?.pointerId === event.pointerId) {
    const offsetX = (event.clientX - targetDrag.startX) / innerWidth;
    const offsetY = (event.clientY - targetDrag.startY) / innerHeight;
    const xValues = targetDrag.points.map(point => point.x);
    const yValues = targetDrag.points.map(point => point.y);
    const shiftX = Math.max(.02 - Math.min(...xValues), Math.min(.98 - Math.max(...xValues), offsetX));
    const shiftY = Math.max(.02 - Math.min(...yValues), Math.min(.98 - Math.max(...yValues), offsetY));
    targetPoints = targetDrag.points.map(point => ({ x: point.x + shiftX, y: point.y + shiftY }));
    renderTargetEditor();
    previewLayout('target',{points:targetPoints});
  }
  if (targetHandleDrag?.pointerId === event.pointerId) {
    targetPoints = moveRotatedTargetPoint(targetHandleDrag.points,targetHandleDrag.index,{x:event.clientX/innerWidth,y:event.clientY/innerHeight},editorAngle('zazale'),innerWidth,innerHeight).map(point=>({x:clamp(point.x),y:clamp(point.y)}));
    renderTargetEditor();
    previewLayout('target',{points:targetPoints});
  }
}

function finishEditorDrag(event) {
  if (overtimeTimeDrag?.id === event.pointerId) {
    if (event.type === 'pointercancel') cancelOvertimeTimeDrag();
    else finishOvertimeTimeDrag(event);
  }
  if (event.type === 'pointercancel') { cancelDanmakuDrag(); cancelTargetDrag(); }
  if(guardDrag?.pointerId===event.pointerId){if(event.type==='pointercancel')cancelGuardDrag();else{guardDrag=undefined;postControl('/control/prison-guard-layout',guardLayout);}}
  if(sawDrag?.pointerId===event.pointerId){if(event.type==='pointercancel')cancelSawDrag();else{sawDrag=undefined;postControl('/control/prison-saw-layout',sawLayout);}}
  if (overtimeDrag?.pointerId === event.pointerId) {
    if (event.type === "pointercancel") cancelOvertimeDrag();
    else postControl("/control/overtime-layout", overtimeLayout);
    overtimeDrag = undefined;
  }
  if (voteDrag?.pointerId === event.pointerId) {
    if(event.type==='pointercancel')cancelVoteDrag();
    else {const resize=voteDrag.resize;voteDrag=undefined;postControl(resize?'/control/vote-scale':'/control/vote-position',resize?{scale:voteAreaScale}:votePosition);}
  }
  if (danmakuDrag?.pointerId === event.pointerId) { danmakuDrag = undefined; if (hasDanmakuRect) postControl("/control/danmaku-rect", toStageRectangle(danmakuRect)); }
  if (danmakuResize?.pointerId === event.pointerId) { danmakuResize = undefined; if (hasDanmakuRect) postControl("/control/danmaku-rect", toStageRectangle(danmakuRect)); }
  if (targetDrag?.pointerId === event.pointerId) { targetDrag = undefined; postControl("/control/target", { points: targetPoints }); }
  if (targetHandleDrag?.pointerId === event.pointerId) { targetHandleDrag = undefined; postControl("/control/target", { points: targetPoints }); }
}

function postControl(path, payload) {
  payload=structuredClone(payload);
  return fetch(withToken(path), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true })
    .then(response=>{if(!response.ok)throw Error("位置保存失败："+response.status);})
    .catch(error=>{console.error(error);applyOutputState(layoutSync.apply(savedOutputState));})
    .finally(()=>endLayoutPreview(path.replace("/control/",""),payload));
}

function withToken(path) {
  const url = new URL(path, location.href);
  if (accessToken) url.searchParams.set("token", accessToken);
  return url.toString();
}

function resizeRectangle(drag, offsetX, offsetY) {
  if(editorAngle('danmaku')){
    // The upright editor surrounds a rotated card: scale that visible box
    // uniformly instead of accidentally resizing the perpendicular source axis.
    const rect=drag.rectangle,box=rotationBox(rect,editorAngle('danmaku'));
    const x=drag.direction.includes('east')?1:drag.direction.includes('west')?-1:0;
    const y=drag.direction.includes('south')?1:drag.direction.includes('north')?-1:0;
    const factor=Math.max(160/rect.width,120/rect.height,1+(x*offsetX*box.width+y*offsetY*box.height)/(x*x*box.width**2+y*y*box.height**2));
    const width=rect.width*factor,height=rect.height*factor;
    return normalizeRectangle({width,height,x:rect.x+(rect.width-width)/2+x*box.width*(factor-1)/2,y:rect.y+(rect.height-height)/2+y*box.height*(factor-1)/2});
  }
  const next = { ...drag.rectangle };
  if (drag.direction.includes("west")) { next.x += offsetX; next.width -= offsetX; }
  if (drag.direction.includes("east")) next.width += offsetX;
  if (drag.direction.includes("north")) { next.y += offsetY; next.height -= offsetY; }
  if (drag.direction.includes("south")) next.height += offsetY;
  if (next.width < 160) { if (drag.direction.includes("west")) next.x -= 160 - next.width; next.width = 160; }
  if (next.height < 120) { if (drag.direction.includes("north")) next.y -= 120 - next.height; next.height = 120; }
  return normalizeRectangle(next);
}

function renderTargetEditor() {
  const displayPoints=rotateTargetPoints(targetPoints,editorAngle('zazale'),innerWidth,innerHeight);
  targetPolygon.setAttribute("points", displayPoints.map(point => `${point.x * 1000},${point.y * 1000}`).join(" "));
  if (targetHandles.children.length !== targetPoints.length) {
    targetHandles.replaceChildren(...targetPoints.map((_, index) => {
      const handle = document.createElement("div");
      handle.className = "browser-target-handle";
      handle.dataset.index = String(index);
      handle.addEventListener("pointerdown", beginTargetHandleDrag);
      handle.addEventListener('lostpointercapture', cancelTargetDrag);
      return handle;
    }));
  }
  [...targetHandles.children].forEach((handle, index) => { handle.style.left = `${displayPoints[index].x * 100}%`; handle.style.top = `${displayPoints[index].y * 100}%`; });
  if (targetPoints.length) {
    const left=Math.min(...displayPoints.map(point=>point.x))*innerWidth,right=Math.max(...displayPoints.map(point=>point.x))*innerWidth;
    targetCaption.style.left = Math.max(8,Math.min(innerWidth-130,left))+'px';
    targetCaption.style.top = Math.max(8,Math.min(innerHeight-32,Math.min(...displayPoints.map(point=>point.y))*innerHeight))+'px';
    targetCaption.style.width = Math.max(130,right-left)+'px';
  }
}

function cancelDanmakuDrag() {
  const drag = danmakuDrag || danmakuResize;
  if (!drag) return;
  endLayoutPreview('danmaku-rect',toStageRectangle(danmakuRect));
  danmakuDrag = undefined; danmakuResize = undefined;
  danmakuRect = drag.rectangle;
  applyDanmakuRect();
  releaseEditorCapture(drag.pointerId);
}

function cancelTargetDrag() {
  const drag = targetDrag || targetHandleDrag;
  if (!drag) return;
  endLayoutPreview('target',{points:targetPoints});
  targetDrag = undefined; targetHandleDrag = undefined;
  targetPoints = drag.points;
  renderTargetEditor();
  releaseEditorCapture(drag.pointerId);
}

function releaseEditorCapture(pointerId) {
  for (const element of [danmakuMoveOutline, targetPolygon, ...resizeHandles, ...targetHandles.children]) {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  }
}

addEventListener('blur', () => { cancelDanmakuDrag(); cancelTargetDrag(); });
addEventListener('keydown', event => { if (event.key === 'Escape') { cancelDanmakuDrag(); cancelTargetDrag(); } });
for (const element of [danmakuMoveOutline, ...resizeHandles]) element.addEventListener('lostpointercapture', cancelDanmakuDrag);
targetPolygon.addEventListener('lostpointercapture', cancelTargetDrag);

function applyDanmakuRect() {
  danmakuRoot.style.left = `${danmakuRect.x}px`;
  danmakuRoot.style.top = `${danmakuRect.y}px`;
  danmakuRoot.style.right = "auto";
  danmakuRoot.style.bottom = "auto";
  danmakuRoot.style.width = `${danmakuRect.width}px`;
  danmakuRoot.style.height = `${danmakuRect.height}px`;
  danmakuRoot.style.transform = `rotate(${editorAngle('danmaku')}deg)`;
  const box=rotationBox(danmakuRect,editorAngle('danmaku'));
  danmakuMoveOutline.style.left = `${danmakuRect.x+(danmakuRect.width-box.width)/2}px`;
  danmakuMoveOutline.style.top = `${danmakuRect.y+(danmakuRect.height-box.height)/2}px`;
  danmakuMoveOutline.style.width = `${box.width}px`;
  danmakuMoveOutline.style.height = `${box.height}px`;
}

function fromStageRectangle(value = {}) {
  return normalizeRectangle({ x: Number(value.x) / stageSize.width * innerWidth, y: Number(value.y) / stageSize.height * innerHeight, width: Number(value.width) / stageSize.width * innerWidth, height: Number(value.height) / stageSize.height * innerHeight });
}

function toStageRectangle(value) { return { x: Math.round(value.x / innerWidth * stageSize.width), y: Math.round(value.y / innerHeight * stageSize.height), width: Math.round(value.width / innerWidth * stageSize.width), height: Math.round(value.height / innerHeight * stageSize.height) }; }
function normalizeStageSize(value = {}) { return { width: Math.max(160, Number(value.width) || 1280), height: Math.max(120, Number(value.height) || 720) }; }
function normalizeRectangle(value = {}) { return normalizeDanmakuRect(value, { width: innerWidth, height: innerHeight }); }
function isValidStageRectangle(value = {}) { return [value?.x, value?.y, value?.width, value?.height].every(Number.isFinite) && value.width >= 160 && value.height >= 120; }
function normalizeTargetPoints(value) { return Array.isArray(value) ? value.map(point => ({ x: clamp(Number(point?.x)), y: clamp(Number(point?.y)) })) : []; }
function clamp(value) { return Number.isFinite(value) ? Math.max(.02, Math.min(.98, value)) : .5; }
