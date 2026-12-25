import {mkdir,readFile,writeFile,rename,unlink} from 'node:fs/promises';
import {dirname} from 'node:path';

function cleanNotice(value,source){
  if(!value || typeof value!=='object' || value.enabled===false)return null;
  const string=(key,max)=>typeof value[key]==='string' && value[key].trim().length<=max ? value[key].trim() : '';
  const id=string('id',200),title=string('title',120),content=string('content',6000);
  if(!id||!title||!content)return null;
  const date=typeof value.publishedAt==='string' ? Date.parse(value.publishedAt) : NaN;
  return {id,title,content,publishedAt:Number.isFinite(date)?new Date(date).toISOString():'',key:source+'\n'+id};
}

// Independent from presets and broadcast state: only the control console consumes this service.
export class AnnouncementService{
  constructor({filePath,fetch=globalThis.fetch,endpoint,onChange=()=>{},setInterval=globalThis.setInterval,clearInterval=globalThis.clearInterval,intervalMs=30000,timeoutMs=8000,onError=()=>{}}){
    Object.assign(this,{filePath,fetch,endpoint,onChange,setInterval,clearInterval,intervalMs,timeoutMs,onError});
    this.seen=new Set();this.pending=null;this.activeKey=null;this.stopped=false;this.writeQueue=Promise.resolve();
  }
  async load(){
    try{
      const data=JSON.parse(await readFile(this.filePath,'utf8'));
      if(!Array.isArray(data.seen))throw new Error('公告已读记录格式错误');
      this.seen=new Set(data.seen.filter(key=>typeof key==='string'&&key.length<2500));
    }catch(error){if(error.code!=='ENOENT'){this.storageError=error;this.onError(error);}}
  }
  start(){
    if(this.started)return this.poll();
    this.started=true;this.stopped=false;this.ready=this.load();
    this.timer=this.setInterval(()=>this.poll(),this.intervalMs);this.timer?.unref?.();
    return this.poll();
  }
  async poll(){
    await this.ready;
    if(this.stopped)return;
    if(this.inFlight)return this.inFlight;
    this.inFlight=this.check().finally(()=>{this.inFlight=null;});
    return this.inFlight;
  }
  async check(){
    const controller=new AbortController();this.controller=controller;
    const timeout=setTimeout(()=>controller.abort(),this.timeoutMs);timeout.unref?.();
    try{
      const url=new URL(this.endpoint());
      if(!['http:','https:'].includes(url.protocol))return;
      url.hash='';url.search='';this.sourceUrl=url.href;
      const response=await this.fetch(url.href,{signal:controller.signal,cache:'no-store',headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error('公告服务 HTTP '+response.status);
      const raw=await response.text();if(raw.length>65536)throw new Error('公告响应过大');
      const data=JSON.parse(raw);if(!Array.isArray(data?.announcements))throw new Error('公告响应格式错误');
      const notices=data.announcements.map(value=>cleanNotice(value,url.href));
      // A malformed response must not dismiss an already displayed announcement.
      if(notices.some((value,index)=>!value && data.announcements[index]?.enabled!==false))throw new Error('公告内容无效');
      if(this.stopped||controller.signal.aborted)return;
      const notice=notices.filter(Boolean).at(-1)||null;
      if((notice?.key??null)===this.activeKey)return;
      this.activeKey=notice?.key??null;
      this.pending=notice&&!this.seen.has(notice.key)?notice:null;
      this.onChange(this.pending);
    }catch{/* Offline and older servers stay quiet; the next timer retries. */}
    finally{clearTimeout(timeout);if(this.controller===controller)this.controller=null;}
  }
  getPending(){return this.pending ? {...this.pending} : null;}
  async markSeen(key){
    if(typeof key!=='string'||key!==this.pending?.key)return false;
    this.seen.add(key);this.pending=null;
    const data=JSON.stringify({version:1,seen:[...this.seen]});
    this.writeQueue=this.writeQueue.catch(()=>{}).then(async()=>{
      if(this.storageError)throw this.storageError;
      await mkdir(dirname(this.filePath),{recursive:true});
      const temporary=this.filePath+'.tmp';
      try{await writeFile(temporary,data,'utf8');await rename(temporary,this.filePath);}
      finally{await unlink(temporary).catch(()=>{});}
    });
    await this.writeQueue.catch(this.onError);
    return true;
  }
  stop(){this.stopped=true;this.clearInterval(this.timer);this.controller?.abort();return this.writeQueue.catch(()=>{});}
}
