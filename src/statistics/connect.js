import {Statistics} from './runtime.js';

// The controller owns integrations. Only presentation data reaches an output window.
export function connectStatistics({overlay,controller,services,...options}){
 const statistics=new Statistics({...options,
  publish(state,output){
   overlay.statisticsState=output;
   overlay.broadcast('statistics',output);
   controller()?.webContents.send('statistics:state',state);
  },
  effect(rule,hits){
   const dispatch=run=>{
    try{Promise.resolve(run()).catch(report);}catch(e){report(e);}
   };
   const report=e=>{statistics.error='联动失败 '+e.message;statistics.changed(false);};
   if(rule.media)dispatch(()=>services.media(rule.media,BigInt(hits)));
   if(rule.seconds)dispatch(()=>services.time(rule.seconds*hits));
   if(rule.sound||rule.achievement){
    // Spread repeated notifications across turns, so a large gift never blocks capture.
    let left=hits;
    const play=()=>{
     if(!statistics.enabled||statistics.records.get(rule.id)?.rule!==rule||!rule.enabled||options.paused())return;
     if(rule.sound)dispatch(()=>services.sound(rule.volume/100));
     if(rule.achievement)dispatch(()=>services.unlock(rule.achievement));
     if(--left>0){
      const timer=setTimeout(()=>{timers.delete(timer);play();},450);
      timers.add(timer);timer.unref?.();
     }
    };
    play();
   }
  }
 });
 const timers=new Set();
 overlay.onStatisticsLayout=v=>statistics.action('layout',v);
 return {statistics,close(){for(const t of timers)clearTimeout(t);statistics.close();}};
}
