import {moonBoatArtwork} from './exclusiveMoonBoatArtwork.js';
import {configureMoonBoat} from './moonBoatMotion.js';
let serial=0;
// WAAPI owns the playback clock; no per-card animation-frame callbacks.
export class MoonBoatEffect {
 constructor(host,{age=0}={}){
  this.host=host;this.animations=[];this.entrance=[];this.idle=[];this.exits=[];this.disposed=false;
  const prefix='moon-boat-'+(++serial)+'-';
  host.innerHTML=moonBoatArtwork.replace(/id="([^"]+)"/g,(_,id)=>`id="${prefix}${id}" data-moon-part="${id}"`)
   .replace(/url\(#([^)]+)\)/g,(_,id)=>`url(#${prefix}${id})`).replace(/href="#([^"]+)"/g,(_,id)=>`href="#${prefix}${id}"`)
   .replace(/aria-labelledby="([^"]+)"/g,(_,id)=>`aria-labelledby="${prefix}${id}"`);
  this.parts=new Map([...host.querySelectorAll('[data-moon-part]')].map(n=>[n.dataset.moonPart,n]));
  configureMoonBoat(this);
  for(const a of this.animations)a.currentTime=Math.max(0,age);
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.onMotion=()=>{
   if(this.motion.matches){for(const a of this.entrance)a.finish();for(const a of this.idle)a.pause();}
   else for(const a of this.idle)a.play();
  };
  this.motion.addEventListener('change',this.onMotion);this.onMotion();
 }
 node(id){return this.parts.get(id.replace(/^#/,''));}
 animate(node,frames,options,kind){
  const a=node.animate(frames,options);this.animations.push(a);this[kind].push(a);return a;
 }
 setExiting(exiting,elapsed=0){
  if(this.disposed||this.exiting===exiting)return;
  this.exiting=exiting;for(const a of this.exits)a.cancel();this.exits=[];
  if(!exiting)return;
  const fade=(id,start,end,transform)=>{
   const node=this.node(id),style=getComputedStyle(node),from={opacity:style.opacity,transform:style.transform};
   const a=node.animate([{...from,offset:0},{...from,offset:start/1000,easing:'ease-in-out'},{opacity:0,transform:transform||from.transform,offset:end/1000},{opacity:0,transform:transform||from.transform,offset:1}],{duration:1000,fill:'both'});
   a.currentTime=Math.max(0,elapsed);this.exits.push(a);
  };
  fade('#person-arrival',0,450,'translate(0px,-6px)');
  fade('#boat-material',270,780);fade('#boat-reflection',270,780);
  fade('#moon-arrival',580,1000,'translate(0px,-4px) rotate(3deg) scale(.98)');
  const sparks=this.node('#moon-exit-stars').animate([
   {opacity:0,transform:'scale(.98)',offset:0},{opacity:0,transform:'scale(.98)',offset:.58},
   {opacity:.85,transform:'scale(1)',offset:.74},{opacity:0,transform:'scale(1.1) translate(0px,-6px)',offset:1}
  ],{duration:1000,fill:'both'});sparks.currentTime=Math.max(0,elapsed);this.exits.push(sparks);
 }
 dispose(){
  if(this.disposed)return;this.disposed=true;this.motion.removeEventListener('change',this.onMotion);
  for(const a of [...this.animations,...this.exits])a.cancel();this.animations=[];this.entrance=[];this.idle=[];this.exits=[];this.parts.clear();this.host.replaceChildren();
 }
}
