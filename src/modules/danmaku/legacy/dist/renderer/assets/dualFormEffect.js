import {createDualFormArtwork} from './dualFormArtwork.js';
import {normalizeDualFormBorder,normalizeDualFormState,dualFormBounds} from './dualFormBorder.js';
let serial=0;
const svgNamespace='http://www.w3.org/2000/svg';

export class DualFormEffect {
 constructor(host,{settings,state,onBoundsChange=()=>{}}={}) {
  this.host=host;this.card=host.parentElement;this.onBoundsChange=onBoundsChange;this.transitions=[];this.generation=0;this.disposed=false;
  const prefix='dual-form-'+(++serial)+'-';
  host.innerHTML=createDualFormArtwork().replace(/id="([^"]+)"/g,(_,id)=>`id="${prefix}${id}" data-dual-part="${id}"`)
   .replace(/url\(#([^)]+)\)/g,(_,id)=>`url(#${prefix}${id})`).replace(/href="#([^"]+)"/g,(_,id)=>`href="#${prefix}${id}"`);
  this.parts=new Map([...host.querySelectorAll('[data-dual-part]')].map(n=>[n.dataset.dualPart,n]));
  this.rectangles=[...host.querySelectorAll('rect')].map(n=>({n,x:Number(n.getAttribute('x')),y:Number(n.getAttribute('y')),width:Number(n.getAttribute('width')),height:Number(n.getAttribute('height'))}));
  this.corners=[...host.querySelectorAll('g[transform]')].map(n=>({n,m:n.getAttribute('transform').match(/^translate\((300|800) (218|346)\) scale/)})).filter(v=>v.m);
  this.mirrors=[...host.querySelectorAll('g[transform="translate(1100 0) scale(-1 1)"]')];
  this.bottoms=['angel','devil'].map(form=>{const frame=this.node(form+'-frame'),g=document.createElementNS(svgNamespace,'g');for(const p of [...frame.children].filter(n=>n.localName==='path'))g.append(p);frame.append(g);return g;});
  this.tops=[...host.querySelectorAll('.halo-decoration,.crown-decoration')].map(n=>this.wrap(n,'dual-form-top-position'));
  this.trident=this.wrap(host.querySelector('.trident-float'),'dual-form-trident-position');
  this.lights=[...host.querySelectorAll('.ornament-glow')].map(n=>this.wrap(n,'dual-form-light-intensity'));
  this.particles=document.createElement('span');this.particles.className='dual-form-particles';host.append(this.particles);
  this.motion=matchMedia('(prefers-reduced-motion: reduce)');this.onMotion=()=>{
   host.classList.toggle('is-paused',this.motion.matches);
   if(this.motion.matches&&this.state){this.cancelTransition();this.stable(this.state.form);}
  };
  this.motion.addEventListener('change',this.onMotion);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(this.card);
  this.configure(settings,state);this.onMotion();
 }
 node(id){return this.parts.get(id);}
 wrap(node,className){const g=document.createElementNS(svgNamespace,'g');g.setAttribute('class',className);node.before(g);g.append(node);return g;}
 configure(settings,state){
  if(this.disposed)return;
  this.settings=normalizeDualFormBorder(settings);
  for(const form of ['angel','devil']){
   const tint=this.settings[form+'Color'];
   if(tint)this.host.style.setProperty('--'+form+'-tint',tint);
   else this.host.style.removeProperty('--'+form+'-tint');
  }
  this.host.style.setProperty('--wing-scale',this.settings.wingSize);
  this.host.style.setProperty('--glow',1);
  for(const n of this.lights){n.style.opacity=Math.min(1,this.settings.glow);n.style.filter=this.settings.glow>1?`brightness(${this.settings.glow})`:'none';}
  this.resize();this.setState(state);this.updateSpeed();
 }
 updateSpeed(){for(const a of this.host.getAnimations({subtree:true}))if(a instanceof CSSAnimation)a.updatePlaybackRate(this.settings.motionSpeed/.85);}
 resize(){
  if(this.disposed||!this.settings)return;
  const w=this.card.offsetWidth,h=this.card.offsetHeight;if(!w||!h)return;
  const s=this.settings,u=Math.max(.35,Math.min(1.5,w/500)),aw=w/u,ah=h/u,dw=aw-500,dh=ah-128;
  this.unit=u;this.width=w;this.height=h;
  // Absolute child coordinates start inside the native border. Anchor artwork
  // at the card's outside edge, and override generic gradient-frame child CSS.
  Object.assign(this.host.style,{position:'absolute',left:-this.card.clientLeft+'px',top:-this.card.clientTop+'px',right:'auto',bottom:'auto',width:w+'px',height:h+'px'});
  const radius=Math.min(aw/2,ah/2,parseFloat(getComputedStyle(this.card).borderTopLeftRadius)/u||0);
  for(const svg of this.host.querySelectorAll(':scope>svg')){
   svg.setAttribute('viewBox',`0 0 ${aw+600} ${ah+372}`);
   Object.assign(svg.style,{left:(-300*u)+'px',top:(-218*u)+'px',width:(w+600*u)+'px',height:(h+372*u)+'px'});
  }
  for(const r of this.rectangles){r.n.setAttribute('width',r.width+dw);r.n.setAttribute('height',r.height+dh);r.n.setAttribute('rx',Math.max(0,radius-(r.x-300)));
   if(r.x===300&&r.y===218)r.n.style.strokeWidth=s.borderWidth/u;
  }
  for(const {n,m}of this.corners)n.setAttribute('transform',`translate(${Number(m[1])+(m[1]==='800'?dw:0)} ${Number(m[2])+(m[2]==='346'?dh:0)}) scale(${m[1]==='800'?-1:1} ${m[2]==='346'?-1:1})`);
  for(const n of this.mirrors)n.setAttribute('transform',`translate(${1100+dw} 0) scale(-1 1)`);
  for(const n of this.host.querySelectorAll('.wing-left,.wing-right'))n.setAttribute('transform',`translate(${300-s.wingSpread} ${280+dh/2})`);
  for(const g of this.bottoms)g.setAttribute('transform',`translate(${dw/2} ${dh})`);
  for(const g of this.tops){g.setAttribute('transform',`translate(${dw/2} ${-s.topHeight})`);g.firstElementChild.style.scale=s.topSize;g.firstElementChild.style.transformOrigin='550px 174px';}
  this.trident.setAttribute('transform',`translate(${dw+s.tridentOffsetX} ${dh/2+s.tridentOffsetY})`);
  this.trident.firstElementChild.style.scale=s.tridentSize;this.trident.firstElementChild.style.transformOrigin='866px 280px';
  const cx=550+dw/2,cy=282+dh/2;
  this.node('burst-ring').setAttribute('cx',cx);this.node('burst-ring').setAttribute('cy',cy);this.node('burst-ring').style.transformOrigin=`${cx}px ${cy}px`;
  for(const side of ['left','right']){
   const n=this.node('sweep-'+side);n.style.transformOrigin=`${cx}px ${cy}px`;
   if(side==='right')n.setAttribute('transform',`translate(${1100+dw} 0) scale(-1 1)`);
   n.querySelectorAll('path').forEach((p,i)=>{const y=i===0?215:343+dh;
    p.setAttribute('d',`M${cx},${y}Q${(cx+300)/2},${y+(i===0?17:-15)} 303,${y}L303,${y+9}Q${(cx+300)/2},${y+(i===0?25:-5)} ${cx},${y+9}Z`);
   });
  }
  const bounds=dualFormBounds(w,h,s),key=JSON.stringify(bounds);
  this.bounds=bounds;if(key!==this.boundsKey){this.boundsKey=key;this.onBoundsChange();}
 }
 stable(form){
  this.form=form;this.host.dataset.form=form;
  for(const f of ['angel','devil'])for(const suffix of ['decor','frame'])this.node(f+'-'+suffix).classList.toggle('active',f===form);
 }
 setState(value){
  const state=normalizeDualFormState(value),key=JSON.stringify(state);if(key===this.stateKey)return;
  this.stateKey=key;this.state=state;this.cancelTransition();
  const age=Date.now()-state.changedAt;
  if(!this.motion.matches&&state.previousForm!==state.form&&state.changedAt>0&&age>=0&&age<state.duration){
   this.stable(state.previousForm);this.playTransition(state,age);
  }else this.stable(state.form);
 }
 animate(node,frames,options={}){
  const a=node.animate(frames,{duration:this.state.duration,fill:'both',easing:'linear',...options});
  a.currentTime=this.age;this.transitions.push(a);return a;
 }
 playTransition(state,age){
  this.age=age;this.transitioning=true;this.host.classList.add('is-transforming');const generation=this.generation;
  const out=this.node(state.previousForm+'-decor'),incoming=this.node(state.form+'-decor');
  const old=[{opacity:1,offset:0},{opacity:1,offset:.25},{opacity:0,offset:.58},{opacity:0,offset:1}],next=[{opacity:0,offset:0},{opacity:0,offset:.28},{opacity:1,offset:.64},{opacity:1,offset:1}];
  if(out){this.animate(out,old);this.animate(this.node(state.previousForm+'-frame'),old);}
  if(incoming){this.animate(incoming,next);this.animate(this.node(state.form+'-frame'),next);}
  for(const n of (out?.querySelectorAll('.wing-fold')||[]))this.animate(n,[{transform:'rotate(0deg) scaleX(1)',offset:0},{transform:'rotate(12deg) scaleX(.17)',offset:.44},{transform:'rotate(12deg) scaleX(.17)',offset:1}],{easing:'cubic-bezier(.4,0,.2,1)'});
  for(const n of (incoming?.querySelectorAll('.wing-fold')||[]))this.animate(n,[{transform:'rotate(14deg) scaleX(.15)',offset:0},{transform:'rotate(14deg) scaleX(.15)',offset:.35},{transform:'rotate(-1deg) scaleX(1.04)',offset:.84},{transform:'rotate(0deg) scaleX(1)',offset:1}],{easing:'cubic-bezier(.22,.7,.2,1)'});
  for(const n of (out?.querySelectorAll('.halo-decoration,.crown-decoration,.trident-float')||[]))this.animate(n,[{opacity:1,translate:'0 0',offset:0},{opacity:0,translate:'0 -14px',offset:.5},{opacity:0,translate:'0 -14px',offset:1}]);
  for(const n of (incoming?.querySelectorAll('.halo-decoration,.crown-decoration,.trident-float')||[]))this.animate(n,[{opacity:0,translate:'0 10px',offset:0},{opacity:0,translate:'0 10px',offset:.38},{opacity:1,translate:'0 0',offset:.9},{opacity:1,translate:'0 0',offset:1}]);
  const paint=this.node('sweep-'+(state.form==='angel'?'gold':'red')).id;
  this.node('transition-fx').querySelectorAll('path').forEach(n=>n.setAttribute('fill',`url(#${paint})`));
  this.node('burst-ring').setAttribute('stroke',this.settings[state.form+'Color']||(state.form==='angel'?'#f3dfad':'#e97a92'));
  this.animate(this.node('transition-fx'),[{opacity:0,offset:0},{opacity:0,offset:.22},{opacity:.85,offset:.48},{opacity:0,offset:.9},{opacity:0,offset:1}]);
  this.animate(this.node('burst-ring'),[{transform:'scale(.1)',opacity:0,offset:0},{transform:'scale(.1)',opacity:0,offset:.26},{transform:'scale(1.2,1.4)',opacity:.8,offset:.44},{transform:'scale(9,2)',opacity:0,offset:.8},{transform:'scale(9,2)',opacity:0,offset:1}]);
  for(const side of ['left','right'])this.animate(this.node('sweep-'+side),[{scale:'.05 1',offset:0},{scale:'.05 1',offset:.22},{scale:'1 1',offset:.65},{scale:'1.15 1',offset:1}]);
  this.burst(state.form);
  this.completion=Promise.all(this.transitions.map(a=>a.finished)).then(()=>{
   if(this.disposed||generation!==this.generation)return;
   this.stable(state.form);this.cancelTransition();
  }).catch(()=>{});
 }
 burst(form){
  const color=this.settings[form+'Color']||(form==='angel'?'#eddaac':'#de7388');
  for(let i=0;i<18;i++){
   const n=document.createElement('i');n.className='transition-particle'+(form==='angel'&&i%3===0?' feather':'');
   n.style.setProperty('--particle-color',color);const side=i%2?-1:1;
   n.style.left=(this.width/2+side*(30+i*37%160)*this.unit)+'px';n.style.top=(i%3===0?this.height:0)+'px';this.particles.append(n);
   this.animate(n,[{opacity:0,transform:'translate(0,0) scale(.2)',offset:0},{opacity:0,transform:'translate(0,0) scale(.2)',offset:.34},{opacity:.85,transform:`translate(${side*8*this.unit}px,-5px) scale(${this.unit})`,offset:.51},{opacity:0,transform:`translate(${side*(34+i%5*14)*this.unit}px,${(-30-i%7*11)*this.unit}px) rotate(${side*80}deg) scale(.2)`,offset:1}],{easing:'ease-out'});
  }
 }
 cancelTransition(){this.generation++;for(const a of this.transitions)a.cancel();this.transitions=[];this.particles?.replaceChildren();this.transitioning=false;this.host.classList.remove('is-transforming');}
 dispose(){
  if(this.disposed)return;this.disposed=true;this.observer.disconnect();this.motion.removeEventListener('change',this.onMotion);this.cancelTransition();
  for(const a of this.host.getAnimations({subtree:true}))a.cancel();this.parts.clear();this.host.replaceChildren();this.bounds=null;
 }
}
