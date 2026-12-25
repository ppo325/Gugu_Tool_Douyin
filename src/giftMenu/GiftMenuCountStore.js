import {readFile,mkdir,writeFile,rename,rm} from 'node:fs/promises';
import {dirname} from 'node:path';
import {randomUUID} from 'node:crypto';
import {menuCount} from './GiftMenuModule.js';

export class GiftMenuCountStore {
 constructor({filePath}){this.filePath=filePath;this.deadlines={};this.queue=Promise.resolve();this.latest=null;this.pending=null;this.error=null;}
 async load(){
  let text;try{text=await readFile(this.filePath,'utf8');}catch(error){if(error.code==='ENOENT')return {};throw error;}
  const value=JSON.parse(text);if(value?.version!==1||!value.counts||typeof value.counts!=='object'||Array.isArray(value.counts))throw Error('礼物菜单计数文件格式错误，原文件已保留');
  this.deadlines=Object.fromEntries(Object.entries(value.deadlines||{}).filter(([,end])=>Number.isSafeInteger(end)&&end>Date.now()));
  return Object.fromEntries(Object.entries(value.counts).map(([id,count])=>[id,menuCount(count)]));
 }
 save(counts,deadlines=this.deadlines){
  this.deadlines=deadlines;this.latest={counts:{...counts},deadlines:{...deadlines}};
  if(!this.pending){
   this.pending=this.queue.catch(()=>{}).then(async()=>{
    while(this.latest){const snapshot=this.latest;this.latest=null;const temporary=this.filePath+'.'+randomUUID()+'.tmp';
     try{await mkdir(dirname(this.filePath),{recursive:true});await writeFile(temporary,JSON.stringify({version:1,...snapshot})+'\n','utf8');await commitCounts(temporary,this.filePath);this.error=null;}
     catch(error){this.latest=this.latest||snapshot;this.error=error;await rm(temporary,{force:true}).catch(()=>{});throw error;}
    }
   }).finally(()=>{this.pending=null;});this.queue=this.pending;
  }
  return this.pending;
 }
 async flush(){if(this.latest&&!this.pending)this.save(this.latest.counts,this.latest.deadlines);await this.queue;if(this.error)throw this.error;}
}

// Windows can briefly lock the target during indexing. Never unlink the last good file.
export async function commitCounts(temp,target,move=rename){
 for(let attempt=0;;attempt++){
  try{return await move(temp,target);}
  catch(error){
   if(attempt>=4||!['EPERM','EBUSY','EACCES'].includes(error.code))throw error;
   await new Promise(resolve=>setTimeout(resolve,25*(2**attempt)));
  }
 }
}
