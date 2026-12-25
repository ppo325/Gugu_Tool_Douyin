import {previewLayout,endLayoutPreview} from './layoutSync.js';
let locks = {};
let editing = false;
let angles = {};
const pendingAngles = new Map();
let angleSave = Promise.resolve();
let rotationDrag;
const wrappedAngle=value=>{const angle=((value+180)%360+360)%360-180;return angle===-180&&value>0?180:angle;};
export const editorAngle = id => pendingAngles.get(id)?.angle ?? angles[id] ?? 0;
function angleChanged() { window.dispatchEvent(new Event('output-editor-angles-changed')); }

export function isEditorLocked(id) { return locks[id] === true; }

function refresh(element) {
  const locked = isEditorLocked(element.dataset.editorId);
  element.classList.toggle('output-editor-locked', locked);
  element.classList.toggle('output-editor-active', editing);
  const button = element.querySelector(':scope > .output-editor-lock');
  if (button) {
    button.textContent = locked ? '解锁' : '锁定';
    button.setAttribute('aria-label', `${locked ? '解锁' : '锁定'}${element.dataset.editorLabel || ''}`);
    button.setAttribute('aria-pressed', String(locked));
  }
  const rotation=element.querySelector(':scope > .output-editor-angle');
  if(rotation){
    const handle=rotation.querySelector('button'),angle=editorAngle(element.dataset.editorId);
    handle.disabled=locked;handle.setAttribute('aria-valuenow',angle);
    if(!rotation.dataset.error)handle.title='拖动旋转 · '+angle+'°';
    rotation.querySelector('output').value=rotation.dataset.error?'未保存':angle+'°';
  }
}

export function applyEditorAppearance({ locks: nextLocks = locks, angles: nextAngles = angles, editing: nextEditing = editing, enabled } = {}) {
  locks = { ...nextLocks };
  angles = { ...nextAngles };
  const next = Boolean(enabled ?? nextEditing);
  if(rotationDrag&&(!next||isEditorLocked(rotationDrag.id)))rotationDrag.cancel();
  editing = next;
  if(!editing)for(const [id,entry]of pendingAngles)if(!entry.saving)pendingAngles.delete(id);
  document.querySelectorAll('[data-editor-id]').forEach(refresh);
  positionEditorLocks();
  window.dispatchEvent(new CustomEvent('output-editor-locks-changed', { detail: { locks, editing } }));
  angleChanged();
}

