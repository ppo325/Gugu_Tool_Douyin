import {trackPitch} from './pitch.js';
import {RingLink,anchorPng,anchorPose} from './live.js';
import {createHash} from 'node:crypto';
import {imagePermissionsFor} from '../vts/VtsImagePermissions.js';
import {queueItemOperation} from '../vtsOrbit/VtsOrbitModule.js';
import {forModel,textureKey,stripKey,ringGeometry,normalizeAnchor,vtsPinSize} from './config.js';

// Send both halves in the same event-loop turn. Don't start cleanup until both settle.
async function together(ids,send){
  const replies=await Promise.allSettled(ids.map(send));
  const failure=replies.find(result=>result.status==='rejected');
  if(failure)throw failure.reason;
}

export class HeadRing {
  constructor(client,report){
    this.client=client;this.report=report;this.permissions=imagePermissionsFor(client);
    this.link=new RingLink(report,()=>this.fallback());
    this.config={enabled:false};this.epoch=0;this.modelID='';this.pair=null;
  }
  async probe(){
    if(!this.config.enabled||!this.client.isAuthorized())return false;
    const {hostname}=new URL(this.client.settings?.url||'ws://localhost:8001');
    if(!['localhost','127.0.0.1','[::1]'].includes(hostname))return false;
    return this.link.open();
  }
  fallback(){
    if(this.asset?.live)this.asset=null;
    this.link.close();
    this.report({liveFailed:true});
    this.wake();
  }
  status(message){if(message!==this.message){this.message=message;this.report(message);}}
  cancelPoint(){this.pointSelection?.cancel();}
  async pickPoint(){
    const v=this.client,epoch=this.epoch;
    if(!v.isAuthorized())throw Error('请先连接 VTube Studio');
    if(this.pointSelection)throw Error('正在等待点选，请先取消');
    let finish,timer,result,subscribed=false;
    const clicked=new Promise(resolve=>{finish=resolve;});
    const selection={cancel:()=>{selection.cancelled=true;finish(null);}};
    this.pointSelection=selection;
    const subscribe=subscribe=>v.request('EventSubscriptionRequest',{eventName:'ModelClickedEvent',subscribe,
      config:{onlyClicksOnModel:true}},{timeoutMs:3000});
    try{
      if(await this.permissions.authorize()!=='granted')throw Error('请在 VTS 允许加载挂件图片');
      if(selection.cancelled)return null;
      const model=await v.request('CurrentModelRequest');
      if(!model.modelLoaded)throw Error('请先在 VTS 加载模型');
      if(selection.cancelled)return null;
      v.onModelClick=data=>{
        if(!data?.modelWasClicked||data.mouseButtonID!==0||!Array.isArray(data.artMeshHits))return;
        if(data.loadedModelID!==model.modelID){selection.cancel();return;}
        const hits=data.artMeshHits.filter(hit=>!hit?.isMasked&&hit?.hitInfo?.modelID===model.modelID)
          .sort((a,b)=>a.artMeshOrder-b.artMeshOrder);
        for(const hit of hits){
          const point=normalizeAnchor(hit.hitInfo);
          if(point){finish(point);return;}
        }
      };
      subscribed=true;await subscribe(true);
      if(selection.cancelled)return null;
      this.report('请在 30 秒内用鼠标左键点击 VTS 模型的头顶发丝，避开透明区域');
      timer=setTimeout(selection.cancel,30000);
      const mesh=await clicked;
      if(!mesh||selection.cancelled)return null;
      const current=await v.request('CurrentModelRequest');
      if(!current.modelLoaded||current.modelID!==model.modelID)throw Error('模型已变化，请重新点选');
      result={id:model.modelID,mesh};
    }finally{
      clearTimeout(timer);v.onModelClick=undefined;
      if(subscribed&&v.isAuthorized())await subscribe(false).catch(()=>{});
      this.pointSelection=null;
    }
    return selection.cancelled||epoch!==this.epoch?null:result;
  }
  preview({size,angle,speed,...changes}){
    if(!this.config.enabled||!this.pair)return;
    const c=forModel(this.config,this.modelID);
    if(this.pair.asset.live){
      const next={...c};
      const limits={size:[1,100],angle:[-60,60],speed:[2,30],x:[-600,600],lift:[-600,600],tilt:[-40,40],depthPercent:[25,200],pitchRange:[2,20]};
      for(const [k,n] of Object.entries({size,angle,speed,...changes})){
        const bounds=limits[k];
        if(Array.isArray(bounds)&&Number.isFinite(n))next[k]=Math.max(bounds[0],Math.min(bounds[1],n));
      }
      if(this.link.ready)this.link.apply(next,this.pair);
      return;
    }
    if(c.x||c.lift||this.pair.asset.key!==textureKey(c))return;
    const next={...c};
    if(Number.isFinite(size))next.size=Math.min(100,Math.max(1,size));
    if(Number.isFinite(angle))next.angle=Math.min(60,Math.max(-60,angle));
    if(!c.followPitch&&Number.isFinite(speed)&&speed>=2&&speed<=30){
      const fps=this.asset.steps/speed;
      if(fps>=60&&fps<=120)next.speed=speed;
    }
    // Drag and commit use the same VTS scale curve.
    next.previewSize=Math.min(1,vtsPinSize(next.size,this.asset.resolution));
    this.draft=next;return this.wake();
  }
  sync(c,asset){
    if(!c.enabled){this.link.close();if(this.asset?.live)this.asset=null;}
    if(!c.enabled&&this.config.enabled){
      this.cancelPoint();
      this.epoch++;
    }
    this.draft=null;this.config=c;if(asset)this.asset=asset;
    return this.wake(true);
  }
  reset(c={enabled:false}){
    this.cancelPoint();
    this.link.close();if(this.asset?.live)this.asset=null;
    this.epoch++;this.modelID='';this.message='';
    return this.sync(c);
  }
  wake(sample=false){
    clearTimeout(this.timer);this.dirty=true;this.sample||=sample;
    if(!this.running)this.running=Promise.resolve().then(async()=>{
      while(this.dirty){
        this.dirty=false;const poll=this.sample;this.sample=false;
        try{await this.refresh(poll);}catch(error){this.status(error.message);}
      }
      this.running=null;
      if(this.config.enabled&&this.client.isAuthorized()){
        // VTS follows the ArtMesh natively. Poll only to detect model switches.
        this.timer=setTimeout(()=>this.wake(true),1200);this.timer.unref?.();
      }
    });
    return this.running;
  }
  async unload(ids){
    if(ids.length&&this.client.isAuthorized())await this.client.request('ItemUnloadRequest',{instanceIDs:ids,unloadAllInScene:false,unloadAllLoadedByThisPlugin:false,allowUnloadingItemsLoadedByUserOrOtherPlugins:false});
  }
  async remove(){
    if(this.pair){
      if(this.pair.asset.live)this.link.clear();
      this.pair.stopPitch?.();
      await this.unload(this.pair.ids);
    }
    this.pair=null;this.message='';
  }
  pin(ids,modelID,anchor,c,resolution=this.pair?.asset?.resolution){
    const precise=typeof anchor!=='string';
    const target=precise?anchor:{artMeshID:anchor};
    const pinSize=c.previewSize??ringGeometry(c,resolution).pinSize;
    return together(ids,async itemInstanceID=>{
      const reply=await this.client.request('ItemPinRequest',{pin:true,itemInstanceID,angleRelativeTo:'RelativeToModel',
        sizeRelativeTo:'RelativeToWorld',vertexPinType:precise?'Provided':'Center',pinInfo:{modelID,...target,angle:c.angle,size:pinSize}});
      if(reply.isPinned!==true)throw Error('挂件未绑定成功，请重新点选锚点');
    });
  }
  animate(ids,fps,visible,frame,stops){
    return together(ids,itemInstanceID=>this.client.request('ItemAnimationControlRequest',{itemInstanceID,framerate:fps,
      ...(stops?{setAutoStopFrames:true,autoStopFrames:stops}:{}),frame,brightness:-1,opacity:visible?1:0,setAnimationPlayState:true,animationPlayState:visible}));
  }
  async load(bytes,order,side,live=false){
    const name=live?'gugu-ring-'+side+'.png':'halo-'+side+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.gif';
    const item=await this.client.request('ItemLoadRequest',{fileName:name,customDataBase64:Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength).toString('base64'),
      customDataAskUserFirst:false,unloadWhenPluginDisconnects:true,positionX:5,positionY:5,size:.01,rotation:0,
      order,failIfOrderTaken:true,fadeTime:0,locked:true,smoothing:0},{timeoutMs:30000});
    const id=item.instanceID||item.itemInstanceID;
    if(!id)throw Error('VTS 没有返回挂件编号');
    return id;
  }
  async checkPlayback(pair,mesh,c){
    const {itemInstancesInScene:scene}=await this.client.request('ItemListRequest',{
      includeItemInstancesInScene:true,includeAvailableSpots:false,includeAvailableItemFiles:false
    });
    if(!Array.isArray(scene)||!this.config.enabled||this.pair!==pair)return;
    const layers=pair.ids.map(id=>scene.find(item=>item.instanceID===id));
    if(layers.some(item=>!item)){
      pair.stopPitch?.();
      if(pair.asset.live)this.link.clear();
      await this.unload(layers.filter(Boolean).map(item=>item.instanceID));
      this.pair=null;this.dirty=true;return;
    }
    if(layers.some(item=>item.pinnedToModel===false||item.pinnedArtMeshID&&item.pinnedArtMeshID!==(mesh.artMeshID??mesh))){
      await this.pin(pair.ids,pair.id,mesh,pair.asset.live?anchorPose:c);
    }
    const [front,back]=layers;
    if(front.order<=0||back.order>=0)throw Error('请确认 VTS 前景和后景都有空位，然后重新应用头环');
    if(pair.asset.live)return;
    if(front.currentFrame>=0&&back.currentFrame>=0&&front.frameCount>1&&front.frameCount===back.frameCount){
      const difference=Math.abs(front.currentFrame-back.currentFrame);
      if(Math.min(difference,front.frameCount-difference)>1){
        if(pair.stopPitch)pair.resync=true;
        else await this.animate(pair.ids,pair.fps,true,front.currentFrame);
      }
    }
  }
  async refresh(poll){
    const epoch=this.epoch,v=this.client;
    const active=()=>epoch===this.epoch&&this.config.enabled&&v.isAuthorized();
    if(!active())return this.remove();
    if(poll||!this.modelID){
      const m=await v.request('CurrentModelRequest');
      if(!active())return;
      const id=m.modelLoaded?m.modelID:'';
      if(this.modelID!==id){
        this.draft=null;this.modelID=id;this.modelName=m.modelName;
        this.report({modelID:id,name:m.modelName});
      }
    }
    const id=this.modelID,mesh=this.config.anchors?.[id],asset=this.asset;
    if(this.pair&&(this.pair.id!==id||(this.pair.asset.live&&!this.link.ready)))await this.remove();
    if(!id||!mesh){
      if(this.pair)await this.remove();
      this.status(id?'请点击「点选锚点」为当前模型定位':'等待 VTS 加载模型');return;
    }
    const c=this.draft??forModel(this.config,id);
    const valid=()=>active()&&asset===this.asset&&JSON.stringify(this.config.anchors[id])===JSON.stringify(mesh)&&
      (asset.live?this.link.ready&&asset.key===stripKey(this.config):asset.key===textureKey(forModel(this.config,id)));
    if(!asset||!valid())return;
    const pose=JSON.stringify(asset.live?[id,mesh]:[id,mesh,c.size,c.angle]),fps=asset.live?0:asset.steps/c.speed;
    if(this.pair?.asset===asset||(asset.live&&this.pair?.asset.live)){
      const pair=this.pair;
      if(poll&&pair.pose===pose&&Date.now()-pair.checkedAt>=4500){
        pair.checkedAt=Date.now();
        await this.checkPlayback(pair,mesh,c);
        if(!this.pair||!valid())return;
      }
      try{
        if(pair.pose!==pose){await this.pin(pair.ids,id,mesh,asset.live?anchorPose:c);pair.pose=pose;}
        if(asset.live){pair.asset=asset;this.link.apply(c,pair);return;}
        if(pair.fps!==fps){await this.animate(pair.ids,fps,true,-1);pair.fps=fps;}
      }catch(error){await this.remove();throw error;}
    }else{
      if(await this.permissions.refresh()!=='granted')throw Error('点击「点选锚点」并允许 VTS 加载挂件');
      await queueItemOperation(v,async()=>{
        if(!valid())return;
        const list=await v.request('ItemListRequest',{includeAvailableSpots:true,includeItemInstancesInScene:false,includeAvailableItemFiles:false});
        const spots=list.availableSpots||[];
        let orders=[spots.find(n=>n>0),spots.find(n=>n<0)];
        if(orders.includes(undefined)){
          if(!this.pair)throw Error('头环需要一个前景和一个后景挂件位，请在 VTS 中腾出位置');
          orders=this.pair.orders;await this.remove();
        }
        const ids=[];let installed=false;
        try{
          // Off-screen loading prevents a half ring flashing at the model origin.
          for(const [index,side] of ['front','back'].entries()){
            if(!valid())return;
            ids.push(await this.load(asset.live?anchorPng:asset[side],orders[index],side,asset.live));
          }
          if(!valid())return;
          const track=!asset.live&&c.followPitch;
          const stops=track?asset.angles.map((_,i)=>(i+1)*asset.clipFrames-1):undefined;
          const initial=track?asset.angles.indexOf(c.tilt)*asset.clipFrames:0;
          if(!asset.live)await this.animate(ids,fps,false,initial,stops);
          const current=await v.request('CurrentModelRequest');
          if(!valid()||!current.modelLoaded||current.modelID!==id)return;
          await this.pin(ids,id,mesh,asset.live?anchorPose:c,asset.resolution);
          if(!valid())return;
          const started=performance.now();
          if(!asset.live)await this.animate(ids,fps,true,initial);
          if(!valid())return;
          await this.remove();
          this.pair={ids,orders,asset,id,pose,fps,checkedAt:Date.now()};installed=true;
          if(asset.live)this.link.apply(c,this.pair);
          else if(track)this.pair.stopPitch=trackPitch(this,this.pair,c,started);
        }finally{if(!installed)await this.unload(ids);}
      });
    }
    if(!asset.live&&valid()&&this.pair?.asset===asset){
      const hint=ringGeometry(c,asset.resolution).constrained?' · 偏移超过 VTS 贴图上限，已限制移动距离。请就近重新点选锚点':asset.limited?' · 兼容模式下单个头环的 GIF 超出容量预算，已降低贴图分辨率。可就近重新点选锚点、缩短每圈用时，或启用实时头环插件。':'';
      const motion=c.followPitch?' · 俯仰 '+asset.angles.length+' 档':'';
      this.status('锚点已绑定 · '+this.modelName+' · 前后双层已锁定 · 环宽 '+((asset.resolution??432)-4)+' px'+motion+' · 旋转 '+Number(fps.toFixed(2))+' fps'+hint);
    }
  }
}
