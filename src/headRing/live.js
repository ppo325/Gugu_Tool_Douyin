import {stripHeight} from './themes.js';
import {connect} from 'node:net';
import {readFileSync} from 'node:fs';
import {visibleDiameter,ringCenter,textureKey} from './config.js';

export const anchorPng=readFileSync(new URL('./anchor.png',import.meta.url));
// Pins always use the same neutral size. Only the child geometry moves.
export const anchorPose={angle:0,previewSize:Math.sqrt((32000*.28/432-1)/79)};
export function livePose(c,pair){
  const {x,y}=ringCenter(c,0),scale=432/.28;
  return {model:pair.id,front:pair.ids[0],back:pair.ids[1],copies:pair.asset.copies,
    x:x*scale,y:y*scale,width:visibleDiameter(c.size)*scale,angle:c.angle,tilt:c.tilt,
    depth:c.depthPercent/100,thickness:stripHeight(c),speed:c.speed,reverse:c.reverse,
    range:c.followPitch?c.pitchRange*(c.invertPitch?1:-1):0};
}

// Probe only on an authorized local VTS connection. The plugin renders
// independently of the pipe. Its replies are for status and preview only.
export class RingLink {
  constructor(report,failed,path='\\\\.\\pipe\\GuguHeadRing-v1'){
    this.report=report;this.failed=failed;this.path=path;
  }
  open(){
    if(this.ready)return Promise.resolve(true);
    if(this.connecting)return this.connecting;
    const s=this.socket=connect(this.path);
    this.connecting=new Promise(resolve=>{
      let rest='';
      const watchdog=setInterval(()=>{if(Date.now()-seen>2500)s.destroy();},500);
      let seen=Date.now();
      watchdog.unref?.();
      s.on('error',()=>s.destroy());
      s.once('close',()=>{
        clearInterval(watchdog);
        resolve(false);
        if(s!==this.socket)return;
        const notify=this.ready&&this.active;
        this.close();
        if(notify)this.failed();
      });
      s.setEncoding('utf8');
      s.on('data',chunk=>{
        if(s!==this.socket)return;
        seen=Date.now();
        rest+=chunk;
        if(rest.length>1024)return s.destroy();
        while(rest.includes('\n')){
          const i=rest.indexOf('\n'),line=rest.slice(0,i);rest=rest.slice(i+1);
          if(!this.ready){
            if(line!=='GuguHeadRing/1')return s.destroy();
            this.ready=true;resolve(true);
            this.tick=setInterval(()=>this.send(null),50);this.tick.unref?.();
          }else if(this.active){
            if(line==='error'||line==='pipe-error'||(line==='idle'&&Date.now()-this.sentAt>2000))return s.destroy();
            const match=/^(face|model) (-?\d+)$/.exec(line);
            if(match&&line!==this.last){
              this.last=line;
              const pitch=Number(match[2])/1000;
              if(this.follow&&Math.abs(pitch)<=40)this.report({pitch,source:match[1]==='model'?'ParamAngleY':'FaceAngleY',model:this.model,key:this.key});
              if(!this.confirmed){this.confirmed=true;this.report('实时渲染 · 前后双层已绑定 · 随 VTS 画面逐帧更新');}
            }
          }
        }
      });
    });
    return this.connecting;
  }
  send(command){
    if(!this.ready||this.socket.destroyed)return;
    const body=command?JSON.stringify(command):'';
    const data=Buffer.allocUnsafe(4+Buffer.byteLength(body));
    data.writeUInt32LE(data.length-4);data.write(body,4);
    this.socket.write(data);
  }
  apply(c,pair){
    if(!this.ready)throw Error('实时头环插件未连接');
    const pose=livePose(c,pair);
    const signature=JSON.stringify(pose);
    const changed=pair.asset!==this.asset;
    this.follow=c.followPitch;this.model=pair.id;this.key=textureKey(c);
    if(!changed&&signature===this.signature)return;
    if(changed){pose.png=pair.asset.png;pose.backPng=pair.asset.backPng;}
    this.asset=pair.asset;this.signature=signature;this.last='';
    if(changed)this.confirmed=false;
    this.active=true;this.sentAt=Date.now();
    this.send(pose);
  }
  clear(){
    if(this.active)this.send({});
    this.asset=null;this.active=this.confirmed=false;this.signature='';
  }
  close(){
    clearInterval(this.tick);
    this.socket?.destroy();this.socket=null;this.connecting=null;this.ready=false;
    this.clear();
  }
}
