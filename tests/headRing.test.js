import test from 'node:test';
import assert from 'node:assert/strict';
import {HeadRing} from '../src/headRing/HeadRing.js';
import {normalizeHeadRing,forModel,textureKey,ringGeometry,diameter,worldOffset,offsetLimit,travelLimits} from '../src/headRing/config.js';

import {pitchAngles,minimumResolution,vtsPinSize} from '../src/headRing/config.js';
import {pitchIndex} from '../src/headRing/pitch.js';
import {ringThemes,selectTheme} from '../src/headRing/themes.js';
import {redesignedThemeCss} from '../src/modules/danmaku/legacy/dist/renderer/assets/builtInThemeTemplates.js';
import {ringCenter} from '../src/headRing/config.js';
import {previewGeometry} from '../src/headRing/draw.js';
const config=normalizeHeadRing({enabled:true,anchors:{a:'forehead'}});
const asset={front:Buffer.from('front'),back:Buffer.from('back'),steps:480,key:textureKey(config)};
test('horizontal travel keeps the visible diameter fixed while trimming the VTS canvas',()=>{
  for(const followPitch of [false,true])for(const angle of [-60,-26,0,26,45,60])for(const lift of [-600,-62,0,600]){
    for(const tilt of [-40,-11,0,11,40]){
      const c={...config,followPitch,angle,tilt,lift,size:23,depthPercent:88};
      const base=ringGeometry(c,208);
      for(const x of [-600,-209,-70,0,70,209,600]){
        const box=ringGeometry({...c,x},208);
        for(const field of ['pinSize','radius','h'])assert.equal(base[field],box[field]);
        assert.equal(box.width,Math.max(64,208+2*Math.abs(box.dx)));
        assert.ok(box.height>=2*(Math.abs(box.depth)+Math.abs(box.dy))+box.h);
      }
    }
  }
});
test('x, lift, and rotation cannot scale the ring or move the pivot, even when resolution changes',()=>{
  for(const size of [12,23,37,100])for(const x of [-600,-43,0,600])for(const lift of [-600,0,60,600]){
    const c={...config,angle:-14,tilt:11,depthPercent:105,size,x,lift};
    const baseline=ringCenter(c,c.angle);
    for(const angle of [-60,-45,-14,0,15,45,60]){
      const p=previewGeometry(c,angle,size);
      assert.ok(Math.abs((p.cx-p.anchorX)/p.scale*.28/432-baseline.x)<1e-9);
      assert.ok(Math.abs((p.anchorY-p.cy)/p.scale*.28/432-baseline.y)<1e-9);
      assert.equal(p.zoom,diameter(size)/.28);
      for(const width of [minimumResolution(size),240,432]){
        const b=ringGeometry({...c,angle},width);
        const rendered=(1+79*b.pinSize**2)*(width-4);
        assert.ok(Math.abs(rendered-32000*diameter(size)*428/432)<1e-6);
      }
    }
  }
});
test('signed angles mirror depth without flipping text or changing anchor limits',()=>{
  const c=normalizeHeadRing({tilt:-80,followPitch:true,pitchRange:28});
  assert.equal(c.tilt,-40);assert.equal(c.pitchRange,20);
  assert.equal(pitchAngles(c)[0],-40);
  assert.equal(pitchAngles(c).at(-1),-20);
  for(const tilt of [0,1,16,40]){
    const a=ringGeometry({...config,tilt}),b=ringGeometry({...config,tilt:-tilt});
    assert.equal(a.depth+b.depth,0);assert.equal(a.height,b.height);
  }
  const angles=pitchAngles({...c,tilt:0,pitchPriority:'spin'});
  assert.equal(pitchIndex(angles,2,5.5),2);
  assert.equal(pitchIndex(angles,2,-20),1);
  assert.equal(pitchIndex(angles,1,-20),0);
});
test('pitch detail matches rotation budget, includes exact limits and concentrates poses near neutral',()=>{
  for(const tilt of [-40,-39,-23,0,11,38,40])for(const pitchRange of [2,10,20])for(const speed of [2,8,21,30])for(const copies of [1,5,8]){
    const c={...config,followPitch:true,tilt,pitchRange,speed};
    const list=pitchAngles(c,copies);
    assert.equal(list[0],Math.max(-40,tilt-pitchRange));
    assert.equal(list.at(-1),Math.min(40,tilt+pitchRange));
    assert.ok(list.includes(tilt)&&list.every((a,i)=>!i||a>list[i-1]));
    assert.ok(list.length<=21);
  }
  const c=normalizeHeadRing({tilt:11,speed:21,pitchRange:10,followPitch:true});
  const a=pitchAngles(c,5);
  assert.equal(a.length,9);
  assert.ok(a[5]-a[4]<2&&a[1]-a[0]<3.3);
  assert.equal(pitchIndex(a,4,12),4);
  assert.equal(pitchIndex(a,4,12.2),5);
  assert.equal(pitchIndex(a,5,12),5);
  assert.notEqual(textureKey(c),textureKey({...c,pitchPriority:'spin'}));
});
test('rapid nods traverse adjacent poses in both directions, short losses hold, and both layers stay in phase',async t=>{
  const {ring,requests,reports}=setup(t);
  const c=normalizeHeadRing({...config,followPitch:true,tilt:11,pitchRange:10,speed:21});
  const angles=pitchAngles(c,5),clipFrames=113;
  let input=30;
  const orig=ring.client.request;
  ring.client.request=async(type,body)=>{
    if(type==='Live2DParameterListRequest')return {modelID:'a',parameters:[{name:'ParamAngleY',value:input,min:-30,max:30}]};
    return orig(type,body);
  };
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const poses=()=>reports.filter(v=>v.source==='ParamAngleY').map(v=>v.pitch);
  const settle=async value=>{
    for(let i=0;i<80&&poses().at(-1)!==value;i++)await wait(10);
    assert.equal(poses().at(-1),value);
  };
  await ring.sync(c,{...asset,key:textureKey(c),steps:clipFrames*5,angles,clipFrames});
  await settle(1);
  input=undefined;await wait(150);
  assert.equal(poses().at(-1),1);
  input=-30;await settle(21);
  assert.deepEqual(poses(),[...angles.slice(0,4).reverse(),...angles.slice(1)]);
  const moves=requests('ItemAnimationControlRequest').slice(4);
  for(let i=0;i<moves.length;i+=2){
    assert.equal(moves[i].frame,moves[i+1].frame);
    assert.equal(angles[Math.floor(moves[i].frame/clipFrames)],poses()[i/2]);
    if(i)assert.ok(moves[i].frame%clipFrames>=moves[i-2].frame%clipFrames);
  }
  assert.equal(requests('ItemLoadRequest').length,2);
});
test('pitch tracker falls back to FaceAngleY and releases timers on disable',async t=>{
  const {ring,requests,reports}=setup(t);
  const c=normalizeHeadRing({...config,followPitch:true,tilt:0});
  const orig=ring.client.request;
  let samples=0;
  ring.client.request=async(type,body)=>{
    if(type==='ParameterValueRequest'){samples++;return {value:30};}
    return orig(type,body);
  };
  await ring.sync(c,{...asset,key:textureKey(c),angles:pitchAngles(c),clipFrames:160});
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  for(let i=0;i<30&&!reports.some(s=>s.pitch===-10);i++)await wait(30);
  assert.ok(reports.some(s=>s.pitch===-10&&s.source==='FaceAngleY'));
  assert.equal(requests('ItemLoadRequest').length,2);
  await ring.sync({...c,enabled:false});
  const n=samples;await wait(120);assert.equal(samples,n);
});
test('depth changes the projected gap alone and preserves old presets',()=>{
  assert.equal(config.depthPercent,100);
  assert.equal(normalizeHeadRing({depthPercent:-4}).depthPercent,25);
  assert.equal(normalizeHeadRing({depthPercent:444}).depthPercent,200);
  for(const tilt of [0,16,40]){
    const c={...config,x:87,lift:-53,tilt};
    const old=ringGeometry(c);
    for(const depthPercent of [25,100,162,200]){
      const next={...c,depthPercent},box=ringGeometry(next);
      assert.equal(textureKey(c)===textureKey(next),depthPercent===100);
      assert.ok(Math.abs(box.depth-old.depth*depthPercent/100)<1e-8);
      for(const k of ['dx','dy','radius','h','width'])assert.equal(old[k],box[k]);
      assert.equal(normalizeHeadRing(JSON.parse(JSON.stringify(next))).depthPercent,depthPercent);
    }
  }
});
test('the deepest projection and extreme offsets fit without clipping or shrinking the band',()=>{
  for(const angle of [-60,-45,0,45,60])for(const x of [-600,0,600])for(const lift of [-600,0,600]){
    const c={...config,size:100,tilt:40,thickness:96,depthPercent:200,angle,x,lift};
    for(const resolution of [minimumResolution(c.size),208,304,432]){
      const box=ringGeometry(c,resolution);
      assert.equal(box.radius,(resolution-4)/2);
      assert.ok(box.pinSize<=1&&box.height>=2*(Math.abs(box.dy)+box.depth)+box.h);
    }
  }
});
test('each designed danmaku card has a ring with its own texture, excluding transparent and random',()=>{
  const themes=ringThemes;assert.ok(!Object.hasOwn(themes,'classic'));
  assert.deepEqual(Object.keys(themes).sort(),[...Object.keys(redesignedThemeCss).filter(key=>key!=='fullscreenRandomII'),'slSmile'].sort());
  assert.equal(new Set(Object.keys(ringThemes).map(theme=>textureKey({...config,theme}))).size,13);
  for(const theme of ['classic','transparent','fullscreenRandom','fullscreenRandomII','toString','__proto__',null]){
    assert.equal(normalizeHeadRing({theme}).theme,'tier');
  }
});
test('private cat treat label never becomes the ring message',()=>{
  assert.equal(ringThemes.slSmile.name,'SL.浅笑专用');
  for(const text of ['', '欢迎来到直播间', '自定义内容'.repeat(16)]){
    const original=normalizeHeadRing({text,font:'SimHei',angle:7});
    const switched=normalizeHeadRing({...original,...selectTheme(original,'slSmile')});
    assert.equal(switched.text,text);
    assert.equal(switched.font,original.font);
    assert.equal(switched.angle,original.angle);
    assert.equal(JSON.parse(JSON.stringify(switched)).theme,'slSmile');
  }
});
test('per-theme color memory and reset preserve custom colors, text and pin coordinates',()=>{
  const legacy=normalizeHeadRing({ink:'#abc123',band:'#123456',anchors:{a:'head'},offsets:{a:{x:51,lift:76}},text:'测试'});
  let state=legacy;
  const choose=(theme,reset)=>state=normalizeHeadRing({...state,...selectTheme(state,theme,reset)});
  for(const theme of Object.keys(ringThemes).slice(1)){
    choose(theme);assert.equal(state.ink,ringThemes[theme].ink);assert.equal(state.band,ringThemes[theme].band);
    state={...state,ink:'#011122',band:'#992211'};
  }
  state=normalizeHeadRing(JSON.parse(JSON.stringify(state)));
  choose('jade');assert.equal(state.ink,'#011122');assert.equal(state.band,'#992211');
  choose('jade',true);assert.equal(state.ink,ringThemes.jade.ink);
  choose('lunar');assert.equal(state.ink,'#011122');
  choose('tier');assert.equal(state.ink,legacy.ink);assert.equal(state.band,legacy.band);
  assert.equal(state.text,legacy.text);assert.deepEqual(state.offsets,legacy.offsets);assert.deepEqual(state.anchors,legacy.anchors);
});
test('both layers are locked and never subscribe to drag events, even on reconnect',async t=>{
  const {ring,requests,reports}=setup(t);
  await ring.sync(config,asset);
  ring.client.isAuthorized=()=>false;await ring.reset();
  ring.client.isAuthorized=()=>true;await ring.sync(config,asset);
  assert.deepEqual(requests('ItemLoadRequest').map(x=>x.locked),[true,true,true,true]);
  assert.equal(requests('EventSubscriptionRequest').length,0);
  assert.match(reports.at(-1),/双层已锁定/);
  await ring.sync({...config,enabled:false});
  assert.deepEqual(requests('ItemUnloadRequest').at(-1).instanceIDs,['id3','id4']);
});
test('an offset-limited upload suggests a closer anchor and clears on normal upload',async t=>{
  const {ring,reports}=setup(t);
  await ring.sync(config,{...asset,limited:true});assert.match(reports.at(-1),/重新点选锚点/);
  await ring.sync(config,asset);assert.doesNotMatch(reports.at(-1),/清晰度已降低/);
});
test('playback never reuses an asset whose reduced frame count could fall below 60 fps',()=>{
  const c={...config,speed:9,lift:600};
  assert.notEqual(textureKey(c),textureKey({...c,speed:15}));
  assert.notEqual(textureKey({...c,lift:0}),textureKey({...c,lift:0,speed:15}));
});
test('a detached layer causes both layers to be pinned together again',async t=>{
  const {ring,requests}=setup(t);await ring.sync(config,asset);const req=ring.client.request;
  ring.client.request=async(type,data)=>type==='ItemListRequest'?{itemInstancesInScene:[
    {instanceID:'id1',order:1,pinnedToModel:false},{instanceID:'id2',order:-1}]}:req(type,data);
  ring.pair.checkedAt=0;await ring.sync(config);
  const pins=requests('ItemPinRequest');assert.equal(pins.length,4);
  assert.deepEqual(pins.slice(2),pins.slice(0,2));
});
test('offsets clamp and round per model while retaining legacy travel',()=>{
  const c=normalizeHeadRing({offsets:{a:{x:-777,lift:708},b:{x:591.5,lift:-599.7}}});
  assert.equal(offsetLimit,600);
  assert.deepEqual(c.offsets,{a:{x:-600,lift:600},b:{x:592,lift:-600}});
  assert.deepEqual(normalizeHeadRing(JSON.parse(JSON.stringify(c))).offsets,c.offsets);
  for(const limit of Object.values(travelLimits(config))){
    for(const n of [-128,-96,0,96,128])assert.equal(worldOffset(n,limit),n*(.28/432));
    for(let n=-599;n<=600;n++)assert.ok(worldOffset(n,limit)>worldOffset(n-1,limit));
  }
});
test('position view fills the panel for a 12 percent ring, with independent close-ups',()=>{
  const c={...config,size:12,theme:'whiteFox',angle:-14,tilt:11,depthPercent:105,thickness:49,followPitch:true,pitchRange:11};
  const auto=previewGeometry(c,c.angle,c.size);
  assert.ok(428*auto.zoom*auto.scale>320);
  assert.equal(auto.anchorX,auto.cx);assert.equal(auto.anchorY,auto.cy);
  for(const level of [2,4]){
    const p=previewGeometry({...c,x:600,lift:-600},c.angle,c.size,level);
    assert.equal(p.cx,600);assert.equal(p.cy,250);
    assert.equal(p.scale,level*previewGeometry({...c,x:600,lift:-600},c.angle,c.size).scale);
    assert.equal(p.zoom,auto.zoom);
  }
});
test('auto framing keeps the head and ring in view even at full travel, rotation and pitch',()=>{
  for(const angle of [-60,-6,0,45,60])for(const tilt of [-40,0,16,40])for(const size of [1,12,28,100]){
    for(const x of [-600,0,600])for(const lift of [-600,0,600]){
      const c={...config,angle,size,x,lift,tilt,thickness:96,depthPercent:200};
      const p=previewGeometry(c,angle,size);
      const a=Math.abs(Math.sin(p.rad)),b=Math.abs(Math.cos(p.rad)),z=2*Math.sin(tilt*Math.PI/180);
      const rx=(214*Math.hypot(b,z*a)+a*48)*p.scale*p.zoom;
      const ry=(214*Math.hypot(a,z*b)+b*48)*p.scale*p.zoom;
      assert.ok(p.cy-ry>=25&&p.cy+ry<=475&&p.cx-rx>=39&&p.cx+rx<=1161);
      assert.ok(p.anchorY-97*p.scale>=25&&p.anchorY+153*p.scale<=475);
      assert.ok(p.anchorX-107*p.scale>=39&&p.anchorX+107*p.scale<=1161);
    }
  }
});
test('visible diameter and centre stay independent across GIF resolution, padding and angle',()=>{
  for(const size of [1,16,28,40,60,85,100])for(const angle of [-60,-45,-6,0,30,45,60]){
    for(const [x,lift] of [[0,0],[96,128],[-80,117],[600,0],[0,-600],[600,600],[-600,600]]){
      const c={...config,x,lift,angle,size,tilt:40,thickness:96};
      for(const resolution of [minimumResolution(size),208,304,432]){
        if(size===1&&resolution>304)continue;
        const box=ringGeometry(c,resolution),limits=travelLimits(c);
        // Actual VTS RelativeToWorld conversion, independent of GIF padding.
        const rad=angle*Math.PI/180,k=(1+79*box.pinSize**2)/32000;
        assert.ok(Math.abs(k*box.radius*2-diameter(size)*428/432)<1e-9);
        if(box.constrained)continue;
        assert.ok(Math.abs((box.dx*Math.cos(rad)+box.dy*Math.sin(rad))*k-worldOffset(x,limits.x))<=k);
        assert.ok(Math.abs((box.dy*Math.cos(rad)-box.dx*Math.sin(rad))*k-worldOffset(lift,limits.lift))<=k);
        assert.ok(box.pinSize>0&&box.pinSize<=1);
      }
    }
  }
});
test('lift reaches a full visible diameter at size 37 and zero angle',()=>{
  const c={...config,size:37,angle:0,x:0,lift:600};
  for(const resolution of [432,304,208,minimumResolution(c.size)]){
    const {dy,radius,pinSize,width,height}=ringGeometry(c,resolution);
    assert.ok(dy>=2*radius);assert.ok(dy*(1+79*pinSize**2)/32000>.37);
  }
});
const point={artMeshID:'hair',vertexID1:0,vertexID2:7,vertexID3:9,vertexWeight1:.1,vertexWeight2:.2,vertexWeight3:.7};
const event={modelWasClicked:true,loadedModelID:'a',mouseButtonID:0,artMeshHits:[
  {artMeshOrder:1,hitInfo:{...point,artMeshID:'face',modelID:'a'}},
  {artMeshOrder:0,hitInfo:{...point,modelID:'a',angle:44,size:1}}
]};
test('one-shot point selection preserves vertex data across reload and pins both layers',async t=>{
  const {ring,requests}=setup(t);
  const pending=ring.pickPoint();await new Promise(resolve=>setImmediate(resolve));
  ring.client.onModelClick({...event,mouseButtonID:1});ring.client.onModelClick(event);
  assert.deepEqual(await pending,{id:'a',mesh:point});
  assert.equal(ring.client.onModelClick,undefined);
  assert.deepEqual(requests('EventSubscriptionRequest').map(r=>r.subscribe),[true,false]);
  const c=normalizeHeadRing({...config,anchors:{a:point,b:'forehead',bad:{...point,vertexWeight1:.9}}});
  assert.deepEqual(c.anchors,{a:point,b:'forehead'});
  await ring.sync(config,asset);await ring.sync(c);await ring.sync(normalizeHeadRing(JSON.parse(JSON.stringify(c))));
  const pins=requests('ItemPinRequest');assert.equal(pins.length,4);
  for(const p of pins.slice(-2)){
    assert.equal(p.vertexPinType,'Provided');
    assert.deepEqual(p.pinInfo,{...point,modelID:'a',angle:c.angle,size:ringGeometry(c).pinSize});
  }
});
test('cancel, reset or a model change abandons the one-shot binding',async t=>{
  const {ring,requests}=setup(t);
  for(const end of [()=>ring.cancelPoint(),()=>ring.reset(),()=>ring.client.onModelClick({...event,loadedModelID:'b'})]){
    const pending=ring.pickPoint();await new Promise(resolve=>setImmediate(resolve));
    await end();assert.equal(await pending,null);assert.equal(ring.client.onModelClick,undefined);
    assert.equal(requests('EventSubscriptionRequest').at(-1).subscribe,false);
  }
});
function setup(t){
  const model={modelID:'a',modelName:'test',modelLoaded:true};
  const calls=[],reports=[],spots=[-1,1,2,-2];let count=0;
  const client={isAuthorized:()=>true,request:async(type,body)=>{
    calls.push([type,body]);
    if(type==='ItemLoadRequest')return {instanceID:'id'+(++count)};
    return ({PermissionRequest:{permissions:[{name:'LoadCustomImagesAsItems',granted:true}]},
      CurrentModelRequest:{...model},
      ItemPinRequest:{isPinned:true},ItemListRequest:{availableSpots:spots}})[type]||{};
  }};
  const ring=new HeadRing(client,x=>reports.push(x));t.after(()=>ring.reset());
  return {ring,model,reports,spots,requests:type=>calls.filter(([name])=>name===type).map(([,body])=>body)};
}
test('legacy saved bindings still pin both layers and start in sync',async t=>{
  const {ring,requests,model}=setup(t);

  await ring.sync(config,asset);
  assert.deepEqual(requests('ItemLoadRequest').map(x=>x.order),[1,-1]);
  assert.deepEqual(requests('ItemLoadRequest').map(x=>Buffer.from(x.customDataBase64,'base64').toString()),['front','back']);
  const pins=requests('ItemPinRequest');assert.equal(pins.length,2);
  for(const p of pins){assert.equal(p.pinInfo.artMeshID,'forehead');assert.equal(p.vertexPinType,'Center');assert.equal(p.pinInfo.modelID,'a');}
  assert.deepEqual(requests('ItemAnimationControlRequest').map(x=>[x.frame,x.framerate,x.opacity]),[[0,60,0],[0,60,0],[0,60,1],[0,60,1]]);
  model.modelPosition={positionX:2};await ring.sync(config);
  assert.equal(requests('ItemMoveRequest').length,0);assert.equal(requests('ItemPinRequest').length,2);
  model.modelID='unbound';await ring.sync(config);assert.equal(ring.pair,null);
  assert.deepEqual(requests('ItemUnloadRequest')[0].instanceIDs,['id1','id2']);
});
test('coalesces angle, size and playback changes without another upload',async t=>{
  const {ring,requests}=setup(t);await ring.sync(config,asset);
  await Promise.all(Array.from({length:40},(_,n)=>ring.preview({size:n+1,angle:10,speed:6})));
  assert.equal(requests('ItemLoadRequest').length,2);
  const target=vtsPinSize(40);
  assert.deepEqual(requests('ItemPinRequest').slice(2).map(x=>x.pinInfo.size),[target,target]);
  assert.deepEqual(requests('ItemAnimationControlRequest').slice(4).map(x=>x.framerate),[80,80]);
});
test('failed back upload leaves no orphan',async t=>{
  const {ring,requests}=setup(t);const request=ring.client.request;
  ring.client.request=async(type,data)=>{if(type==='ItemLoadRequest'&&data.order<0)throw Error('failed');return request(type,data);};
  await ring.sync(config,asset);assert.equal(ring.pair,null);
  assert.deepEqual(requests('ItemUnloadRequest')[0].instanceIDs,['id1']);
});
test('rejects incomplete layer availability and ignores former world-space coordinates',async t=>{
  const {ring,spots,requests}=setup(t);spots.splice(0,4,1,2);
  await ring.sync(config,asset);assert.equal(requests('ItemLoadRequest').length,0);
  await ring.sync({...config,anchors:{},calibrations:{a:{reference:{}}}},asset);assert.equal(ring.pair,null);
});
test('model switch during upload discards both items without pinning',async t=>{
  const {ring,model,requests}=setup(t);const request=ring.client.request;
  ring.client.request=async(type,data)=>{if(type==='ItemLoadRequest')model.modelID='b';return request(type,data);};
  await ring.sync(config,asset);assert.equal(ring.pair,null);assert.equal(requests('ItemPinRequest').length,0);
  assert.deepEqual(requests('ItemUnloadRequest')[0].instanceIDs,['id1','id2']);
});
test('corrects drift only outside the one-frame wrap tolerance',async t=>{
  const {ring,requests}=setup(t);await ring.sync(config,asset);
  const request=ring.client.request;let back=239;
  ring.client.request=async(type,data)=>type==='ItemListRequest'?{itemInstancesInScene:[
    {instanceID:'id1',order:1,currentFrame:0,frameCount:240},
    {instanceID:'id2',order:-1,currentFrame:back,frameCount:240}
  ]}:request(type,data);
  ring.pair.checkedAt=0;await ring.sync(config);assert.equal(requests('ItemAnimationControlRequest').length,4);
  back=13;ring.pair.checkedAt=0;await ring.sync(config);
  assert.deepEqual(requests('ItemAnimationControlRequest').slice(4).map(x=>x.frame),[0,0]);
});
test('offsets persist per model, isolated from previous coordinates',()=>{
  const c=normalizeHeadRing({...config,offsets:{a:{x:5,lift:80}}});
  assert.equal(forModel(c,'b').lift,0);assert.equal(forModel(c,'a').lift,80);
  assert.notEqual(textureKey(forModel(c,'a')),textureKey(forModel(c,'b')));
});
