import {clamp,expand,fmt} from './model.js';
export function imageUrl(key,base){
 if(!key)return '';
 if(key.startsWith('upload/')){
  if(!base)return '';
  const url=new URL(base);url.searchParams.set('key',key);return url.href;
 }
 return /^https?:\/\//i.test(key)?key:'';
}
const px=n=>n+'px';
// Keep native HTML sizing and wrapping. The inline SVG shares the
// text baseline and paints one rounded vector outline.
function lettering(span){
 const root=span.attachShadow({mode:'open'});
 root.innerHTML='<svg width="1" height="1" aria-hidden="true" style="overflow:visible;vertical-align:baseline;margin-right:-1px" fill="currentColor" stroke-linejoin="round" paint-order="stroke fill"><text y="1" style="white-space:pre"></text></svg><slot></slot>';
 const svg=root.firstChild,ink=svg.firstChild,slot=root.lastChild;
 let width=0,wrapped=false;
 function render(){
  if(!width)return;
  const label=span.textContent;
  if(!wrapped||!label){ink.textContent=label;return;}
  // Only multi-line labels need per-line metrics. Respect the browser's
  // existing line breaks, including CJK, custom fonts and explicit newlines.
  const range=document.createRange(),node=span.firstChild;
  const lines=[];let start=0,top;
  for(let i=0;i<label.length;i++){
   range.setStart(node,i);range.setEnd(node,i+1);
   const y=range.getBoundingClientRect().top;
   if(i&&(label[i-1]==='\n'||(label[i]!=='\n'&&y!==top))){
    lines.push(label.slice(start,i));start=i;
   }
   top=y;
  }
  lines.push(label.slice(start));
  ink.replaceChildren(...lines.map((line,i)=>{
   const row=document.createElementNS(svg.namespaceURI,'tspan');
   row.setAttribute('x','0');row.setAttribute('dy',i?'1.32em':'0');row.textContent=line.replace(/\n/g,'');
   return row;
  }));
 }
 const resize=new ResizeObserver(([entry])=>{
  if(!width)return;
  const multi=entry.contentRect.height>parseFloat(getComputedStyle(span).lineHeight)*1.5;
  if(multi||wrapped){wrapped=multi;render();}
 });
 return {
  style(size,color){
   width=clamp(size,0,20);
   svg.style.display=width?'inline':'none';
   slot.style.visibility=width?'hidden':'visible';
   svg.setAttribute('stroke',color);svg.setAttribute('stroke-width',width);
   if(width){resize.observe(span);render();}else{resize.disconnect();ink.textContent='';wrapped=false;}
  },
  render,
  dispose(){resize.disconnect();}
 };
}
export function createCard(base){
 const el=document.createElement('div');
 el.className='goal-card';
 el.innerHTML='<div class="goal-copy"><span data-part="title"></span><span data-part="value"></span><span data-part="percent"></span></div><div class="goal-track"><div class="goal-bed"></div><div class="goal-fill"></div><div class="goal-tip"><img alt=""></div></div><div class="goal-laps"></div>';
 const $=sel=>el.querySelector(sel);
 const track=$('.goal-track'),bed=$('.goal-bed'),fill=$('.goal-fill'),tip=$('.goal-tip'),icon=$('img'),laps=$('.goal-laps');
 const text=['title','value','percent'].map(k=>{
  const span=$('[data-part="'+k+'"]');
  return {k,span};
 });
 let current,view,key,lastPulse,raf,shown,ratio;
 function style(v){
  const {shape,width,height,gradient,start,end}=v;
  el.dataset.shape=shape;el.dataset.skin=v.theme;
  const set=(k,x)=>el.style.setProperty('--goal-'+k,x);
  set('size',px(width));set('bar',px(height));set('tone',gradient?end:start);set('first',start);
  set('bg',v.bg);set('alpha',v.opacity/100);set('radius',px(v.radius));set('glow',px(v.glow));
  set('icon',px(v.iconSize));set('segments',v.segments);
  for(const part of text){
   const {k,span}=part;
   span.hidden=!v[k+'On'];
   Object.assign(span.style,{fontFamily:v[k+'Font'],color:v[k+'Color'],fontSize:px(v[k+'Size'])});
   if(v[k+'Stroke']>0)part.letters??=lettering(span);
   part.letters?.style(v[k+'Stroke'],v[k+'Edge']);
  }
  const src=imageUrl(v.icon,base);
  icon.hidden=!src||!v.iconOn;
  if(!icon.hidden&&icon.getAttribute('src')!==src)icon.src=src;
  tip.style.transform='translate(calc(-50% + '+v.dx+'px),calc(-50% + '+v.dy+'px)) rotate('+v.angle+'deg)';
  const mask=shape==='image'?imageUrl(v.image,base):'';
  for(const piece of [bed,fill])piece.style.maskImage=mask?'url('+JSON.stringify(mask)+')':'';
 }
 function draw(value,t){
  shown=value;ratio=t;
  const v=view, r={...current,value},vertical=['vertical','image'].includes(v.shape);
  for(const {k,span,letters} of text)if(!span.hidden){
   const label=expand(v[k],r);
   if(span.textContent!==label){span.textContent=label;letters?.render();}
  }
  const progress=100*clamp(t,0,1);
  if(v.shape==='ring'){
   fill.style.clipPath='';fill.style.setProperty('--goal-angle',progress*3.6+'deg');
  }else fill.style.clipPath=vertical?'inset('+(100-progress)+'% 0 0 0)':'inset(0 '+(100-progress)+'% 0 0)';
  let x=progress,y=50;
  if(vertical){x=50;y=100-progress;}
  if(v.shape==='ring'){x=50+42*Math.sin(t*Math.PI*2);y=50-42*Math.cos(t*Math.PI*2);}
  if(v.iconPlace!=='end'){x=v.iconPlace==='left'?0:100;y=50;}
  tip.style.left=x+'%';tip.style.top=y+'%';
  laps.hidden=!v.showTimes;laps.textContent='已达成 '+r.times+' 次';
 }
 function burst(label,cls,parent,frames,ms){
  const tag=document.createElement('span');tag.className='goal-fx '+cls;tag.textContent=label;parent.append(tag);
  const fx=tag.animate(frames,{duration:ms/view.speed,easing:'ease-out'});
  fx.onfinish=fx.oncancel=()=>tag.remove();
 }
 function react({delta,hits}){
  const v=view;
  if(v.shine)fill.animate([{backgroundPosition:'120% 0,0 0'},{backgroundPosition:'-100% 0,0 0'}],{duration:680/v.speed});
  if(delta&&v.float)burst((delta>0?'+':'')+fmt(delta),'goal-delta',tip,
   [{opacity:0,transform:'translate(-50%,0)'},{opacity:1,offset:.18},{opacity:0,transform:'translate(-50%,-50px)'}],1000);
  if(v.particles)for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   burst(i%2?'✦':'•','goal-spark',tip,[{opacity:1},{opacity:0,transform:'translate('+Math.round(40*Math.cos(a))+'px,'+Math.round(32*Math.sin(a)-12)+'px) scale(.3)'}],640);
  }
  const motion={pop:'scale(1.35)',spin:'rotate(180deg)',jump:'translateY(-14px)'};
  if(!icon.hidden&&motion[v.feedback])icon.animate([{transform:'none'},{transform:motion[v.feedback]},{transform:v.feedback==='spin'?'rotate(360deg)':'none'}],{duration:510/v.speed});
  if(hits&&v.celebrate)el.animate([{transform:'scale(1)'},{transform:'scale(1.055)',filter:'brightness(1.35)'},{transform:'scale(1)'}],{duration:580/v.speed});
  if(hits&&current.notice)burst(expand(current.notice,current),'goal-achieved',el,
   [{opacity:0,transform:'translate(-50%,10px)'},{opacity:1,offset:.15},{opacity:1,offset:.82},{opacity:0,transform:'translate(-50%,-6px)'}],2200);
 }
 function update(row){
  const signature=JSON.stringify(row.view);
  if(signature===key&&current?.value===row.value&&current.goal===row.goal&&current.times===row.times&&current.name===row.name&&row.pulse?.at===lastPulse)return;
  current=row;view=row.view;
  if(signature!==key){key=signature;style(view);}
  const pulse=row.pulse,play=pulse&&lastPulse!==pulse.at&&Math.abs(Date.now()-pulse.at)<1500;
  lastPulse=pulse?.at;
  const target=clamp(row.value/row.goal,0,1),from=shown,start=ratio;
  cancelAnimationFrame(raf);
  if(!view.smooth||from==null||row.value==null||from===row.value)draw(row.value,target);
  else{
   const begin=performance.now();
   const tick=now=>{
    if(!el.isConnected)return;
    const t=clamp((now-begin)*view.speed/480,0,1),ease=1-(1-t)**3;
    const spring=view.bounce?Math.sin(t*Math.PI)*t*.22:0;
    draw(t===1?row.value:from+(row.value-from)*ease,start+(target-start)*(ease+spring));
    if(t<1)raf=requestAnimationFrame(tick);
   };
   raf=requestAnimationFrame(tick);
  }
  if(play)react(pulse);
 }
 return {el,update,dispose(){for(const {letters} of text)letters?.dispose();cancelAnimationFrame(raf);el.remove();}};
}

