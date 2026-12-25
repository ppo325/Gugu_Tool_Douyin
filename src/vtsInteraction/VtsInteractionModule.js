import {VtsOrbitModule} from '../vtsOrbit/VtsOrbitModule.js';
import {normalizeCalibration,DEFAULT_CALIBRATION} from '../vtsOrbit/orbitConfig.js';
import {normalizeInteractionConfig,orbitEndPolicy} from './interactionConfig.js';
import {giftIncrement} from '../shared/giftConsumption.js';
import {transformPoint} from '../vtsOrbit/orbitMotion.js';
import {ellipseContact,bonkOrbitPose,orbitLocal,orbitDuration,orbitApproachPose,ORBIT_TRANSFER_MS,toWorld,giftBounds,keepOutsideEllipse} from './motion.js';

const bound=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
const FRAME_MS=1000/60;
const identity=gift=>String(gift.userId||gift.secUid||gift.douyinId||gift.nickname||'anonymous');
const unitPrice=gift=>bound(gift.giftValue??gift.diamondCount,0,0,1e12);
const batchValue=(gift,count)=>unitPrice(gift)*Math.min(Number.MAX_SAFE_INTEGER,count);
const priority=task=>task.priorityValue??batchValue(task.gift,task.count);
const priceOrder=(a,b)=>priority(b)-priority(a)||(a.arrival??0)-(b.arrival??0);
const freshQueuedTask=(task,generation)=>({...task,generation,cancelled:false,instanceID:undefined,loading:false,started:undefined,motionHitAt:undefined,orbitSpeed:undefined,tilt:undefined,pitch:undefined,heightOffset:undefined,front:undefined,contacting:false,contactQueued:false,expiring:false,updating:false,sorting:false,sortPromise:null,impacted:false,hitStarted:undefined,complete:null});

