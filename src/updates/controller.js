import {join} from 'node:path';
import {checkFile,downloadLatest} from './release.js';
import {channel} from './channel.js';

export function installUpdates({app,fetcher,dialog,ipcMain,getWindow,requireSender,online}){
  let job,ready,timer,installing=false,status={text:'检查更新'};
  function notify(text){
    status={text,version:ready?.version};const win=getWindow();
    if(win&&!win.isDestroyed())win.webContents.send('release:status',status);
    return status;
  }
  function check(){
    if(job)return job;
    if(ready)return status;
    notify('正在检查更新');let last=-1;
    job=downloadLatest({...channel,fetcher,current:app.getVersion(),folder:join(app.getPath('downloads'),'GuguToolbox'),
      progress:percent=>{if(last!==percent){last=percent;notify('正在下载 '+percent+'%');}}
    }).then(update=>{ready=update;return notify(update?'新版 '+update.version+' 已就绪，点击切换':'已是最新稳定版');})
      .catch(error=>notify(error.message)).finally(()=>{job=null;});
    return job;
  }
  ipcMain.handle('release:action',async event=>{
    requireSender(event);if(!ready)return check();if(installing)return status;
    if(online())return notify('新版已就绪，请断开直播间后再切换');
    installing=true;
    try{
      const result=await dialog.showMessageBox(getWindow(),{type:'question',title:'软件更新',message:'保存配置并启动 '+ready.version+'？',detail:'旧版会保留。新版保存在 '+ready.path,buttons:['稍后','切换新版'],cancelId:0,defaultId:0});
      if(result.response!==1)return status;
      const update=await checkFile(ready);
      if(online())return notify('请断开直播间后再切换');
      app.relaunch({execPath:update.path,args:[]});
      app.quit();
    }catch(error){ready=null;return notify(error.message);}finally{installing=false;}
    return status;
  });
  if(app.isPackaged && channel.repo && channel.publicKey){
    getWindow().webContents.once('did-finish-load',()=>{void check();timer=setInterval(check,6*3600000);});
    app.once('before-quit',()=>clearInterval(timer));
  }
}
