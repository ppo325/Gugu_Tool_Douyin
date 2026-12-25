import test from 'node:test';
import assert from 'node:assert/strict';
const implementation=await import('../src/vtsInteraction/VtsInteractionModule.js').catch(()=>({}));
const motion=await import('../src/vtsInteraction/motion.js').catch(()=>({}));
const calibration={headX:0,headY:.5,headWidth:.3,headHeight:.25,centerX:0,centerY:0,width:.7,height:.35,reference:{positionX:0,positionY:0,rotation:0,size:0,aspect:1}};
const settle=()=>new Promise(resolve=>setTimeout(resolve,15));
function setup(extra={}){
  assert.equal(typeof implementation.VtsInteractionModule,'function');
  let time=10000,seq=0;
  const calls=[],scene=new Set(['foreign']),hits=[];
  const client={isAuthorized:()=>true,request:async(type,data)=>{
    calls.push({type,data});
    if(type==='CurrentModelRequest')return {modelLoaded:true,modelID:'a',modelName:'A',modelPosition:{positionX:0,positionY:0,rotation:0,size:0}};
    if(type==='StatisticsRequest')return {windowWidth:1080,windowHeight:1920};
    if(type==='ItemListRequest')return {availableSpots:Array.from({length:60},(_,i)=>i+1)};
    if(type==='ItemLoadRequest'){const instanceID='owned-'+ ++seq;scene.add(instanceID);return {instanceID};}
    if(type==='ItemUnloadRequest')for(const id of data.instanceIDs)scene.delete(id);
    if(type==='ItemMoveRequest')return {movedItems:data.itemsToMove.map(m=>({itemInstanceID:m.itemInstanceID,success:true}))};
    return {};
  }};
  const m=new implementation.VtsInteractionModule({client,now:()=>time,random:()=>.7,
    prepareGift:async()=>({fileName:'gift.png',base64:'png',giftBounds:{x:42/384,y:18/384,width:300/384,height:300/384}}),
    prepareMarker:async()=>({fileName:'marker.png',base64:'png'}),
    onCollision:hit=>hits.push({kind:'bonk',...hit}),onImpact:hit=>hits.push({kind:'orbit',...hit}),...extra});
  m.setInteractionConfig({enabled:true,mode:'orbit',orbitExit:'persistent',maxConcurrent:3,orbitDurationMs:2000,calibrations:{a:calibration}},{});
  m._schedule=()=>{};
  return {m,client,calls,scene,hits,setTime:value=>{time=value;}};
}
const gift=(id,userId='u',count=1)=>({id,type:'gift',giftId:'rose',giftName:'玫瑰',giftValue:5,giftDeltaCount:count,userId,nickname:userId});
const event=(id='throw')=>({id,image:'gift.png',giftName:'玫瑰',flightDurationMs:1000,impactDelayMs:500,fallDurationMs:1000,scale:1});

test('global modes route only one effect and persistent gifts merge only by sender plus gift',async()=>{
  const {m}=setup();try{
    await m.refreshModel();assert.equal(await m.dispatch(event()),false);
    assert.equal(m.consume(gift('one','alice',2)),true);m.consume(gift('two','bob',3));m.consume(gift('three','alice',4));await settle();
    assert.equal(m.active.length,2);assert.deepEqual(m.getState().active.map(t=>[t.nickname,t.count]),[['alice',6],['bob',3]]);
    m.setInteractionConfig({...m.config,mode:'bonk'},{});await settle();
    assert.equal(m.consume(gift('four')),false);assert.equal(m.active.length,0);
  }finally{await m.stop();}
});

test('finite orbit completes configured turns without collision while impact orbit hits once',async()=>{
  const {m,hits,scene,setTime}=setup();try{
    await m.refreshModel();m.setInteractionConfig({...m.config,orbitExit:'turns',orbitTurns:3},{});m.consume(gift('turns'));await settle();
    const start=m.active[0].started,end=3000/m.active[0].orbitSpeed;setTime(start+end-1);await m._tick();assert.equal(m.active.length,1);
    setTime(start+end+1);await m._tick();await settle();assert.equal(m.active.length,0);assert.equal(hits.length,0);assert.deepEqual([...scene],['foreign']);
    m.setInteractionConfig({...m.config,mode:'orbit-impact'},{});m.consume(gift('impact'));await settle();setTime(m.active[0].started+m.active[0].hitAt+1);await m._tick();await settle();
    assert.equal(hits.length,1);assert.equal(hits[0].kind,'orbit');assert.deepEqual([...scene],['foreign']);
  }finally{await m.stop();}
});

