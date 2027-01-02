// Only read the public room owner and the corresponding anchor card. Never use
// the viewer account, a fan-club size, rounded text or a chat sender's profile.
const enter='https://live.douyin.com/webcast/room/web/enter/';
const profile='https://live.douyin.com/webcast/user/profile/';
function anchorPoint(){
 const bar=document.querySelector('[data-e2e="rooom-info-bar-anchor"],[data-e2e="live-room-anchor"]');
 const rect=bar?.getBoundingClientRect();
 if(!rect||rect.width<12||rect.height<12)return;
 const x=Math.round(rect.left+Math.min(16,rect.width/2)),y=Math.round(rect.top+rect.height/2);
 if(!bar.contains(document.elementFromPoint(x,y)))return;
 const link=bar.querySelector('a[href*="/user/"]');
 return {x,y,anchor:link?.pathname?.match(/^\/user\/([^/]+)/)?.[1]};
}
function exact(info){
 const n=info?.follower_count;
 if(info?.follower_count_enable!==false&&(typeof n==='number'||typeof n==='string'&&/^\d+$/.test(n))&&Number.isSafeInteger(Number(n))&&Number(n)>=0)return Number(n);
}
export function followerTotal(data,id){
 const card=data?.user_profile,user=data?.user_data;
 if(!id||id==='0'||card?.follow_info?.follower_count_enable===false||user?.follow_info?.follower_count_enable===false)return;
 for(const uid of [card?.base_info?.id_str,user?.id_str])if(uid&&uid!==id)return;
 for(const record of [card?.base_info?.id_str===id&&card,user?.id_str===id&&user]){
  const n=exact(record?.follow_info);
  if(n!==undefined)return n;
 }
}
export class AnchorFollowers {
 constructor(client){this.client=client;this.pending=new Map();}
 reset(){
  clearTimeout(this.retry);clearTimeout(this.leave);
  this.release();
  this.sample=null;this.query=null;this.attempts=0;this.since=null;
  if(this.owner)delete this.owner.initial;
 }
 clear(){
  this.reset();this.pending.clear();this.owner=null;
 }
 release(){
  const win=this.client.window;
  if(this.hovering&&win&&!win.isDestroyed()&&!win.isVisible?.()){
   try{win.webContents.sendInputEvent({type:'mouseMove',x:1,y:1});}catch{/* window closing */}
  }
  this.hovering=false;
 }
 socketOpened(room){
  if(!room)return;
  if(this.owner?.room!==room){this.reset();this.owner={room};}
  void this.refresh();
 }
 valid(owner){
  const c=this.client;
  return owner&&this.owner===owner&&c.followers===this&&!c.paused&&c.window&&!c.window.isDestroyed()&&
   [...c.sockets.values()].some(s=>s.roomId===owner.room);
 }
 snapshot(numbers){
  const next={...numbers};
  const {client:c,sample}=this;
  if(!c.wantsFans())delete next.fans;
  else if(sample&&this.valid(sample.owner)&&c.now()-sample.at<60000)next.fans=sample.value;
  return next;
 }
 publish(value){
  const c=this.client;
  clearTimeout(this.retry);
  this.sample={value,owner:this.owner,at:c.now()};
  c.emitStatus({statistics:{...c.status.statistics,fans:value}});
 }
 // The room socket and the entry response can arrive in either order.
 // Wait for the anchor element independently of chat and follow events.
 schedule(query,delay){
  if(this.sample||this.client.now()-this.since>=12000||this.attempts>=3)return;
  clearTimeout(this.retry);
  this.retry=setTimeout(()=>{
   if(this.query!==query)return;
   this.query=null;void this.refresh();
  },delay);
  this.retry.unref?.();
 }
 async refresh(){
  const {client:c,owner}=this;
  if(!this.valid(owner))return;
  if(!c.wantsFans()){delete owner.initial;return;}
  if(owner.initial!==undefined){
   this.publish(owner.initial);delete owner.initial;return;
  }
  if(c.window.isVisible?.()||c.now()-(this.sample?.at??-Infinity)<10000||c.now()-(this.query?.at??-Infinity)<12000)return;
  const wc=c.window.webContents;
  if(!wc.getURL().startsWith('https://live.douyin.com/'))return;
  this.since??=c.now();
  const query=this.query={at:c.now(),owner};
  try{
   const pos=await wc.executeJavaScript('('+anchorPoint.toString()+')()');
   if(this.query!==query||!this.valid(owner)||!c.wantsFans()||c.window.isVisible?.())return;
   if(!Number.isFinite(pos?.x)||!Number.isFinite(pos?.y)||(!owner.id&&!pos.anchor)){
    this.schedule(query,350);return;
   }
   query.anchor=pos.anchor;query.at=c.now();query.sent=true;this.attempts++;
   wc.sendInputEvent({type:'mouseMove',x:pos.x,y:pos.y});
   this.hovering=true;
   this.leave=setTimeout(()=>this.release(),1800);this.leave.unref?.();
   this.schedule(query,3500);
  }catch{if(this.query===query)this.schedule(query,500);}
 }
 network(method,{requestId,response}){
  if(method==='Network.responseReceived'){
   const url=response?.url?.split('?')[0];
   if(response?.status!==200||!requestId||this.pending.size>=12)return;
   if(url===enter)this.pending.set(requestId,{enter:true});
   if(url===profile&&this.query?.sent&&this.client.now()-this.query.at<10000)this.pending.set(requestId,{query:this.query});
  }else if(method==='Network.loadingFinished'||method==='Network.loadingFailed'){
   const req=this.pending.get(requestId);this.pending.delete(requestId);
   if(req&&method==='Network.loadingFinished')void this.read(requestId,req);
  }
 }
 async read(requestId,req){
  const c=this.client,gen=c.generation;
  try{
   const {body,base64Encoded}=await c.window.webContents.debugger.sendCommand('Network.getResponseBody',{requestId});
   if(c.followers!==this||gen!==c.generation||c.paused||!body||body.length>4000000)return;
   const json=JSON.parse(base64Encoded?Buffer.from(body,'base64').toString('utf8'):body);
   if(json.status_code!==0)return;
   if(req.enter){
    const room=json.data?.data?.[0],uid=room?.owner?.id_str,user=json.data?.user;
    if(!room?.id_str||!uid||uid==='0')return;
    if(c.sockets.size&&![...c.sockets.values()].some(s=>s.roomId===room.id_str))return;
    if(this.owner?.room===room.id_str&&this.owner.id===uid&&this.sample)return;
    this.reset();
    const initial=room.owner.follow_info?.follower_count_enable===false?undefined:
     exact(room.owner.follow_info)??(user?.id_str===uid?exact(user.follow_info):undefined);
    this.owner={room:room.id_str,id:uid,initial};
    await this.refresh();return;
   }
   const {query}=req;
   if(this.query!==query||!this.valid(query.owner)||!c.wantsFans())return;
   const user=json.data?.user_data;
   // Some pages omit the entry response. In that case require both the
   // visible anchor link and the profile's own live room to match.
   const rooms=user?.own_room?.room_ids_str;
   if(!query.owner.id&&(!query.anchor||user?.sec_uid!==query.anchor||!Array.isArray(rooms)||!rooms.includes(query.owner.room)))return;
   const value=followerTotal(json.data,query.owner.id||user?.id_str);
   if(value!==undefined)this.publish(value);
  }catch{/* A closed page or unavailable profile is not a zero count. */}
 }
}
