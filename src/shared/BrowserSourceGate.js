// External browser sources can sleep without stopping the shared desktop APIs.
// Navigating to the same URL disposes the entire renderer, including videos,
// canvases, pending animation frames and content EventSource subscriptions.
const lifecycle = `(()=>{
 const idle=document.documentElement.hasAttribute('data-browser-source-idle');
 let reloading=false;
 const handle=event=>{
  const state=JSON.parse(event.data);
  if(!reloading&&state.enabled===idle){reloading=true;event.currentTarget.close();location.reload();}
 };
 if(idle){
  const address=new URL('/browser-source-events',location.href);
  const role=document.documentElement.dataset.browserSourceRole;
  if(role)address.searchParams.set('role',role);
  const events=new EventSource(address);events.addEventListener('browser-source',handle);
  addEventListener('pagehide',()=>events.close(),{once:true});
 }else{
  const NativeEventSource=window.EventSource;
  window.EventSource=class extends NativeEventSource{
   constructor(source,options){
    super(source,options);const url=new URL(source,location.href);
    if(url.origin===location.origin&&url.pathname==='/events')this.addEventListener('browser-source',handle);
   }
  };
 }
})();`;
const idlePage = role => '<!doctype html><html data-browser-source-idle data-browser-source-role="' + role + '" lang="zh-CN"><head><meta charset="utf-8"><title>网页源已关闭</title><style>html,body{margin:0;background:transparent!important;overflow:hidden}</style><script src="/browser-source-lifecycle.js"></script></head><body></body></html>';

export class BrowserSourceGate {
 constructor(enabled=true,onChange=()=>{}){
  this.separate=Boolean(enabled&&typeof enabled==='object');
  this.states=new Map(this.separate?Object.entries(enabled):[['',enabled!==false]]);
  this.clients=new Map();
  this.onChange=onChange;
 }
 get enabled(){return this.isEnabled('');}
 isEnabled(role){return this.states.get(role)===true;}
 setEnabled(role,enabled){
  if(!this.separate){enabled=role;role='';}
  const next=enabled!==false;
  if(!this.states.has(role)||next===this.isEnabled(role))return;
  this.states.set(role,next);
  for(const [response,subscriberRole] of this.clients)if(subscriberRole===role)this.write(response,role);
  this.onChange({enabled:next},role);
 }
 write(response,role){
  try{
   if(response.destroyed||response.writableEnded||response.writableLength>65536)throw Error('closed');
   response.write(`event: browser-source\ndata: ${JSON.stringify({enabled:this.isEnabled(role)})}\n\n`);
  }catch{this.clients.delete(response);response.destroy?.();}
 }
 handle(url,request,response){
  if(url.pathname==='/browser-source-lifecycle.js'){
   response.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store'});response.end(lifecycle);return true;
  }
  if(url.pathname!=='/browser-source-events')return false;
  const role=this.separate?url.searchParams.get('role'):'';
  if(!this.states.has(role)){response.writeHead(404).end();return true;}
  response.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store',Connection:'keep-alive'});
  this.clients.set(response,role);this.write(response,role);
  const remove=()=>this.clients.delete(response);
  request.on('close',remove);response.on('close',remove);
  return true;
 }
 page(url,response,markup,{role='',internal=false}={}){
  const desktop=!this.separate&&(url.searchParams.get('desktop')==='1'||url.searchParams.get('stage')==='1');
  const body=desktop||internal?markup:!this.isEnabled(role)?idlePage(role):markup.replace(/<head>/i,'<head><script src="/browser-source-lifecycle.js"></script>');
  response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});response.end(body);
 }
 dispose(){for(const response of this.clients.keys())response.end();this.clients.clear();}
}