test('direct hits and hit-then-orbit can enter exclusively from either screen side',async()=>{
  const {m,calls}=setup({random:()=>.7});
  try {
    await m.refreshModel();
    for (const mode of ['bonk','bonk-orbit']) {
      for (const [enabled,side,sign] of [[true,'left',-1],[true,'right',1],[false,'left',1]]) {
        m.setInteractionConfig({...m.config,mode,bonkDirectionEnabled:enabled,bonkDirection:side},{throwAngleMin:0,throwAngleMax:0});
        m.position.rotation=enabled?130:0;
        const previousLoads=calls.filter(call=>call.type==='ItemLoadRequest').length;
        assert.equal(await m.dispatch(event(mode+'-'+enabled+'-'+side)),true);
        const head=motion.toWorld({x:calibration.headX,y:calibration.headY},calibration,m.position,0);
        const loads=calls.filter(call=>call.type==='ItemLoadRequest');
        assert.equal(loads.length,previousLoads+1);
        assert.equal(Math.sign(loads.at(-1).data.positionX-head.x),sign);
        assert.equal(Math.sign(m.active[0].normal.x),sign);
        await m.clear();
      }
    }
  } finally { await m.stop(); }
});

test('contact is acknowledged before impact and bonk falls below the viewport',async()=>{
  const {m,client,hits,scene,setTime}=setup();try{
    await m.refreshModel();m.setInteractionConfig({...m.config,mode:'bonk'},{});assert.equal(await m.dispatch(event()),true);
    const start=m.active[0].started,original=client.request;let completeMove;
    client.request=(type,data)=>type==='ItemMoveRequest'?new Promise(resolve=>{completeMove=()=>resolve({movedItems:data.itemsToMove.map(item=>({success:true,itemInstanceID:item.itemInstanceID}))});}):original(type,data);
    setTime(start+500);const frame=m._tick();await settle();assert.equal(hits.length,0);
    completeMove();await frame;await settle();assert.equal(hits.length,1);
    client.request=original;setTime(start+1600);await m._tick();await settle();
    assert.deepEqual([...scene],['foreign']);
  }finally{await m.stop();}
});

test('ellipse contact supports the gift outside the tangent plane',()=>{
  assert.equal(typeof motion.ellipseContact,'function');
  for(const rotation of [0,35,90,170])for(const normal of [{x:-1,y:0},{x:.5,y:1}]){
    const pose=motion.ellipseContact(calibration,normal,.18,{x:.1,y:.1,width:.8,height:.7},rotation);
    assert.ok(Number.isFinite(pose.x)&&Number.isFinite(pose.y));
    assert.ok(Math.abs(((pose.contactX-calibration.headX)/(.3/2))**2+((pose.contactY-calibration.headY)/(.25/2))**2-1)<1e-8);
    assert.ok(Math.abs(pose.separation)<1e-8,'gift support touches ellipse support');
  }
});

test('frame pumping does not await a slow model poll and keeps only one latest move',async()=>{
  const {m,client,calls,setTime}=setup();try{
    await m.refreshModel();m.consume(gift('active'));await settle();clearTimeout(m.timer);m.timer=null;
    const original=client.request;let finishPoll,finishMove;
    client.request=(type,data)=>type==='CurrentModelRequest'?new Promise(resolve=>{finishPoll=()=>resolve({modelLoaded:true,modelID:'a',modelPosition:{size:0}});}):type==='ItemMoveRequest'?new Promise(resolve=>{finishMove=()=>resolve({movedItems:[]});}):original(type,data);
    setTime(11000);const first=m._tick();await settle();assert.equal(typeof finishPoll,'function');assert.equal(typeof finishMove,'function','poll must not block a frame');
    const before=calls.filter(c=>c.type==='ItemMoveRequest').length;setTime(11016);m._tick();setTime(11032);m._tick();
    assert.equal(calls.filter(c=>c.type==='ItemMoveRequest').length,before,'not an accumulating request queue');
    client.request=original;finishMove();finishPoll();await first;await settle();
  }finally{await m.stop();}
});

test('mode switch while texture prepares cannot recreate old items or leave dispatch pending',async()=>{
  let ready;const {m,scene}=setup({prepareGift:()=>new Promise(resolve=>{ready=resolve;})});try{
    await m.refreshModel();m.setInteractionConfig({...m.config,mode:'bonk'},{});const pending=m.dispatch(event());await settle();
    m.setInteractionConfig({...m.config,mode:'orbit'},{});ready({fileName:'gift.png',base64:'png'});
    assert.equal(await pending,false);await settle();assert.deepEqual([...scene],['foreign']);assert.equal(m.active.length,0);
  }finally{await m.stop();}
});

