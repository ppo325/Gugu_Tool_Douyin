import {EventEmitter} from 'node:events';
import {randomUUID} from 'node:crypto';
import {mergeLikeRankingConfig,normalizeLikeRankingConfig,safeRankingAvatar} from './likeRankingConfig.js';

const clean=value=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,200):'';
const validCount=value=>typeof value==='number'?(Number.isSafeInteger(value)&&value>0?BigInt(value):0n):typeof value==='string'&&/^[0-9]{1,100}$/.test(value)&&BigInt(value)>0n?BigInt(value):0n;
const compareRanks = (a,b) => a.value === b.value ? a.order - b.order : a.value > b.value ? -1 : 1;

function topRanks(rows, limit) {
 const candidates = [];
 let cutoff;
 for (const row of rows) {
  if (cutoff && compareRanks(row,cutoff) >= 0) continue;
  candidates.push(row);
  if (candidates.length >= limit + 128) {
   candidates.sort(compareRanks);
   candidates.length = limit;
   cutoff = candidates[limit - 1];
  }
 }
 return candidates.sort(compareRanks).slice(0,limit);
}
export function normalizeRankingData(value){
 if(!value)return {version:1,sequence:0,rows:[],seen:[]};
 if(value.version!==1||!Array.isArray(value.rows)||value.rows.length>100000||!Number.isSafeInteger(value.sequence)||value.sequence<0)throw Error('点赞榜数据格式错误，原文件已保留');
 const ids=new Set();let sequence=value.sequence;
 const rows=value.rows.map(row=>{
  const id=clean(row?.id),count=validCount(row?.count),order=row?.order;
  if(!id||id==='0'||!count||ids.has(id)||!Number.isSafeInteger(order)||order<0)throw Error('点赞榜用户数据错误，原文件已保留');
  ids.add(id);sequence=Math.max(sequence,order);return {id,nickname:clean(row.nickname)||id,avatarUrl:safeRankingAvatar(row.avatarUrl),count:count.toString(),order};
 });
 return {version:1,sequence,rows,seen:(Array.isArray(value.seen)?value.seen:[]).filter(v=>typeof v==='string'&&v.length<1000).slice(-1000)};
}
export class LikeRankingModule extends EventEmitter{
 constructor({liveHub,config,data,enabled=false,now=Date.now}){
  super();Object.assign(this,{liveHub,now,config:normalizeLikeRankingConfig(config),enabled:enabled===true,revision:0,error:'',timer:null,dirty:false,disposed:false,cache:null});
  const saved=normalizeRankingData(data);this.rows=new Map(saved.rows.map(row=>[row.id,{...row,value:BigInt(row.count)}]));this.seen=new Set(saved.seen);this.sequence=saved.sequence;this.pending=new Map();
  this.total=[...this.rows.values()].reduce((n,row)=>n+row.value,0n);this.onMessage=m=>this.consume(m);liveHub.on('metric',this.onMessage);
 }
 getState(){
  if(!this.cache){const rows=topRanks(this.rows.values(),this.config.displayCount).map(({id,nickname,avatarUrl,value},i)=>({id,nickname,avatarUrl,count:value.toString(),rank:i+1}));this.cache={rows,totalUsers:this.rows.size,totalLikes:this.total.toString()};}
  return {...this.cache,enabled:this.enabled,revision:this.revision,error:this.error};
 }
 getData(){return {version:1,sequence:this.sequence,rows:[...this.rows.values()].map(({value,...row})=>({...row,count:value.toString()})),seen:[...this.seen].slice(-1000)};}
 getUsers({query='',page=0,pageSize=25}={}){
  const search=clean(query).toLocaleLowerCase(),size=Math.max(1,Math.min(100,Math.trunc(Number(pageSize))||25));
  const sorted=[...this.rows.values()].sort(compareRanks);
  const matches = search ? [] : null;
  if (matches) for (const [index,row] of sorted.entries()) {
   if(row.nickname.toLocaleLowerCase().includes(search)||row.id.toLocaleLowerCase().includes(search))matches.push(index);
  }
  const total = matches?.length ?? sorted.length;
  const pages=Math.max(1,Math.ceil(total/size)),current=Math.max(0,Math.min(pages-1,Math.trunc(Number(page))||0));
  const rows = [];
  for(let index=current*size;index<Math.min(total,(current+1)*size);index++){
   const rankIndex=matches ? matches[index] : index;
   const {id,nickname,value}=sorted[rankIndex];
   rows.push({id,nickname,count:value.toString(),rank:rankIndex+1});
  }
  return {rows,total,page:current,pages,pageSize:size,revision:this.revision};
 }
 clearUser(userId){
  if(this.disposed||typeof userId!=='string')return false;
  const row=this.rows.get(userId);if(!row)return false;
  this.rows.delete(userId);this.total-=row.value;this.pending.delete(userId);this.cache=null;this.error='';
  // Keep transport deduplication: replayed old events must not restore cleared likes.
  this.emit('dirty');this.publish();return true;
 }
 setConfig(patch){const next=mergeLikeRankingConfig(this.config,patch);if(JSON.stringify(next)===JSON.stringify(this.config))return this.config;this.config=next;this.cache=null;this.publish();return this.config;}
 setEnabled(value){const enabled=value===true;if(enabled===this.enabled||this.disposed)return;this.enabled=enabled;if(!enabled)this.pending.clear();this.flush();this.publish();}
 publish(){if(!this.disposed){this.revision++;this.emit('change',this.getState());}}
 consume(message){
  if(this.disposed||message?.type!=='like')return;
  const eventId=clean(message.id??message.eventId),room=clean(message.roomId)||clean(this.liveHub.getStatus?.()?.roomId);
  const batchId=clean(message.likeBatchId),key=batchId?room+'|like:'+batchId:eventId?room+'|'+eventId:'';
  if(key){if(this.seen.has(key)||(batchId&&eventId&&this.seen.has(room+'|'+eventId)))return;this.seen.add(key);if(this.seen.size>10000)this.seen.delete(this.seen.values().next().value);}
  if(!this.enabled)return;
  const id=clean(message.userId)||clean(message.douyinId)||clean(message.secUid),delta=validCount(message.likeCount);
  if(!id||id==='0'||!delta)return;
  let row=this.rows.get(id);if(!row&&this.rows.size>=100000){this.error='榜单已达到十万位用户，请清空后开始新一轮';this.publish();return;}
  if(!row)row={id,nickname:clean(message.nickname)||id,avatarUrl:'',value:0n,order:0};
  if((row.value+delta).toString().length>100)return;
  row.nickname=clean(message.nickname)||row.nickname;row.avatarUrl=safeRankingAvatar(message.avatarUrl)||row.avatarUrl;row.value+=delta;row.order=++this.sequence;this.rows.set(id,row);this.total+=delta;this.cache=null;this.dirty=true;
  this.pending.set(id,(this.pending.get(id)||0n)+delta);this.emit('dirty');
  if(!this.timer){this.timer=setTimeout(()=>this.flush(),250);this.timer.unref?.();}
 }
 flush(){
  clearTimeout(this.timer);this.timer=null;if(!this.dirty)return;this.dirty=false;this.publish();
  const visible=new Set(this.getState().rows.map(row=>row.id)),effects=[];
  if(this.enabled)for(const [userId,delta]of this.pending)if(visible.has(userId))effects.push({id:randomUUID(),userId,delta:delta.toString(),at:this.now()});
  this.pending.clear();if(effects.length)this.emit('effects',effects);
 }
 clear(){if(this.disposed)return;clearTimeout(this.timer);this.timer=null;this.pending.clear();this.rows.clear();this.total=0n;this.sequence=0;this.cache=null;this.dirty=false;this.error='';this.emit('dirty');this.publish();}
 dispose(){if(this.disposed)return;this.flush();this.disposed=true;clearTimeout(this.timer);this.liveHub.off('metric',this.onMessage);this.pending.clear();}
}
