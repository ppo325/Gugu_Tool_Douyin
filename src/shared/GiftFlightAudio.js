// Main-process audio only. Each flight owns its pending cues, not the whole channel.
export class GiftFlightAudio {
  constructor({prepareSounds,playSound,stopSound=()=>{},setVolume=()=>{},onError=()=>{},now=Date.now,cues,durationMs,lazy=false}) {
    Object.assign(this,{prepareSounds,playSound,stopSound,setVolume,onError,now,cues,durationMs});
    this.records=new Map();this.volume=1;this.playing=false;
    if(!lazy)this.prepare();
  }
  prepare(){
    if(this.prepared)return this.prepared;
    const job=Promise.resolve().then(this.prepareSounds).then(paths=>({paths}),error=>{if(this.prepared===job)this.prepared=null;return {error};});
    this.prepared=job;return job;
  }
  updateFlights(effects,{enabled=true,volume=1,legacy=false}={}) {
    if(this.disposed||!enabled){this.cancel();return;}
    this.prepare();
    if(volume!==this.volume&&this.playing)void Promise.resolve().then(()=>this.setVolume(volume)).catch(this.onError);
    this.volume=volume;
    const ids=new Set(effects.map(effect=>effect.id));let removedEarly=false;
    for(const [id,record]of this.records)if(!ids.has(id)){
      const early=this.now()-record.startedAt<this.durationMs;
      if(legacy&&!effects.length&&!early)continue;
      removedEarly ||= early;this.remove(record);this.records.delete(id);
    }
    if((removedEarly&&!this.records.size)||(legacy&&effects.length&&this.playing&&!this.records.size))this.stop();
    for(const effect of effects){
      if(!effect.id||this.records.has(effect.id))continue;
      const elapsed=Math.max(0,Number(effect.elapsedMs)||0),record={id:effect.id,startedAt:this.now()-elapsed,timers:new Set(),alive:true,reportedError:false};
      this.records.set(record.id,record);
      for(const [name,at,gain=1]of this.cues){
        if(at<=elapsed)continue;
        const timer=setTimeout(()=>{
          record.timers.delete(timer);
          void this.prepare().then(async result=>{
            if(!record.alive||this.disposed||this.now()-record.startedAt-at>120)return;
            if(result.error){if(!record.reportedError){record.reportedError=true;this.onError(result.error);}return;}
            this.playing=true;
            try{await this.playSound({path:result.paths[name],volume:this.volume*gain});}
            catch(error){this.prepared=null;if(record.alive)this.onError(error);}
          });
        },at-elapsed);
        timer.unref?.();record.timers.add(timer);
      }
    }
  }
  remove(record){record.alive=false;for(const timer of record.timers)clearTimeout(timer);record.timers.clear();}
  stop(){if(!this.playing)return;this.playing=false;try{Promise.resolve(this.stopSound()).catch(this.onError);}catch(error){this.onError(error);}}
  cancel(){for(const record of this.records.values())this.remove(record);this.records.clear();this.stop();}
  dispose(){this.disposed=true;this.cancel();}
}