test('calibration includes elliptical boundary markers and clears only owned items',async()=>{
  const {m,scene}=setup();try{
    await m.beginCalibration();assert.ok(m.markers.some(marker=>marker.kind==='head-edge'));assert.ok(m.markers.some(marker=>marker.kind==='orbit'));
    await m.previewCalibration({headWidth:.6,headHeight:.4});const saved=await m.saveCalibration();assert.equal(saved.calibration.headWidth,.6);assert.deepEqual([...scene],['foreign']);
  }finally{await m.stop();}
});

test('latest-frame replacement cannot drop a finite-orbit expiration',async()=>{
  const {m,client,scene,setTime}=setup();try{
    await m.refreshModel();m.setInteractionConfig({...m.config,orbitExit:'turns',orbitTurns:1},{});m.consume(gift('expire'));await settle();
    const start=m.active[0].started,original=client.request;let release;
    client.request=(type,data)=>type==='ItemMoveRequest'?new Promise(resolve=>{release=()=>resolve({movedItems:[]});}):original(type,data);
    setTime(start+100);const pending=m._tick();await settle();
    setTime(start+1001);m._tick();setTime(start+1020);m._tick();setTime(start+1040);m._tick();
    client.request=original;release();await pending;await settle();
    assert.equal(m.active.length,0);assert.deepEqual([...scene],['foreign']);
  }finally{await m.stop();}
});

test('delayed orbit loads reserve collision slots after launch and never hit simultaneously',async()=>{
  let time=10000,release=[];
  const f=setup({now:()=>time,prepareGift:()=>new Promise(resolve=>release.push(resolve))});
  const {m,hits}=f;try{
    await m.refreshModel();m.setInteractionConfig({...m.config,mode:'orbit-impact'},{});
    m.consume(gift('one','alice'));m.consume(gift('two','bob'));await settle();
    time=14000;for(const resolve of release)resolve({fileName:'gift.png',base64:'png'});await settle();
    const deadlines=m.active.map(task=>task.started+task.hitAt).sort((a,b)=>a-b);
    assert.ok(deadlines[1]-deadlines[0]>=250);
    time=deadlines[0]+1;await m._tick();await settle();assert.equal(hits.length,1);
    time=deadlines[0]+100;await m._tick();await settle();assert.equal(hits.length,1);
    time=deadlines[1]+1;await m._tick();await settle();assert.equal(hits.length,2);
  }finally{await m.stop();}
});

test('lowering concurrency during contact relaunches overflow with clean async state',async()=>{
  const {m,client,hits,scene,setTime}=setup();try{
    await m.refreshModel();m.setInteractionConfig({...m.config,mode:'bonk',maxConcurrent:2},{});
    await m.dispatch(event('a'));await m.dispatch(event('b'));
    const start=m.active[0].started,original=client.request;let release;
    client.request=(type,data)=>type==='ItemMoveRequest'?new Promise(resolve=>{release=()=>resolve({movedItems:[]});}):original(type,data);
    setTime(start+500);const pending=m._tick();assert.ok(m.active.every(t=>t.contactQueued));
    m.setInteractionConfig({...m.config,maxConcurrent:1},{});client.request=original;release();await pending;await settle();
    await m.clear(m.active[0].id);await settle();assert.equal(m.active.length,1);assert.equal(m.active[0].contactQueued,false);
    setTime(m.active[0].started+501);await m._tick();await settle();assert.equal(hits.length,2);
    setTime(m.active[0].hitStarted+1001);await m._tick();await settle();assert.deepEqual([...scene],['foreign']);
  }finally{await m.stop();}
});

test('sender style revision saved during initial and replacement renders is eventually displayed',async()=>{
  const renders=[];let release,hold=true;
  const {m}=setup({prepareGift:async(g,n,style)=>{
    renders.push(style.nameColor);if(hold)await new Promise(resolve=>{release=resolve;});
    return {fileName:'gift.png',base64:'png'};
  }});try{
    await m.refreshModel();m.consume(gift('style'));await settle();
    m.setInteractionConfig({...m.config,senderStyle:{...m.config.senderStyle,nameColor:'#ff0000'}},{});
    hold=false;release();await settle();await settle();assert.equal(renders.at(-1),'#ff0000');
    hold=true;m.setInteractionConfig({...m.config,senderStyle:{...m.config.senderStyle,nameColor:'#00ff00'}},{});await settle();
    m.setInteractionConfig({...m.config,senderStyle:{...m.config.senderStyle,nameColor:'#0000ff'}},{});
    hold=false;release();await settle();await settle();assert.equal(renders.at(-1),'#0000ff');
    assert.equal(m.active[0].renderedStyle,JSON.stringify(m.config.senderStyle));
  }finally{await m.stop();}
});
