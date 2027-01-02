import {EventEmitter} from 'node:events';
import {BrowserWindow} from 'electron';
import {getDouyinSession,userAgent,installDouyinMediaFilter,setDouyinAttentionPage,showDouyinAttentionPage} from './douyinPageSession.js';
import {decodeLiveFrame} from './liveMessageDecoder.js';
import {isRelayableLiveMessage} from './dycastRelayFilter.js';
import {installDouyinNavigationGuard} from './douyinNavigation.js';

const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function isDouyinMessageSocket(value){
  try{const url=new URL(value);return url.protocol==='wss:'&&url.hostname.endsWith('.douyin.com')&&/^\/webcast\/im\/push(?:\/|$)/.test(url.pathname);}catch{return false;}
}
import {AnchorFollowers} from './anchorFollowers.js';
import {readRoomNumbers} from '../statistics/platform.js';
const inspectPage=`(() => {
  const visible = node => Boolean(node && node.getBoundingClientRect().width && node.getBoundingClientRect().height && getComputedStyle(node).visibility !== 'hidden');
  const verification = [...document.querySelectorAll('#verify_center, #captcha_container, .captcha_verify_container, [data-e2e="captcha"]')].some(visible);
  const ended = [...document.querySelectorAll('[data-e2e="live-end"], [class*="live-end"], [class*="liveEnd"]')].some(node => visible(node) && /直播已结束|未开播/.test(node.textContent || ''));
  const accountConflict = [...document.querySelectorAll("button, [role=button], span, div")].some(node =>
    node.children.length === 0 && node.textContent.trim() === "继续看播" && visible(node) &&
    node.closest("div")?.parentElement?.parentElement?.textContent.includes("账号已在其他地方进入直播间"));
  return {verification, ended, accountConflict, statistics:(${readRoomNumbers.toString()})(document)};
})()`;

