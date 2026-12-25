import {createCowboyArtwork} from './cowboyArtwork.js';
import {normalizeCowboyBorder} from './cowboyBorder.js';
import {cowboyPose} from './cowboyMotion.js';
import {renderSideCylinder} from './sideCylinder.js';

let serial=0;

export class CowboyEffect {
 constructor(host,{settings,age=0,onBoundsChange=()=>{}}={}){
  this.host=host;this.card=host.parentElement;this.onBoundsChange=onBoundsChange;this.disposed=false;this.exiting=false;this.raf=0;this.started=performance.now();
  this.time=Math.max(0,age)/1000*(normalizeCowboyBorder(settings).motionSpeed);this.lastTime=this.started;
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  const prefix='cowboy-'+(++serial)+'-';this.parts=new Map();
  const svgs=['frame-motion','hat-position','gun-position'].map((part,index)=>{
   const p=prefix+index+'-';
   const markup=createCowboyArtwork().replace(/id="([^"]+)"/g,(_,id)=>'id="'+p+id+'" data-cowboy-part="'+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+p+id+')');
   const template=document.createElement('template');template.innerHTML=markup;const svg=template.content.firstElementChild;
   for(const child of [...svg.children])if(child.tagName.toLowerCase()!=='defs'&&child.dataset.cowboyPart!==part)child.remove();
   for(const n of svg.querySelectorAll('[data-cowboy-part]'))this.parts.set(n.dataset.cowboyPart,n);
   svg.classList.add('cowboy-'+part);return svg;
  });
  host.replaceChildren(...svgs);[this.frameSvg,this.hatSvg,this.gunSvg]=svgs;
  this.host.style.pointerEvents='none';this.host.style.position='absolute';this.host.style.zIndex='4';this.host.style.overflow='visible';
  this.configure(settings);
  this.resize();
  this.render();
  this.tick=this.tick.bind(this);this.raf=requestAnimationFrame(this.tick);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.card);
 }
 node(id){return this.parts.get(id);}
 configure(settings){
  if(this.disposed)return;
  this.settings=normalizeCowboyBorder(settings);
  this.host.style.setProperty('--cowboy-glow',String(this.settings.glow));
  this.resize();this.render();
 }
 resize(){
  if(this.disposed||!this.card||!this.settings)return;
  const w=this.card.offsetWidth,h=this.card.offsetHeight;if(!w||!h)return;
  const sx=w/550,sy=h/145,scale=Math.min(1.5,sx);
  this.width=w;this.height=h;this.sx=sx;this.sy=sy;
  Object.assign(this.host.style,{left:'0px',top:'0px',width:w+'px',height:h+'px'});
  this.scale=scale;
  // The compact leather shell surrounds the card without shrinking its message area.
  this.frameSvg.setAttribute('viewBox','165 230 550 145');this.frameSvg.setAttribute('preserveAspectRatio','none');
  Object.assign(this.frameSvg.style,{left:'0px',top:'0px',width:w+'px',height:h+'px'});
  Object.assign(this.hatSvg.style,{left:(-165*scale)+'px',top:(-230*scale)+'px',width:960*scale+'px',height:530*scale+'px'});
  this.gunSvg.setAttribute('viewBox','-90 -65 260 180');
  Object.assign(this.gunSvg.style,{left:(w-24*scale-90*scale)+'px',top:(h+8*scale-65*scale)+'px',width:260*scale+'px',height:180*scale+'px'});
  const s=this.settings,r=195*s.hatScale*scale,hx=43*scale+s.hatOffsetX,hy=3*scale+s.hatOffsetY;
  const gx=w-24*scale+s.gunOffsetX,gy=h+8*scale+s.gunOffsetY;
  const frameX=14*sx,frameY=14*sy;
  this.bounds={left:Math.min(hx-r,-frameX,gx-90*s.gunScale*scale),right:Math.max(gx+170*s.gunScale*scale,hx+r,w+frameX),top:Math.min(hy-r-55*scale,gy-75*s.gunScale*scale,-frameY),bottom:Math.max(h+frameY,hy+r,gy+130*s.gunScale*scale)};this.onBoundsChange();
 }
 render(){
  if(this.disposed||!this.settings)return;
  const now=performance.now(),s=this.settings,hat=this.node('hat-position'),gun=this.node('gun-position');
  this.time+=(now-this.lastTime)/1000*s.motionSpeed;this.lastTime=now;
  const p=cowboyPose(this.time,{...s,exitElapsed:this.exiting?now-this.exitStarted:0,reducedMotion:this.motion.matches});
  if(!this.scale)return;
  if(hat)hat.setAttribute('transform','translate('+(208+s.hatOffsetX/this.scale)+' '+(233+s.hatOffsetY/this.scale)+') scale('+s.hatScale+')');
  const frame=this.node('frame-motion');frame.style.opacity=String(p.opacity);frame.setAttribute('transform','translate(440 302.5) scale('+p.frameScale+') translate(-440 -302.5)');
  const arrival=this.node('hat-enter');arrival.setAttribute('transform','translate('+p.hatX+' '+p.hatY+') rotate('+p.hatAngle+')');arrival.style.opacity=String(p.hatOpacity);
  this.node('band-tail')?.setAttribute('transform','rotate('+p.hatTail+' 65 -35)');
  gun.setAttribute('transform','translate('+(s.gunOffsetX/this.scale)+' '+(s.gunOffsetY/this.scale)+') scale('+s.gunScale+')');
  const arrivalGun=this.node('gun-arrival');arrivalGun.style.opacity=String(p.gunOpacity);arrivalGun.setAttribute('transform','translate(0 '+p.gunY+') rotate('+p.gunAngle+')');
  renderSideCylinder(this.node('gun-cylinder'),p.cylinderAngle);
  this.node('gun-lock').style.opacity=String(p.lockFlash*s.glow);
  this.node('gun-glint').style.opacity=String(Math.max(p.lockFlash,p.glint*.6)*s.glow);
  const glint=this.node('frame-glint');if(glint)glint.style.opacity='0';
  const hg=this.node('hat-glint');if(hg)hg.style.opacity=String(p.glint*s.glow*.7);
 }
 tick(){if(!this.disposed){this.render();this.raf=requestAnimationFrame(this.tick);}}
 setExiting(exiting,elapsed=0){exiting=Boolean(exiting);if(this.exiting===exiting)return;this.exiting=exiting;this.exitStarted=performance.now()-Math.max(0,elapsed);this.host.classList.toggle('is-exiting',exiting);this.render();}
 dispose(){if(this.disposed)return;this.disposed=true;cancelAnimationFrame(this.raf);this.observer?.disconnect();this.parts.clear();this.host.replaceChildren();this.bounds=null;}
}
