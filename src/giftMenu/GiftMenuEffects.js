// Only the main process plays audio; all output clients draw the same event.
export class GiftMenuEffects {
 constructor({prepareSound,playSound,stopSound=()=>{},getOptions,onError=()=>{},now=Date.now}){Object.assign(this,{prepareSound,playSound,stopSound,getOptions,onError,now});this.prepared=new Map();this.seen=new Set();}
 play(effect){
  const options=this.getOptions();if(this.disposed||!options.enabled||options.volume<=0||!effect||this.seen.has(effect.id)||Math.abs(this.now()-effect.at)>500)return;
  this.seen.add(effect.id);if(this.seen.size>512)this.seen.delete(this.seen.values().next().value);
  let delta;try{delta=BigInt(effect.delta);}catch{return;}if(!delta)return;
  const name=delta>0n?'increase':'decrease';
  if(!this.prepared.has(name))this.prepared.set(name,Promise.resolve().then(()=>this.prepareSound(name)).then(path=>({path}),error=>{this.prepared.delete(name);return {error};}));
  void this.prepared.get(name).then(async result=>{
   const current=this.getOptions();if(this.disposed||!current.enabled||current.volume<=0||this.now()-effect.at>500)return;
   if(result.error){this.onError(result.error);return;}
   try{await this.playSound({path:result.path,volume:current.volume});}catch(error){if(!this.disposed)this.onError(error);}
  });
 }
 dispose(){this.disposed=true;Promise.resolve(this.stopSound()).catch(this.onError);this.seen.clear();}
}
