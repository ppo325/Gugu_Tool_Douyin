// Keep rotation in VTS. Each clip is one complete repeat of the same strip.
// Jump only when the pitch band changes or the current clip wraps.
export function pitchIndex(angles,current,desired){
  const delta=desired-angles[current],next=current+Math.sign(delta);
  // Compare with the adjacent pose, including near clipped angle limits.
  if(angles[next]===undefined||Math.abs(delta)<Math.abs(angles[next]-angles[current])*.61)return current;
  return next;
}

const frameMs=1000/60,sampleMs=1000/30;
export function trackPitch(ring,pair,c,started){
  const {angles,clipFrames}=pair.asset;
  const v=ring.client,epoch=ring.epoch;
  const valid=()=>ring.pair===pair&&ring.epoch===epoch&&ring.config.enabled&&v.isAuthorized();
  const period=clipFrames*1000/pair.fps;
  let index=angles.indexOf(c.tilt),cycle=0,filtered=0,source='',lastReport='',retryAt=0;
  let tickTimer,sampleTimer,cancelled=false,target=0,updated=started,lastGood=started;
  const active=()=>!cancelled&&valid();
  function report(){
    const message=source+' '+angles[index];
    if(active()&&message!==lastReport){
      lastReport=message;ring.report({pitch:angles[index],source,model:pair.id,key:pair.asset.key});
    }
  }
  async function tick(){
    if(!active())return;
    const now=performance.now(),elapsed=now-started;
    // Time-based easing keeps the response independent of VTS request latency.
    // Hold the last good pose through brief tracking dropouts.
    if(now-lastGood>350){target=0;source='';}
    const dt=Math.min(40,now-updated);
    updated=now;
    filtered+=(target-filtered)*(-Math.expm1(-dt/55));
    const turn=Math.floor(elapsed/period);
    const desired=c.tilt+(ring.config.invertPitch?1:-1)*filtered*c.pitchRange;
    const next=pitchIndex(angles,index,desired);
    if(now>=retryAt&&(next!==index||cycle!==turn||pair.resync)){
      const frame=next*clipFrames+Math.min(clipFrames-1,Math.floor((elapsed%period)*pair.fps/1000));
      try{
        await ring.animate(pair.ids,pair.fps,true,frame);
        index=next;cycle=turn;pair.resync=false;
      }catch{
        if(active()){retryAt=performance.now()+300;pair.resync=true;pair.checkedAt=0;ring.wake(true);}
      }
    }
    if(!active())return;
    report();
    const moving=Math.abs(target-filtered)>.0005||pitchIndex(angles,index,desired)!==index;
    const nextTick=Math.max(retryAt,Math.min(started+(cycle+1)*period,now+(moving?frameMs:sampleMs)));
    tickTimer=setTimeout(tick,Math.max(1,Math.round(nextTick-performance.now())));
    tickTimer.unref?.();
  }
  async function sample(){
    if(!active())return;
    const requested=performance.now();
    let value;
    if(source!=='FaceAngleY'){
      try{
        const reply=await v.request('Live2DParameterListRequest',{},{timeoutMs:500});
        if(!active())return;
        if(reply.modelID&&reply.modelID!==pair.id){ring.wake(true);return;}
        const param=reply.parameters?.find(p=>/^(?:ParamAngleY|PARAM_ANGLE_Y)$/i.test(p.name));
        if(Number.isFinite(param?.value)){
          const neutral=param.defaultValue||0;
          const range=Math.abs((param.value>neutral?param.max:param.min)-neutral)||30;
          value=(param.value-neutral)/range;
          source='ParamAngleY';
        }
      }catch{}
    }
    if(!active())return;
    if(value===undefined&&source==='ParamAngleY'&&performance.now()-lastGood<350){
      // Don't latch onto the face input because of a single bad model sample.
      sampleTimer=setTimeout(sample,sampleMs);
      sampleTimer.unref?.();
      return;
    }
    if(value===undefined){
      try{
        const input=await v.request('ParameterValueRequest',{name:'FaceAngleY'},{timeoutMs:500});
        if(Number.isFinite(input.value)){
          value=(input.value-(input.defaultValue||0))/30;
          source='FaceAngleY';
        }
      }catch{}
    }
    if(!active())return;
    if(Number.isFinite(value)){
      target=Math.max(-1,Math.min(1,value));
      lastGood=performance.now();
    }
    // Only one request in flight. Include its round trip in the sample budget.
    sampleTimer=setTimeout(sample,source?Math.max(1,Math.round(requested+sampleMs-performance.now())):250);
    sampleTimer.unref?.();
  }
  void tick();void sample();
  return ()=>{cancelled=true;clearTimeout(tickTimer);clearTimeout(sampleTimer);};
}
