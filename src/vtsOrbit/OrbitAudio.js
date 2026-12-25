export class OrbitAudio {
 constructor({getConfig,prepareSound,playSound,stopSound,onError=()=>{}}){Object.assign(this,{getConfig,prepareSound,playSound,stopSound,onError});this.generation=0;this.voices={flight:0,impact:0};this.prepared=new Map();}
 async prepare(kind){
  const c=this.getConfig(),sound=c.sounds?.[kind];
  if(!c.enabled||!sound?.enabled||sound.volume<=0)return null;
  const key=kind+':'+(sound.path||'');
  if(!this.prepared.has(key)){
   const prepared=Promise.resolve().then(()=>this.prepareSound(kind,sound.path)).catch(error=>{if(this.prepared.get(key)===prepared)this.prepared.delete(key);throw error;});
   this.prepared.set(key,prepared);while(this.prepared.size>8)this.prepared.delete(this.prepared.keys().next().value);
  }
  return this.prepared.get(key);
 }
 async play(kind,onStarted){
  const c=this.getConfig(),sound=c.sounds?.[kind],g=this.generation;let started=false;
  const start=()=>{if(started||g!==this.generation)return;started=true;onStarted?.();};
  if(!c.enabled)return;
  if(!sound?.enabled||sound.volume<=0||this.voices[kind]>=3){start();return;}
  this.voices[kind]++;
  try{
   const path=await this.prepare(kind),current=this.getConfig();
   if(g!==this.generation||!current.enabled)return;
   if(!current.sounds?.[kind]?.enabled||!path){start();return;}
   await this.playSound({path,volume:current.sounds[kind].volume,playbackGroup:'vts-orbit-'+kind,overlap:true,onStarted:start});
   start();
  }catch(error){if(g===this.generation){start();this.onError(error);}}
  finally{if(g===this.generation)this.voices[kind]=Math.max(0,this.voices[kind]-1);}
 }
 async clear(){this.generation++;this.voices={flight:0,impact:0};await Promise.all(['flight','impact'].map(kind=>Promise.resolve(this.stopSound('vts-orbit-'+kind)).catch(this.onError)));}
}
