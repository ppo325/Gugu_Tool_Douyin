const videos=rules=>rules.flatMap(rule=>rule.videoFolder?rule.videoFolder.items:[rule.video]).filter(Boolean);
export async function warmMediaRules({readRules,library,onPrepared=()=>{},onProgress=()=>{},signal}){
  const check=()=>{if(signal?.aborted)throw Object.assign(Error('媒体处理已取消'),{name:'AbortError'});};
  let rules=readRules(),sources=videos(rules),paths=new Set(sources.map(media=>media.path));
  const jobs=[...new Map(sources.filter(media=>!media.playbackPath).map(media=>[media.path,media])).values()];
  let completed=0,failedCount=0,stage='ready';
  const hasSource=path=>{
    const next=readRules();
    if(next!==rules){rules=next;paths=new Set(videos(rules).map(media=>media.path));}
    return paths.has(path);
  };
  try{
    for(const [index,media]of jobs.entries()){
      check();if(!hasSource(media.path)){completed++;continue;}
      const next=await library.preparePlayback(media,{signal,onProgress:event=>onProgress({...event,id:'background-cache',kind:'video',background:true,completed:index,total:jobs.length,overallPercent:Number.isFinite(event.overallPercent)?(index+event.overallPercent/100)/jobs.length*100:null})});
      check();if(next.playbackPath){if(hasSource(media.path))await onPrepared(media,next);}else failedCount++;
      completed++;
    }
  }catch(error){stage=signal?.aborted?'cancelled':'error';throw error;}
  finally{if(jobs.length)onProgress({id:'background-cache',kind:'video',background:true,done:true,stage:failedCount?'error':stage,percent:stage==='ready'?100:null,completed,failedCount,total:jobs.length,overallPercent:stage==='ready'?100:completed/jobs.length*100});}
}
