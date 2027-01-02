import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {EventEmitter} from 'node:events';
import {pushFrame,bytes,uint} from './helpers/officialLiveFrames.js';
registerHooks({resolve(specifier,context,next){if(specifier==='electron')return {url:'data:text/javascript,'+encodeURIComponent('export const BrowserWindow=undefined;export const session={fromPartition(){throw Error("test needs isolated session")}};'),shortCircuit:true};return next(specifier,context);}});
class FakeWindow extends EventEmitter{
  constructor(options){super();this.options=options;this.destroyed=false;this.webContents=new EventEmitter();
    const dbg=new EventEmitter();dbg.commands=[];dbg.attach=()=>{};dbg.detach=()=>{dbg.detached=true;};dbg.sendCommand=async(method)=>{dbg.commands.push(method);};this.webContents.debugger=dbg;
    this.webContents.setAudioMuted=()=>{};this.webContents.setUserAgent=()=>{};this.webContents.reload=()=>{this.reloaded=(this.reloaded||0)+1;};this.webContents.executeJavaScript=async()=>({ended:false,verification:false,loginRequired:false});
    this.webContents.getURL=()=>this.url||'';
  }
  isDestroyed(){return this.destroyed;}
  isMinimized(){return this.minimized===true;}
  restore(){this.minimized=false;this.restored=(this.restored||0)+1;}
  show(){this.shown=(this.shown||0)+1;}
  focus(){this.focused=(this.focused||0)+1;}
  async loadURL(url){this.url=url;this.loads??=[];this.loads.push(url);}
  destroy(){this.destroyed=true;this.emit('closed');}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function fixture(t){
  assert.ok(existsSync(new URL('../src/capture/DouyinPageCapture.js',import.meta.url)),'official page listener must exist');
  const {DouyinPageCapture}=await import('../src/capture/DouyinPageCapture.js');
  let now=100000;const shared={webRequest:{onBeforeRequest(){}}};
  const client=new DouyinPageCapture({BrowserWindowClass:FakeWindow,sessionFactory:()=>shared,now:()=>now});
  const messages=[],statuses=[];client.on('message',(message,raw)=>messages.push({message,raw}));client.on('status',state=>statuses.push(state));t.after(()=>client.stop());
  client.start('123');await tick();return {client,messages,statuses,shared,advance:ms=>{now+=ms;}};
}
function event(win,method,params){win.webContents.debugger.emit('message',{},method,params);}
function open(win,url='wss://webcast100-ws-web-lq.douyin.com/webcast/im/push/v2/?room_id=456'){event(win,'Network.webSocketCreated',{requestId:'push',url});}
function frame(win,sequence=1){event(win,'Network.webSocketFrameReceived',{requestId:'push',response:{opcode:2,payloadData:pushFrame({sequence,offset:sequence}).toString('base64')}});}

test('official page shares login session and observes incoming frames without sending ACK or heartbeats',async t=>{
  const {client,shared,messages}=await fixture(t),win=client.window;
  assert.equal(win.url,'https://live.douyin.com/123');assert.equal(win.options.webPreferences.session,shared);
  assert.equal(win.options.show,false);assert.equal(win.options.webPreferences.sandbox,false);
  assert.equal(win.shown,undefined,'normal capture must remain hidden');
  assert.equal(client.status.connected,false);open(win);assert.equal(client.status.connected,false);
  frame(win);frame(win,2);frame(win,2);await tick();
  assert.equal(messages.length,2);assert.equal(client.status.connected,true);
  assert.equal(client.status.lastGiftAt,100000);assert.equal(client.status.giftMessageCount,2);
  assert.deepEqual(win.webContents.debugger.commands,['Network.enable']);
});

test('page listener ignores unrelated sockets and stale events after switching room or stopping',async t=>{
  const {client,messages}=await fixture(t),old=client.window;
  for(const url of ['wss://example.com/webcast/im/push/v2/','wss://evil-douyin.com/webcast/im/push/v2/','wss://live.douyin.com/other']){open(old,url);frame(old);}
  await tick();assert.equal(messages.length,0);
  client.start('456');await tick();open(old);frame(old);await tick();assert.equal(messages.length,0);
  const win=client.window;open(win);frame(win);await tick();assert.equal(messages.length,1);
  client.stop();frame(win,2);await tick();assert.equal(messages.length,1);assert.equal(client.watchdogTimer,undefined);
});

test('silent page reloads after 90 seconds and stops automatic recovery after three failures',async t=>{
  const {client,advance}=await fixture(t),win=client.window;
  for(let index=0;index<3;index++){advance(91000);await client.checkHealth();await tick();}
  assert.equal(win.reloaded,2);assert.equal(client.status.state,'error');assert.match(client.status.text,/验证|登录|重试/);
  assert.equal(client.watchdogTimer,undefined);
  assert.equal(win.shown,1);assert.equal(win.focused,1);
  assert.equal(win.url,'https://live.douyin.com/123','open the original failing room, preserving the challenge');
  client.recover(true);assert.equal(win.shown,1,'paused recovery must not repeatedly open the browser');
});

test('visible verification pauses automatic retries and exposes a useful status',async t=>{
  const {client,advance}=await fixture(t),win=client.window;
  win.webContents.executeJavaScript=async()=>({verification:true,ended:false,loginRequired:false});
  win.minimized=true;
  advance(16000);await client.checkHealth();assert.equal(client.status.state,'verification');assert.equal(client.watchdogTimer,undefined);
  assert.equal(win.restored,1);assert.equal(win.shown,1);assert.equal(win.focused,1);
  assert.equal(win.reloaded,undefined,'do not reload away the verification challenge');
  open(win);frame(win);assert.equal(client.status.state,'verification');
  client.restart();await tick();open(client.window);frame(client.window);assert.equal(client.status.connected,true);
});

test('high traffic delivers every gift but limits status broadcasts',async t=>{
  const {client,messages,statuses,advance}=await fixture(t);open(client.window);
  const before=statuses.length;
  for(let i=1;i<=120;i++)frame(client.window,i);
  assert.equal(messages.length,120);assert.ok(statuses.length-before<=1);
  advance(1001);frame(client.window,121);assert.equal(statuses.at(-1).giftMessageCount,121);
});

test('failed page load consumes one recovery attempt and late events cannot restart stopped capture',async t=>{
  const {client}=await fixture(t),old=client.window;
  old.webContents.emit('did-fail-load',{},-105,'failed','https://live.douyin.com/123',true);
  await tick();assert.equal(client.failures.length,1);assert.equal(old.destroyed,true);
  old.webContents.emit('render-process-gone',{},{});assert.equal(client.failures.length,1);
  const current=client.window;client.stop();current.webContents.emit('render-process-gone',{},{});
  assert.equal(client.window,undefined);assert.equal(client.currentRoom,'');
});

test('three main-page failures reload the exposed room instead of revealing an empty failed document',async t=>{
  const {client}=await fixture(t);
  for(let index=0;index<3;index++){
    const win=client.window;win.url='about:blank';
    win.webContents.emit('did-fail-load',{},-105,'ERR_NAME_NOT_RESOLVED','https://live.douyin.com/123',true);
    await tick();
  }
  const win=client.window;
  assert.equal(client.paused,true);assert.equal(win.shown,1);
  assert.equal(win.options.webPreferences.sandbox,false);
  assert.equal(win.url,'https://live.douyin.com/123');
  assert.equal(win.loads.filter(url=>url==='https://live.douyin.com/123').length,2,'reload once after bringing failed document forward');
  const before=win.loads.length;client.recover(true);await tick();assert.equal(win.loads.length,before);
});

test('an exposed page that still cannot load shows the failure and a retry link instead of a white page',async t=>{
  const {client}=await fixture(t),win=client.window;
  const load=win.loadURL.bind(win);let attempts=0;
  win.loadURL=async url=>{if(url.startsWith('https:')){attempts++;throw Error('ERR_CONNECTION_TIMED_OUT');}return load(url);};
  client.failures=[100000,100000];
  win.webContents.emit('did-fail-load',{},-118,'ERR_CONNECTION_TIMED_OUT','https://live.douyin.com/123',true);
  await tick();
  assert.equal(attempts,1,'do not loop or create more windows after pausing');
  assert.ok(win.url.startsWith('data:text/html'));
  const html=decodeURIComponent(win.url.split(',').slice(1).join(','));
  assert.match(html,/ERR_CONNECTION_TIMED_OUT/);assert.match(html,/https:\/\/live\.douyin\.com\/123/);assert.match(html,/重新加载/);
  assert.match(client.status.text,/加载失败/);
});

test('aborted navigation and subframe errors do not consume retries or erase the verification page',async t=>{
  const {client}=await fixture(t),win=client.window;
  win.webContents.emit('did-fail-load',{},-3,'ERR_ABORTED','https://live.douyin.com/123',true);
  win.webContents.emit('did-fail-load',{},-105,'ERR_NAME_NOT_RESOLVED','https://verify.example/frame',false);
  assert.equal(client.failures.length,0);assert.equal(client.window,win);
  win.webContents.executeJavaScript=async()=>({verification:true});
  const count=win.loads.length;await client.checkHealth();await tick();
  assert.equal(win.loads.length,count);assert.equal(client.status.state,'verification');
});

test('page capture errors clean up an incompletely created window',async t=>{
  const {client}=await fixture(t);client.stop();
  class BrokenWindow extends FakeWindow{constructor(options){super(options);BrokenWindow.instance=this;this.webContents.debugger.attach=()=>{throw Error('attach failed');};}}
  client.BrowserWindowClass=BrokenWindow;client.start('123');
  assert.equal(BrokenWindow.instance.destroyed,true);assert.equal(client.watchdogTimer,undefined);assert.equal(client.status.state,'error');
});

test('real decoded gifts pass through CaptureManager with increments and icon learning intact',async t=>{
  const {CaptureManager}=await import('../src/capture/liveSocketClient.js');
  const learned=[],capture=new CaptureManager({learnFromMessage:message=>learned.push(message)});
  t.after(()=>capture.stop());
  capture.pageCaptureClient.BrowserWindowClass=FakeWindow;
  capture.pageCaptureClient.sessionFactory=()=>({webRequest:{onBeforeRequest(){}}});
  const messages=[];capture.on('message',message=>messages.push(message));
  capture.start({roomId:'123'});await tick();const win=capture.pageCaptureClient.window;
  open(win);frame(win,1);frame(win,2);frame(win,2);
  assert.equal(messages.length,2);assert.deepEqual(messages.map(m=>m.giftDeltaCount),[1,1]);
  assert.equal(learned.length,2);assert.equal(capture.getStatus().mode,'official-page');
  capture.stop();frame(win,3);assert.equal(messages.length,2);
});

test('malformed incoming frame does not crash or prevent the next valid gift',async t=>{
  const {client,messages}=await fixture(t),win=client.window;open(win);
  event(win,'Network.webSocketFrameReceived',{requestId:'push',response:{opcode:2,payloadData:'/w=='}});frame(win);await tick();
  assert.equal(messages.length,1);assert.equal(client.status.decodeErrorCount,1);
});

test("same-account playback conflict is reported without automatically taking over the room", async t => {
  const {client}=await fixture(t),win=client.window;
  win.webContents.executeJavaScript=async()=>({accountConflict:true});
  await client.checkHealth();
  assert.equal(client.status.state,"account-conflict");
  assert.equal(client.status.connected,false);
  assert.equal(client.watchdogTimer,undefined);
  assert.equal(win.shown,undefined);
  assert.match(client.status.text,/账号.*其他.*直播间/);
});

test("the guest page decodes like batches without relaying gifts",async t=>{
  const {DouyinPageCapture}=await import('../src/capture/DouyinPageCapture.js');
  const shared={webRequest:{onBeforeRequest(){}}};
  const page=new DouyinPageCapture({BrowserWindowClass:FakeWindow,sessionFactory:()=>shared,likesOnly:true});
  t.after(()=>page.stop());
  const messages=[];
  page.on("message",m=>messages.push(m.type));
  page.start("123");await tick();
  const win=page.window;open(win);frame(win);
  const payload=Buffer.concat([uint(2,7),uint(3,10),bytes(5,uint(1,321))]);
  const like=pushFrame({sequence:2,offset:2,method:"WebcastLikeMessage",payload});
  event(win,"Network.webSocketFrameReceived",{requestId:"push",response:{opcode:2,payloadData:like.toString("base64")}});
  assert.deepEqual(messages,["like"]);
  assert.equal(page.status.giftMessageCount,0);
  assert.equal(page.status.connected,true);
});

test('live anchor total reaches status, survives unrelated page samples and expires on disconnect',async t=>{
 const {client,statuses,advance}=await fixture(t),win=client.window,wc=win.webContents;
 client.wantsFans=()=>true;
 const moves=[];wc.sendInputEvent=e=>moves.push(e);
 wc.executeJavaScript=async code=>code.includes('rooom-info-bar-anchor')?{x:60,y:20}:{statistics:{online:8}};
 let payload;
 wc.debugger.sendCommand=async(name,{requestId})=>({body:JSON.stringify(payload)});
 async function receive(path,data){
  payload={status_code:0,data};event(win,'Network.responseReceived',{requestId:path,response:{url:'https://live.douyin.com/webcast/'+path+'/',status:200}});
  event(win,'Network.loadingFinished',{requestId:path});await tick();
 }
 open(win);frame(win);
 await receive('room/web/enter',{data:[{id_str:'456',owner:{id_str:'987'}}]});
 assert.ok(moves.some(m=>m.x===60));
 const profile=(id,n)=>({user_data:{id_str:id,follow_info:{follower_count:n}},user_profile:{base_info:{id_str:id},follow_info:{follower_count:n,follower_count_str:'1.2万'},fans_club:{total_fans_count:258}}});
 await receive('user/profile',profile('555',500));assert.equal(client.status.statistics?.fans,undefined);
 await receive('user/profile',profile('987',12019));assert.equal(statuses.at(-1).statistics.fans,12019);
 await client.checkHealth();assert.deepEqual(client.status.statistics,{fans:12019,online:8});
 advance(16000);await client.checkHealth();
 await receive('user/profile',profile('987',12018));assert.equal(client.status.statistics.fans,12018);
 advance(16000);await client.checkHealth();
 await receive('user/profile',profile('987',0));assert.equal(client.status.statistics.fans,0);
 advance(61000);await client.checkHealth();assert.equal(client.status.statistics?.fans,undefined);
 event(win,'Network.webSocketClosed',{requestId:'push'});assert.equal(client.status.statistics?.fans,undefined);
});

async function initialFans(t){
 const state=await fixture(t),{client}=state,win=client.window,wc=win.webContents,moves=[];
 client.wantsFans=()=>true;
 wc.sendInputEvent=e=>moves.push(e);
 wc.executeJavaScript=async()=>({x:60,y:20,anchor:'public-anchor'});
 async function receive(path,data){
  wc.debugger.sendCommand=async()=>({body:JSON.stringify({status_code:0,data})});
  event(win,'Network.responseReceived',{requestId:path,response:{url:'https://live.douyin.com/webcast/'+path+'/',status:200}});
  event(win,'Network.loadingFinished',{requestId:path});await tick();
 }
 return {...state,win,wc,moves,receive};
}
test('entry count initializes without frames, including zero, with either connection order',async t=>{
 for(const socketFirst of [false,true]){
  const {client,win,receive,messages}=await initialFans(t);
  if(socketFirst)open(win);
  await receive('room/web/enter',{data:[{id_str:'456',owner:{id_str:'99',follow_info:{follower_count:socketFirst?0:1305}}}]});
  if(!socketFirst){assert.equal(client.status.statistics,undefined);open(win);}
  assert.equal(client.status.statistics.fans,socketFirst?0:1305);
  assert.equal(client.status.connected,false);
  assert.equal(messages.length,0);
  client.stop();
 }
});
test('late anchor element initializes the bar without chat or a follower change',async t=>{
 const {client,win,wc,receive,moves,advance}=await initialFans(t);
 t.mock.timers.enable({apis:['setTimeout']});
 let ready=false;
 wc.executeJavaScript=async()=>ready?{x:60,y:20}:undefined;
 await receive('room/web/enter',{data:[{id_str:'456',owner:{id_str:'99'}}],user:{id_str:'8',follow_info:{follower_count:700}}});
 open(win);await tick();
 for(let i=0;i<13;i++){advance(350);t.mock.timers.tick(350);await tick();}
 assert.equal(client.status.statistics?.fans,undefined);
 ready=true;advance(350);t.mock.timers.tick(350);await tick();
 assert.equal(moves.filter(m=>m.x===60).length,1);
 await receive('user/profile',{user_data:{id_str:'99',follow_info:{follower_count:12018}}});
 assert.equal(client.status.statistics.fans,12018);
 t.mock.timers.tick(5000);await tick();
 assert.equal(moves.filter(m=>m.x===60).length,1);
 event(win,'Network.webSocketClosed',{requestId:'push'});
 assert.equal(client.status.statistics,undefined);
});
test('when entry is missing, require the anchor link and matching live room, and ignore late responses',async t=>{
 const {client,win,receive}=await initialFans(t);
 open(win);await tick();
 const profile=(sec_uid,id)=>({user_data:{id_str:'999',sec_uid,own_room:{room_ids_str:[id]},follow_info:{follower_count:4567}}});
 await receive('user/profile',profile('other','456'));
 await receive('user/profile',profile('public-anchor','654'));
 assert.equal(client.status.statistics?.fans,undefined);
 await receive('user/profile',profile('public-anchor','456'));
 assert.equal(client.status.statistics.fans,4567);
 client.stop();
 await receive('user/profile',profile('public-anchor','456'));
 assert.equal(client.status.statistics,undefined);
});
