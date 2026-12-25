import {previewLayout,endLayoutPreview} from './layoutSync.js';
import {decorateEditor,isEditorLocked,editorAngle} from '/overlay/editorAppearance.js';
import {rotationBox,resizeRotatedBox} from '/shared/editorAngles.js';
import {bannerRect,bannerSchedule,setBannerLayout} from '/giftMedia/giftMediaBanner.js';

const W=1240,H=160,EDITOR='gift-media-banner';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const out=v=>1-(1-clamp(v))**3;
const back=v=>{v=clamp(v)-1;return 1+2.8*v**3+1.8*v**2;};
const hash=v=>{const n=Math.sin(v*12.9898+78.233)*43758.5453;return n-Math.floor(n);};
const sameLayout=(a,b)=>Boolean(a&&b&&['x','y','width','height'].every(key=>Math.abs(a[key]-b[key])<1e-8));
const segmenter=new Intl.Segmenter('zh',{granularity:'grapheme'});
const characters=text=>Array.from(segmenter.segment(String(text)),part=>part.segment);

export function createGiftMediaBanner({parent,editorParent,control,mediaUrl}){
  const placement=document.createElement('div');placement.className='gift-media-banner';
  placement.innerHTML=`<div class="gift-banner-card" aria-label="礼物宣传栏"><div class="banner-shell">
    <div class="panel-fill"></div><svg class="frame" viewBox="0 0 1240 160" aria-hidden="true">
    <defs><linearGradient id="gift-banner-edge-gradient"><stop stop-color="#40e8ff"/><stop offset=".42" stop-color="#597dff"/><stop offset=".75" stop-color="#b15dff"/><stop offset="1" stop-color="#f16cfa"/></linearGradient></defs>
    <path class="frame-shadow" d="M25 2H1214l24 24v106l-26 26H27L2 133V26Z"/>
    <path class="frame-line" d="M25 2H1214l24 24v106l-26 26H27L2 133V26Z"/>
    <path d="M31 10h180m819 0h176l24 25m0 63v30l-22 22h-148M11 64v64l23 22h130" class="frame-inset"/>
    <path d="m32 22 10 0m8 0h10m8 0h10m8 0h10m8 0h10m1039 116h10m8 0h10m8 0h10m8 0h10" stroke="#7e8bad" stroke-width="3" opacity=".5"/></svg>
    <div class="panel-grid"></div><div class="panel-scan"></div>
    <div class="energy-notch notch-a"></div><div class="energy-notch notch-b"></div>
    <div class="edge-spark spark-a"></div><div class="edge-spark spark-b"></div>
    <span class="micro-tag">GIFT / NEON TRANSMISSION</span><span class="micro-dots">● ● ●</span>
    <div class="banner-content"><div class="name-section"><span class="name-prefix">THANK YOU</span><div class="username"></div></div>
    <span class="verb">送出</span><div class="gift-orb"><div class="orb-ring"></div><div class="orb-ring second"></div><div class="orb-glow"></div><img alt="礼物图标"><span class="gift-icon-fallback" aria-hidden="true">✦</span></div>
    <div class="gift-name"></div><span class="quantity"></span></div>
    <div class="lower-rail"><i></i><i></i><i></i><i></i><i></i><span></span></div>
    </div></div><canvas class="gift-banner-effects" width="1960" height="480" aria-hidden="true"></canvas>`;
  const frame=document.createElement('div');frame.className='gift-media-editor gift-banner-editor';frame.hidden=true;
  frame.innerHTML='<button type="button" class="browser-resize-handle south-east" data-banner-resize aria-label="等比调整宣传栏大小"></button>';
  decorateEditor(frame,{id:EDITOR,label:'宣传栏 · 所有规则共用'});
  const metrics=document.createElement('small');metrics.className='gift-media-metrics';frame.append(metrics);
  parent.append(placement);
  editorParent.append(frame);
  const $=selector=>placement.querySelector(selector),card=$('.gift-banner-card'),shell=$('.banner-shell'),name=$('.username'),verb=$('.verb'),orb=$('.gift-orb'),gift=$('.gift-name'),quantity=$('.quantity'),icon=$('img'),fx=$('canvas').getContext('2d'),lineNode=$('.frame-line');
  const lineLength=lineNode.getTotalLength();lineNode.style.strokeDasharray=lineLength;
  let state={config:{},playback:{},editing:false,canvas:{width:1920,height:1080},viewportScale:1};
  let drag,pending,history=[],particles=[],lastPhase='',textKey='',displayedName='',raf,disposed=false;
  icon.addEventListener('error',()=>{icon.hidden=true;});
  const report=message=>{const status=document.querySelector('.gift-media-editor-status');if(status){status.textContent=message||'';status.hidden=!message;}};
  const configured=()=>state.config.giftMedia?.banner?.layout;
  const currentLayout=()=>drag?.value||pending||configured();
  const enabled=()=>state.config.giftMedia?.banner?.enabled!==false;

  function fitText(){
    const shorten=(node,text,max,font,min)=>{
      const chars=characters(text),value=chars.length>max?chars.slice(0,max-1).join('')+'…':String(text);
      node.textContent=value;node.title=String(text);node.style.fontSize=font+'px';
      while(node.scrollWidth>node.clientWidth+1&&font>min){font--;node.style.fontSize=font+'px';}
      return value;
    };
    const attribution=state.playback.current?.attribution,rule=state.playback.current?.rule||state.config.giftMedia?.rules?.[0];
    shorten(gift,attribution?.giftName||rule?.giftName||'礼物',12,37,23);
    shorten(quantity,'×'+(attribution?.quantity||'1'),16,55,21);
    const original=String(attribution?.nickname||'咕咕大王');
    displayedName=shorten(name,original,12,50,22);
    // Measure before splitting so graphemes (including family emoji) stay intact during entrance.
    const available=name.clientWidth,measure=document.createElement('canvas').getContext('2d');
    measure.font=getComputedStyle(name).font;
    let letters=characters(displayedName);
    while(letters.length>1&&measure.measureText(letters.join('')).width+letters.length*2>available){letters.splice(-2,1);letters[letters.length-1]='…';}
    displayedName=letters.join('');
    name.replaceChildren(...letters.map(c=>{const span=document.createElement('span');span.className='letter';span.textContent=c;return span;}));
    const src=attribution?.giftIcon||rule?.giftIcon||'';
    icon.hidden=!src;
    if(src)icon.src=/^(https?:|data:|blob:)/i.test(src)?src:mediaUrl(src);
    else icon.removeAttribute('src');
    icon.alt=(attribution?.giftName||rule?.giftName||'礼物')+'图标';particles=[];
  }
  function layout(){
    const rect=bannerRect(currentLayout(),state.canvas),scale=rect.width/W;
    const angle=editorAngle(EDITOR),box=rotationBox(rect,angle);
    Object.assign(placement.style,{left:rect.x+'px',top:rect.y+'px',transform:`translate(-50%,-50%) scale(${scale}) rotate(${angle}deg)`});
    Object.assign(frame.style,{left:`${rect.x/state.canvas.width*100}%`,top:`${rect.y/state.canvas.height*100}%`,width:`${box.width/state.canvas.width*100}%`,height:`${box.height/state.canvas.height*100}%`});
    frame.hidden=!state.editing||!enabled();
    metrics.textContent=`位置 ${Math.round(rect.x-rect.width/2)}, ${Math.round(rect.y-rect.height/2)} · 尺寸 ${Math.round(rect.width)} × ${Math.round(rect.height)}`;
  }
  function cancelDrag(redraw=true,keepPreview=false){
    const previous=drag;drag=null;
    if(previous&&!keepPreview)endLayoutPreview('gift-media-layout',{id:'__banner__',layout:previous.value});
    if(previous&&frame.hasPointerCapture(previous.pointer))frame.releasePointerCapture(previous.pointer);
    if(redraw)layout();
  }
  frame.addEventListener('pointerdown',event=>{
    if(!state.editing||!enabled()||isEditorLocked(EDITOR)||event.button!==0||event.target.closest('.output-editor-lock'))return;
    event.preventDefault();event.stopPropagation();
    const value=currentLayout();drag={pointer:event.pointerId,x:event.clientX,y:event.clientY,rect:bannerRect(value,state.canvas),layout:value,value,resize:Boolean(event.target.closest('[data-banner-resize]')),moved:false};frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointermove',event=>{
    if(!drag||event.pointerId!==drag.pointer)return;
    if(isEditorLocked(EDITOR))return cancelDrag();
    const dx=(event.clientX-drag.x)/state.viewportScale,dy=(event.clientY-drag.y)/state.viewportScale;
    if(!drag.moved&&Math.hypot(dx,dy)<3)return;drag.moved=true;
    let patch;
    if(drag.resize){
      const next=resizeRotatedBox(drag.rect,editorAngle(EDITOR),dx,dy);
      patch={width:next.width/state.canvas.width,x:next.x/state.canvas.width,y:next.y/state.canvas.height};
    }else patch={x:(drag.rect.x+dx)/state.canvas.width,y:(drag.rect.y+dy)/state.canvas.height};
    drag.value=setBannerLayout({...drag.layout,...patch},state.canvas);layout();
    previewLayout('gift-media-layout',{id:'__banner__',layout:drag.value});
  });
  frame.addEventListener('pointerup',event=>{
    if(!drag||event.pointerId!==drag.pointer)return;
    const previous=drag;cancelDrag(false,true);if(!previous.moved)return;
    const value=previous.value;history.push(value);pending=value;
    void control('gift-media-layout',{id:'__banner__',layout:value}).then(()=>report('')).catch(error=>{
      history=history.filter(item=>item!==value);pending=history.at(-1);report(error.message);layout();
    }).finally(()=>endLayoutPreview('gift-media-layout',{id:'__banner__',layout:value}));
  });
  const onCancel=()=>cancelDrag(),onLocks=()=>{if(drag&&isEditorLocked(EDITOR))cancelDrag();};
  frame.addEventListener('pointercancel',onCancel);frame.addEventListener('lostpointercapture',()=>{if(drag)cancelDrag();});
  window.addEventListener('blur',onCancel);window.addEventListener('resize',onCancel);window.addEventListener('output-editor-locks-changed',onLocks);

  function localPosition(el){let x=0,y=0;while(el&&el!==card){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent;}return {x,y};}
  function prepareParticles(){
    particles=[];
    for(const el of [name,gift,quantity]){
      const c=document.createElement('canvas');c.width=Math.max(1,el.clientWidth);c.height=Math.max(90,el.clientHeight);
      const ctx=c.getContext('2d'),style=getComputedStyle(el);ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;ctx.letterSpacing=style.letterSpacing;ctx.fillStyle='#fff';ctx.textBaseline='top';ctx.fillText(el===name?displayedName:el.textContent,0,5);
      const pixels=ctx.getImageData(0,0,c.width,c.height).data,offset=localPosition(el);
      for(let y=0;y<c.height;y+=6)for(let x=0;x<c.width;x+=6)if(pixels[(y*c.width+x)*4+3]>90)particles.push({x:offset.x+x,y:offset.y+y,random:hash(x+y*13+particles.length)});
    }
    if(particles.length>600)particles=particles.filter((_,i)=>i%Math.ceil(particles.length/600)===0);
  }
  function line(ctx,x1,y1,x2,y2,color,width,alpha){ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  // The approved preview's light sweep, text particles and hexagonal exit portal, in local banner coordinates.
  function effects(local,entering,leaving,visible){
    fx.clearRect(0,0,1960,480);if(!visible||state.editing)return;
    fx.save();fx.translate(360,160);fx.globalCompositeOperation='lighter';
    if(entering<1&&local>=0){
      const p=clamp(local/.73),head=-360+(W+900)*out(p),yy=80-8*Math.sin(p*Math.PI),fade=Math.sin(clamp(local/1.15)*Math.PI);
      line(fx,head-640,yy+2,head,yy+2,'#8853ff',16,.13*fade);line(fx,head-370,yy,head,yy,'#47e8ff',5,.8*fade);line(fx,head-155,yy,head,yy,'#e0fcff',1.5,fade);
      for(let i=0;i<64;i++){
        const r=hash(i),q=hash(i+60),age=clamp((local-r*.35)/.8),px=-50+r*(W+120)+age*age*(90+q*270),py=yy+(q-.5)*200*Math.sin(age*Math.PI);
        fx.globalAlpha=(1-age)*fade*.8;fx.fillStyle=i%3?'#7adfff':'#d083ff';fx.fillRect(px,py,2+q*4,1.5+q*2);
      }
      fx.globalAlpha=1;
    }
    if(visible&&entering>=1){
      // Continuous low-level game FX keeps the banner alive during the hold phase.
      for(let i=0;i<54;i++){
        const seed=hash(i*4.17),side=i%3,loop=(Date.now()/1000*(.18+seed*.18)+seed)%1;
        const edgeX=side===0?seed*W:side===1?W-seed*W:100+seed*(W-200);
        const edgeY=side===0||side===1?18+seed*(H-36):(i%2?8:H-10);
        const angle=side===0?(seed-.5)*1.2:side===1?Math.PI+(seed-.5)*1.2:(i%2?-Math.PI/2:Math.PI/2);
        const travel=16+loop*(90+seed*170),alpha=(.12+.36*(1-loop))*(.65+.35*Math.sin(Date.now()/1000*8+i));
        fx.globalAlpha=Math.max(0,alpha);fx.fillStyle=i%4?'#6fe6ff':'#d48aff';
        const px=edgeX+Math.cos(angle)*travel,py=edgeY+Math.sin(angle)*travel;
        fx.save();fx.translate(px,py);fx.rotate(angle);fx.fillRect(-2,-1,5+seed*7,2);fx.restore();
      }
      fx.globalAlpha=.35+.15*Math.sin(Date.now()/1000*9);fx.strokeStyle='#65eaff';fx.lineWidth=1.5;
      fx.beginPath();fx.arc(36,H/2,17+5*Math.sin(Date.now()/1000*5),-1.2,1.2);fx.stroke();
      fx.strokeStyle='#c977ff';fx.beginPath();fx.arc(W-34,H/2,14+6*Math.cos(Date.now()/1000*4),1.9,4.4);fx.stroke();fx.globalAlpha=1;
    }
    if(leaving>0){
      const px=W+72,py=H/2,portal=Math.sin(Math.min(1,leaving/.65)*Math.PI/2)*(1-smooth((leaving-.65)/.35));
      fx.globalAlpha=portal;fx.lineWidth=2;
      for(let k=0;k<2;k++){
        const radius=50+14*k;fx.beginPath();
        for(let a=0;a<=6;a++){const theta=a*Math.PI/3+leaving*(k?-2:2),xx=px+Math.cos(theta)*radius*portal,yy=py+Math.sin(theta)*radius*portal;if(!a)fx.moveTo(xx,yy);else fx.lineTo(xx,yy);}
        fx.strokeStyle=k?'#c78aff':'#64ecff';fx.stroke();
      }
      for(let i=0;i<particles.length;i++){
        const a=particles[i],p=clamp((leaving-a.random*.13)/.70),z=p*p,bend=Math.sin(p*Math.PI),xx=a.x+(px-a.x)*z,yy=a.y+(py-a.y)*z+(a.random-.5)*170*bend;
        fx.globalAlpha=smooth(p*8)*(1-p)*.95;fx.fillStyle=i%4?'#8ce8ff':'#d494ff';const size=2+(1-p)*2.3;fx.fillRect(xx,yy,size*(1+p*2),size);
        if(p>.35)line(fx,xx-11*p,yy,xx,yy,'#88dbff',.7,(1-p)*.35);
      }
      fx.globalAlpha=portal*.2;const glow=fx.createRadialGradient(px,py,0,px,py,110);glow.addColorStop(0,'#c8eaff');glow.addColorStop(.3,'#8b5dff');glow.addColorStop(1,'transparent');fx.fillStyle=glow;fx.fillRect(px-110,py-110,220,220);
    }
    fx.restore();
  }
  function draw(){
    const current=state.playback.current,s=bannerSchedule(current?.duration,current?.rule?.bannerDelay,current?.rule?.bannerLead),t=current?(Date.now()-current.startAt)/1000:0;
    const editing=state.editing&&enabled(),active=enabled()&&state.config.outputModules?.enabled?.['gift-media']===true&&current?.attribution&&!current.cancelled;
    let phase=editing?'editing':!active?'hidden':t<s.start?'waiting':t<s.start+s.entrance?'entering':t<s.exit?'hold':t<s.end?'leaving':'ended';
    const local=editing?3:(t-s.start)*1.3/(s.entrance||1),entering=editing?1:clamp((t-s.start)/(s.entrance||1)),leaving=editing?0:clamp((t-s.exit)/(s.retreat||1));
    const visible=editing||Boolean(active&&t>=s.start&&t<s.end);
    placement.dataset.phase=phase;card.style.opacity=visible?'1':'0';
    if(!visible){effects(0,1,0,false);lastPhase=phase;return;}
    if(phase==='leaving'&&lastPhase!==phase)prepareParticles();lastPhase=phase;
    const open=out(clamp(entering/.48)),closing=smooth((leaving-.40)/.60),entryOpacity=smooth(entering/.34);
    shell.style.clipPath='none';
    shell.style.transformOrigin=leaving?'100% 50%':'50% 50%';
    shell.style.transform=`translateX(${-85*(1-out(entering))+closing*72}px) scaleX(${1-closing}) skewX(${-7*(1-out(entering))}deg)`;
    shell.style.opacity=entryOpacity*(1-smooth(leaving/.82));lineNode.style.strokeDashoffset=lineLength*(1-open);
    $('.panel-scan').style.transform=`translateX(${(Math.max(0,local)*115)%1500-180}px) skewX(-23deg)`;
    const letters=name.children;
    for(let i=0;i<letters.length;i++){
      const p=editing?1:out((local-.17-i*.035)/.53),q=clamp((leaving-i*.009)/.43),jitter=p>.04&&p<.7?Math.sin(local*67+i)*2.2*(1-p):0;
      letters[i].style.opacity=p*(1-q);letters[i].style.transform=`translate(${jitter+(i-letters.length/2)*q*6}px,${34*(1-p)+(i%2?-24:16)*q}px) skewX(${-19*(1-p)}deg)`;letters[i].style.filter=p<1?`blur(${2*(1-p)}px)`:'none';
    }
    const word=editing?1:out((local-.5)/.4);verb.style.opacity=word*(1-clamp(leaving/.4));verb.style.transform=`translateX(${15*(1-word)}px)`;
    const iconProgress=editing?1:clamp((local-.40)/.66),pop=back(iconProgress);
    orb.style.opacity=clamp(iconProgress*2)*(1-smooth(leaving/.75));
    orb.style.transform=`translate(${210*(1-out(iconProgress))+out(leaving)*180}px,${-35*(1-out(iconProgress))+(iconProgress===1&&!editing?Math.sin(t*1.9)*2:0)}px) rotateY(${-62*(1-iconProgress)}deg) rotateZ(${-28*(1-iconProgress)}deg) scale(${Math.max(.001,(.15+.85*pop)*(1-out(leaving)))})`;
    $('.orb-ring').style.transform=`rotateZ(${-20+local*18}deg) rotateX(57deg)`;$('.orb-ring.second').style.transform=`rotateZ(${70-local*21}deg) rotateX(57deg)`;
    const title=editing?1:out((local-.72)/.42);gift.style.opacity=title*(1-clamp((leaving-.06)/.42));gift.style.transform=`translateY(${19*(1-title)-15*leaving}px)`;
    const count=editing?1:clamp((local-.88)/.4);quantity.style.opacity=count*(1-clamp((leaving-.1)/.4));quantity.style.transform=`scale(${Math.max(.1,(.5+.5*back(count))*(1-leaving*.4))})`;
    if(!state.editing&&visible){
      const now=Date.now()/1000,shakeX=Math.sin(now*25)*.9+Math.sin(now*47)*.35,shakeY=Math.cos(now*22)*.65+Math.sin(now*39)*.28,tremor=1+Math.sin(now*12)*.003+Math.sin(now*29)*.002;
      shell.style.transform+=` translate(${shakeX.toFixed(2)}px,${shakeY.toFixed(2)}px) scale(${tremor.toFixed(4)})`;
    }
    effects(local,entering,leaving,visible);
  }
  function needsAnimation(){
    const current=state.playback.current;
    return !state.editing&&enabled()&&state.config.outputModules?.enabled?.['gift-media']===true&&current?.attribution&&!current.cancelled&&(Date.now()-current.startAt)/1000<bannerSchedule(current.duration,current.rule?.bannerDelay,current.rule?.bannerLead).end;
  }
  function tick(){raf=null;if(disposed)return;draw();if(needsAnimation())raf=requestAnimationFrame(tick);}
  return {
    update(next){
      const value=next.config.giftMedia?.banner?.layout,known=sameLayout(value,configured())||history.some(item=>sameLayout(item,value));
      if(drag&&(!next.editing||next.config.giftMedia?.banner?.enabled===false||next.canvas.width!==state.canvas.width||next.canvas.height!==state.canvas.height||!known))cancelDrag(false);
      const acknowledged=history.findLastIndex(item=>sameLayout(item,value));
      if(acknowledged>=0)history.splice(0,acknowledged+1);else if(!sameLayout(value,configured()))history=[];
      pending=history.at(-1);state=next;layout();
      const nextKey=JSON.stringify([next.playback.current?.id,next.playback.current?.attribution,next.playback.current?.rule?.giftName,next.config.giftMedia?.rules?.[0]?.giftName]);
      if(nextKey!==textKey){textKey=nextKey;fitText();lastPhase='';}draw();
      if(!needsAnimation()){cancelAnimationFrame(raf);raf=null;}else if(!raf)raf=requestAnimationFrame(tick);
    },
    dispose(){disposed=true;cancelAnimationFrame(raf);cancelDrag(false);window.removeEventListener('blur',onCancel);window.removeEventListener('resize',onCancel);window.removeEventListener('output-editor-locks-changed',onLocks);placement.remove();frame.remove();}
  };
}
