export const RAPID_GIFT_INTERVAL_MS = 80;

// One authoritative clock for all viewers and audio. UI frames never credit gifts.
export class GiftFlightQueue {
  constructor({now=Date.now,impactMs,durationMs,rapid=()=>false,enabled=()=>true,valid=()=>true,readyAt=()=>0,onStart=()=>{},onImpact=()=>{},onFinish=()=>{},onChange=()=>{}}){
    Object.assign(this,{now,impactMs,durationMs,rapid,enabled,valid,readyAt,onStart,onImpact,onFinish,onChange});
    this.active=[];this.pending=[];this.lastStart=-Infinity;this.paused=false;this.timer=null;
  }
  enqueue(job){this.pending.push({...job,hit:false});this.advance();}
  advance(){
    clearTimeout(this.timer);this.timer=null;
    if(this.paused||!this.enabled())return;
    const now=this.now();
    for(const job of [...this.active]){
      if(!this.active.includes(job))continue;
      const age=now-job.startedAt;
      if(!job.hit&&age>=this.impactMs){job.hit=true;this.onImpact(job);}
      if(this.active.includes(job)&&age>=this.durationMs){
        this.active.splice(this.active.indexOf(job),1);this.onFinish(job);
      }
    }
    while(this.pending.length){
      const job=this.pending[0];
      if(!this.valid(job)){this.pending.shift();continue;}
      if(this.readyAt(job)>now)break;
      if(job.animated===false){
        // A nonvisual rule cannot overtake gifts still awaiting their impacts.
        if(this.active.some(j=>!j.hit)||(!this.rapid()&&this.active.length))break;
        this.pending.shift();job.hit=true;this.onImpact(job);continue;
      }
      if(this.active.length&&(!this.rapid()||now-this.lastStart<RAPID_GIFT_INTERVAL_MS))break;
      this.pending.shift();job.startedAt=now;this.lastStart=now;
      this.onStart(job);this.active.push(job);
    }
    this.schedule();
  }
  schedule(){
    clearTimeout(this.timer);this.timer=null;
    if(this.paused||!this.enabled())return;
    const now=this.now();
    const times=this.active.map(job=>job.startedAt+(job.hit?this.durationMs:this.impactMs));
    const next=this.pending[0];
    if(next){
      const barrier=next.animated===false?this.active.filter(j=>!j.hit).map(j=>j.startedAt+this.impactMs):[];
      const canStart=!this.active.length||this.rapid();
      if(canStart)times.push(Math.max(now,this.readyAt(next),next.animated===false?Math.max(now,...barrier):this.lastStart+RAPID_GIFT_INTERVAL_MS));
    }
    if(!times.length)return;
    this.timer=setTimeout(()=>{this.timer=null;this.advance();this.onChange();},Math.max(0,Math.min(...times)-now));
    this.timer.unref?.();
  }
  pause(){clearTimeout(this.timer);this.timer=null;this.paused=true;}
  resume(elapsed){for(const job of this.active)job.startedAt+=elapsed;this.lastStart+=elapsed;this.paused=false;this.advance();}
  remove(predicate){this.active=this.active.filter(job=>!predicate(job));this.pending=this.pending.filter(job=>!predicate(job));this.advance();}
  cancel(keepTail=false){clearTimeout(this.timer);this.timer=null;this.pending=[];this.active=keepTail?this.active.filter(job=>job.hit):[];this.lastStart=-Infinity;this.schedule();}
  settle(){const active=[...this.active],pending=[...this.pending];this.cancel();for(const job of active)if(job.hit)this.onFinish(job);for(const job of [...active.filter(j=>!j.hit),...pending])this.onImpact(job,false);}
}

export function randomGiftShowcase({x=50,y=50,width=30,height=24},random=Math.random){
  const sample=(center,size)=>{const lo=Math.max(0,center-size/2),hi=Math.min(100,center+size/2);return lo+random()*(hi-lo);};
  return {x:sample(x,width),y:sample(y,height)};
}
