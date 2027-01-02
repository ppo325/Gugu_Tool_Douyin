import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {EventEmitter} from 'node:events';
import {normalizeOutputModules} from '../src/shared/outputLayers.js';
import {moduleInRole} from '../src/overlay/outputProjection.js';

test('statistics travels with one output layer only',()=>{
 const m=normalizeOutputModules({background:['statistics'],enabled:{statistics:true}});
 assert.equal(moduleInRole(m,'background','statistics'),true);
 assert.equal(moduleInRole(m,'foreground','statistics'),false);
});
async function setup(t,file=join(mkdtempSync(join(tmpdir(),'statistics-')),'statistics.json')){
 const {Statistics}=await import('../src/statistics/runtime.js');
 const hub=new EventEmitter(), effects=[], views=[];
 const s=new Statistics({file,hub,catalog:()=>new Map(),effect:(rule,n)=>effects.push([rule.id,n]),publish:(v,out)=>views.push(out)});
 s.sync(true,'landscape');t.after(()=>s.close());
 const save=(id,type,opts={},decision)=>s.action('save',{rule:{id,name:id,type,target:10,...opts},decision});
 const get=id=>s.state().rules.find(r=>r.id===id);
 const msg=(type,opts)=>hub.emit('message',{type,...opts});
 return {hub,s,effects,save,get,msg,file,views};
}
test('gift deltas, event replay, paid value and custom points',async t=>{
 const {save,get,msg}=await setup(t);
 const gifts=[{id:'a',points:5},{id:'b',points:2}];
 for(const type of ['giftTotal','giftCount','giftValue','gifters'])save(type,type,{gifts});
 save('points','giftCount',{gifts,points:true});
 for(const id of ['1','1','2'])msg('gift',{userId:1,identityKey:'uid:1',id,giftId:id==='1'?'a':'b',giftValue:3,giftDeltaCount:2,giftCount:100});
 msg('gift',{giftId:'c',id:'3',giftValue:0,giftDeltaCount:1});
 assert.deepEqual(['giftTotal','giftCount','giftValue','gifters','points'].map(id=>get(id).value),[12,4,12,1,14]);
});
test('keyword dedup persists across restarts and layout switches, clears on new round',async t=>{
 const a=await setup(t);a.save('k','keywordUsers',{keywords:'Hi\nhi there',contains:true,target:2,mode:'cycle'});
 const chat=(x,id)=>x.msg('chat',{content:' HI There ',userId:id,identityKey:'uid:'+id});
 chat(a,'Alice');a.s.action('layout',{id:'k',x:.8,y:.7,scale:2});a.s.close();
 const b=await setup(t,a.file);chat(b,'Alice');assert.equal(b.get('k').value,1);
 assert.equal(b.get('k').view.x,.8);
 b.s.sync(true,'portrait');assert.notEqual(b.get('k').view.x,.8);
 chat(b,'Bob');assert.equal(b.get('k').times,1);chat(b,'Bob');assert.equal(b.get('k').value,1);
 assert.ok(!JSON.stringify(b.s.state()).includes('Alice'));
});
test('hidden rules count, disabled pause, target modes and manual effects',async t=>{
 const {s,save,get,msg,effects}=await setup(t);
 for(const mode of ['over','stop','cycle','raise','hide']) save(mode,'chat',{mode,step:5,visible:false});
 for(let i=0;i<23;i++)msg('chat',{content:'1'});
 assert.equal(get('stop').value,10);assert.equal(get('cycle').value,3);
 assert.equal(get('raise').goal,25);assert.equal(get('raise').times,3);
 assert.equal(get('over').value,23);assert.equal(get('hide').hidden,true);
 assert.equal(effects.reduce((a,[,n])=>a+n,0),8);
 s.action('toggle',{id:'over',field:'enabled',value:false});msg('chat',{content:'2'});assert.equal(get('over').value,23);
 s.action('resetAll');effects.length=0;
 s.action('adjust',{id:'cycle',op:'add',value:45});assert.equal(get('cycle').value,5);assert.equal(effects.length,0);
 s.action('adjust',{id:'cycle',op:'add',value:18,trigger:true});assert.deepEqual(effects,[['cycle',2]]);
});
test('replacing source needs choice, changing title retains counts, no fake live zeros',async t=>{
 const {s,save,get,msg,hub}=await setup(t);
 save('x','chat');msg('chat',{content:'x'});save('x','chat',{name:'new'});
 assert.equal(get('x').value,1);assert.throws(()=>save('x','likes'),/保留|清空/);
 save('x','likes',{},'keep');assert.equal(get('x').value,1);
 save('x','fans',{},'reset');assert.equal(get('x').value,null);
 save('p','peak');save('o','online');
 hub.emit('status',{connected:true,extraInfo:{statistics:{fans:77,online:18}}});
 hub.emit('status',{connected:true,extraInfo:{statistics:{fans:78,online:9}}});
 assert.deepEqual(['x','o','p'].map(k=>get(k).value),[78,9,18]);
 assert.throws(()=>s.action('adjust',{id:'x',value:99}),/实时/);
 hub.emit('status',{connected:false});assert.equal(get('o').value,null);assert.equal(get('p').value,18);
});
test('likes and distinct users use separate channels',async t=>{
 const {hub,save,get,msg}=await setup(t);save('l','likes');save('u','likers');
 const m={type:'like',id:'a',userId:'1',identityKey:'uid:1',likeCount:7,count:7};
 hub.emit('metric',m);msg('like',m);hub.emit('room-likes',{total:17,previousTotal:10});
 assert.equal(get('l').value,7);assert.equal(get('u').value,1);
});
test('invalid source file is retained',async t=>{
 const f=join(mkdtempSync(join(tmpdir(),'stats-bad-')),'statistics.json');writeFileSync(f,'{');
 const {s}=await setup(t,f);assert.ok(s.state().error);s.close();assert.equal(readFileSync(f,'utf8'),'{');
});

