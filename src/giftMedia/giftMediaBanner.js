import { mediaRect, setMediaLayout } from './giftMediaLayout.js';

export const DEFAULT_BANNER_LAYOUT=Object.freeze({x:.5,y:.245,width:1240/1920,height:160/1080});
const model=layout=>({video:{width:1240,height:160},layout:{...DEFAULT_BANNER_LAYOUT,...layout}});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;

export function bannerRect(layout,canvas){return mediaRect(model(layout),canvas);}
export function setBannerLayout(layout,canvas){return setMediaLayout(model(layout),{},canvas);}

// Reserve a scaled exit interval even when requested timings exceed a very short clip.
export function bannerSchedule(duration,delay=2,lead=3){
  duration=clamp(finite(duration,0),0,86400);
  if(!duration)return {start:0,exit:0,entrance:0,retreat:0,end:0};
  const factor=Math.min(1,duration/2);
  delay=clamp(finite(delay,2),0,60);lead=clamp(finite(lead,3),0,60);
  let start=clamp(delay,0,duration-.7*factor);
  let exit=clamp(duration-lead,.6*factor,duration-.35*factor);
  if(exit-start<1.6*factor){
    start=Math.min(start,duration*.18);
    exit=Math.min(Math.max(start+duration*.45,duration-Math.min(lead,duration*.2)),duration-.35*factor);
  }
  const entrance=Math.min(1.3*factor,(exit-start)*.65),retreat=Math.min(factor,duration-exit);
  return {start,exit,entrance,retreat,end:exit+retreat};
}
