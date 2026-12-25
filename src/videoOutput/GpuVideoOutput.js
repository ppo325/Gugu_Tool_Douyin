import {setTimeout as delay} from 'node:timers/promises';
import {GpuFramePump} from './GpuFramePump.js';
import {loadVideoBridge,findNdiRuntime,probeNdiRuntime} from './nativeBridge.js';
import {VIDEO_ROLES,normalizeVideoOutput,sourceOutputOptions} from './videoOutputConfig.js';

// Each role renders once. Spout and NDI consume the same clean GPU texture.
export class GpuVideoOutput{
 constructor({BrowserWindow,urlForRole,onChange=()=>{},onActive=()=>{},loadBridge=loadVideoBridge}){
  Object.assign(this,{BrowserWindow,urlForRole,onChange,onActive,loadBridge});this.entries=new Map();this.states={};this.closed=false;this.ndiRuntime=null;
 }
 snapshot(){return {sources:structuredClone(this.states),ndiRuntime:this.ndiRuntime};}
 probe(){this.ndiRuntime=probeNdiRuntime();this.onChange(this.snapshot());return this.ndiRuntime;}
 sync(config){
  if(this.closed)return;
  const settings=normalizeVideoOutput(config.videoOutput);
  for(const role of VIDEO_ROLES){
   const options=sourceOutputOptions(settings,role),bounds=config.windows?.stage||{};
   const enabled=options.spout||options.ndi;
   const desired={...options,width:Math.max(1,Math.min(8192,Math.round(bounds.width||1280))),height:Math.max(1,Math.min(8192,Math.round(bounds.height||720))),enabled};
   const key=JSON.stringify(desired);let entry=this.entries.get(role);
   if(entry?.key===key)continue;
   if(!entry){entry={key:'',chain:Promise.resolve(),active:false};this.entries.set(role,entry);}
   entry.key=key;entry.cancelStartup?.();
   entry.chain=entry.chain.catch(()=>{}).then(async()=>{
    if(entry.key!==key||this.closed)return;
    await this.stopSource(role,entry);
    if(entry.key!==key||this.closed)return;
    if(!desired.enabled){this.update(role,{...desired,state:'off',message:'已关闭',spout:false,ndi:false});return;}
    try{await this.startSource(role,entry,desired);}catch(error){await this.stopSource(role,entry);if(entry.key===key&&!this.closed)this.update(role,{...desired,state:'error',spout:false,ndi:false,message:error.message});}
   });
  }
 }
 update(role,state){this.states[role]={...this.states[role],...state};this.onChange(this.snapshot());}
 async startSource(role,entry,options){
  const native=this.loadBridge();const ndiPath=options.ndi?findNdiRuntime():'';
  // Missing NDI does not prevent a selected Spout stream.
  if(options.ndi&&!ndiPath&&!options.spout)throw Error('未安装 NDI 运行库，请在输出设置中打开官方安装页面。');
  if(options.ndi&&options.width%2&&!options.spout)throw Error('NDI 要求画布宽度为偶数，请调整输出尺寸。');
  const ndi=options.ndi&&!!ndiPath&&options.width%2===0;
  const extraNdiError=options.ndi&&!ndi?(ndiPath?'NDI 要求画布宽度为偶数':'未安装 NDI 运行库'):'';
  const handle=native.create({...options,ndi,ndiPath});Object.assign(entry,{native,handle});
  this.update(role,{...options,state:'starting',spout:false,ndi:false,message:'正在建立显卡输出…',frames:0,dropped:0});
  const win=new this.BrowserWindow({width:options.width,height:options.height,useContentSize:true,show:false,frame:false,transparent:true,backgroundColor:'#00000000',enableLargerThanScreen:true,skipTaskbar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,backgroundThrottling:false,offscreen:{useSharedTexture:true,sharedTexturePixelFormat:'argb',deviceScaleFactor:1}}});
  // Windows constrains the initial hidden window to the monitor work area.
  // Restore the full canvas before navigation so portrait textures keep their height.
  win.setContentSize(options.width,options.height);
  entry.window=win;win.webContents.setAudioMuted(true);win.webContents.setFrameRate(options.fps);
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.stopPainting();
  let readyResolve,readyReject,settled=false,loaded=false,lastNotify=0,lastPaint=Date.now();
  const ready=new Promise((resolve,reject)=>{readyResolve=resolve;readyReject=reject;});
  const fail=error=>{
   if(!settled){settled=true;readyReject(error);}
   else if(entry.window===win&&!this.closed){pump.stopped=true;entry.chain=entry.chain.catch(()=>{}).then(async()=>{if(entry.window!==win)return;await this.stopSource(role,entry);this.update(role,{state:'error',spout:false,ndi:false,message:error.message});});}
  };
  entry.cancelStartup=()=>{if(!settled){settled=true;readyReject(Error('输出启动已取消'));}};
  const pump=new GpuFramePump({bridge:native,handle,onError:fail,onFrame:result=>{
   if(entry.window!==win||this.closed)return;
   result.ndiError ||= extraNdiError;
   if(!result.spout&&!result.ndi){fail(Error(result.spoutError||result.ndiError||'显卡输出未能启动'));return;}
   if(!settled){settled=true;entry.active=true;readyResolve();this.onActive(role,true);}
   if(Date.now()-lastNotify>1000){lastNotify=Date.now();this.update(role,{...result,state:result.spoutError||result.ndiError?'partial':'running',message:[result.spoutError,result.ndiError].filter(Boolean).join('；')||'透明画面输出中'});}
  }});entry.pump=pump;
  win.webContents.on('paint',event=>{
   if(!loaded){event.texture?.release();return;}
   lastPaint=Date.now();void pump.paint(event.texture);
  });
  win.webContents.on('render-process-gone',(_event,details)=>fail(Error('输出渲染进程退出：'+details.reason)));
  win.webContents.on('unresponsive',()=>fail(Error('输出渲染无响应')));
  entry.timer=setInterval(()=>{
   if(win.isDestroyed())return;
   if(entry.active&&Date.now()-lastPaint>500)void pump.repeat();
  },500);entry.timer.unref();
  const timeout=setTimeout(()=>fail(Error('未在 15 秒内收到显卡共享纹理，已停止输出。')),15000);timeout.unref();
  const load=async()=>{
   const url=this.urlForRole(role);
   for(let attempt=0;attempt<2;attempt++){
    try{await win.loadURL(url);}catch(error){
     if(settled)return;
     const code=typeof error?.code==='string'&&/^ERR_[A-Z_0-9]+$/.test(error.code)?error.code:'';
     const errno=Number.isInteger(error?.errno)?error.errno:null;
     if(attempt===0&&(code==='ERR_FAILED'||errno===-2)){
      await delay(250);
      if(settled)return;
      continue;
     }
     const detail=[code,errno===null?'':String(errno)].filter(Boolean).join(' ');
     throw Error('本机输出页面加载失败'+(detail?'（'+detail+'）':'')+'。请关闭后重新开启该路输出。');
    }
    if(!settled){loaded=true;win.webContents.startPainting();}
    return;
   }
  };
  try{await Promise.all([load(),ready]);}finally{clearTimeout(timeout);entry.cancelStartup=null;}
 }
 async stopSource(role,entry){
  clearInterval(entry.timer);entry.timer=null;
  const win=entry.window;entry.window=null;
  // Stop painting first, then await the only native task before releasing handles.
  if(win&&!win.isDestroyed())win.webContents.stopPainting();
  const pump=entry.pump;entry.pump=null;await pump?.stop();
  if(entry.handle){entry.native.close(entry.handle);entry.handle=null;}
  if(win&&!win.isDestroyed())win.destroy();
  if(entry.active){entry.active=false;this.onActive(role,false);}
 }
 async dispose(){this.closed=true;for(const entry of this.entries.values())entry.cancelStartup?.();await Promise.all([...this.entries].map(async([role,entry])=>{await entry.chain.catch(()=>{});await this.stopSource(role,entry);}));this.entries.clear();}
}
