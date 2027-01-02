import {createCard} from '../statistics/card.js';
import {clamp} from '../statistics/model.js';
import {decorateEditor,isEditorLocked} from './editorAppearance.js';

export function createStatisticsView(host,withToken){
 let snapshot={items:[]},enabled=false,editing=false,canvas=1280,role,drag;
 const groups=new Map();
 function place(g,v){
  g.pose={x:v.x,y:v.y,scale:v.scale};
  Object.assign(g.el.style,{left:v.x*100+'%',top:v.y*100+'%',transform:'translate(-50%,-50%) scale('+v.scale*innerWidth/canvas+')'});
 }
 function make(r){
  const id=r.id,key='statistics:'+id;
  const el=document.createElement('div'),outline=document.createElement('div');
  el.className='goal-group';outline.className='goal-edit';
  outline.innerHTML='<button type="button" class="browser-resize-handle south-east" aria-label="等比缩放"></button>';
  el.append(outline);host.append(el);
  const g={el,outline,cards:new Map(),id,key};
  decorateEditor(outline,{id:key,label:r.view.group||r.name,rotate:false});
  outline.addEventListener('pointerdown',e=>{
   if(!editing||e.button||isEditorLocked(key)||e.target.closest('.output-editor-lock'))return;
   e.preventDefault();e.stopPropagation();
   drag={g,origin:g.pose,x:e.clientX,y:e.clientY,pointer:e.pointerId,resize:e.target.closest('.browser-resize-handle'),width:el.getBoundingClientRect().width};
   outline.setPointerCapture(e.pointerId);
  });
  outline.addEventListener('pointermove',e=>{
   if(drag?.g!==g||drag.pointer!==e.pointerId)return;
   const {origin:v,x,y,width,resize}=drag;
   const dx=e.clientX-x,dy=e.clientY-y;
   if(resize)place(g,{...v,scale:clamp(v.scale*(1+2*(dx+dy*.35)/width),.1,5)});
   else place(g,{...v,x:clamp(v.x+dx/innerWidth,0,1),y:clamp(v.y+dy/innerHeight,0,1)});
  });
  outline.addEventListener('pointerup',async e=>{
   if(drag?.g!==g||drag.pointer!==e.pointerId)return;
   const {origin}=drag;drag=null;
   const url=new URL(withToken('/control/statistics-layout'));url.searchParams.set('role',role);
   if(new URLSearchParams(location.search).get('desktop')==='1')url.searchParams.set('desktop','1');
   const pose=g.pose;g.pending=pose;
   try{
    const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,profile:snapshot.profile,...pose})});
    if(!res.ok)throw Error();
    outline.removeAttribute('data-error');
   }catch{
    if(g.pending===pose){place(g,origin);outline.dataset.error='true';}
   }finally{if(g.pending===pose)g.pending=null;}
  });
  for(const type of ['lostpointercapture','pointercancel'])outline.addEventListener(type,()=>{
   if(drag?.g===g){place(g,drag.origin);drag=null;}
  });
  return g;
 }
 function paint(){
  host.hidden=!enabled;
  const buckets=new Map();
  if(enabled)for(const row of snapshot.items){
   const k=row.view.group?'group:'+row.view.group:'item:'+row.id;
   if(!buckets.has(k))buckets.set(k,[]);
   buckets.get(k).push(row);
  }
  for(const [key,g] of groups)if(!buckets.has(key)||buckets.get(key)[0].id!==g.id){
   if(drag?.g===g)drag=null;
   for(const card of g.cards.values())card.dispose();
   g.el.remove();groups.delete(key);
  }
  for(const [key,rows] of buckets){
   const first=rows[0],v=first.view;
   if(!groups.has(key))groups.set(key,make(first));
   const g=groups.get(key);
   if(drag?.g!==g&&!g.pending)place(g,v);
   g.outline.hidden=!editing;
   const label=v.group||first.name;
   if(g.outline.dataset.editorLabel!==label){
    g.outline.dataset.editorLabel=label;
    g.outline.querySelector('.output-editor-label').textContent=label;
   }
   g.el.style.flexDirection=v.axis==='row'?'row':'column';g.el.style.gap=v.gap+'px';
   for(const [id,c] of g.cards)if(!rows.some(r=>r.id===id)){c.dispose();g.cards.delete(id);}
   for(const r of rows){
    if(!g.cards.has(r.id)){
     const c=createCard(withToken('/statistics-image'));g.el.prepend(c.el);g.cards.set(r.id,c);
    }
    const c=g.cards.get(r.id);c.el.style.order=r.view.order;c.update(r);
   }
  }
 }
 addEventListener('output-editor-state',e=>{
  if(editing===e.detail.enabled)return;
  editing=e.detail.enabled;if(!editing)drag=null;paint();
 });
 addEventListener('output-editor-locks-changed',()=>{if(drag&&isEditorLocked(drag.g.key)){drag=null;paint();}});
 addEventListener('resize',paint);
 return {
  update(next){if(snapshot.profile!==next.profile)drag=null;snapshot=next;paint();},
  configure(on,edit,z,width,outputRole){
   enabled=on;editing=edit;role=outputRole;canvas=width||1280;
   if(!editing)drag=null;
   host.style.zIndex=z;paint();
  }
 };
}