test('page counters exclude views and other viewers',async()=>{
 const {readRoomNumbers,identity}=await import('../src/statistics/platform.js');
 const page={querySelectorAll:s=>s.includes('online')?[{innerText:'1,204 人在线'}]:[{innerText:'粉丝 25,000'}]};
 assert.deepEqual(readRoomNumbers(page),{fans:25000,online:1204});
 assert.equal(readRoomNumbers({querySelectorAll:()=>[{innerText:'粉丝 2.5万'}]}).fans,undefined);
 assert.deepEqual(readRoomNumbers({querySelectorAll:()=>[{innerText:'999 人看过'}]}),{});
 assert.equal(identity({nickname:'昵称',userId:'昵称'}),undefined);
});

test('group position and direction survive hiding the first member',async t=>{
 const {s,get,save}=await setup(t);save('a','manual');save('b','manual');
 function group(id,view){const rule=get(id);s.action('save',{rule,view:{...rule.view,group:'礼物',...view}});}
 group('a',{x:.77,axis:'row'});group('b',{});
 assert.equal(get('b').view.x,.77);
 group('b',{gap:39});assert.equal(get('a').view.gap,39);
 s.action('layout',{id:'b',x:.5,y:.3,scale:1.4});
 assert.equal(get('a').view.scale,1.4);
});
test('configuration preset must not stop shared counts',async()=>{
 const {defaultConfig}=await import('../src/config.js');
 const {defaultConfig:dm}=await import('../src/modules/danmaku/legacy/dist/shared/defaultConfig.js');
 const {saveConfigurationPreset,resolveConfigurationPreset}=await import('../src/configurationPresets.js');
 const c=saveConfigurationPreset({...defaultConfig(),danmakuConfig:structuredClone(dm)},'portrait');
 c.outputModules.enabled.statistics=true;
 assert.equal(resolveConfigurationPreset(c,'portrait').outputModules.enabled.statistics,true);
});
test('unknown current and peak stay distinct from zero before first snapshot',async t=>{
 const {save,hub,get}=await setup(t);save('p','peak');assert.equal(get('p').value,null);
 hub.emit('status',{connected:true,extraInfo:{statistics:{online:0}}});assert.equal(get('p').value,0);
});

test('completion sends exact gift repeats and time delta, plus independent audio and achievement effects',async t=>{
 const {connectStatistics}=await import('../src/statistics/connect.js');
 const {OvertimeModule}=await import('../src/overtime/OvertimeModule.js');
 const hub=new EventEmitter(),effects=[];
 const timer=new OvertimeModule({liveHub:hub,enabled:true,config:{initialSeconds:'100'}});
 timer.action('set','100');
 const link=connectStatistics({hub,overlay:{broadcast(){}},controller:()=>null,paused:()=>false,
  file:join(mkdtempSync(join(tmpdir(),'stats-link-')),'statistics.json'),catalog:()=>new Map(),
  services:{media:(id,n)=>effects.push([id,n]),time:n=>timer.adjustFromStatistics(n),sound:vol=>effects.push(vol),unlock:id=>effects.push(id)}});
 t.after(()=>{link.close();timer.dispose();});
 const s=link.statistics;s.sync(true,'landscape');
 s.action('save',{rule:{id:'item',name:'投喂',type:'giftTotal',target:10,mode:'cycle',media:'r',seconds:-3,sound:true,volume:45,achievement:'a'}});
 hub.emit('message',{type:'gift',giftId:'c',id:'gift1',giftValue:25,giftDeltaCount:1});
 assert.equal(timer.getState().remainingSeconds,'94');
 assert.deepEqual(effects,[['r',2n],.45,'a']);
 assert.equal(s.state().rules[0].value,5);
});

test('only enabled fan rules request the public anchor card, including hidden goals',async t=>{
 const {s,save,hub,get,views,effects}=await setup(t);
 assert.equal(s.needsFans(),false);
 save('f','fans',{visible:false,target:10000});
 assert.equal(s.needsFans(),true);
 s.action('toggle',{id:'f',field:'visible',value:true});
 hub.emit('status',{connected:true,extraInfo:{statistics:{fans:12019}}});
 hub.emit('status',{connected:true,extraInfo:{statistics:{fans:12020}}});
 s.notify();
 assert.equal(views.at(-1).items[0].value,12020);
 assert.equal(get('f').times,1);assert.equal(effects.length,1);
 s.action('toggle',{id:'f',field:'enabled',value:false});assert.equal(s.needsFans(),false);
});
test('hidden or rounded follower totals are not zeros and club members are excluded',async()=>{
 const {followerTotal}=await import('../src/capture/anchorFollowers.js');
 const c={user_profile:{base_info:{id_str:'1'},follow_info:{follower_count_str:'1.2万'},fans_club:{total_fans_count:258}}};
 assert.equal(followerTotal(c,'1'),undefined);
 c.user_profile.follow_info.follower_count='12019';assert.equal(followerTotal(c,'1'),12019);
 c.user_profile.follow_info.follower_count_enable=false;assert.equal(followerTotal(c,'1'),undefined);
});
