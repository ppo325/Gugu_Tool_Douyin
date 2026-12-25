import {VtsOrbitModule} from '../vtsOrbit/VtsOrbitModule.js';
import {normalizeCalibration} from '../vtsOrbit/orbitConfig.js';
import {transformPoint} from '../vtsOrbit/orbitMotion.js';

const bounded=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;

// Shares the VTS item ownership/permission/model lifecycle with orbit; direct
// throws have their own motion, collision clock, queue and saved calibration.
export class VtsBonkModule extends VtsOrbitModule {
  constructor({onCollision=()=>{},onClear=()=>{},...options}={}){
    super(options);
    this.onCollision=onCollision;
    this.onClear=onClear;
    this.settings={};
  }
  setBonkConfig(settings={},enabled=true){
    this.settings={...settings};
    super.setConfig({enabled,maxConcurrent:8,calibrations:settings.vtsCalibrations,itemSize:.18,animationMode:'impact'});
  }
  async refreshModel(){
    if(this.pendingModelRefresh)return this.pendingModelRefresh;
    const job=super.refreshModel();this.pendingModelRefresh=job;
    try{return await job;}finally{if(this.pendingModelRefresh===job)this.pendingModelRefresh=null;}
  }
  async dispatch(event){
    if(this.disposed||!this.config.enabled||this.calibrating||!this.connected||!this.client?.isAuthorized())return false;
    const generation=this.generation;
    await this.refreshModel();
    if(generation!==this.generation||!this.calibration||this.disposed||!this.config.enabled||this.calibrating||!this.connected||!this.client?.isAuthorized())return false;
    if(this.queued.length>=512){this._fail(Error('砸砸乐队列已满，请降低倍率或增大砸击间隔'));return false;}
    if([...this.active,...this.queued].some(t=>t.event.id===event.id))return false;
    const direction=this.random()<.5?1:-1;
    const min=bounded(this.settings.throwAngleMin,-45,-80,80),max=bounded(this.settings.throwAngleMax,45,-80,80);
    const angle=(Math.min(min,max)+this.random()*Math.abs(max-min))*direction;
    const spinMin=bounded(this.settings.spinSpeedMin,5,0,20),spinMax=bounded(this.settings.spinSpeedMax,10,0,20);
    const duration=bounded(event.flightDurationMs,1000,25,30000);
    const hitAt=bounded(event.impactDelayMs,duration*.5,1,duration);
    const fallSpeed=bounded(this.settings.fallSpeed??this.settings.flightSpeed,1,.1,10);
    const fallDuration=bounded(event.fallDurationMs,bounded(this.settings.throwDuration,.95,.25,30)*1000/fallSpeed,25,300000);
    return new Promise(resolve=>{
      this.queued.push({id:'bonk-'+ ++this.sequence,giftId:event.id,giftName:event.giftName||'礼物',count:1,
        gift:{giftImageUrl:event.image},event:{...event},generation:this.generation,direction,angle,
        spin:(spinMin+this.random()*(spinMax-spinMin))*(this.random()<.5?-1:1),
        duration:hitAt+fallDuration,fallDuration,hitAt,complete:resolve});
      this._pump();
    });
  }
  async _start(task){
    await super._start(task);
    if(task.instanceID&&this._valid(task))task.started=this.now();
    task.complete?.(Boolean(task.instanceID&&this._valid(task)));
    task.complete=null;
    if(!task.instanceID&&this._valid(task))await this.clear(task.id);
  }
  _pose(task,time=this.now()){
    const c=this.calibration,age=Math.max(0,time-task.started),f=Math.min(1,age/task.hitAt);
    const distance=1.65/(c.reference.aspect||1),eased=1-(1-f)**2;
    let x=c.headX-task.direction*distance*(1-eased);
    let y=c.headY+Math.tan(task.angle*Math.PI/180)*distance*(1-eased)*.45;
    const world=transformPoint({x,y},c.reference,this.position);
    const size=Math.max(.001,Math.min(1,.18*bounded(task.event.scale,1,.1,4)*world.scale));
    if(age>=task.hitAt){
      const p=Math.min(1,(age-task.hitAt)/task.fallDuration);
      const head=transformPoint({x:c.headX,y:c.headY},c.reference,this.position);
      const horizontal=bounded(this.settings.physicsHorizontal,1,0,5);
      const acceleration=bounded(this.settings.physicsGravity,1,.1,5);
      const linear=1/(1+3*acceleration),progress=linear*p+(1-linear)*p*p;
      // Falling uses screen gravity, independent of model rotation. Leave
      // room for the entire texture before unloading, even for large gifts.
      const bottom=Math.min(-1.5-size*2,head.y-.8*world.scale);
      world.x=head.x-task.direction*.35*p*horizontal*world.scale/(this.position.aspect||1);
      world.y=head.y+(bottom-head.y)*progress;
    }
    return {x:world.x,y:world.y,size,
      rotation:((age/1000*task.spin*360)%360),front:1};
  }
  async _tick(){
    if(this.calibrating)return super._tick();
    const generation=this.generation;
    try{
      if(this.now()-this.lastPoll>=500)await this.refreshModel();
      if(generation!==this.generation)return;
      const time=this.now(),moves=[];
      for(const task of [...this.active]){
        if(!task.instanceID||!this._valid(task))continue;
        const age=time-task.started;
        if(age>=task.hitAt&&!task.impacted){
          task.impacted=true;
          this.onCollision({eventId:task.event.id,direction:task.direction,angle:task.angle,weight:task.event.weight});
        }
        const p=this._pose(task,time);
        if(age>=task.duration){
          await this._request('ItemMoveRequest',{itemsToMove:[{itemInstanceID:task.instanceID,positionX:p.x,positionY:p.y,
            size:p.size,rotation:p.rotation,order:-1000,timeInSeconds:0,userCanStop:false}]});
          await this.clear(task.id);continue;
        }
        moves.push({itemInstanceID:task.instanceID,positionX:p.x,positionY:p.y,size:p.size,rotation:p.rotation,
          order:-1000,timeInSeconds:0,fadeMode:'linear',userCanStop:false});
        if(generation!==this.generation)return;
      }
      if(moves.length){
        const result=await this._request('ItemMoveRequest',{itemsToMove:moves});
        if(result.movedItems?.some(item=>item.success===false))throw Error('VTS 礼物移动失败');
      }
    }catch(error){if(generation===this.generation){this._fail(error);await this.clear();}}
    finally{this._schedule();}
  }
  async beginCalibration(){
    await this.clear();await this.refreshModel();
    if(!this.model.id)throw Error('请先在 VTS 加载模型');
    this.calibration=normalizeCalibration(this.config.calibrations[this.model.id]||{reference:this.position});
    this.calibrating=true;this._status();this._emit();
    const generation=this.generation,valid=()=>!this.disposed&&this.calibrating&&generation===this.generation;
    try{
      const image=await this.prepareMarker('head');
      if(!valid())return this.getState();
      const id=await this._load(image,this._markerPose('head'),valid);
      if(id&&valid()){this.markers.push({id,kind:'head',index:0});this._schedule();}
      else if(id)await this._unload([id]);
      return this.getState();
    }catch(error){if(valid()){this._fail(error);await this.cancelCalibration();}throw error;}
  }
  async clear(id){
    if(!id)this.onClear();
    for(const task of [...this.active,...this.queued])if(!id||task.id===id){task.complete?.(false);task.complete=null;}
    return super.clear(id);
  }
}
