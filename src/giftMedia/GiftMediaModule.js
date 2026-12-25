import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';
import { GiftEventGate, giftEventIdentity, giftIncrement } from '../shared/giftConsumption.js';
import { normalizeGiftMediaConfig } from './giftMediaConfig.js';
import { findSpecialUser, normalizeEntryMediaCooldown } from '../modules/danmaku/legacy/dist/renderer/assets/specialUsers.js';

const attributionText=(value,max)=>['string','number','bigint'].includes(typeof value)?String(value).replace(/[\u0000-\u001f\u007f-\u009f]/g,'').trim().slice(0,max):'';
const positiveBigInt=value=>{const text=String(value??'').trim();return /^[1-9]\d{0,99}$/.test(text)?BigInt(text):0n;};
const filenameOrder=new Intl.Collator('zh-CN',{numeric:true,sensitivity:'base'});
const folderSignature=(rule,kind)=>{const folder=rule?.[kind+'Folder'];return folder?JSON.stringify([rule[kind+'PlaybackMode'],folder.path,folder.items.map(item=>[item.path,item.name])]):null;};
function snapshotAttribution(value,rule){
  if(value?.source!=='gift'&&value?.source!=='test')return null;
  const testing=value.source==='test',gift=testing?rule:value;
  const quantity=attributionText(value.quantity,101);
  return Object.freeze({
    source:value.source,
    userId:testing?'gugu-test-user':attributionText(value.userId,200),
    nickname:testing?'咕咕大王':attributionText(value.nickname,100)||'观众',
    giftId:attributionText(gift.giftId,200)||attributionText(rule.giftId,200),
    giftName:attributionText(gift.giftName,100)||attributionText(rule.giftName,100),
    giftIcon:attributionText(gift.giftIcon,4096)||attributionText(rule.giftIcon,4096),
    quantity:/^[1-9]\d{0,99}$/.test(quantity)?quantity:'1'
  });
}

