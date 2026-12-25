import {readFile,mkdir,writeFile,rename,rm} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {normalizeRankingData} from './LikeRankingModule.js';

export class LikeRankingStore{
 constructor({filePath,onError=()=>{},onSaved=()=>{}}){Object.assign(this,{filePath,onError,onSaved,queue:Promise.resolve(),provider:null,timer:null,error:null});}
 async load(){try{return normalizeRankingData(JSON.parse(await readFile(this.filePath,'utf8')));}catch(error){if(error.code==='ENOENT')return normalizeRankingData();throw error;}}
 schedule(provider){this.provider=provider;if(!this.timer){this.timer=setTimeout(()=>{this.timer=null;void this.writePending().catch(()=>{});},1000);this.timer.unref?.();}}
 writePending(){
  if(!this.provider)return this.queue;
  const provider=this.provider;this.provider=null;
  const operation=this.queue.catch(()=>{}).then(async()=>{
   const data=provider(),temporary=this.filePath+'.'+randomUUID()+'.tmp';
   try{await mkdir(dirname(this.filePath),{recursive:true});await writeFile(temporary,JSON.stringify(data)+'\n','utf8');await rename(temporary,this.filePath);this.error=null;this.onSaved();}
   catch(error){this.provider=this.provider||provider;this.error=error;await rm(temporary,{force:true}).catch(()=>{});this.onError(error);throw error;}
  });this.queue=operation;return operation;
 }
 async flush(){clearTimeout(this.timer);this.timer=null;await this.writePending();if(this.provider)await this.writePending();if(this.error)throw this.error;}
}
