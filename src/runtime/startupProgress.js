import {writeFileSync,renameSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
let completed=false;
let revision=0,terminalPending=false;
export function reportStartupProgress(percent,message){
 const file=process.env.GUGU_STARTUP_STATUS_FILE;
 if(!file||!process.env.APPDATA||completed||terminalPending)return;
 const root=resolve(join(process.env.APPDATA,'gugu-live-toolbox','startup'));
 if(dirname(resolve(file)).toLowerCase()!==root.toLowerCase())return;
 const current=++revision;
 if(percent===100||percent<0)terminalPending=true;
 function persist(attempt=0){
 if(current!==revision||completed)return;
 try{
  const temporary=file+'.tmp';
  writeFileSync(temporary,String(percent)+'\n'+String(message).replace(/[\r\n]/g,' ')+'\n');
  renameSync(temporary,file);
  if(percent===100||percent<0)completed=true;
 }catch(error){
  // Windows may deny replacement while the launcher reads the old file.
  // Retry without blocking startup; newer stages supersede older retries.
  if(attempt<30&&['EPERM','EBUSY','EACCES'].includes(error.code)){
   setTimeout(()=>persist(attempt+1),100).unref();
  }
 }
 }
 persist();
}
