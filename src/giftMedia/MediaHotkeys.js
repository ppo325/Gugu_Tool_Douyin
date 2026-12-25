const named={Left:37,Up:38,Right:39,Down:40,Enter:13,Space:32,Tab:9,Escape:27,Backspace:8,Delete:46,Insert:45,Home:36,End:35,PageUp:33,PageDown:34,numadd:107,numsub:109,nummult:106,numdiv:111,numdec:110};
function code(key){if(/^[A-Z0-9]$/.test(key))return key.charCodeAt(0);if(/^F(?:[1-9]|1\d|2[0-4])$/.test(key))return 111+Number(key.slice(1));if(/^num\d$/.test(key))return 96+Number(key.slice(3));return named[key];}
const modifiers={Control:17,Alt:18,Shift:16,Super:91};
export class MediaHotkeys {
  constructor({readKeys,trigger,onError=()=>{}}){Object.assign(this,{readKeys,trigger,onError});this.bindings=[];this.pressed=new Set();this.generation=0;}
  setRules(rules,enabled,suppressed){
    const previous=JSON.stringify([this.enabled,this.bindings]);
    this.enabled=enabled;this.suppressed=suppressed;
    this.bindings=rules.filter(r=>r.enabled&&r.accelerator).map(r=>{const parts=r.accelerator.split('+');return {id:r.id,key:code(parts.at(-1)),modifiers:parts.slice(0,-1).map(k=>modifiers[k])};}).filter(b=>b.key&&b.modifiers.every(Boolean));
    if(previous!==JSON.stringify([this.enabled,this.bindings])){this.generation++;this.pressed.clear();}
    if(enabled&&this.bindings.length&&!this.timer){this.timer=setInterval(()=>void this.poll(),30);this.timer.unref?.();}
    if(!enabled||!this.bindings.length){clearInterval(this.timer);this.timer=null;this.pressed.clear();}
  }
  async poll(){
    if(this.reading||!this.enabled||!this.bindings.length)return;
    this.reading=true;
    const generation=this.generation;
    try{
      const requested=[...new Set([...Object.values(modifiers),92,...this.bindings.map(b=>b.key)])];
      const result=await this.readKeys(requested);
      if(generation!==this.generation||!this.enabled)return;
      const down=new Set(result.keys||[]),active=new Set();
      for(const binding of this.bindings){
        const matched=down.has(binding.key)&&Object.values(modifiers).every(m=>binding.modifiers.includes(m)?(down.has(m)||(m===91&&down.has(92))):(!down.has(m)&&(m!==91||!down.has(92))));
        if(!matched)continue;active.add(binding.id);
        if(!this.suppressed&&!this.pressed.has(binding.id))this.trigger(binding.id);
      }
      this.pressed=active;
    }catch(error){if(generation===this.generation&&this.enabled)this.onError(error);}finally{this.reading=false;}
  }
  dispose(){this.generation++;this.enabled=false;this.bindings=[];this.pressed.clear();clearInterval(this.timer);this.timer=null;}
}
