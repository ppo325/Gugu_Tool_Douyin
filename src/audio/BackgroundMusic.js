const namedKeys={Left:37,Up:38,Right:39,Down:40,Enter:13,Space:32,Tab:9,Escape:27,Backspace:8,Delete:46,Insert:45,Home:36,End:35,PageUp:33,PageDown:34,numadd:107,numsub:109,nummult:106,numdiv:111,numdec:110};
const inactiveLease=()=>{};
inactiveLease.active=()=>false;
export function musicHotkeyCode(accelerator){
  if(typeof accelerator!=='string'||!accelerator.startsWith('Control+'))return null;
  const key=accelerator.slice(8);
  if(/^[A-Z0-9]$/.test(key))return key.charCodeAt(0);
  if(/^F(?:[1-9]|1\d|2[0-4])$/.test(key))return 111+Number(key.slice(1));
  if(/^num\d$/.test(key))return 96+Number(key.slice(3));
  return Object.hasOwn(namedKeys,key)?namedKeys[key]:null;
}
export function normalizeBackgroundMusic(value={}){
  const delay=Number(value?.resumeDelay??.5);
  return {keySound:value?.keySound===true,giftMedia:value?.giftMedia===true,resumeDelay:Number.isFinite(delay)?Math.max(0,Math.min(60,delay)):.5,
    players:Array.from({length:2},(_,i)=>{const p=value?.players?.[i];const accelerator=musicHotkeyCode(p?.accelerator)?p.accelerator:'';return {enabled:p?.enabled===true,accelerator,displayHotkey:accelerator?`Ctrl + ${accelerator.slice(8)}`:'未设置快捷键'};})};
}
export function validateMusicHotkeys(value,conflicts=[]){
  const used=new Set();
  for(const player of value?.players||[]){
    if(!player?.accelerator)continue;
    if(!musicHotkeyCode(player.accelerator))throw Error('播放器快捷键必须是 Ctrl + 一个按键');
    if(used.has(player.accelerator))throw Error('两个播放器的快捷键重复，请分别设置');
    used.add(player.accelerator);
    if(conflicts.includes(player.accelerator))throw Error('播放器快捷键与按键音效或礼物媒体快捷键冲突');
  }
}
export function validateBackgroundMusicConfig(value){
  validateMusicHotkeys(value.backgroundMusic,[...(value.keySound?.bindings||[]).map(b=>b.accelerator),value.keySound?.stopHotkey?.accelerator,...(value.giftMedia?.rules||[]).map(r=>r.accelerator)].filter(Boolean));
}

// One lease per playback; a media queue keeps its lease between clips.
export class BackgroundMusic {
  constructor({config,send,onError=()=>{},onChange=()=>{},setTimer=setTimeout,clearTimer=clearTimeout}){
    Object.assign(this,{send,onError,onChange,setTimer,clearTimer});this.config=normalizeBackgroundMusic(config);
    this.owners=new Set();this.paused=null;this.tail=Promise.resolve();this.timer=null;this.disposed=false;
  }
  enqueue(fn){const next=this.tail.then(fn);this.tail=next.catch(error=>this.onError(error));return next;}
  cancelRestore(){if(this.timer!==null)this.clearTimer(this.timer);this.timer=null;}
  setConfig(config){
    this.config=normalizeBackgroundMusic(config);
    for(const owner of this.owners)if(!this.config[owner.module])this.owners.delete(owner);
    if(!this.owners.size)this.scheduleRestore();
  }
  async begin(module){
    if(this.disposed||!['keySound','giftMedia'].includes(module)||!this.config[module])return inactiveLease;
    const owner={module};this.owners.add(owner);this.cancelRestore();
    await this.enqueue(async()=>{
      if(!this.owners.has(owner)||(this.paused!==null&&!this.recoveryPending))return;
      const keys=[...new Set(this.config.players.filter(p=>p.enabled&&p.accelerator).map(p=>p.accelerator))];
      this.paused??=[];this.recoveryPending=false;
      for(const key of keys){if(this.paused.includes(key))continue;try{await this.send(key);this.paused.push(key);}catch(error){this.onError(error);}}
      this.onChange();
    });
    const release=()=>{if(this.owners.delete(owner)&&!this.owners.size)this.scheduleRestore();};
    release.active=()=>this.owners.has(owner);return release;
  }
  scheduleRestore(){
    if(this.disposed||this.timer!==null||this.paused===null)return;
    this.timer=this.setTimer(()=>{this.timer=null;void this.enqueue(()=>this.restore());},this.config.resumeDelay*1000);
    this.timer?.unref?.();
  }
  async restore(){
    if(this.owners.size||this.paused===null)return;
    const keys=this.paused,unsent=[];this.paused=null;
    for(const key of keys){try{await this.send(key);}catch(error){if(error.notSent===true)unsent.push(key);this.onError(error);}}
    // Only a definite pre-send rejection is safe to replay; ambiguous transport errors are not.
    this.paused=unsent.length?unsent:null;this.recoveryPending=unsent.length>0;this.onChange();
  }
  canRecover(){return this.recoveryPending===true&&!this.owners.size;}
  recover(){return this.enqueue(()=>{if(this.owners.size)throw Error('请等待联动播放结束再恢复背景音乐');return this.restore();});}
  test(index){
    return this.enqueue(async()=>{
      if(this.disposed||this.owners.size||this.paused!==null)throw Error('请先停止参与联动的播放，再测试播放器快捷键');
      const key=this.config.players[index]?.accelerator;
      if(!key)throw Error('请先设置播放器快捷键');
      await this.send(key);
    });
  }
  dispose(){
    this.disposed=true;this.cancelRestore();this.owners.clear();
    return this.enqueue(()=>this.restore());
  }
}