export class VtsInteractionModule extends VtsOrbitModule {
  constructor({prepareForTask=async()=>{},onCollision=()=>{},onClear=()=>{},...options}={}){
    super(options);
    Object.assign(this,{prepareForTask,onCollision,onClear});
    this.config=normalizeInteractionConfig();this.impact={};this.nextFrameAt=0;
    this.pollStartedAt=0;this.framePending=null;this.latestFrame=null;
  }
  getState(){
    const value=super.getState();
    value.mode=this.config.mode||'bonk';
    value.modelPosition={...this.position};
    const enrich=(rows,tasks)=>rows.map((row,index)=>({...row,senderId:tasks[index].senderId||'',nickname:tasks[index].gift?.nickname||'',avatarUrl:tasks[index].gift?.avatarUrl||'',unitPrice:unitPrice(tasks[index].gift||{}),batchValue:priority(tasks[index]),speedFactor:tasks[index].orbitSpeed??1,phase:tasks[index].contacting?'impact':tasks[index].impacted?'fall':'flight'}));
    value.active=enrich(value.active,this.active);value.queued=enrich(value.queued,this.queued);
    return value;
  }
  setInteractionConfig(config,impact={}){
    const next=normalizeInteractionConfig(config),previous=this.config;
    const policy=orbitEndPolicy(next);
    const reset=previous.mode!==next.mode||orbitEndPolicy(previous)!==policy||(previous.enabled&&!next.enabled);
    this.config=next;this.impact={...impact};
    if(reset){this.gate.reset();void this.clear();}
    else if(this.active.length>next.maxConcurrent){
      const replaceNewest=['orbit','bonk-orbit'].includes(next.mode)&&policy==='newest';
      if(replaceNewest)this.active.sort((a,b)=>b.arrival-a.arrival);
      else if(next.mode==='bonk-orbit'&&policy==='value')this.active.sort(priceOrder);
      const overflow=this.active.splice(next.maxConcurrent);
      for(const task of overflow){
        if(next.mode==='bonk-orbit'||replaceNewest){this._discard(task);continue;}
        task.cancelled=true;void this._unload([task.instanceID]);
        const fresh=freshQueuedTask(task,this.generation);
        task.complete=null;
        this.queued.push(fresh);
      }
    }
    if(!this.calibrating){this.calibration=next.calibrations[this.model.id]??null;this.model.calibrated=!!this.calibration;}
    if(!reset&&JSON.stringify(previous.senderStyle)!==JSON.stringify(next.senderStyle))for(const task of this.active){
      if(task.mode!=='bonk'&&task.instanceID&&(task.mode!=='bonk-orbit'||task.impacted&&!task.contacting)){task.renderedCount=-1;void this._updateBadge(task);}
    }
    this._status();this._emit();this._pump();
  }
  async refreshModel(){
    if(this.pendingModelRefresh)return this.pendingModelRefresh;
    this.pollStartedAt=this.now();
    const job=super.refreshModel();this.pendingModelRefresh=job;
    try{return await job;}finally{if(this.pendingModelRefresh===job)this.pendingModelRefresh=null;}
  }
  _canRun(){return !this.disposed&&this.config.enabled&&!this.calibrating&&this.connected&&this.client?.isAuthorized()&&!!this.calibration;}
  consume(message={}, resolveRule){
    if (['bonk', 'bonk-orbit'].includes(this.config.mode) || !this._canRun()) return false;
    const isGift = !message.type || message.type === 'gift';
    const delta = Number(message.giftDeltaCount);
    if (isGift && (!Number.isFinite(delta) || delta < 1 || !this.gate.accept(message))) return false;
    const match = resolveRule?.(message);
    if (match === false) return false;
    if (match) {
      const gift = isGift ? match.gift : { ...match.gift, giftId: 'event:' + match.rule.id };
      return this._enqueue(gift, isGift ? giftIncrement(message) : match.quantity * match.rule.hitCount);
    }
    if (!isGift || this.impact.rulesOnlyGifts === true) return false;
    if(this.config.triggerMode==='specified'){
      if(!this.config.rules.some(rule=>rule.enabled&&(rule.giftId?String(message.giftId)===rule.giftId:String(message.giftName)===rule.giftName)))return false;
    }else if(Number(message.giftValue??message.diamondCount??0)<this.config.minimumValue)return false;
    return this._enqueue(message,giftIncrement(message));
  }
  _enqueue(gift,count){
    const giftId=String(gift.giftId??gift.giftName??'unknown'),senderId=identity(gift);
    const persistentOrbit=this.config.mode==='orbit'&&orbitEndPolicy(this.config)!=='turns';
    const rankByValue=persistentOrbit&&orbitEndPolicy(this.config)==='value';
    if(persistentOrbit){
      const old=[...this.active,...this.queued].find(task=>task.giftId===giftId&&task.senderId===senderId);
      if (old) {
        old.priorityValue = Math.max(priority(old), batchValue(gift, count));
        old.count = Math.min(Number.MAX_SAFE_INTEGER, old.count + count);
        old.gift = { ...old.gift, giftValue: Math.max(unitPrice(gift), unitPrice(old.gift)),
          giftImageUrl: gift.giftImageUrl || old.gift.giftImageUrl };
        if (old.instanceID) void this._updateBadge(old);
        this._pump();
        return true;
      }
    }
    if(this.queued.length>=128){
      const cheapest=this.queued.reduce((index,task,i)=>priority(task)<priority(this.queued[index])?i:index,0);
      if(rankByValue&&batchValue(gift,count)>priority(this.queued[cheapest]))this.queued.splice(cheapest,1);
      else{this._fail(Error('环绕队列已满，最多等待128批礼物'));return false;}
    }
    const task={id:'interaction-'+ ++this.sequence,giftId,senderId,giftName:String(gift.giftName??giftId),gift:{...gift},count:Math.min(Number.MAX_SAFE_INTEGER,count),
      arrival:this.sequence,priorityValue:batchValue(gift,count),mode:this.config.mode,generation:this.generation,phase:this.random()*Math.PI*2,direction:this.random()<.5?-1:1,
      widthFactor:.85+this.random()*.3,heightFactor:.85+this.random()*.3};
    this.queued.push(task);this._emit();this._pump();return true;
  }
  async dispatch(event){
    if(!['bonk','bonk-orbit'].includes(this.config.mode)||this.disposed||!this.config.enabled||this.calibrating||!this.connected||!this.client?.isAuthorized())return false;
    const generation=this.generation;
    if(!this.model.id||this.now()-this.lastPoll>=500)await this.refreshModel();
    if(generation!==this.generation||!this._canRun())return false;
    const tasks=[...this.active,...this.queued];
    if(tasks.some(task=>task.event?.id===event.id))return false;
    const count=this.config.mode==='bonk-orbit' ? giftIncrement({giftCount:event.orbitGiftCount}) : 1;
    const giftId=String(event.giftId||event.giftName||event.id);
    const senderId=this.config.mode==='bonk-orbit' && event.orbitGiftCount && !event.orbitGiftTest && event.sender ? identity(event.sender) : '';
    const value=bound(event.giftBatchValue,unitPrice(event.sender||event),0,Number.MAX_SAFE_INTEGER);
    const existing=senderId && senderId!=='anonymous' && tasks.find(task=>task.mode==='bonk-orbit'&&
      !task.expiring&&task.senderId===senderId&&task.giftId===giftId);
    if(existing){
      existing.count=Math.min(Number.MAX_SAFE_INTEGER,existing.count+count);
      existing.priorityValue=Math.max(priority(existing),value);
      if(existing.instanceID&&!existing.loading&&existing.impacted&&!existing.contacting)void this._updateBadge(existing);
      this._pump();
      // No new flight or collision was created for the prepared sound.
      return false;
    }
    if(this.queued.length>=512){this._fail(Error('砸头队列已满，最多等待512次'));return false;}
    const fixedSide=this.config.bonkDirectionEnabled;
    const direction=fixedSide?(this.config.bonkDirection==='left'?1:-1):(this.random()<.5?1:-1);
    const a=bound(this.impact.throwAngleMin,-45,-80,80),b=bound(this.impact.throwAngleMax,45,-80,80);
    const angle=(Math.min(a,b)+this.random()*Math.abs(b-a))*Math.PI/180;
    const duration=bound(event.flightDurationMs,1000,25,30000),hitAt=bound(event.impactDelayMs,duration*.5,1,duration);
    const fallSpeed=bound(this.impact.fallSpeed??this.impact.flightSpeed,1,.1,10);
    const fallDuration=bound(event.fallDurationMs,bound(this.impact.throwDuration,.95,.25,30)*1000/fallSpeed,25,300000);
    const spinMin=bound(this.impact.spinSpeedMin,5,0,20),spinMax=bound(this.impact.spinSpeedMax,10,0,20);
    return new Promise(resolve=>{
      this.queued.push({id:'interaction-'+ ++this.sequence,giftId,senderId,giftName:event.giftName||'礼物',gift:{...event.sender,giftId:event.giftId,giftName:event.giftName,giftImageUrl:event.image},count,priorityValue:value,arrival:this.sequence,phase:this.sequence*2.399963229728653,widthFactor:.85+this.random()*.3,heightFactor:.85+this.random()*.3,
        mode:this.config.mode,generation:this.generation,event:{...event},direction,fixedSide,angle,normal:{x:-direction*Math.cos(angle),y:Math.sin(angle)},
        spin:(Math.min(spinMin,spinMax)+this.random()*Math.abs(spinMax-spinMin))*(this.random()<.5?-1:1),hitAt,fallDuration,complete:resolve});
      this._pump();
    });
  }
  _pump(){
    if(!this._canRun())return;
    const policy=orbitEndPolicy(this.config);
    const keepDisplaced=this.config.mode==='orbit'&&policy==='value';
    if(keepDisplaced)this.queued.sort(priceOrder);
    let replacement;
    while((replacement=this._findOrbitReplacement(policy))){
      const incoming=this.queued.splice(replacement.incoming,1)[0];
      const old=this.active.splice(replacement.outgoing,1)[0];
      this._discard(old);
      if(keepDisplaced){
        this.queued.push(freshQueuedTask(old,this.generation));
        this.queued.sort(priceOrder);
      }
      incoming.loading=true;this.active.push(incoming);void this._start(incoming);
    }
    while(this.active.length<this.config.maxConcurrent&&this.queued.length){const task=this.queued.shift();task.loading=true;this.active.push(task);void this._start(task);}
    this._emit();
  }
  _findOrbitReplacement(policy){
    const {mode,maxConcurrent}=this.config;
    if(!['orbit','bonk-orbit'].includes(mode)||policy==='turns'||this.active.length<maxConcurrent||!this.queued.length)return null;
    let outgoing=-1;
    const now=this.now();
    for(let i=0;i<this.active.length;i++){
      const task=this.active[i];
      if(task.expiring)continue;
      if(mode==='bonk-orbit'&&(!task.impacted||task.contacting||now-task.hitStarted<task.fallDuration))continue;
      if(outgoing<0){outgoing=i;continue;}
      const previous=this.active[outgoing];
      if(policy==='value' ? priority(task)<priority(previous) : task.arrival<previous.arrival)outgoing=i;
    }
    if(outgoing<0)return null;
    let incoming=0;
    if(policy==='value'){
      incoming=this.queued.reduce((best,task,i)=>priceOrder(task,this.queued[best])<0?i:best,0);
      if(priority(this.queued[incoming])<=priority(this.active[outgoing]))return null;
    }
    return {incoming,outgoing};
  }
  _discard(task){task.cancelled=true;task.complete?.(false);task.complete=null;void this._unload([task.instanceID]);}
  async _start(task){
    try{
      if(!this._valid(task)||!this.calibration)return;
      if(task.mode!=='bonk'){
        const c=this.config;
        if(task.mode==='orbit-impact'){
          const radius=Math.sqrt(this.random()),angle=this.random()*Math.PI*2;
          task.hitPoint={x:radius*Math.cos(angle),y:radius*Math.sin(angle)};
        }
        task.heightOffset=c.randomHeightEnabled?c.randomHeightMin+this.random()*(c.randomHeightMax-c.randomHeightMin):0;
        task.orbitSpeed=c.randomSpeedEnabled?(c.randomSpeedMin+this.random()*(c.randomSpeedMax-c.randomSpeedMin))/100:1;
        task.tilt=c.randomTiltEnabled?(c.randomTiltMin+this.random()*(c.randomTiltMax-c.randomTiltMin))*Math.PI/180:0;
        task.pitch=c.randomTiltEnabled?(c.randomTiltMin+this.random()*(c.randomTiltMax-c.randomTiltMin))*Math.PI/180:0;
      }
      await this.prepareForTask(task);
      if(!this._valid(task))return;
      const count=task.count,style=this.config.senderStyle,styleKey=JSON.stringify(style),image=await this.prepareGift(task.gift,count,task.mode==='bonk'?{mode:'bonk'}:style);
      if(!this._valid(task))return;
      task.bounds=image.giftBounds;task.texture=image;
      task.started=this.now();
      if(task.mode==='orbit-impact')task.hitAt=orbitDuration(task,this.config.orbitDurationMs)+ORBIT_TRANSFER_MS;
      const id=await this._load(image,this._pose(task),()=>this._valid(task));
      if(!id)return;
      task.instanceID=id;
      await this._sort(task,this._pose(task).front);
      if(!this._valid(task)){await this._unload([id]);return;}
      task.started=this.now();task.loading=false;task.renderedCount=count;task.renderedStyle=styleKey;
      if(task.mode==='orbit-impact'){
        task.hitAt=Math.max(orbitDuration(task,this.config.orbitDurationMs)+ORBIT_TRANSFER_MS,this.nextImpactAt-task.started);
        task.motionHitAt=task.hitAt;
        this.nextImpactAt=task.started+task.hitAt+250;
      }
      if(!['bonk','bonk-orbit'].includes(task.mode))this.onSound('flight');task.complete?.(true);task.complete=null;
      if(!['bonk','bonk-orbit'].includes(task.mode)&&(task.count!==count||styleKey!==JSON.stringify(this.config.senderStyle)))void this._updateBadge(task);
      this._emit();this._schedule();
    }catch(error){if(this._valid(task)){this._fail(error);await this.clear(task.id);}}
    finally{if(!task.instanceID||!this._valid(task)){task.complete?.(false);task.complete=null;}}
  }
  _size(task){
    const intended=task.mode==='bonk'?.18*bound(task.event?.scale,1,.1,4):this.config.itemSize;
    const bounds=giftBounds(task.bounds),extent=Math.max(bounds.halfWidth,bounds.halfHeight)*2;
    return intended*(300/384)/extent;
  }
  _contact(task,normal=task.normal){
    const rotation=['bonk','bonk-orbit'].includes(task.mode)?task.hitAt/1000*task.spin*360:0;
    const modelRotation=(this.position.rotation??0)-(this.calibration.reference.rotation??0);
    if(task.mode==='orbit-impact'){
      const c=this.calibration,b=giftBounds(task.bounds),extent=this._size(task)*2;
      const contactX=c.headX+(task.hitPoint?.x??0)*c.headWidth/2,contactY=c.headY+(task.hitPoint?.y??0)*c.headHeight/2;
      const angle=modelRotation*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
      // Align the visible gift's bottom centre to the sampled model-local point.
      const offsetX=b.centerX*extent,offsetY=(b.centerY-b.halfHeight)*extent;
      return {x:contactX-(offsetX*cos-offsetY*sin)/(c.reference.aspect||1),y:contactY-offsetX*sin-offsetY*cos,contactX,contactY,rotation};
    }
    const contact=ellipseContact(this.calibration,['bonk','bonk-orbit'].includes(task.mode)?normal:{x:0,y:1},this._size(task),task.bounds,rotation-modelRotation);
    return {...contact,rotation};
  }
  _pose(task,time=this.now()){
    const c=this.calibration,size=this._size(task),elapsed=Math.max(0,time-task.started);
    let local,rotation=0,front=1;
    if(['bonk','bonk-orbit'].includes(task.mode)){
      const modelRotation=(this.position.rotation??0)-(c.reference.rotation??0);
      let normal=task.normal;
      if(task.fixedSide&&modelRotation){
        // Convert the fixed screen direction to the rotated calibration frame.
        const angle=modelRotation*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
        normal={x:normal.x*cos-normal.y*sin,y:normal.x*sin+normal.y*cos};
      }
      const contact=this._contact(task,normal),fraction=Math.min(1,elapsed/task.hitAt),distance=1.8*(1-fraction);
      local={x:contact.x+normal.x*distance/(c.reference.aspect||1),y:contact.y+normal.y*distance};
      rotation=elapsed/1000*task.spin*360;
      if(elapsed>=task.hitAt)rotation=contact.rotation;
      local=keepOutsideEllipse(local,c,size,task.bounds,rotation-modelRotation,normal);
      const world=toWorld(local,c,this.position,size);
      if(task.impacted&&task.mode==='bonk-orbit'){
        local=bonkOrbitPose(task,time-task.hitStarted,this.config.orbitDurationMs,c,contact,this.config);
        return {...toWorld(local,c,this.position,size),rotation:local.rotation%360,front:local.front};
      }
      if(task.impacted){
        const p=Math.min(1,Math.max(0,(time-task.hitStarted)/task.fallDuration)),head=toWorld(contact,c,this.position,size);
        const acceleration=bound(this.impact.physicsGravity,1,.1,5),linear=1/(1+3*acceleration),progress=linear*p+(1-linear)*p*p;
        world.x=head.x-task.direction*.5*p*bound(this.impact.physicsHorizontal,1,0,5)*world.scale/(this.position.aspect||1);
        world.y=head.y+(Math.min(-1.6-world.size*2,head.y-.8*world.scale)-head.y)*progress;
        rotation=contact.rotation+(time-task.hitStarted)/1000*task.spin*360;
        const referencePoint=transformPoint(world,this.position,c.reference);
        const protectedPoint=keepOutsideEllipse(referencePoint,c,size,task.bounds,rotation-modelRotation);
        const protectedWorld=toWorld(protectedPoint,c,this.position,size);
        world.x=protectedWorld.x;world.y=protectedWorld.y;
      }
      return {...world,rotation:rotation%360,front};
    }
    const duration=this.config.orbitDurationMs;
    local=orbitLocal(task,elapsed,duration,c,this.config);
    front=local.front;rotation=local.rotation;
    if(task.mode==='orbit-impact'&&elapsed>=orbitDuration(task,duration)){
      local=orbitApproachPose({...task,hitAt:task.motionHitAt??task.hitAt},elapsed,duration,c,this._contact(task),this.config);
      rotation=local.rotation;front=local.front;
    }
    return {...toWorld(local,c,this.position,size),rotation,front};
  }
  _schedule(){
    if(this.timer||this.disposed||(!this.active.some(task=>task.instanceID)&&!this.calibrating))return;
    const now=this.now();
    if(!this.nextFrameAt||this.nextFrameAt<now-FRAME_MS)this.nextFrameAt=now;
    this.nextFrameAt+=FRAME_MS;
    this.timer=setTimeout(()=>{this.timer=null;void this._tick();},Math.max(0,this.nextFrameAt-now));this.timer.unref?.();
  }
  _tick(){
    if(this.disposed)return Promise.resolve();
    if(this.config.mode==='bonk-orbit'&&this._findOrbitReplacement(orbitEndPolicy(this.config)))this._pump();
    const generation=this.generation,time=this.now();
    if(time-Math.max(this.lastPoll,this.pollStartedAt)>=500&&!this.pendingModelRefresh)void this.refreshModel();
    const frame={generation,time,moves:[],contacts:[],expired:[]};
    let orbitContactTaken=this.active.some(task=>task.mode==='orbit-impact'&&(task.contactQueued||task.contacting));
    for(const task of [...this.active]){
      if(!task.instanceID||!this._valid(task)||task.contacting||task.contactQueued||task.expiring)continue;
      const age=time-task.started;
      if(task.mode==='orbit-impact'&&!task.impacted&&age>=task.hitAt){
        if(orbitContactTaken||time<(this.nextAcceptedImpactAt||0))task.hitAt=Math.max(task.hitAt,Math.max(time+FRAME_MS,this.nextAcceptedImpactAt||time+250)-task.started);
        else orbitContactTaken=true;
      }
      const p=this._pose(task,time);
      if((task.mode==='orbit'||task.mode==='bonk-orbit'&&task.impacted)&&this.config.orbitExit==='turns'&&(task.mode==='bonk-orbit'?time-task.hitStarted-task.fallDuration:age)>=orbitDuration(task,this.config.orbitDurationMs)*this.config.orbitTurns/2){frame.expired.push(task);continue;}
      if(task.mode==='bonk'&&task.impacted&&time-task.hitStarted>=task.fallDuration)frame.expired.push(task);
      if(task.mode!=='orbit'&&!task.impacted&&age>=task.hitAt)frame.contacts.push(task);
      if(task.front!==p.front&&!task.sorting){
        task.sorting=true;void this._sort(task,p.front).catch(error=>{if(this._valid(task)){this._fail(error);void this.clear();}}).finally(()=>{task.sorting=false;});
      }
      const move=this._move(task.instanceID,p);
      if(frame.contacts.includes(task)||frame.expired.includes(task))move.timeInSeconds=0;
      frame.moves.push(move);
    }
    if(this.calibrating)for(const marker of this.markers)frame.moves.push(this._move(marker.id,this._markerPose(marker.kind,marker.index)));
    this._schedule();
    if(!frame.moves.length&&!frame.expired.length)return Promise.resolve();
    this.latestFrame=frame;
    return this._flushFrame();
  }
  _move(id,p){return {itemInstanceID:id,positionX:p.x,positionY:p.y,size:p.size,rotation:p.rotation%360,order:-1000,timeInSeconds:.025,fadeMode:'linear',userCanStop:false};}
  _flushFrame(){
    if(this.framePending)return this.framePending;
    const frame=this.latestFrame;this.latestFrame=null;
    if(!frame||frame.generation!==this.generation)return Promise.resolve();
    for(const task of frame.contacts)if(this._valid(task))task.contactQueued=true;
    const job=(async()=>{
      try{
        const validIds=new Set([...this.active.map(task=>task.instanceID),...this.markers.map(marker=>marker.id)]);
        frame.moves=frame.moves.filter(move=>validIds.has(move.itemInstanceID));
        if(frame.moves.length){
          const result=await this._request('ItemMoveRequest',{itemsToMove:frame.moves});
          const currentIds=new Set([...this.active.map(task=>task.instanceID),...this.markers.map(marker=>marker.id)]);
          if(result.movedItems?.some((item,index)=>item.success===false&&currentIds.has(item.itemInstanceID||frame.moves[index]?.itemInstanceID)))throw Error('VTS 礼物移动失败');
        }
        if(frame.generation!==this.generation)return;
        for(const task of frame.contacts)if(this._valid(task)&&!task.impacted&&!task.contacting){
          task.contactQueued=false;task.contacting=true;
          if(task.mode==='orbit-impact')this.nextAcceptedImpactAt=this.now()+250;
          void this._contactHit(task,frame.generation);
        }
        for(const task of frame.expired)if(this._valid(task)&&!task.expiring){task.expiring=true;void this._expire(task);}
      }catch(error){if(frame.generation===this.generation){this._fail(error);await this.clear();}}
    })();
    this.framePending=job;
    void job.finally(()=>{if(this.framePending===job)this.framePending=null;if(this.latestFrame)void this._flushFrame();});
    return job;
  }
  async _contactHit(task,generation){
    try{
      if(task.sorting)await task.sortPromise;
      if(!this._valid(task)||generation!==this.generation)return;
      task.impacted=true;task.hitStarted=this.now();
      const hit={eventId:task.event?.id,direction:task.direction,angle:['bonk','bonk-orbit'].includes(task.mode)?task.angle*180/Math.PI:40+Math.abs(task.tilt)*20,
        weight:['bonk','bonk-orbit'].includes(task.mode)?task.event?.weight:Math.min(this.config.impactMaxStrength,this.config.impactStrength*Math.sqrt(task.count)),isCurrent:()=>this._valid(task)};
      if(['bonk','bonk-orbit'].includes(task.mode)){
        await this.onCollision(hit);task.contacting=false;
        if(task.mode==='bonk-orbit'&&(task.count!==task.renderedCount||task.renderedStyle!==JSON.stringify(this.config.senderStyle)))void this._updateBadge(task);
      }else{
        const effect=Promise.resolve(this.onImpact(hit));
        void effect.catch(()=>{});
        await this._request('ItemAnimationControlRequest',{itemInstanceID:task.instanceID,opacity:0,brightness:-1,framerate:-1,frame:-1});
        await effect;
        if(this._valid(task))await this.clear(task.id);
      }
    }catch(error){if(this._valid(task)){this._fail(error);await this.clear(task.id);}}
  }
  async _expire(task){
    try{
      if(['orbit','bonk-orbit'].includes(task.mode))await this._request('ItemAnimationControlRequest',{itemInstanceID:task.instanceID,opacity:0,brightness:-1,framerate:-1,frame:-1});
      if(this._valid(task))await this.clear(task.id);
    }catch(error){if(this._valid(task)){this._fail(error);await this.clear(task.id);}}
  }
  async _sort(task,front){
    if(task.front===front||!task.instanceID)return;
    if(task.sortPromise)return task.sortPromise;
    const job=super._sort(task,front);task.sortPromise=job;
    try{return await job;}finally{if(task.sortPromise===job)task.sortPromise=null;}
  }
  async _updateBadge(task){
    if(task.updating||!this._valid(task))return;
    task.updating=true;
    try{
      while(this._valid(task)&&(task.count!==task.renderedCount||task.renderedStyle!==JSON.stringify(this.config.senderStyle))){
        const count=task.count,style=this.config.senderStyle,styleKey=JSON.stringify(style),image=await this.prepareGift(task.gift,count,style);
        if(!this._valid(task))return;
        const id=await this._load(image,this._pose({...task,bounds:image.giftBounds}),()=>this._valid(task));if(!id)return;
        const old=task.instanceID;
        if(!this._valid(task)){await this._unload([id]);return;}
        task.instanceID=id;task.bounds=image.giftBounds;task.front=undefined;
        try{await this._sort(task,this._pose(task).front);}finally{await this._unload([old]);}
        task.renderedCount=count;task.renderedStyle=styleKey;
      }
    }catch(error){if(this._valid(task)){this._fail(error);await this.clear();}}
    finally{task.updating=false;}
  }
  async clear(id){
    if(!id){this.onClear?.();this.latestFrame=null;this.nextImpactAt=0;this.nextAcceptedImpactAt=0;this.nextFrameAt=0;}
    for(const task of [...this.active,...this.queued])if(!id||task.id===id){task.complete?.(false);task.complete=null;}
    return super.clear(id);
  }
  async beginCalibration(){
    await this.clear();await this.refreshModel();if(!this.model.id)throw Error('请先在 VTS 加载模型');
    this.calibration=normalizeCalibration(this.config.calibrations[this.model.id]??{...DEFAULT_CALIBRATION,reference:this.position});
    this.calibrating=true;this._status();this._emit();
    const generation=this.generation,valid=()=>generation===this.generation&&this.calibrating&&!this.disposed;
    try{
      const groups=[['head',1],['head-edge',12],['orbit',8]];
      for(const [kind,count] of groups){
        const image=await this.prepareMarker(kind==='head-edge'?'orbit':kind);if(!valid())return this.getState();
        for(let index=0;index<count;index++){
          const id=await this._load(image,this._markerPose(kind,index),valid);if(!id)return this.getState();
          if(!valid()){await this._unload([id]);return this.getState();}
          this.markers.push({id,kind,index});
        }
      }
      this._schedule();return this.getState();
    }catch(error){if(valid()){this._fail(error);await this.cancelCalibration();}throw error;}
  }
  _markerPose(kind,index=0){
    const c=this.calibration;let point;
    if(kind==='head')point={x:c.headX,y:c.headY};
    else{const count=kind==='head-edge'?12:8,angle=index/count*Math.PI*2;
      point=kind==='head-edge'?{x:c.headX+Math.cos(angle)*(c.headWidth??.3)/2,y:c.headY+Math.sin(angle)*(c.headHeight??.25)/2}:
        orbitLocal({phase:0,direction:1,widthFactor:1,heightFactor:1,tilt:0},index/count*this.config.orbitDurationMs/2,this.config.orbitDurationMs,c,this.config);}
    return {...toWorld(point,c,this.position,kind==='head'?.06:kind==='head-edge'?.018:.025),rotation:0};
  }
  async test(count=1){
    if(this.config.mode==='bonk')throw Error('砸头测试请使用礼物规则测试入口');
    if(!this.connected||!this.client?.isAuthorized())throw Error('请先连接并授权 VTS');
    await this.refreshModel();if(!this.calibration)throw Error('请先完成当前模型标定');
    const serial=++this.testSequence|| (this.testSequence=1);
    const result=this._enqueue({giftId:'__interaction_test__-'+serial,giftName:'环绕测试 '+serial,userId:'__test__-'+serial,nickname:'测试观众 '+serial},Math.max(1,Math.floor(Number(count)||1)));
    const task=[...this.active,...this.queued].find(t=>t.giftId==='__interaction_test__-'+serial);
    if(task)task.phase=(serial-1)*2.399963229728653;
    return result;
  }
}