export function decorateEditor(element, { id, label, rotationPivot, rotate = true }) {
  element.dataset.editorId = id;
  element.dataset.editorLabel = label;
  element.classList.add('output-editor-frame');
  for (const node of [...element.childNodes]) if (node.nodeType === Node.TEXT_NODE) node.remove();
  let caption = element.querySelector(':scope > span');
  if (!caption) { caption = document.createElement('span'); element.prepend(caption); }
  caption.className = 'output-editor-label';
  caption.textContent = label;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'output-editor-lock';
  // Capture before legacy geometry handlers; lock controls never start a drag.
  button.addEventListener('pointerdown', event => { event.stopImmediatePropagation(); });
  button.addEventListener('dblclick', event => { event.preventDefault(); event.stopImmediatePropagation(); });
  button.addEventListener('click', async event => {
    event.preventDefault(); event.stopImmediatePropagation();
    const previous = isEditorLocked(id), locked = !previous;
    applyEditorAppearance({ locks: { ...locks, [id]: locked } });
    const url = new URL('/control/editor-lock', location.href);
    const token = window['__OVERLAY_' + 'TOKEN__'] || new URLSearchParams(location.search).get('token');
    if (token) url.searchParams.set('token', token);
    try {
      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, locked }), keepalive: true });
      if (!response.ok) throw new Error('保存锁定状态失败');
    } catch {
      if (isEditorLocked(id) === locked) applyEditorAppearance({ locks: { ...locks, [id]: previous } });
    }
  });
  element.append(button);
  element.addEventListener('pointerdown', event => {
    if ((!editing || isEditorLocked(id)) && !event.target.closest?.('.output-editor-lock')) event.stopImmediatePropagation();
  }, true);
  if (!rotate) {
    refresh(element);
    positionEditorLocks();
    return element;
  }
  const rotation=document.createElement('div');rotation.className='output-editor-angle';
  rotation.innerHTML='<button type="button" class="output-editor-rotate" role="slider" aria-valuemin="-180" aria-valuemax="180">↻</button><output>0°</output>';
  const handle=rotation.querySelector('button');handle.setAttribute('aria-label',label+'旋转角度，拖动调整');
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','dblclick','click'])rotation.addEventListener(type,event=>event.stopPropagation());
  function preview(angle){
    rotation.removeAttribute('data-error');pendingAngles.set(id,{angle});refresh(element);angleChanged();previewLayout('editor-angle',{id,angle});
  }
  function saveAngle(){
    const entry=pendingAngles.get(id);if(!entry)return;
    entry.saving=true;
    angleSave=angleSave.catch(()=>{}).then(async()=>{
      const url=new URL('/control/editor-angle',location.href);
      const token=window['__OVERLAY_'+'TOKEN__']||new URLSearchParams(location.search).get('token');if(token)url.searchParams.set('token',token);
      try{
        const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,angle:entry.angle}),keepalive:true});
        if(!response.ok)throw Error('角度保存失败，请重试');
        angles[id]=entry.angle;handle.title='';rotation.removeAttribute('data-error');
      }catch(error){handle.title=error.message;rotation.dataset.error='true';}
      finally{endLayoutPreview('editor-angle',{id,angle:entry.angle});entry.saving=false;if(pendingAngles.get(id)===entry)pendingAngles.delete(id);document.querySelectorAll('[data-editor-id]').forEach(refresh);angleChanged();}
    });
  }
  function finish(cancel=false){
    const drag=rotationDrag;if(!drag||drag.handle!==handle)return;
    rotationDrag=undefined;rotation.classList.remove('is-rotating');
    if(handle.hasPointerCapture(drag.pointerId))handle.releasePointerCapture(drag.pointerId);
    if(cancel||!drag.moved){
      endLayoutPreview('editor-angle',{id,angle:editorAngle(id)});
      if(drag.previous?.saving)pendingAngles.set(id,drag.previous);else pendingAngles.delete(id);
      refresh(element);angleChanged();
    }else saveAngle();
  }
  handle.addEventListener('pointerdown',event=>{
    if(event.button!==0||!editing||isEditorLocked(id))return;
    event.preventDefault();rotationDrag?.cancel();
    const rect=element.getBoundingClientRect(),pivot=rotationPivot?.()||{x:rect.x+rect.width/2,y:rect.y+rect.height/2};
    const start=Math.atan2(event.clientY-pivot.y,event.clientX-pivot.x);
    rotationDrag={id,handle,pointerId:event.pointerId,pivot,start,angle:editorAngle(id),previous:pendingAngles.get(id),moved:false,cancel:()=>finish(true)};
    rotation.classList.add('is-rotating');handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove',event=>{
    const drag=rotationDrag;if(drag?.handle!==handle||drag.pointerId!==event.pointerId)return;
    event.preventDefault();
    if(Math.hypot(event.clientX-drag.pivot.x,event.clientY-drag.pivot.y)<4)return;
    const direction=Math.atan2(event.clientY-drag.pivot.y,event.clientX-drag.pivot.x);
    const angle=Math.round(wrappedAngle(drag.angle+(direction-drag.start)*180/Math.PI));
    if(angle!==editorAngle(id)){drag.moved=true;preview(angle);}
  });
  handle.addEventListener('pointerup',event=>{if(rotationDrag?.pointerId===event.pointerId)finish();});
  for(const type of ['pointercancel','lostpointercapture'])handle.addEventListener(type,()=>finish(true));
  handle.addEventListener('keydown',event=>{
    if(!editing||isEditorLocked(id)||rotationDrag)return;
    const step={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[event.key];
    if(step===undefined&&event.key!=='Home')return;
    event.preventDefault();event.stopPropagation();preview(event.key==='Home'?0:wrappedAngle(editorAngle(id)+step));saveAngle();
  });
  element.append(rotation);
  refresh(element);
  positionEditorLocks();
  return element;
}

function positionEditorLocks() {
  if (!editing) return;
  for (const frame of document.querySelectorAll('.output-editor-frame')) {
    if (!frame.getClientRects().length) continue;
    const rect = frame.getBoundingClientRect();
    frame.querySelector(':scope > .output-editor-angle')?.classList.toggle('rotation-inside',rect.top<48);
    const button = frame.querySelector(':scope > .output-editor-lock');
    if (!button) continue;
    const width = button.offsetWidth, height = button.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - width - 8, rect.right - width - 8));
    const y = Math.max(8, Math.min(innerHeight - height - 8, rect.top + 6));
    Object.assign(button.style, { left: (x - rect.left - frame.clientLeft) + 'px', right: 'auto', top: (y - rect.top - frame.clientTop) + 'px' });
  }
}

new MutationObserver(records => {
  if (editing && records.some(record => record.target.hasAttribute('data-editor-id'))) positionEditorLocks();
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] });
window.addEventListener('resize', positionEditorLocks);

window.addEventListener('output-editor-state', event => applyEditorAppearance(event.detail));

window.addEventListener('blur',()=>rotationDrag?.cancel());
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&rotationDrag){event.preventDefault();event.stopImmediatePropagation();rotationDrag.cancel();}},true);
