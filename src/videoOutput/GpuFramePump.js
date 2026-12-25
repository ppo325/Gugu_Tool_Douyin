// A single in-flight shared texture. Backpressure drops frames instead of queuing.
export class GpuFramePump{
 constructor({bridge,handle,onFrame=()=>{},onError=()=>{}}){Object.assign(this,{bridge,handle,onFrame,onError});this.stopped=false;this.pending=null;this.dropped=0;this.missingTextures=0;}
 async paint(texture){
  if(this.stopped||this.pending){texture?.release();this.dropped++;return;}
  // Chromium can emit a paint notification without a usable texture while
  // changing compositor surfaces. The source watchdog detects a real outage.
  if(!texture){this.missingTextures++;return;}
  // Start in a microtask so synchronous native exceptions share the release path.
  this.pending=Promise.resolve().then(async()=>{
   const info=texture.textureInfo;
   if(info.pixelFormat!=='bgra')throw Error('不支持的显卡纹理格式：'+info.pixelFormat);
   const result=await this.bridge.submit(this.handle,info.handle.ntHandle,info.contentRect);
   if(!this.stopped)this.onFrame({...result,dropped:this.dropped});
  }).catch(error=>{this.stopped=true;this.onError(error);}).finally(()=>{texture.release();this.pending=null;});
  await this.pending;
 }
 async stop(){this.stopped=true;await this.pending;}
 async repeat(){
  if(this.stopped||this.pending)return;
  // Reuse the native-owned output texture while the page is idle. This lets a
  // newly connected NDI receiver see static scenes without forcing a repaint.
  this.pending=Promise.resolve().then(()=>this.bridge.submit(this.handle,null,{})).then(result=>{if(!this.stopped)this.onFrame({...result,dropped:this.dropped});}).catch(error=>{this.stopped=true;this.onError(error);}).finally(()=>{this.pending=null;});
  await this.pending;
 }
}
