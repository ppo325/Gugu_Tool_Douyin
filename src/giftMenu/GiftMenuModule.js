import {EventEmitter} from 'node:events';
import {GiftEventGate,giftIncrement} from '../shared/giftConsumption.js';
import {validateGiftMenuConfig,newGiftMenuId,MENU_COUNT_TRIGGERS} from './giftMenuConfig.js';

export function menuCount(value){const result=String(value??'0');if(!/^\d{1,100}$/.test(result))throw Error('数量请输入非负整数（最多100位）');return BigInt(result).toString();}
export class GiftMenuModule extends EventEmitter {
 constructor({liveHub,config,counts={},deadlines={},enabled=false,now=Date.now}){
  super();Object.assign(this,{liveHub,now,enabled:enabled===true});this.config=validateGiftMenuConfig(config);this.counts=new Map();
  for(const [id,count] of Object.entries(counts))this.counts.set(id,menuCount(count));
  this.deadlines=new Map(Object.entries(deadlines).filter(([,end])=>Number.isSafeInteger(end)&&end>now()));
  this.revision=0;this.error='';this.gate=new GiftEventGate();this.identities=new Map();this.rememberIdentities();this.onMessage=message=>this.consume(message);liveHub.on('message',this.onMessage);
 }
 rememberIdentities(){for(const rule of this.config.rules)this.identities.set(rule.id,rule.giftId?'id:'+rule.giftId:'name:'+rule.giftName);}
 setConfig(value){
  const next=validateGiftMenuConfig(value);for(const rule of next.rules){const identity=rule.giftId?'id:'+rule.giftId:'name:'+rule.giftName;const previous=this.identities.get(rule.id);if(previous!==undefined&&previous!==identity){const old=rule.id;rule.id=newGiftMenuId();next.order[next.order.indexOf(old)]=rule.id;}}
  for(const rule of next.rules)if(!rule.timerEnabled)this.deadlines.delete(rule.id);
  this.config=next;this.rememberIdentities();this.publish();return this.config;
 }
 setEnabled(value){const enabled=value===true;if(enabled===this.enabled)return;this.enabled=enabled;this.publish();}
 getDeadlines(){
  const now=this.now();
  for(const [id,end] of this.deadlines)if(end<=now)this.deadlines.delete(id);
  return Object.fromEntries(this.deadlines);
 }
 clearTimer(id){
  if(this.disposed||!this.config.rules.some(rule=>rule.id===id))throw Error('礼物菜单规则不存在');
  if(this.deadlines.delete(id))this.publish();
 }
 getCounts(){return Object.fromEntries(this.counts);}
 getState(){
  const now=this.now();
  return {enabled:this.enabled,revision:this.revision,rows:this.config.rules.map(rule=>{
   const row={id:rule.id,count:this.counts.get(rule.id)||'0'};
   if(rule.timerEnabled&&this.deadlines.get(rule.id)>now)row.timerEnd=this.deadlines.get(rule.id);
   return row;
  }),error:this.error};
 }
 publish(){this.revision++;this.emit('change',this.getState());}
 consume(message){
  if(this.disposed||!this.enabled||message?.type!=='gift')return;
  const delta=giftIncrement(message);if(!Number.isSafeInteger(delta)||delta<1||!this.gate.accept(message))return;
  const trigger=Object.keys(MENU_COUNT_TRIGGERS).find(key=>this.config[key]?.id===String(message.giftId??''));
  if(trigger){
   this.applyCountTrigger(trigger);
   return;
  }
  const rule=this.config.rules.find(rule=>rule.giftId?String(message.giftId??'')===rule.giftId:rule.giftName&&message.giftName===rule.giftName);
  if(!rule)return;
  const sender={nickname:String(message.nickname||message.userId||message.douyinId||'神秘观众').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,100),avatarUrl:/^(https?:|data:image\/(?:png|webp|jpeg|gif);base64,|\/)/i.test(message.avatarUrl)?String(message.avatarUrl).slice(0,8192):''};
  if(rule.timerEnabled){
   const start=Math.max(this.now(),this.deadlines.get(rule.id)||0);
   const end=start+rule.timerSeconds*delta*1000;
   if(!Number.isSafeInteger(end)){this.error='倒计时超出支持范围';this.publish();return;}
   this.deadlines.set(rule.id,end);
  }
  if(!rule.countEnabled){
   if(rule.timerEnabled)this.publish();
   this.emit('effect',{id:newGiftMenuId(),ruleId:rule.id,kind:'gift',animationOnly:true,delta:'0',quantity:String(delta),at:this.now(),revision:this.revision,sender},message);
   return;
  }
  const total=BigInt(this.counts.get(rule.id)||'0')+BigInt(delta);
  if(total.toString().length>100){this.error='待完成数量已达到100位上限，请先完成或调整数量';this.publish();return;}
  this.changeCount(rule.id,total,'gift',String(delta),sender,message);
 }
 applyCountTrigger(trigger){
  if(this.disposed)return;
  const updates=[];
  for(const {id,countEnabled} of this.config.rules){
   if(!countEnabled)continue;
   const current=BigInt(this.counts.get(id)||'0');
   const count=(trigger==='doubleGift'?current*2n:trigger==='halfGift'?current/2n:0n).toString();
   if(count.length>100){
    this.error='翻倍后待完成数量超过100位上限，本次未修改数量';
    this.publish();
    return;
   }
   if(count!==current.toString())updates.push([id,count]);
  }
  for(const [id,count] of updates)this.counts.set(id,count);
  if(updates.length)this.publish();
 }
 clearCounts(){this.applyCountTrigger('clearGift');}
 changeCount(id,count,kind,delta='0',sender,source){
  const rule=this.config.rules.find(rule=>rule.id===id);
  if(this.disposed||!rule)throw Error('礼物菜单规则不存在');
  if(!rule.countEnabled)return this.getState();
  const next=menuCount(count);if(next===(this.counts.get(id)||'0'))return this.getState();
  delta=(BigInt(next)-BigInt(this.counts.get(id)||'0')).toString();
  const test = String(source?.id ?? '').startsWith('test-');
  this.counts.set(id,next);this.publish();this.emit('effect',{id:newGiftMenuId(),ruleId:id,kind,delta,at:this.now(),revision:this.revision,...(sender?{sender}:{}),...(test?{test}: {})},source);return this.getState();
 }
 decrement(id){if(!this.enabled||this.disposed)return this.getState();const count=BigInt(this.counts.get(id)||'0');return this.changeCount(id,count>0n?count-1n:0n,'decrement','-1');}
 setCount(id,value){return this.changeCount(id,BigInt(menuCount(value)),'adjust');}
 dispose(){this.disposed=true;this.liveHub.off('message',this.onMessage);this.removeAllListeners();}
}
