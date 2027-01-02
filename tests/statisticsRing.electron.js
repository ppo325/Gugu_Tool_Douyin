import {app,BrowserWindow} from 'electron';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
app.setPath('userData',mkdtempSync(join(tmpdir(),'stats-ring-')));
app.disableHardwareAcceleration();
async function run(){
await app.whenReady();
try{
 const win=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false}});
 await win.loadFile(join(process.cwd(),'src/headRing/themes.js'));
 async function measure(){
  const {normalizeHeadRing}=await import('./config.js');
  for(const speed of [4.3,8.3,16.1]){
   const c=normalizeHeadRing({theme:'slSmile',text:'欢迎来到直播间 这里是猫条直播间',thickness:88,textSize:70,size:40,speed,followPitch:false});
   const data=await new Promise((resolve,reject)=>{
    const w=new Worker('./encode.js',{type:'module'});
    w.onmessage=e=>{w.terminate();resolve(e.data);};w.onerror=e=>reject(Error(e.message));w.postMessage(c);
   });
   if(data.error)throw Error(data.error);
   if(speed===16.1&&data.resolution<432)throw Error("Sacrificed pixels before spare frames: "+data.resolution);
   for(const side of [data.front,data.back]){
    const decoder=new ImageDecoder({type:'image/gif',data:side});
    await decoder.tracks.ready;
    if(decoder.tracks.selectedTrack.frameCount!==data.frames||data.fps<60||side.length>=5000000)throw Error('Invalid animation');
    (await decoder.decode({frameIndex:data.frames-1})).image.close();decoder.close();
   }
   console.log(JSON.stringify({speed,res:data.resolution,fps:data.fps,frames:data.frames,bytes:data.front.length}));
  }
 }
 win.webContents.on('console-message',(_e,...args)=>console.log(args[0]?.message||args[1]));
 await win.webContents.executeJavaScript('('+measure.toString()+')()');
 app.exit(0);
}catch(e){console.error(e);app.exit(1);}

}
run().catch(e=>{console.error(e);app.exit(1);});