export class GiftMediaModule extends EventEmitter {
  constructor({liveHub,config,enabled=false,prepare=async r=>r,playSound=async()=>{},stopSound=async()=>{},setSoundVolume=async()=>{},beginPlayback=async()=>()=>{},now=Date.now,random=Math.random,getSpecialUsers=()=>[]}) {
    super();Object.assign(this,{liveHub,enabled,prepare,playSound,stopSound,setSoundVolume,beginPlayback,now,random,getSpecialUsers});
    this.config=normalizeGiftMediaConfig(config);this.jobs=[];this.remainders=Object.create(null);this.gate=new GiftEventGate();
    this.generation=0;this.current=null;this.busy=false;this.error='';this.soundTimers=[];this.folderPlayback=new Map();
    this.entryCooldowns=new Map();this.entryEvents=new Set();
    this.onMessage=message=>message?.type==='enter'?this.consumeEntry(message):this.consume(message);
    liveHub.on('message',this.onMessage);
  }
  getState(){return {enabled:this.enabled,current:this.current,preparing:this.busy&&!this.current,queueCount:this.jobs.reduce((n,j)=>n+j.count,0n).toString(),remainders:Object.fromEntries(Object.entries(this.remainders).map(([k,v])=>[k,v.toString()])),error:this.error};}
  ruleOptions(){return this.config.rules.map(({id,name,enabled})=>({id,name,enabled}));}
  publish(){this.emit('change',this.getState());}
  setConfig(value){
    const previousOptions=JSON.stringify(this.ruleOptions());
    const next=normalizeGiftMediaConfig(value);
    const nextById=new Map(next.rules.map(rule=>[rule.id,rule]));
    const previousById=new Map(this.config.rules.map(rule=>[rule.id,rule]));
    for(const [key,state] of this.folderPlayback){const [id,kind]=key.split(':');if(folderSignature(nextById.get(id),kind)!==state.signature)this.folderPlayback.delete(key);}
    for(const id of Object.keys(this.remainders)){
      const old=previousById.get(id),rule=nextById.get(id);
      if(!rule||!old||old.giftId!==rule.giftId||old.giftName!==rule.giftName||old.threshold!==rule.threshold||old.randomGift!==rule.randomGift||old.giftValueThreshold!==rule.giftValueThreshold||old.giftValueMax!==rule.giftValueMax||old.enabled!==rule.enabled)delete this.remainders[id];
    }
    this.config=next;
    const options=this.ruleOptions();
    if(JSON.stringify(options)!==previousOptions)this.emit('rule-options',options);
    this.jobs=this.jobs.filter(j=>nextById.get(j.id)?.enabled);
    const active=this.current,edited=nextById.get(active?.rule.id);
    if(edited?.enabled)for(const kind of ['video','audio']){
      const key=kind+'Volume';
      if(active.rule[key]!==edited[key]){
        active.rule[key]=edited[key];
        void Promise.resolve().then(()=>this.setSoundVolume(`gift-media-${kind}-${active.id}`,edited[key]/100)).catch(error=>{this.error=String(error.message||error);this.publish();});
      }
    }
    const activeId=this.current?.rule.id||this.preparingRuleId;
    if(activeId&&!nextById.get(activeId)?.enabled)void this.skip();
    this.publish();
  }
  setEnabled(enabled){if(this.enabled===(enabled===true))return;this.enabled=enabled===true;if(!this.enabled)void this.clear();this.publish();}
  consumeEntry(message){
    if(!this.enabled||this.disposed||String(message.id??"").startsWith("test-"))return;
    const user=findSpecialUser(message,this.getSpecialUsers());
    if(!user?.entryMediaRuleId||!this.config.rules.some(rule=>rule.id===user.entryMediaRuleId&&rule.enabled))return;
    const eventId=giftEventIdentity(message);
    if(eventId){
      if(this.entryEvents.has(eventId))return;
      this.entryEvents.add(eventId);
      if(this.entryEvents.size>10000)this.entryEvents.delete(this.entryEvents.values().next().value);
    }
    const now=this.now(),cooldown=normalizeEntryMediaCooldown(user.entryMediaCooldown)*60000;
    const last=this.entryCooldowns.get(user.match);
    if(last!==undefined&&now-last<cooldown)return;
    this.entryCooldowns.delete(user.match);
    this.entryCooldowns.set(user.match,now);
    if(this.entryCooldowns.size>10000)this.entryCooldowns.delete(this.entryCooldowns.keys().next().value);
    this.trigger(user.entryMediaRuleId);
  }
  consume(message){
    if(!this.enabled||message?.type!=='gift'||!this.gate.accept(message))return;
    const delta=giftIncrement(message);if(!Number.isSafeInteger(delta)||delta<1)return;
    const namedMatches=new Set(this.config.rules.filter(rule=>rule.enabled&&!rule.randomGift&&(rule.giftId ? String(message.giftId||'')===rule.giftId : rule.giftName&&String(message.giftName||'')===rule.giftName)).map(rule=>rule.id));
    const value=positiveBigInt(message.giftValue);
    for(const rule of this.config.rules){
      if(!rule.enabled)continue;
      const matchesNamedGift=namedMatches.has(rule.id);
      const matchesRandomGift=rule.randomGift&&!namedMatches.size&&value>=positiveBigInt(rule.giftValueThreshold)&&(!rule.giftValueMax||value<=positiveBigInt(rule.giftValueMax));
      if(rule.randomGift){if(!matchesRandomGift)continue;this.trigger(rule.id,1n,{source:'gift',userId:message.userId,nickname:message.nickname,giftId:message.giftId,giftName:message.giftName,giftIcon:message.giftImageUrl||message.giftIcon,quantity:String(delta)});continue;}
      if(!matchesNamedGift)continue;
      const total=(this.remainders[rule.id]||0n)+BigInt(delta), threshold=BigInt(rule.threshold);
      this.remainders[rule.id]=total%threshold;
      const times=total/threshold;if(times)this.trigger(rule.id,times,{source:'gift',userId:message.userId,nickname:message.nickname,giftId:message.giftId,giftName:message.giftName,giftIcon:message.giftImageUrl||message.giftIcon,quantity:String(delta)});
    }
    if(namedMatches.size)this.publish();
  }
  trigger(id,count=1n,attribution=null){
    if(!this.enabled||this.disposed)throw Error('请先开启礼物媒体模块');
    const rule=this.config.rules.find(r=>r.id===id&&r.enabled);
    if(!rule)throw Error('规则不存在或已关闭');
    count=BigInt(count);if(count<1n)return;
    attribution=snapshotAttribution(attribution,rule);
    const last=this.jobs.at(-1);if(last?.id===id&&last.attribution===null&&attribution===null)last.count+=count;else this.jobs.push({id,count,attribution});
    void this.drain();this.publish();
  }
  async skip(){
    this.generation++;
    if(this.current&&!this.current.cancelled){this.current.cancelled=true;this.publish();}
    if(this.finish){const done=this.cycle;this.finish();await done;}
  }
  async clear(){this.jobs=[];this.generation++;await this.skip();this.current=null;this.publish();}
  selectFolderMedia(rule,kind){
    const folder=rule[kind+'Folder'],key=rule.id+':'+kind,signature=folderSignature(rule,kind);
    let state=this.folderPlayback.get(key);
    if(state?.signature!==signature){state={signature,index:0,lastPath:null};this.folderPlayback.set(key,state);}
    let selected;
    if(rule[kind+'PlaybackMode']==='sequence'){
      // Cache only ordering, not media objects: a later cache upgrade may replace their metadata.
      state.order??=folder.items.map((_,index)=>index).sort((left,right)=>{
        const a=folder.items[left],b=folder.items[right];
        return filenameOrder.compare(a.name||a.path,b.name||b.path)||a.path.localeCompare(b.path);
      });
      selected=folder.items[state.order[state.index%state.order.length]];state.index++;
    }else{
      const alternatives=folder.items.filter(item=>item.path!==state.lastPath),items=alternatives.length?alternatives:folder.items;
      selected=items[Math.floor(this.random()*items.length)];
    }
    state.lastPath=selected.path;return selected;
  }
  async drain(){
    if(this.busy||this.disposed)return;this.busy=true;
    let releaseMusic;
    try{while(this.enabled&&!this.disposed&&this.jobs.length){
      const job=this.jobs[0], generation=this.generation;
      if(--job.count===0n)this.jobs.shift();
      let rule=this.config.rules.find(r=>r.id===job.id&&r.enabled);
      if(!rule)continue;
      const cancelled=Symbol('cancelled'),groups=[];
      let active=true,soundFailure,resolveCycle;
      const isActive=()=>active&&generation===this.generation&&this.enabled&&!this.disposed;
      const report=error=>{if(isActive()){this.error=String(error.message||error);this.publish();}};
      this.cycle=new Promise(resolve=>{resolveCycle=resolve;});
      let finish;
      const waiting=new Promise(resolve=>{finish=()=>resolve(cancelled);});
      this.finish=finish;this.preparingRuleId=rule.id;
      try{
        rule=structuredClone(rule);
        for(const kind of ['video','audio']){
          const folder=rule[kind+'Folder'];
          if(folder){
            if(!folder.items.length)throw Error(`${kind==='video'?'视频':'音频'}文件夹没有可播放媒体：${folder.name}`);
            rule[kind]=this.selectFolderMedia(rule,kind);
          }
          delete rule[kind+'Folder'];
        }
        rule=await Promise.race([Promise.resolve().then(()=>this.prepare(rule)),waiting]);
        if(rule===cancelled||!isActive()||!this.config.rules.some(r=>r.id===job.id&&r.enabled))continue;
        const latest=this.config.rules.find(r=>r.id===job.id);
        rule.videoVolume=latest.videoVolume;rule.audioVolume=latest.audioVolume;
        const duration=rule.video?rule.video.duration:rule.audio?.duration;
        if(!(Number.isFinite(duration)&&duration>0&&duration<=86400))throw Error('请为规则选择有效的视频或音频');
        if(!releaseMusic||releaseMusic.active?.()===false)releaseMusic=await this.beginPlayback();
        if(!isActive())continue;
        this.current={id:randomUUID(),rule,startAt:this.now(),duration,attribution:job.attribution};
        const cycleId=this.current.id;
        this.timer=setTimeout(finish,duration*1000);
        this.publish();
        for(const [kind,source,volume] of [['video',rule.video?.audioPath,rule.videoVolume],['audio',rule.audio?.path,rule.audioVolume]]){
          if(!source||!isActive())continue;
          const fadeInMs=Math.min(duration*1000,rule.audioFadeIn*1000),fadeOutMs=Math.min(duration*1000,rule.audioFadeOut*1000);
          const playbackGroup=`gift-media-${kind}-${cycleId}`;groups.push(playbackGroup);
          Promise.resolve().then(()=>{
            if(!isActive())return;
            return this.playSound({path:source,volume:volume/100,fadeInMs,fadeOutMs,playbackGroup,onStarted:()=>{
              // Native startup can finish after clear/skip; stop only this obsolete play.
              if(!isActive())void Promise.resolve().then(()=>this.stopSound(playbackGroup)).catch(()=>{});
              else {
                const latest=this.config.rules.find(r=>r.id===rule.id)?.[kind+'Volume']??volume;
                if(latest!==volume)void Promise.resolve().then(()=>this.setSoundVolume(playbackGroup,latest/100)).catch(report);
              }
            }});
          }).catch(error=>{if(isActive()){soundFailure=error;finish();}});
          this.soundTimers.push(setTimeout(()=>{
            if(isActive())void Promise.resolve().then(()=>this.stopSound(playbackGroup,fadeOutMs)).catch(report);
          },Math.max(0,duration*1000-fadeOutMs)));
        }
        await waiting;
        if(soundFailure)throw soundFailure;
      }catch(error){if(isActive()){this.error=String(error.message||error);this.jobs=this.jobs.filter(j=>j.id!==job.id);this.publish();}}
      finally{
        active=false;this.finish=null;this.preparingRuleId=null;
        clearTimeout(this.timer);this.soundTimers.forEach(clearTimeout);this.soundTimers=[];
        try{
          if(groups.length){
            const stopped=await Promise.allSettled(groups.map(group=>Promise.resolve().then(()=>this.stopSound(group))));
            const failed=stopped.find(result=>result.status==='rejected');if(failed)throw failed.reason;
          }else await this.stopSound();
        }
        catch(error){this.error=String(error.message||error);}
        this.current=null;resolveCycle();this.publish();
      }
    }}finally{releaseMusic?.();this.busy=false;this.publish();}
  }
  dispose(){this.disposed=true;this.liveHub.off('message',this.onMessage);this.enabled=false;void this.clear();}
}
