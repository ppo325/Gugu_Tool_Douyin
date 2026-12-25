import {EventEmitter} from 'node:events';
import {BrowserWindow} from 'electron';
import {getDouyinSession,userAgent} from './douyinPageSession.js';
import {Legacy466Proxy} from './legacy466Proxy.js';
import {decodeLiveFrame} from './liveMessageDecoder.js';
import {isRelayableLiveMessage} from './dycastRelayFilter.js';

export class Legacy466Capture extends EventEmitter {
  constructor({proxy=new Legacy466Proxy(),BrowserWindowClass=BrowserWindow,sessionFactory=getDouyinSession}={}){
    super();Object.assign(this,{proxy,BrowserWindowClass,sessionFactory});this.generation=0;this.status={state:'idle',connected:false};this.currentRoom='';
  }
  emitStatus(patch){this.status={...this.status,...patch,updatedAt:Date.now()};this.emit('status',{...this.status});}
  start(room){
    const clean=String(room||'').trim();const stopping=this.stop();const generation=++this.generation;
    if(!/^[A-Za-z0-9_-]+$/.test(clean)){this.emitStatus({state:'error',connected:false,text:'请输入有效的直播间号'});return stopping;}
    this.currentRoom=clean;this.seen=new Set();this.seenOrder=[];this.emitStatus({room:clean,state:'opening',connected:false,text:'正在启动 4.6.6 备用采集'});
    const current=()=>generation===this.generation&&this.currentRoom===clean;
    return Promise.resolve(stopping).then(async()=>{
      if(!current())return;
      const base=await this.proxy.start();if(!current())return;
      this.onFrame=(data,info)=>{if(current())this.decode(data,info);};
      this.onRelay=payload=>{
        if(!current()||payload.room!==clean||!payload.status)return;
        const state=payload.status;
        this.emitStatus({...state,connected:Boolean(state.connected&&this.upstreamConnected),socketConnected:Boolean(this.upstreamConnected),text:state.connected&&!this.upstreamConnected?'正在连接抖音上游 WebSocket':String(state.text||'备用采集状态更新')});
      };
      this.onUpstream=state=>{if(current()){this.upstreamConnected=state.connected;this.emitStatus({state:state.connected?'connected':'error',connected:state.connected,socketConnected:state.connected,text:state.text||'4.6.6 备用采集已连接'});}};
      this.proxy.on('frame',this.onFrame);this.proxy.on('relay',this.onRelay);this.proxy.on('upstream-status',this.onUpstream);
      const win=new this.BrowserWindowClass({show:false,width:960,height:640,title:'4.6.6 备用采集',autoHideMenuBar:true,webPreferences:{session:this.sessionFactory(),nodeIntegration:false,contextIsolation:true,sandbox:false,backgroundThrottling:false}});
      this.window=win;win.webContents.setUserAgent(userAgent);win.webContents.setAudioMuted(true);win.webContents.setWindowOpenHandler?.(()=>({action:'deny'}));
      const allowed=value=>{try{const url=new URL(value);return url.origin===new URL(base).origin&&url.pathname.startsWith(new URL(base).pathname+'/');}catch{return false;}};
      for(const name of ['will-navigate','will-redirect','will-frame-navigate'])win.webContents.on(name,(event,url)=>{if(!allowed(event.url||url))event.preventDefault();});
      win.webContents.on('render-process-gone',()=>{if(current())this.fail('备用采集网页进程已退出，请重试采集');});
      win.webContents.on('did-fail-load',(_event,code,_text,_url,main)=>{if(current()&&main!==false&&code!==-3)this.fail(`备用采集页加载失败（${code}），请重试采集`);});
      win.once('closed',()=>{if(this.window===win)this.window=undefined;if(current())this.fail('备用采集网页已关闭，请重试采集');});
      await win.loadURL(base+'/capture.html?room='+encodeURIComponent(clean));if(!current())return;
      this.emitStatus({pageOpen:true});
      this.watchdog=setInterval(()=>{if(current()&&Date.now()-this.status.updatedAt>45000)this.fail('备用采集未收到状态更新，请重试采集');},10000);this.watchdog.unref?.();
    }).catch(error=>{if(current())this.fail(`备用采集启动失败：${error.message}`);});
  }
  decode(data,info){
    try{
      if(data.length>24*1024*1024)throw Error('frame too large');
      const decoded=decodeLiveFrame(data,info);
      for(const {message,raw}of decoded.messages){
        if(!isRelayableLiveMessage(message,raw))continue;
        if(message.type!=='like'){
          const key=`${message.rawType||message.type}-${message.id}`;if(this.seen.has(key))continue;
          this.seen.add(key);this.seenOrder.push(key);while(this.seenOrder.length>600)this.seen.delete(this.seenOrder.shift());
        }
        this.emit('message',message,raw);
      }
    }catch{this.emitStatus({decodeErrorCount:(this.status.decodeErrorCount||0)+1});}
  }
  fail(text){const cleanup=this.stop();this.emitStatus({state:'error',connected:false,text});return cleanup;}
  restart(room=this.currentRoom){return this.start(room);}
  stop(){
    this.generation++;this.currentRoom='';clearInterval(this.watchdog);this.watchdog=undefined;this.upstreamConnected=false;
    for(const [name,key]of [['frame','onFrame'],['relay','onRelay'],['upstream-status','onUpstream']]){if(this[key])this.proxy.off(name,this[key]);this[key]=undefined;}
    const win=this.window;this.window=undefined;if(win&&!win.isDestroyed())win.destroy();
    this.seen?.clear();this.seenOrder=[];this.emitStatus({state:'idle',connected:false,pageOpen:false,socketConnected:false,text:'备用采集已停止'});
    return this.proxy.stop();
  }
}
