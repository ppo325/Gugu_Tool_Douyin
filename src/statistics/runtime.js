import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs';
import {createConfigSaveQueue} from '../configSaveQueue.js';
import {GiftEventGate,giftIncrement} from '../shared/giftConsumption.js';
import {amount,identity,roomLikes} from './platform.js';
import {normalize,sourceKey,terms,keyword,realtime,viewDefaults,cleanView,styleDefaults} from './model.js';

const round=n=>Math.round(n*1000)/1000;
const profiles=['landscape','portrait'];
const measure=(rule,record)=>rule.mode==='raise'?round(rule.target+record.times*rule.step):rule.target;
const empty=rule=>({value:realtime(rule.type)||rule.type==='peak'?null:0,times:0,users:new Set(),pulse:null});
const hidden=(r,p)=>r.mode==='hide'&&p.times>0;
const cleanStyle=v=>Object.fromEntries(Object.keys(styleDefaults()).map(k=>[k,v[k]]));
const audience=new Set(['gifters','likers','keywordUsers']);
const bounded=n=>Math.min(9e12,Math.max(0,round(n)));

export class Statistics {
 records=new Map();styles=[];gate=new GiftEventGate();error='';profile='landscape';enabled=false;
 constructor({file,hub,effect,publish,catalog,paused=()=>false}){
  Object.assign(this,{file,hub,effect,publish,catalog,paused});
  this.saves=createConfigSaveQueue({delayMs:450,write:()=>this.write()});
  if(existsSync(file))try{
   const data=JSON.parse(readFileSync(file,'utf8'));
   if(data.version!==1||!Array.isArray(data.records))throw Error();
   for(const {rule,views,value,times,users} of data.records){
    const r=normalize(rule);
    if(this.records.has(r.id)||!Number.isSafeInteger(times)||times<0||!Array.isArray(users)||(!realtime(r.type)&&!(r.type==='peak'&&value===null)&&!Number.isFinite(value)))throw Error();
    const rec=this.make(r,views);
    Object.assign(rec,{value:realtime(r.type)?null:value,times,users:new Set(users)});
    this.records.set(r.id,rec);
   }
   this.styles=data.styles.map(s=>({name:s.name,style:cleanStyle(cleanView(s.style))}));
  }catch{this.invalid=true;this.records.clear();this.error='统计文件无法读取，原文件已保留。请检查 statistics.json';}
  this.listeners={
   message:m=>this.capture(m),metric:m=>this.capture(m,'metric'),
   'room-likes':m=>this.capture(m,'room-likes'),status:s=>this.status(s)
  };
  for(const [k,f] of Object.entries(this.listeners))hub.on(k,f);
 }
 make(rule,views={}){
  const rec={...empty(rule),rule,words:terms(rule),views:{}};
  for(const p of profiles)rec.views[p]=cleanView(views[p],viewDefaults(this.records.size,p));
  return rec;
 }
 sync(enabled,profile){
  profile=profile==='portrait'?'portrait':'landscape';
  if(this.enabled===enabled&&this.profile===profile)return;
  this.enabled=enabled;this.profile=profile;
  for(const rec of this.records.values())rec.pulse=null;
  this.status(this.hub.getStatus?.());this.notify();
 }
 write(){
  if(this.invalid)return;
  try{
   const records=Array.from(this.records.values(),({rule,views,value,times,users})=>({rule,views,value:realtime(rule.type)?null:value,times,users:[...users]}));
   writeFileSync(this.file+'.tmp',JSON.stringify({version:1,records,styles:this.styles}));
   renameSync(this.file+'.tmp',this.file);
   if(this.saveError){this.saveError='';this.notify();}
  }catch(e){this.saveError='进度保存失败 '+e.message;this.notify();}
 }
 state(){
  const rules=Array.from(this.records.values(),rec=>({...rec.rule,view:rec.views[this.profile],value:rec.value,
   goal:measure(rec.rule,rec),times:rec.times,hidden:hidden(rec.rule,rec),pulse:rec.pulse}));
  return {rules,styles:this.styles,profile:this.profile,enabled:this.enabled,error:this.saveError||this.error};
 }
 notify(){
  clearTimeout(this.timer);this.timer=null;
  const state=this.state();
  const items=state.rules.filter(r=>r.visible&&r.enabled&&!r.hidden).map(({id,name,goal,value,times,view,pulse,notice,celebrate})=>
    ({id,name,goal,value,times,view,pulse,notice,celebrate}));
  this.publish(state,{items,profile:this.profile});
 }
 changed(save=true){
  if(save)this.saves.enqueue(true);
  this.timer??=setTimeout(()=>this.notify(),80);
 }
 close(){
  for(const [k,f] of Object.entries(this.listeners))this.hub.off(k,f);
  clearTimeout(this.timer);this.saves.flush();
 }
 needsFans(){
  return this.enabled&&[...this.records.values()].some(({rule})=>rule.type==='fans'&&rule.enabled);
 }
 status(status){
  if(!status)return;
  const snapshot=this.enabled&&status.connected?status.extraInfo?.statistics:null;
  for(const rec of this.records.values()){
   const {type,enabled}=rec.rule;
   if(!enabled||(!realtime(type)&&type!=='peak'))continue;
   const val=snapshot?.[type==='peak'?'online':type];
   if(!Number.isSafeInteger(val)||val<0){
    if(realtime(type)&&rec.value!==null){rec.value=null;this.changed(false);}
   }else if(type==='peak'?rec.value===null||val>rec.value:val!==rec.value)this.set(rec,val,true);
  }
 }
 capture(m,channel='message'){
  if(!this.enabled||!this.records.size||!m||this.paused()||String(m.id||'').startsWith('test-'))return;
  const uid=identity(m);
  if(channel==='metric'){
   if(m.type!=='like')return;
   const n=Number(m.likeCount??m.count);
   if(n>0){this.add('likers',1,uid);if(!roomLikes)this.add('likes',n);}
  }else if(channel==='room-likes'){
   if(roomLikes&&Number.isSafeInteger(m.total)&&Number.isSafeInteger(m.previousTotal))this.add('likes',m.total-m.previousTotal);
  }else if(m.type==='gift'&&this.gate.accept(m)){
   const n=giftIncrement(m),cost=amount(m,n,this.catalog());
   const ids=new Set([m.giftId,...(Array.isArray(m.giftIds)?m.giftIds:[])].filter(Boolean).map(String));
   this.add('giftTotal',cost);this.add('gifters',1,uid);
   for(const rec of this.records.values()){
    const r=rec.rule;
    if(!r.enabled||!['giftCount','giftValue'].includes(r.type))continue;
    const item=r.gifts.find(g=>ids.has(g.id)||(!ids.size&&g.name===m.giftName));
    if(item)this.increment(rec,r.type==='giftValue'?cost:n*(r.points?item.points:1));
   }
  }else if(m.type==='chat'){
   const text=String(m.content??'').trim().toLowerCase();
   this.add('chat',1);
   for(const rec of this.records.values()){
    const r=rec.rule;
    if(r.enabled&&keyword(r.type)&&rec.words.some(w=>r.contains?text.includes(w):text===w))
     this.increment(rec,1,uid);
   }
  }else if(m.type==='follow')this.add('follows',1);
 }
 add(type,n,uid){
  for(const rec of this.records.values())if(rec.rule.enabled&&rec.rule.type===type)this.increment(rec,n,uid);
 }
 increment(rec,n,uid){
  if(!Number.isFinite(n)||n<=0)return;
  const r=rec.rule;
  if(r.mode==='stop'&&rec.times)return;
  if(keyword(r.type)?r.unique:audience.has(r.type)){
   if(!uid||rec.users.has(uid))return;
   rec.users.add(uid);
  }
  this.set(rec,rec.value+n,true,n);
 }
 set(rec,raw,trigger,delta=0){
  const r=rec.rule,goal=measure(r,rec);
  let value=bounded(raw),hits=0;
  if(value>=goal){
   if(r.mode==='cycle'){
    hits=Math.floor(Math.round(value*1000)/Math.round(goal*1000));
    value=round(value-hits*goal);rec.users.clear();
   }else if(r.mode==='raise'){
    hits=1+Math.floor(Math.round((value-goal)*1000)/Math.round(r.step*1000));
   }else{
    if(!rec.times)hits=1;
    if(r.mode==='stop')value=goal;
   }
  }
  rec.value=value;rec.times=Math.min(Number.MAX_SAFE_INTEGER,rec.times+hits);
  const fire=trigger&&this.enabled&&r.enabled;
  const now=Date.now(),recent=rec.pulse?.at>now-80?rec.pulse:null;
  rec.pulse=fire?{at:now,delta:round(delta+(recent?.delta||0)),hits:hits+(recent?.hits||0)}:null;
  this.changed(!realtime(r.type)||hits>0);
  if(fire&&hits)try{this.effect(r,hits);}catch(e){this.error='联动失败 '+e.message;}
 }
 action(action,v={}){
  if(action==='state')return this.state();
  if(this.invalid)throw Error(this.error);
  if(v.profile&&v.profile!==this.profile)throw Error('配置已切换，请重新打开规则');
  const p=this.profile,rec=this.records.get(v.id);
  this.error='';
  if(action==='save'){
   const rule=normalize(v.rule),old=this.records.get(rule.id);
   const changed=old&&sourceKey(rule)!==sourceKey(old.rule);
   if(changed&&!['keep','reset'].includes(v.decision))throw Error('请选择保留或清空进度');
   const next=this.make(rule,old?.views);
   if(old&&!(changed&&v.decision==='reset')){
    next.value=realtime(rule.type)?(rule.type===old.rule.type?old.value:null):old.value??(rule.type==='peak'?null:0);next.times=old.times;next.users=old.users;
   }
   next.views[p]=cleanView(v.view,next.views[p]);
   const view=next.views[p];
   if(old&&v.baseLayout){
    // Keep a drag that finished while the options editor was open.
    for(const field of ['x','y','scale'])if(view[field]===v.baseLayout[field])view[field]=old.views[p][field];
   }
   if(view.group){
    const group=[...this.records.values()].filter(r=>r!==old&&r.views[p].group===view.group);
    for(const field of ['x','y','scale','gap','axis']){
     if(group.length&&old?.views[p].group!==view.group)view[field]=group[0].views[p][field];
     else for(const row of group)row.views[p][field]=view[field];
    }
   }
   this.records.set(rule.id,next);
   this.status(this.hub.getStatus?.());
  }else if(action==='resetAll'){
   for(const row of this.records.values())if(!realtime(row.rule.type))Object.assign(row,empty(row.rule));
  }else if(action==='style'){
   const name=String(v.name||'').trim().slice(0,30);if(!name)throw Error('请填写样式名');
   this.styles=this.styles.filter(s=>s.name!==name);
   if(!v.remove)this.styles.push({name,style:cleanStyle(cleanView(v.view))});
  }else{
   if(!rec)throw Error('找不到统计项');
   if(action==='delete')this.records.delete(v.id);
   else if(action==='toggle'&&['visible','enabled'].includes(v.field)){
    rec.rule[v.field]=!!v.value;rec.pulse=null;
    this.status(this.hub.getStatus?.());
   }else if(action==='layout'){
    if(![v.x,v.y,v.scale].every(Number.isFinite))throw Error('无效位置');
    const group=rec.views[p].group;
    for(const row of this.records.values())if(row===rec||(group&&row.views[p].group===group))
      Object.assign(row.views[p],{x:Math.min(1,Math.max(0,v.x)),y:Math.min(1,Math.max(0,v.y)),scale:Math.min(5,Math.max(.1,v.scale))});
   }else if(action==='reset'||action==='adjust'){
    if(realtime(rec.rule.type))throw Error('实时数据不能手动调整');
    if(action==='reset')Object.assign(rec,empty(rec.rule));
    else{
     if(!Number.isFinite(v.value)||v.value<0||!['add','subtract','set'].includes(v.op))throw Error('请填写非负数值');
     const target=v.op==='set'?v.value:rec.value+(v.op==='add'?v.value:-v.value);
     this.set(rec,target,v.trigger===true,target-rec.value);
    }
   }else throw Error('无效操作');
  }
  this.changed();this.saves.flush();this.notify();return this.state();
 }
}