export class DouyinPageCapture extends EventEmitter{
  constructor({BrowserWindowClass=BrowserWindow,sessionFactory=getDouyinSession,now=Date.now,likesOnly=false,wantsFans=()=>false}={}){
    super();Object.assign(this,{BrowserWindowClass,sessionFactory,now,likesOnly,wantsFans});
    this.generation=0;this.window=undefined;this.currentRoom='';this.failures=[];
    this.seenMessageIds=new Set();this.seenMessageIdOrder=[];this.status={state:'idle',connected:false};
  }
  emitStatus(patch){
    if(patch.connected===false){
      patch.statistics=undefined;
      this.followers?.reset();
    }
    const changed=('statistics' in patch&&patch.statistics?.fans!==this.status.statistics?.fans)||
      (patch.state!==undefined&&patch.state!==this.status.state);
    this.status={...this.status,...patch,updatedAt:this.now()};
    if(changed||this.now()-(this.lastStatusAt??-Infinity)>=1000){this.lastStatusAt=this.now();this.emit('status',{...this.status});}
  }
  start(room){
    const clean=String(room||'').trim();
    if(!/^[A-Za-z0-9_-]+$/.test(clean)){this.emitStatus({state:'error',connected:false,text:'请输入有效的直播间号'});return;}
    if(this.currentRoom===clean&&this.window&&!this.window.isDestroyed()&&this.watchdogTimer)return;
    this.stop();this.currentRoom=clean;this.failures=[];this.lastFrameAt=this.now();this.connecting=true;this.paused=false;
    this.status={room:clean,connected:false,pageOpen:false,socketConnected:false,relayConnected:false,messageCount:0,giftMessageCount:0,decodeErrorCount:0};
    this.emitStatus({state:'opening',text:'正在加载官方直播间网页'});
    this.watchdogTimer=setInterval(()=>void this.checkHealth(),15000);this.watchdogTimer.unref?.();
    this.createWindow();
  }
  restart(room=this.currentRoom){this.stop();this.start(room);}
  createWindow(){
    if(!this.currentRoom)return;
    const generation=++this.generation;
    try{
      const browserSession=this.sessionFactory();installDouyinMediaFilter(browserSession);
      // Use the same compatibility setting as the managed login window.
      const win=new this.BrowserWindowClass({show:false,width:1280,height:800,title:'抖音直播网页',autoHideMenuBar:true,webPreferences:{session:browserSession,nodeIntegration:false,contextIsolation:true,sandbox:false,backgroundThrottling:false}});
      this.window=win;this.sockets=new Map();
      if(!this.likesOnly)this.followers=new AnchorFollowers(this);
      this.pageLoadFailed=false;this.lastPageError='';this.attentionWindow=undefined;this.attentionLoading=false;
      const current=()=>this.window===win&&this.generation===generation&&!win.isDestroyed();
      win.webContents.setUserAgent(userAgent);win.webContents.setAudioMuted(true);
      installDouyinNavigationGuard(win.webContents);
      if (this.likesOnly) win.webContents.setWindowOpenHandler?.(() => ({action:"deny"}));
      const dbg=win.webContents.debugger;dbg.attach('1.3');
      dbg.on('message',(_event,method,params)=>{if(current())this.onNetwork(method,params);});
      dbg.on('detach',()=>{if(current())this.pause('error','直播网页监听已断开，请点击重试采集');});
      win.webContents.on('did-fail-load',(_event,code,description,url,isMain)=>{
        if(!current()||isMain===false||code===-3)return;
        this.pageLoadFailed=true;this.lastPageError=`${description}（${code}）`;
        if(this.paused){
          if(this.attentionWindow===win&&!this.attentionLoading&&/^https?:/i.test(url))void this.showLoadFailure(win,this.lastPageError);
        }else this.recover(true);
      });
      win.webContents.on('render-process-gone',(_event,details)=>{if(current()){this.pageLoadFailed=true;this.lastPageError=`网页渲染进程退出：${details?.reason||'unknown'}`;this.recover(true);}});
      win.on('closed',()=>{if(this.window===win){this.window=undefined;this.sockets.clear();if(this.currentRoom)this.emitStatus({state:'disconnected',connected:false,pageOpen:false,text:'直播网页已关闭，正在等待恢复'});}});
      // A hidden window has no renderer target until its first document loads.
      // Prime an empty document, enable observation, then open the real room so
      // no official handshake or initial message can arrive before the listener.
      Promise.resolve(win.loadURL('about:blank')).then(()=>{
        if(current())return dbg.sendCommand('Network.enable');
      }).then(()=>{
        if(!current())return;
        return win.loadURL(`https://live.douyin.com/${encodeURIComponent(this.currentRoom)}`);
      }).then(()=>{if(current()&&!this.paused){this.pageLoadFailed=false;this.connecting=false;this.emitStatus({pageOpen:true,state:this.status.connected?'connected':'loading',text:this.status.connected?'官方网页监听已连接':'官方直播网页已加载，等待消息'});}}).catch(error=>{if(current()&&!this.paused){this.pageLoadFailed=true;this.lastPageError=error.message;this.recover(true);}});
    }catch{this.destroyWindow();this.pause('error','无法启动官方直播网页监听，请点击重试采集');}
  }
  onNetwork(method,params={}){
    if(this.paused||!this.currentRoom)return;
    if(!method.startsWith('Network.webSocket')){this.followers?.network(method,params);return;}
    if(method==='Network.webSocketCreated'&&isDouyinMessageSocket(params.url)){
      const roomId=new URL(params.url).searchParams.get('room_id')||'';
      this.sockets.set(params.requestId,{roomId});
      this.followers?.socketOpened(roomId);
    }else if(method==='Network.webSocketFrameReceived'){
      const socket=this.sockets.get(params.requestId),frame=params.response;
      if(!socket||frame?.opcode!==2||typeof frame.payloadData!=='string')return;
      this.lastFrameAt=this.now();
      try{
        if(frame.payloadData.length>24*1024*1024)throw Error('消息帧过大');
        const decoded=decodeLiveFrame(Buffer.from(frame.payloadData,'base64'),socket,{likesOnly:this.likesOnly});
        this.failures=this.failures.filter(at=>this.now()-at<300000);
        for(const {message,raw}of decoded.messages){
          if(!isRelayableLiveMessage(message,raw))continue;
          const id=`${message.rawType||message.type}-${message.id}`;
          if(message.type!=='like'){
            if(this.seenMessageIds.has(id))continue;
            this.seenMessageIds.add(id);this.seenMessageIdOrder.push(id);
            while(this.seenMessageIdOrder.length>600)this.seenMessageIds.delete(this.seenMessageIdOrder.shift());
          }
          this.status.messageCount++;this.status.lastMessageAt=this.now();
          if(message.type==='gift'){this.status.giftMessageCount++;this.status.lastGiftAt=this.now();}
          this.emit('message',message,raw);
        }
        const first=!this.status.connected;
        this.emitStatus({state:'connected',connected:true,socketConnected:true,relayConnected:true,pageOpen:true,lastFrameAt:this.lastFrameAt,text:'官方网页监听已连接'});
        if(first)void this.followers?.refresh();
      }catch{this.emitStatus({decodeErrorCount:(this.status.decodeErrorCount||0)+1});}
    }else if((method==='Network.webSocketClosed'||method==='Network.webSocketFrameError')&&this.sockets.delete(params.requestId)&&!this.sockets.size){
      this.emitStatus({state:'reconnecting',connected:false,socketConnected:false,text:'网页消息连接中断，等待网页自动恢复'});
      void this.checkHealth();
    }
  }
  async checkHealth(){
    if(!this.currentRoom||!this.watchdogTimer||this.checking)return;
    this.checking=true;const generation=this.generation;let timer;
    try{
      const win=this.window;if(!win||win.isDestroyed()){this.recover(true);return;}
      const page=await Promise.race([win.webContents.executeJavaScript(inspectPage),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5000);})]);
      if(generation!==this.generation)return;
      if (page?.accountConflict) {
        this.pause('account-conflict','采集账号已在其他地方进入直播间。退出另一处直播间后，点「连接直播间」恢复主采集');
        return;
      }
      if(page?.verification){this.requestAttention('verification','直播网页需要完成验证，已打开内置网页；请完成验证后重试采集');return;}
      if(page?.ended){this.lastFrameAt=this.now();this.emitStatus({state:'waiting',connected:false,text:'直播间未开播，等待开播'});return;}
      if(this.followers&&this.status.connected){
        this.emitStatus({statistics:this.followers.snapshot(page?.statistics)});
        void this.followers.refresh();
      }
      if(this.now()-this.lastFrameAt>90000)this.recover(false);
    }catch{if(generation===this.generation&&this.now()-this.lastFrameAt>90000)this.recover(true);}
    finally{clearTimeout(timer);this.checking=false;}
  }
  recover(recreate){
    if(!this.currentRoom||!this.watchdogTimer)return;
    const now=this.now();this.failures=this.failures.filter(at=>now-at<300000);this.failures.push(now);
    if(this.failures.length>=3){this.requestAttention('error','直播网页多次连接失败，已打开内置网页；请检查登录或完成人机验证后重试采集');return;}
    this.lastFrameAt=now;this.emitStatus({state:'reconnecting',connected:false,text:'正在恢复官方直播网页监听'});
    if(recreate||!this.window||this.window.isDestroyed()){this.destroyWindow();this.createWindow();}
    else{this.sockets.clear();this.window.webContents.reload();}
  }
  requestAttention(state,text){
    if(this.paused)return;
    this.pause(state,text);
    if (this.likesOnly) return;
    const win=this.window;setDouyinAttentionPage(win);
    if(!showDouyinAttentionPage()){this.emitStatus({state:'error',text:'直播网页已关闭，请点击重试采集重新打开'});return;}
    this.attentionWindow=win;
    // Keep a loaded verification document intact. A failed navigation may still
    // be about:blank (or Chromium's empty error document), so showing is not enough.
    if(state!=='verification'&&(this.pageLoadFailed||['','about:blank'].includes(win.webContents.getURL?.()??'')))void this.loadAttentionPage(win);
  }
  async loadAttentionPage(win){
    const room=this.currentRoom,generation=this.generation;this.attentionLoading=true;
    try{
      await win.loadURL(`https://live.douyin.com/${encodeURIComponent(room)}`);
      if(this.window===win&&this.generation===generation){this.pageLoadFailed=false;this.emitStatus({pageOpen:true});}
    }catch(error){
      if(this.window===win&&this.generation===generation)await this.showLoadFailure(win,error.message);
    }finally{if(this.window===win&&this.generation===generation)this.attentionLoading=false;}
  }
  async showLoadFailure(win,error){
    if(this.window!==win||win.isDestroyed()||!this.paused)return;
    const target=`https://live.douyin.com/${encodeURIComponent(this.currentRoom)}`;
    const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>直播网页加载失败</title><style>body{font:16px "Microsoft YaHei",sans-serif;background:#202126;color:#eee;margin:64px;line-height:1.8}main{max-width:760px;margin:auto}h1{font-size:24px}p{overflow-wrap:anywhere}a{display:inline-block;background:#d77c32;color:#fff;padding:10px 24px;border-radius:8px;text-decoration:none}small{color:#bbb}</style><main><h1>直播网页加载失败</h1><p>没有加载到抖音直播网页。请检查网络后重新加载，完成登录或验证后，再回控制台点击“重试采集”。</p><p><small>${escapeHtml(error||this.lastPageError||'网络连接失败')}</small></p><p>${escapeHtml(target)}</p><a href="${escapeHtml(target)}">重新加载直播网页</a></main></html>`;
    this.emitStatus({state:'error',pageOpen:false,text:'直播网页加载失败，已在内置网页显示原因；请重新加载后重试采集'});
    try{await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(html));}catch{/* Keep the original load failure available in the controller. */}
  }
  pause(state,text){clearInterval(this.watchdogTimer);this.watchdogTimer=undefined;this.connecting=false;this.paused=true;this.emitStatus({state,connected:false,socketConnected:false,relayConnected:false,text});}
  destroyWindow(){
    this.followers?.clear();this.followers=undefined;
    const win=this.window;this.window=undefined;this.generation++;this.sockets?.clear();
    if(win&&!win.isDestroyed()){try{win.webContents.debugger.detach();}catch{}win.destroy();}
  }
  stop(){
    clearInterval(this.watchdogTimer);this.watchdogTimer=undefined;this.currentRoom='';this.connecting=false;this.destroyWindow();
    this.seenMessageIds.clear();this.seenMessageIdOrder.length=0;
    this.paused=true;this.emitStatus({state:'idle',connected:false,pageOpen:false,socketConnected:false,relayConnected:false,text:'网页监听已停止'});
  }
}
