import {normalizeLayoutPreview,applyLayoutPreviews} from '../shared/layoutPreview.js';

export const previewLayout=(path,payload)=>window.__OUTPUT_LAYOUT_SYNC__?.preview(path,payload);
export const endLayoutPreview=(path,payload)=>window.__OUTPUT_LAYOUT_SYNC__?.end(path,payload);

export function createLayoutSync(events,onChange){
 const client=crypto.randomUUID(),remote=new Map(),owned=new Map(),queued=new Map(),outbound=new Map();
 let timer,heartbeat,busy=false,disposed=false;
 function address(){const url=window.__OUTPUT_REQUEST_ADDRESS__?.('/control/editor-preview')||new URL('/control/editor-preview',location.href);url.searchParams.set('token',window.__OVERLAY_TOKEN__||new URLSearchParams(location.search).get('token')||'');return url;}
 const body=(entry,end)=>JSON.stringify({client,path:entry.path,payload:entry.payload,end});
 function send(entry,end=false){
  if(disposed)return;outbound.set(entry.key,{entry,end});void pump();
 }
 async function pump(){
  if(busy||disposed||!outbound.size)return;
  busy=true;const [key,{entry,end}]=outbound.entries().next().value;outbound.delete(key);
  try{
   const response=await fetch(address(),{method:'POST',headers:{'Content-Type':'application/json'},body:body(entry,end),signal:AbortSignal.timeout(2000)});
   if(!response.ok)throw Error('位置预览同步失败：'+response.status);
  }catch(error){if(!disposed)console.warn(error.message);}
  finally{busy=false;if(outbound.size)void pump();}
 }
 function flush(){clearTimeout(timer);timer=undefined;for(const entry of queued.values())send(entry);queued.clear();}
 function stopHeartbeat(){if(!owned.size){clearInterval(heartbeat);heartbeat=undefined;}}
 const sync={
  preview(path,payload){
   const entry=normalizeLayoutPreview(path,payload);if(!entry||disposed)return;
   remote.delete(entry.key);owned.set(entry.key,entry);queued.set(entry.key,entry);
   if(!timer)timer=setTimeout(flush,50);
   if(!heartbeat)heartbeat=setInterval(()=>{for(const entry of owned.values())send(entry);},5000);
  },
  end(path,payload){
   const entry=normalizeLayoutPreview(path,payload);if(!entry)return;
   const active=owned.get(entry.key);if(!active)return;
   // An earlier save can finish after a second drag has already begun.
   if(JSON.stringify(active.payload)!==JSON.stringify(entry.payload))return;
   owned.delete(entry.key);queued.delete(entry.key);stopHeartbeat();send(active,true);
  },
  apply(config){return applyLayoutPreviews(config,remote.values());},
  dispose
 };
 function receive(event){
  const message=JSON.parse(event.data);if(message.client===client)return;
  const entry=normalizeLayoutPreview(message.path,message.payload);if(!entry)return;
  if(message.end){if(remote.get(entry.key)?.client!==message.client)return;remote.delete(entry.key);}
  else remote.set(entry.key,{...entry,client:message.client});
  onChange();
 }
 function resetRemote(){if(remote.size){remote.clear();onChange();}}
 function dispose(){
  if(disposed)return;disposed=true;
  for(const entry of owned.values())navigator.sendBeacon(address(),body(entry,true));
  clearTimeout(timer);clearInterval(heartbeat);owned.clear();queued.clear();outbound.clear();remote.clear();
  events.removeEventListener('editor-preview',receive);events.removeEventListener('open',resetRemote);events.removeEventListener('error',resetRemote);window.removeEventListener('pagehide',dispose);
  if(window.__OUTPUT_LAYOUT_SYNC__===sync)delete window.__OUTPUT_LAYOUT_SYNC__;
 }
 events.addEventListener('editor-preview',receive);events.addEventListener('open',resetRemote);events.addEventListener('error',resetRemote);window.addEventListener('pagehide',dispose,{once:true});
 window.__OUTPUT_LAYOUT_SYNC__=sync;return sync;
}
