// Use the same path and conic paint as the crisp stroke at every pulse phase.
const RIM_FALLOFF=[[18,.028],[13,.048],[9,.088],[5,.14],[2,.23],[0,.98]];
const STANDARD_EDGE=[[8,.035],[3,.13],[0,.98]];
const PALETTE=['#ff6b6b','#ffd166','#06d6a0','#4cc9f0','#b5179e','#ff6b6b'];
const toRGB=palette=>palette.map(color=>[1,3,5].map(start=>parseInt(color.slice(start,start+2),16)));
const TAU=Math.PI*2,clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const smooth=value=>value*value*(3-2*value);
const gaussian=(x,mean,width)=>Math.exp(-Math.pow((x-mean)/width,2)/2);
const ENVELOPE_KEYS=[[0,0],[.035,.15],[.095,1],[.14,.18],[.195,.49],[.29,0]];
function pulseEnvelope(age){
 const keys=ENVELOPE_KEYS;
 for(let i=1;i<keys.length;i++)if(age<=keys[i][0]){const [a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*smooth(clamp((age-a)/(b-a),0,1));}
 return 0;
}
function colorAt(position,RGB){
 const t=((position%1)+1)%1*(RGB.length-1),i=Math.floor(t),f=t-i;
 return 'rgb('+RGB[i].map((value,index)=>Math.round(value+(RGB[i+1][index]-value)*f)).join(',')+')';
}
export class HeartbeatEffect{
 constructor(canvas,card,{onFrame=null,settings={}}={}){
  this.canvas=canvas;this.card=card;this.context=canvas.getContext('2d',{alpha:true});this.onFrame=onFrame;
  this.settings={interval:1,strength:9,heartSize:10,enabled:true,width:2,gradientSpeed:2.4,...settings};this.updatePalette();this.playing=true;this.elapsed=0;this.age=0;this.hearts=[];this.spawned=false;this.pulses=0;this.totalHearts=0;this.raf=0;this.single=false;this.padding=100;this.disposed=false;
  this.surfaceFill=settings.surfaceFill!==false;
  if(this.surfaceFill){this.backgroundCanvas=document.createElement('canvas');this.backgroundCanvas.className='heartbeatBackgroundFill';this.backgroundCanvas.setAttribute('aria-hidden','true');card.prepend(this.backgroundCanvas);this.backgroundContext=this.backgroundCanvas.getContext('2d',{alpha:true});}
  this.randomizeBeat();
  this.resize=()=>{if(this.disposed)return;this.backgroundCanvas?.removeAttribute('data-fill-ready');const style=getComputedStyle(card),num=key=>parseFloat(style[key])||0;
   this.width=num('width')+(style.boxSizing==='border-box'?0:num('paddingLeft')+num('paddingRight')+num('borderLeftWidth')+num('borderRightWidth'));
   this.height=num('height')+(style.boxSizing==='border-box'?0:num('paddingTop')+num('paddingBottom')+num('borderTopWidth')+num('borderBottomWidth'));
   this.radius=num('borderTopLeftRadius');this.fillColor=style.backgroundColor;
   const borderAlpha=parseFloat(style.getPropertyValue('--border-opacity'));this.borderAlpha=Number.isFinite(borderAlpha)?clamp(borderAlpha,0,1):1;
   this.dpr=Math.min(devicePixelRatio||1,2);
   this.borderX=num('borderLeftWidth');this.borderY=num('borderTopWidth');
   const geometryKey=[this.width,this.height,this.radius,this.dpr,this.borderX,this.borderY].join('/');
   if(geometryKey!==this.geometryKey){
    this.geometryKey=geometryKey;
    this.sizeCanvas(this.canvas,this.padding);
    this.fillPadding=0;this.fillPath=null;this.buildOutline();this.restOutline=this.outline(.5);
   }
   if(this.backgroundContext)this.backgroundCanvas.setAttribute('data-fill-ready','');this.draw();};
  this.observer=new ResizeObserver(this.resize);this.observer.observe(card);
  this.visibility=()=>{if(document.hidden){cancelAnimationFrame(this.raf);this.raf=0;}else this.schedule();};document.addEventListener('visibilitychange',this.visibility);
  this.resize();this.schedule();
 }
 buildOutline(){
  const w=this.width,h=this.height,r=Math.min(this.radius,w/2,h/2),segments=[];
  const line=(x,y,length,dx,dy,nx,ny,side)=>segments.push({kind:'line',x,y,length,dx,dy,nx,ny,side});
  const arc=(x,y,angle)=>segments.push({kind:'arc',x,y,angle,length:Math.PI*r/2,r});
  line(r,0,w-2*r,1,0,0,-1,'top');arc(w-r,r,-Math.PI/2);line(w,r,h-2*r,0,1,1,0,'right');arc(w-r,h-r,0);
  line(w-r,h,w-2*r,-1,0,0,1,'bottom');arc(r,h-r,Math.PI/2);line(0,h-r,h-2*r,0,-1,-1,0,'left');arc(r,r,Math.PI);
  this.segments=segments;this.perimeter=segments.reduce((sum,segment)=>sum+segment.length,0);
  // Coordinates and endpoint falloff do not change during animation.
  for(const segment of segments){const count=Math.max(6,Math.ceil(segment.length/2.3));segment.samples=[];
   for(let i=0;i<=count;i++){const t=i/count;
    if(segment.kind==='line'){const sin=Math.sin(Math.PI*t);segment.samples.push({t,x:segment.x+segment.dx*segment.length*t,y:segment.y+segment.dy*segment.length*t,nx:segment.nx,ny:segment.ny,sin,fade:Math.pow(sin,.45)});}
    else{const angle=segment.angle+t*Math.PI/2,nx=Math.cos(angle),ny=Math.sin(angle);segment.samples.push({t,x:segment.x+nx*segment.r,y:segment.y+ny*segment.r,nx,ny});}
   }
  }
  this.prepareBeatSamples();
 }
 prepareBeatSamples(){
  if(!this.segments||!this.beatShape)return;
  for(const segment of this.segments){if(segment.kind!=='line')continue;const shape=this.beatShape[segment.side];
   for(const point of segment.samples){const t=point.t;
    point.signal=shape.peaks.reduce((sum,peak)=>{const x=(t-peak.position)*segment.length,w=peak.width;return sum+peak.gain*(-.18*gaussian(x,-w*2.7,w*1.1)+gaussian(x,0,w)-.29*gaussian(x,w*2.3,w*1.2)+.15*gaussian(x,w*5,w*2));},0)*shape.gain*point.fade;
    const a=t*shape.frequency*TAU,b=a*1.73;point.sin1=Math.sin(a);point.cos1=Math.cos(a);point.sin2=Math.sin(b);point.cos2=Math.cos(b);
   }
  }
 }
 borderPoint(distance){
  let local=((distance%this.perimeter)+this.perimeter)%this.perimeter;
  for(const segment of this.segments){if(local<=segment.length){if(segment.kind==='line')return {x:segment.x+segment.dx*local,y:segment.y+segment.dy*local,nx:segment.nx,ny:segment.ny};const angle=segment.angle+local/segment.r;return {x:segment.x+Math.cos(angle)*segment.r,y:segment.y+Math.sin(angle)*segment.r,nx:Math.cos(angle),ny:Math.sin(angle)};}local-=segment.length;}
  return {x:13,y:0,nx:0,ny:-1};
 }
 randomizeBeat(){
  const previous=this.beatShape;
  this.beatShape=Object.fromEntries(['top','right','bottom','left'].map(side=>{
   const length=(side==='top'||side==='bottom'?this.width:this.height)||300;
   let center=.12+Math.random()*.76;
   // Select from the allowed intervals directly, rather than hoping a reroll
   // escapes the previous dominant peak's neighborhood.
   const old=previous?.[side]?.peaks?.[0]?.position;
   if(Number.isFinite(old)){
    const left=Math.max(0,old-.22-.12),right=Math.max(0,.88-(old+.22)),pick=Math.random()*(left+right);
    center=pick < left ? .12+pick : old+.22+pick-left;
   }
   const peaks=[{position:center,gain:1.04+Math.random()*.14,width:3.5+Math.random()*1.8}];
   const count=length>200?2+Math.floor(Math.random()*2):1;
   for(let n=1;n<count;n++){
    let candidate;
    for(let attempt=0;attempt<24;attempt++){
     const position=.09+Math.random()*.82;
     if(peaks.every(peak=>Math.abs(peak.position-position)>.15)){candidate=position;break;}
    }
    if(candidate!==undefined)peaks.push({position:candidate,gain:.42+Math.random()*.22,width:3+Math.random()*2});
   }
   return [side,{
    gain:.9+Math.random()*.18,rate:.94+Math.random()*.12,peaks,
    phase:Math.random()*TAU,frequency:9+Math.random()*8,
    flecks:Array.from({length:4},()=>({position:.09+Math.random()*.82,width:.009+Math.random()*.014,gain:(Math.random()<.28?-1:1)*(.09+Math.random()*.19),phase:Math.random()*TAU}))
   }];
  }));
  this.prepareBeatSamples();
 }
 displacement(segment,t,age){
  const env=pulseEnvelope(age);if(!this.settings.enabled||!env)return 0;
  if(segment.kind==='arc')return env*this.settings.strength*.055;
  const shape=this.beatShape[segment.side];
  const signal=shape.peaks.reduce((sum,peak)=>{
   const x=(t-peak.position)*segment.length,width=peak.width;
   return sum+peak.gain*(-.18*gaussian(x,-width*2.7,width*1.1)+gaussian(x,0,width)-.29*gaussian(x,width*2.3,width*1.2)+.15*gaussian(x,width*5,width*2));
  },0);
  const flutter=.048*Math.sin(t*shape.frequency*TAU+age*47+shape.phase)+.025*Math.sin(t*shape.frequency*1.73*TAU-age*69+shape.phase);
  const flecks=shape.flecks.reduce((sum,fleck)=>sum+fleck.gain*gaussian(t,fleck.position+Math.sin(age*19+fleck.phase)*.007,fleck.width)*(.7+.3*Math.sin(age*37+fleck.phase)),0);
  const endFade=Math.pow(Math.sin(Math.PI*t),.45);
  const localEnvelope=pulseEnvelope(age*shape.rate);
  return this.settings.strength*(localEnvelope*signal*shape.gain*endFade+env*((flutter+flecks)*endFade+.055*Math.sin(Math.PI*t)));
 }
 outline(age=this.age){
  const path=new Path2D(),amplitudes={top:0,right:0,bottom:0,left:0};let started=false;
  const env=this.settings.enabled?pulseEnvelope(age):0,strength=this.settings.strength;
  for(const segment of this.segments){const shape=this.beatShape[segment.side];
   const active=env&&segment.kind==='line',localEnv=active?pulseEnvelope(age*shape.rate):0;
   const a=active?age*47+shape.phase:0,b=active?-age*69+shape.phase:0;
   const sa=Math.sin(a),ca=Math.cos(a),sb=Math.sin(b),cb=Math.cos(b);
   const flecks=active?shape.flecks.map(f=>({center:f.position+Math.sin(age*19+f.phase)*.007,inverseWidth:1/f.width,gain:f.gain*(.7+.3*Math.sin(age*37+f.phase))})):[];
   for(const point of segment.samples){let offset=env*strength*.055;
    if(segment.kind==='line'){
     offset=0;
     if(active){let noise=0;for(const f of flecks){const d=(point.t-f.center)*f.inverseWidth;const squared=d*d;if(squared<49)noise+=f.gain*Math.exp(-squared/2);}
      const flutter=.048*(point.sin1*ca+point.cos1*sa)+.025*(point.sin2*cb+point.cos2*sb);
      offset=strength*(localEnv*point.signal+env*((flutter+noise)*point.fade+.055*point.sin));
     }
     amplitudes[segment.side]=Math.max(amplitudes[segment.side],Math.abs(offset));
    }
    const x=point.x+point.nx*offset,y=point.y+point.ny*offset;if(!started){path.moveTo(x,y);started=true;}else path.lineTo(x,y);
   }
  }path.closePath();return {path,amplitudes};
 }
 // One interval moves A to B. Two intervals complete the round trip.
 colorPhase(){
  const t=this.elapsed/this.settings.gradientSpeed;
  return (Math.floor(t)+Math.max(0,(t%1)*2-1))/2;
 }
 borderPaint(ctx,angle){
  const {colorMode,colorStart,colorEnd,gradientSpeed}=this.settings;
  if(colorMode==='gold'&&colorStart)return colorStart;
  if(colorMode==='cycle')return colorAt(this.colorPhase(),this.rgb);
  const swap=colorMode==='swap';
  const rotation=swap?this.colorPhase()*TAU-Math.PI/2:this.elapsed/gradientSpeed*TAU;
  if(angle!==undefined){
   const position=(angle-rotation)/TAU;
   if(swap)return position-Math.floor(position)<.5?colorEnd:colorStart;
   return colorAt(position,this.rgb);
  }
  const gradient=ctx.createConicGradient(rotation,this.width/2,this.height/2);
  if(swap){
   gradient.addColorStop(0,colorEnd);gradient.addColorStop(.5,colorEnd);
   gradient.addColorStop(.5,colorStart);gradient.addColorStop(1,colorStart);
  }else this.palette.forEach((color,index)=>gradient.addColorStop(index/(this.palette.length-1),color));
  return gradient;
 }
 emitHearts(){
  let first=Math.random()*this.perimeter,second=Math.random()*this.perimeter;
  for(let i=0;i<12&&Math.min(Math.abs(first-second),this.perimeter-Math.abs(first-second))<this.perimeter*.18;i++)second=Math.random()*this.perimeter;
  for(const distance of [first,second]){
   const p=this.borderPoint(distance),angle=Math.atan2(p.y-this.height/2,p.x-this.width/2),tangent=(Math.random()-.5)*30;
   this.hearts.push({x:p.x+p.nx*4,y:p.y+p.ny*4,vx:p.nx*(38+Math.random()*20)-p.ny*tangent,vy:p.ny*(35+Math.random()*14)+p.nx*tangent-14,age:0,lifetime:.8+Math.random()*.12,size:this.settings.heartSize,color:this.borderPaint(this.context,angle),rotation:(Math.random()-.5)*.45,spin:(Math.random()-.5)*1.8});
  }
  this.hearts=this.hearts.slice(-8);this.pulses++;this.totalHearts+=2;
 }
 advance(dt){
  this.elapsed+=dt;this.hearts=this.hearts.filter(heart=>(heart.age+=dt)<heart.lifetime);
  if(this.settings.enabled){this.age+=dt;if(!this.spawned&&this.age>=.305){this.spawned=true;this.emitHearts();}
   if(this.single){if(this.spawned&&this.hearts.length===0){this.single=false;this.age=0;}}
   else if(this.age>=this.settings.interval){this.age%=this.settings.interval;this.spawned=false;this.randomizeBeat();}
  }
 }
 drawHeart(heart){
  const ctx=this.context,u=heart.age/heart.lifetime,opacity=Math.min(1,u/.09)*Math.pow(1-u,1.15),size=heart.size*(1-u*.33);
  const x=heart.x+heart.vx*u,y=heart.y+heart.vy*u+22*u*u;
  ctx.save();ctx.translate(x,y);ctx.rotate(heart.rotation+heart.spin*u);ctx.globalAlpha=opacity*this.borderAlpha;ctx.fillStyle=heart.color;ctx.shadowColor=heart.color;ctx.shadowBlur=9;
  ctx.scale(size,size);ctx.beginPath();ctx.moveTo(0,.43);ctx.bezierCurveTo(-.15,.28,-.62,-.02,-.49,-.33);ctx.bezierCurveTo(-.36,-.61,-.07,-.54,0,-.3);ctx.bezierCurveTo(.07,-.54,.36,-.61,.49,-.33);ctx.bezierCurveTo(.62,-.02,.15,.28,0,.43);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.globalAlpha=opacity*.36*this.borderAlpha;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(-.22,-.27,.06,.1,.5,0,TAU);ctx.fill();ctx.restore();
 }
 sizeCanvas(element,pad){
  const w=this.width+pad*2,h=this.height+pad*2;
  Object.assign(element.style,{left:(-pad-this.borderX)+'px',top:(-pad-this.borderY)+'px',width:w+'px',height:h+'px'});
  element.width=Math.ceil(w*this.dpr);element.height=Math.ceil(h*this.dpr);
 }
 fitFill(amplitudes){
  // All segments are straight samples. Include the largest displacement, corners
  // and antialiasing, growing before drawing. Keep the original device pixel grid.
  const need=Math.max(amplitudes.top,amplitudes.bottom,amplitudes.left,amplitudes.right,Math.abs(this.settings.strength)*.055)+2;
  if(this.fillPadding>=need||this.fillPadding===this.padding)return;
  let pad=Math.min(this.padding,Math.max(24,Math.ceil(need/16)*16));
  if(!Number.isInteger((this.padding-pad)*this.dpr))pad=this.padding;
  this.fillPadding=pad;this.sizeCanvas(this.backgroundCanvas,pad);
 }
 prepareCanvas(ctx,element,pad){
  // Use the actual rounded backing size so the two paths agree in CSS pixels.
  const sx=element.width/(this.width+2*pad),sy=element.height/(this.height+2*pad);
  ctx.setTransform(sx,0,0,sy,0,0);
  ctx.clearRect(0,0,this.width+2*pad,this.height+2*pad);
  ctx.translate(pad,pad);
 }
 draw(){
  if(!this.width||!this.height)return;const ctx=this.context;this.prepareCanvas(ctx,this.canvas,this.padding);
  const {path,amplitudes}=this.age>=.29?this.restOutline:this.outline();this.amplitudes=amplitudes;
  // The flat fill shares the border's path, but rests in its own cached bitmap.
  // Quiet gradient/particle frames must not repaint the background or text.
  if(this.backgroundContext&&(this.fillPath!==path||this.appliedFillColor!==this.fillColor)){this.fitFill(amplitudes);const fill=this.backgroundContext;this.prepareCanvas(fill,this.backgroundCanvas,this.fillPadding);fill.fillStyle=this.fillColor;fill.fill(path);this.fillPath=path;this.appliedFillColor=this.fillColor;}
  ctx.globalAlpha=1;
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=this.borderPaint(ctx);
  for(const [spread,alpha] of this.settings.surfaceFill ? RIM_FALLOFF : STANDARD_EDGE){
   ctx.lineWidth=this.settings.width+spread;ctx.globalAlpha=alpha*this.borderAlpha;ctx.stroke(path);
  }
  ctx.globalAlpha=1;
  for(const heart of this.hearts)this.drawHeart(heart);
  this.onFrame?.(this.snapshot());
 }
 targetFps(){
  // Keep the sharp beat and particle launch smooth. The later drift and slow
  // gradient need fewer repaints on the transparent software-rendered stage.
  return this.age<.33?30:this.hearts.length?20:12;
 }
 schedule(){
  if(this.disposed||this.raf||document.hidden||(!this.playing&&!this.single))return;this.previous=performance.now();
  const frame=now=>{this.raf=0;if(this.disposed)return;const elapsed=now-this.previous;if(elapsed>=1000/this.targetFps()-1){const dt=Math.min(.1,Math.max(0,elapsed/1000));this.previous=now;this.advance(dt);this.draw();}if(this.playing||this.single)this.raf=requestAnimationFrame(frame);};this.raf=requestAnimationFrame(frame);
 }
 setPlaying(value){this.playing=Boolean(value);if(!value){cancelAnimationFrame(this.raf);this.raf=0;this.single=false;}else this.schedule();this.draw();}
 playOnce(){this.playing=false;cancelAnimationFrame(this.raf);this.raf=0;this.single=true;this.settings.enabled=true;this.age=0;this.spawned=false;this.hearts=[];this.randomizeBeat();this.schedule();}
 updatePalette(){
  const {colorStart,colorEnd}=this.settings;
  this.palette=colorStart&&colorEnd?[colorStart,colorEnd,colorStart]:PALETTE;
  this.rgb=toRGB(this.palette);
 }
 configure(patch){const intervalChanged='interval'in patch&&patch.interval!==this.settings.interval;this.settings={...this.settings,...patch};this.updatePalette();if(!this.settings.enabled){this.hearts=[];this.single=false;this.age=0;this.spawned=false;}if(intervalChanged){this.age=0;this.spawned=false;}this.resize();this.schedule();}
 sample(age){return this.outline(age).amplitudes;}
 captureAt(age){this.setPlaying(false);this.settings.enabled=true;this.age=0;this.elapsed=0;this.spawned=false;this.hearts=[];for(let t=0;t<age;t+=.005)this.advance(Math.min(.005,age-t));this.draw();}
 snapshot(){return {playing:this.playing,targetFps:this.targetFps(),single:this.single,enabled:this.settings.enabled,settings:{...this.settings},phase:this.age/this.settings.interval,age:this.age,hearts:this.hearts.length,pulses:this.pulses,totalHearts:this.totalHearts,amplitudes:{...this.amplitudes}};}
 dispose(){this.disposed=true;this.playing=false;this.single=false;cancelAnimationFrame(this.raf);this.raf=0;this.hearts=[];this.observer.disconnect();document.removeEventListener('visibilitychange',this.visibility);this.backgroundCanvas?.remove();this.segments=[];this.restOutline=null;this.fillPath=null;}
}
