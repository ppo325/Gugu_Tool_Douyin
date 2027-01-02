import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {createCaptureRouter} from '../src/live/createCaptureRouter.js';
import {capturePolicy as policy} from '../src/capture/packetPolicy.js';
import {bindAchievementEvents} from '../src/live/bindAchievementEvents.js';
import {OverlayServer} from '../src/overlay/overlayServer.js';
import {readFileSync} from 'node:fs';

function setup(){
  const ctx={state:{room:'321'}, paused:false, log:[]};
  const record=(...args)=>ctx.log.push(args);
  ctx.route=createCaptureRouter({
    policy, getState:()=>ctx.state, setState:s=>{ctx.state=s;},
    paused:()=>ctx.paused, acceptGift:m=>!m.duplicate,
    interact:m=>record('interaction',m.id), narrate:m=>record('speech',m.id),
    emit:(type,m)=>record(type,m.id), publish:()=>record('publish'),
    suggestRoom:url=>record('room-url',url), resetInteraction:()=>record('reset')
  });
  return ctx;
}
test('replayed gifts still reach display and narration, switching presets pauses side effects only',()=>{
  const ctx=setup();
  const message={type:'gift',id:1};
  ctx.route({type:'message',message});
  ctx.route({type:'message',message:{...message,id:2,duplicate:true}});
  ctx.paused=true;
  ctx.route({type:'message',message:{...message,id:3}});
  assert.deepEqual(ctx.log,[['interaction',1],['speech',1],['message',1],['publish'],
    ['speech',2],['message',2],['publish'],['message',3],['publish']]);
});
test('one interaction per increase, display and counter paths remain distinct',()=>{
  const ctx=setup();
  const message={type:'like',likeCount:7,id:1};
  ctx.route({type:'metric',message});
  if(policy.likeChannel==='room-likes'){
    ctx.route({type:'room-likes',message:{type:'room-likes',previousTotal:8,total:8,id:0}});
    ctx.route({type:'room-likes',message:{type:'room-likes',previousTotal:8,total:15,id:1}});
  }
  ctx.route({type:'message',message});
  assert.deepEqual(ctx.log.filter(([k])=>k==='interaction'),[['interaction',1]]);
  assert.deepEqual(ctx.log.slice(-3),[['speech',1],['message',1],['publish']]);
  assert.equal(ctx.log.filter(([k])=>k==='publish').length,1);
});
test('room stop and switch reset interaction progress, temporary socket loss keeps room',()=>{
  const ctx=setup();
  for (const [room,running] of [['321',true],['322',true],['322',false]]){
    ctx.route({type:'status',status:{room,running,connected:false}});
    assert.equal(ctx.state.connected,policy.likeChannel==='room-likes'&&running);
  }
  assert.equal(ctx.log.filter(([k])=>k==='reset').length,2);
  ctx.route({type:'room',room:''});
  assert.equal(ctx.state.captureRunning,false);
  ctx.route({type:'error',code:'ROOM_CONFLICT',roomId:'123'});
  assert.match(ctx.state.error,/123/);
});
test('achievement inputs preserve sender, decimal time, animation-only rules, paused state and disposal',()=>{
  const [liveHub,giftMenu,votePrison,overtime]=Array.from({length:4},()=>new EventEmitter());
  const calls=[],source={id:'a'},catalog=new Map();
  let paused=false;
  const achievements=Object.fromEntries(['capture','consume','consumeGiftOutcome','menuEffect'].map(k=>[k,(...args)=>calls.push([k,...args])]));
  const unbind=bindAchievementEvents({liveHub,giftMenu,votePrison,overtime,achievements,
    likeChannel:policy.likeChannel,paused:()=>paused,catalog:()=>catalog});
  function deliver(){
    liveHub.emit('message',source);
    liveHub.emit(policy.likeChannel,source);
    liveHub.emit(policy.likeChannel==='metric'?'room-likes':'metric',source);
    giftMenu.emit('effect',{animationOnly:true},source);
    giftMenu.emit('effect',{count:2},source);
    votePrison.emit('result',{type:'rescued'},source);
    overtime.emit('change',{enabled:true,remainingSeconds:'123.45'});
    overtime.emit('gift-credited','30.25',source);
  }
  deliver();
  assert.deepEqual(calls,[
    ['capture',{type:'message',message:source},catalog],
    ['capture',{type:policy.likeChannel,message:source},catalog],
    ['menuEffect',{count:2},source],['consumeGiftOutcome',{type:'rescue'},source],
    ['consume',{type:'overtime',seconds:'123'}],['consumeGiftOutcome',{type:'overtime',seconds:'30'},source]
  ]);
  paused=true;deliver();paused=false;unbind();unbind();deliver();
  assert.equal(calls.length,6);
  for(const hub of [liveHub,giftMenu,votePrison,overtime])assert.equal(hub.eventNames().length,0);
});
test('browser source loads the same animation helpers as desktop, including previous URLs',async t=>{
  const server=await new OverlayServer({port:0}).start();
  t.after(()=>server.stop());
  server.port=server.server.address().port;
  for(const [old,name] of [['overlay','karasubonkThrow.js'],['overtime','giftAnimationTiming.js']]){
    const expected=readFileSync(new URL('../src/shared/'+name,import.meta.url),'utf8');
    for(const path of ['shared',old]){
      const result=await fetch(server.authorizedUrl('/'+path+'/'+name));
      assert.equal(result.status,200);
      assert.equal(await result.text(),expected);
    }
  }
});
