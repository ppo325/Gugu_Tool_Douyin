import {createHash, randomUUID} from 'node:crypto';
import {EventEmitter} from 'node:events';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import WebSocket, {WebSocketServer} from 'ws';
import {getDouyinSession, userAgent} from './douyinPageSession.js';

const liveOrigin='https://live.douyin.com';
const socketOrigin='wss://webcast100-ws-web-lq.douyin.com';
const maxBody=24*1024*1024;
const localHost=["127","0","0","1"].join(".");
const resourceRoot=new URL('../../resources/dycast/',import.meta.url);

// The old browser SDK signs locally. This capability-scoped loopback relay is
// its only network path; credentials are read in main and sent to Douyin only.
export class Legacy466Proxy extends EventEmitter {
  constructor({getCookies=()=>getDouyinSession().cookies.get({url:liveOrigin}),fetchImpl=fetch,createSocket=(url,options)=>new WebSocket(url,options)}={}) {
    super();Object.assign(this,{getCookies,fetchImpl,createSocket});
    this.sockets=new Set();this.controllers=new Set();this.ephemeralCookies=new Map();this.generation=0;
  }
  start(){
    if(this.closing)return this.closing.then(()=>this.start());
    if(this.ready)return this.ready;
    this.token= randomUUID();this.prefix="/"+this.token;this.generation++;
    this.wss=new WebSocketServer({noServer:true,maxPayload:maxBody});
    this.server=createServer((req,res)=>{void this.handleHttp(req,res).catch(()=>this.reply(res,502,'备用线路上游请求失败'));});
    this.server.on('upgrade',(req,socket,head)=>{
      const route=this.authorizedPath(req);
      if(!this.wss||!route||!['/relay','/socket/webcast/im/push/v2/'].includes(route.pathname)||this.sockets.size>=4){socket.destroy();return;}
      this.wss.handleUpgrade(req,socket,head,client=>{
        this.track(client);
        if(route.pathname==='/relay'){
          client.on('message',data=>{try{const payload=JSON.parse(data.toString());if(payload.kind==='status')this.emit('relay',payload);}catch{}});
        }else void this.handleSocket(client,route).catch(()=>{this.emit('upstream-status',{connected:false,text:'备用线路 WebSocket 连接失败'});client.terminate();});
      });
    });
    const server=this.server;
    this.ready=new Promise((resolve,reject)=>{
      this.cancelStart=()=>reject(Error('Backup startup cancelled'));
      server.once('error',reject);server.listen(0,localHost,()=>{
        this.cancelStart=undefined;
        if(this.server!==server){server.close();return;}
        this.origin=`http://${localHost}:${server.address().port}`;this.baseUrl=this.origin+this.prefix;resolve(this.baseUrl);
      });
    });return this.ready;
  }
  authorizedPath(req){
    try{
      if(req.headers.host!==new URL(this.origin).host)return null;
      if(req.headers.origin&&req.headers.origin!==this.origin)return null;
      const url=new URL(req.url,this.origin);
      if(url.origin!==this.origin||!url.pathname.startsWith(this.prefix+'/'))return null;
      return new URL(url.pathname.slice(this.prefix.length)+url.search,this.origin);
    }catch{return null;}
  }
  reply(res,status,body,type='text/plain; charset=utf-8'){
    if(res.destroyed||res.writableEnded)return;
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; img-src 'self' data:; frame-src 'none'; base-uri 'none'; form-action 'none'"});res.end(body);
  }
  async handleHttp(req,res){
    const url=this.authorizedPath(req);if(!url)return this.reply(res,403,'Forbidden');
    if(!['GET','HEAD'].includes(req.method))return this.reply(res,405,'Method not allowed');
    if(['/mssdk.js','/dycastCapture.js','/signer.html'].includes(url.pathname)){
      let body=await readFile(new URL(url.pathname.slice(1),resourceRoot),'utf8');
      if(url.pathname==='/dycastCapture.js')body=body.replaceAll('}/relay`',`}${this.prefix}/relay\``).replaceAll('}/socket/',`}${this.prefix}/socket/`).replaceAll('`/dylive/',`\`${this.prefix}/dylive/`).replaceAll('"/dylive/',`"${this.prefix}/dylive/`).replaceAll('`/dycast-stub?',`\`${this.prefix}/dycast-stub?`);
      if(url.pathname==='/signer.html')body=body.replace('src="mssdk.js"',`src="${this.prefix}/mssdk.js"`);
      return this.reply(res,200,body,url.pathname.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
    }
    if(url.pathname==='/capture.html'){
      const room=url.searchParams.get('room')||'';if(!/^[A-Za-z0-9_-]+$/.test(room))return this.reply(res,400,'Invalid room');
      return this.reply(res,200,`<!doctype html><meta charset="utf-8"><title>4.6.6 备用采集</title><script src="${this.prefix}/mssdk.js"></script><p id="room">${room}</p><p id="state">正在启动备用采集</p><div id="log"></div><script src="${this.prefix}/dycastCapture.js"></script>`,'text/html; charset=utf-8');
    }
    if(url.pathname==='/dycast-stub'){
      const room=url.searchParams.get('roomId')||'',unique=url.searchParams.get('uniqueId')||'';
      if(!/^\d{1,30}$/.test(room)||!/^\d{1,30}$/.test(unique))return this.reply(res,400,'Invalid signature parameters');
      const raw=`live_id=1,aid=6383,version_code=180800,webcast_sdk_version=1.0.15,room_id=${room},sub_room_id=,sub_channel_id=,did_rule=3,user_unique_id=${unique},device_platform=web,device_type=,ac=,identity=audience`;
      return this.reply(res,200,JSON.stringify({stub:createHash('md5').update(raw).digest('hex')}),'application/json');
    }
    if(!/^\/dylive\/(?:[A-Za-z0-9_-]+|webcast\/(?:user|im\/fetch)\/)$/.test(url.pathname))return this.reply(res,404,'Not found');
    const generation=this.generation,controller=new AbortController();this.controllers.add(controller);
    const timer=setTimeout(()=>controller.abort(),20000);const abort=()=>{if(!res.writableFinished)controller.abort();};res.once('close',abort);
    try{
      const Cookie=await this.cookieHeader();if(generation!==this.generation||controller.signal.aborted)return;
      const upstream=await this.fetchImpl(liveOrigin+url.pathname.slice(7)+url.search,{method:req.method,redirect:'manual',signal:controller.signal,headers:{Accept:req.headers.accept||'*/*',Cookie,Referer:liveOrigin+'/', 'User-Agent':userAgent,'X-Secsdk-Csrf-Request':String(req.headers['x-secsdk-csrf-request']||''),'X-Secsdk-Csrf-Version':String(req.headers['x-secsdk-csrf-version']||'')}});
      // Do not forward credentials through redirects, even when the server asks.
      if(upstream.status>=300&&upstream.status<400){await upstream.body?.cancel();return this.reply(res,502,'备用线路上游重定向已阻止');}
      for(const cookie of upstream.headers.getSetCookie?.()||[]){const pair=cookie.split(';')[0],index=pair.indexOf('=');if(index>0)this.ephemeralCookies.set(pair.slice(0,index),pair.slice(index+1));}
      const chunks=[];let size=0;
      if(upstream.body)for await(const chunk of upstream.body){size+=chunk.length;if(size>maxBody){controller.abort();throw Error('body too large');}chunks.push(Buffer.from(chunk));}
      if(generation===this.generation&&!controller.signal.aborted)this.reply(res,upstream.status,Buffer.concat(chunks),upstream.headers.get('content-type')||'application/octet-stream');
    }finally{clearTimeout(timer);this.controllers.delete(controller);res.off('close',abort);}
  }
  async cookieHeader(){
    const cookies=new Map((await this.getCookies()).map(c=>[c.name,c.value]));
    for(const [name,value]of this.ephemeralCookies)cookies.set(name,value);
    return [...cookies].map(([name,value])=>`${name}=${value}`).join('; ');
  }
  track(socket){this.sockets.add(socket);socket.on('error',()=>{});socket.once('close',()=>this.sockets.delete(socket));}
  async handleSocket(client,url){
    const generation=this.generation,Cookie=await this.cookieHeader();if(generation!==this.generation||client.readyState!==WebSocket.OPEN)return;
    const upstream=this.createSocket(socketOrigin+'/webcast/im/push/v2/'+url.search,{headers:{Cookie,Origin:liveOrigin,Referer:liveOrigin+'/', 'User-Agent':userAgent},handshakeTimeout:20000,maxPayload:maxBody,followRedirects:false});
    this.track(upstream);const pending=[];let pendingBytes=0;
    const current=()=>generation===this.generation;
    client.on('message',data=>{
      if(upstream.readyState===WebSocket.OPEN){if(upstream.bufferedAmount>maxBody){client.terminate();return;}upstream.send(data);}
      else if(upstream.readyState===WebSocket.CONNECTING){pendingBytes+=data.length;if(pending.length>=64||pendingBytes>512*1024){client.terminate();upstream.terminate();return;}pending.push(data);}
    });
    client.once('close',()=>{upstream.terminate();});
    upstream.on('open',()=>{if(!current()){upstream.terminate();return;}for(const data of pending.splice(0))upstream.send(data);pendingBytes=0;this.emit('upstream-status',{connected:true});});
    upstream.on('message',data=>{
      if(!current())return;
      this.emit('frame',data,{roomId:url.searchParams.get('room_id')||''});
      if(client.readyState===WebSocket.OPEN){if(client.bufferedAmount>maxBody){client.terminate();return;}client.send(data);}
    });
    upstream.once('close',()=>{pending.length=0;if(current())this.emit('upstream-status',{connected:false,text:'备用线路 WebSocket 已断开'});client.terminate();});
    upstream.on('error',()=>{if(current())this.emit('upstream-status',{connected:false,text:'备用线路 WebSocket 连接失败'});client.terminate();});
    upstream.on('unexpected-response',(_req,response)=>{response.resume();upstream.terminate();});
  }
  stop(){
    if(this.closing)return this.closing;
    this.generation++;this.cancelStart?.();this.cancelStart=undefined;for(const controller of this.controllers)controller.abort();this.controllers.clear();
    for(const socket of this.sockets)socket.terminate();this.sockets.clear();this.ephemeralCookies.clear();
    const server=this.server,wss=this.wss;this.server=undefined;this.wss=undefined;this.ready=undefined;
    this.closing=Promise.all([closeServer(wss),closeServer(server)]).finally(()=>{this.closing=undefined;});server?.closeAllConnections?.();return this.closing;
  }
}
function closeServer(server){return new Promise(resolve=>{if(!server)return resolve();try{server.close(()=>resolve());}catch{resolve();}});}
