import { prisonPresentation } from './votePrisonPresentation.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=v=>1-(1-clamp(v))**3;
const mix=(a,b,t)=>a+(b-a)*t;
const art={fur:'#b28a5f',patch:'#dec3a0',dark:'#2b2d35',uniform:'#293d56',trim:'#87cedf',head:.92,size:1.14};
  function path(c, d, fill, stroke, width=3) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.lineJoin='round'; c.lineCap='round'; c.stroke(p); }
  }
  function ellipse(c,x,y,rx,ry,fill,stroke,width=3) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function rect(c,x,y,w,h,r,fill,stroke,width=3) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function star(c,x,y,r,fill,spin=0) {
    c.beginPath(); for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2+spin,rr=i%2?r*.44:r;let px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fillStyle=fill;c.fill();
  }
  function text(c, value,x,y,size,color,align='left',weight=500) {
    c.font=`${weight} ${size}px "Microsoft YaHei", "PingFang SC", sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(value,x,y);
  }
  function dog(c,p,x,y,walk,baton,bodyAngle,kind) {
    const ink='#152339';
    c.save();c.translate(x,y);c.rotate(bodyAngle);c.scale(p.size,p.size);
    // Tail, sheath and short legs.
    path(c,'M 30 0 C 82 -45 96 26 52 22 C 72 12 69 -2 43 10',p.fur,ink,4);
    c.save();c.rotate(-.3);rect(c,23,-5,10,59,4,'#172535','#7b95a9',2);rect(c,17,-8,24,7,2,'#a9c2d5');c.restore();
    [-1,1].forEach((side)=>{c.save();c.translate(side*22,35+Math.sin(walk+side)*5);rect(c,-13,-5,27,39,10,p.uniform,ink,3);rect(c,-19,24,36,16,6,'#19293e',ink,3);c.restore();});
    // Jacket with two padded shoulders, belt and badge.
    path(c,'M -38 -34 Q -52 -15 -42 24 Q -22 43 33 29 Q 51 17 39 -31 Q 8 -46 -38 -34',p.uniform,ink,4);
    path(c,'M -20 -38 L 0 -17 L 17 -40 L 13 -4 L -14 -5 Z','#7ea5cd',ink,2);
    rect(c,-43,18,86,10,4,'#17283d');rect(c,-6,17,14,12,2,'#ddb665',ink,2);
    star(c,-26,-14,10,'#efd18c');rect(c,12,-9,20,14,3,'#314d6a',p.trim,1.5);
    // Front forearm: the hand and baton share a shoulder pivot.
    c.save();c.translate(-32,-26);c.rotate(baton);
    rect(c,-14,-5,28,39,11,p.uniform,ink,3);ellipse(c,0,28,13,12,p.patch,ink,3);
    rect(c,-6,-120,13,146,5,'#243548','#112035',3);
    rect(c,-4,-115,4,105,2,'#6c859b');rect(c,-9,4,19,8,2,'#141e2e');
    c.restore();
    // Head: distinctive ears and fur patches per variant.
    c.save();c.translate(-7,-68);c.scale(p.head,p.head);
    const earTop=kind==='heavy'?-94:kind==='goofy'?-74:-71;
    path(c,`M -42 -27 L -45 ${earTop} Q -24 ${earTop+1} -13 -39 Z`,p.fur,ink,4);
    path(c,`M 16 -38 Q 31 ${earTop-5} 47 ${earTop+4} L 43 -18 Z`,p.fur,ink,4);
    path(c,`M -36 -36 L -37 ${earTop+15} L -22 -40 Z`,'#aa7267');
    path(c,`M 26 -39 L 39 ${earTop+16} L 36 -26 Z`,'#aa7267');
    ellipse(c,0,-14,52,46,p.fur,ink,4);
    if(kind==='heavy') path(c,'M -48 -34 Q -19 -53 0 -39 Q 26 -58 48 -32 L 27 -5 L -26 -5 Z',p.dark);
    path(c,'M -48 -6 Q -35 -14 -20 -3 Q -1 9 20 -4 Q 37 -12 49 -5 Q 47 30 12 32 L -13 33 Q -48 27 -48 -6',p.patch);
    ellipse(c,-17,-13,4.5,7,ink);ellipse(c,18,-13,4.5,7,ink);
    ellipse(c,-18.2,-15,1.5,2,'#fff8ea');ellipse(c,17,-15,1.5,2,'#fff8ea');
    path(c,kind==='goofy'?'M -29 -27 Q -20 -36 -11 -26 M 10 -26 Q 22 -36 30 -27':'M -28 -25 L -10 -22 M 11 -22 L 28 -26',null,ink,3);
    ellipse(c,0,1,22,13,p.patch);path(c,'M -8 -3 Q 0 -10 8 -3 Q 7 6 0 6 Q -7 6 -8 -3',ink);
    path(c,'M 0 6 L 0 11 Q -8 20 -15 11 M 0 11 Q 9 20 16 10',null,ink,2.4);
    if(kind==='goofy'){ellipse(c,8,17,6,8,'#e58386',ink,1.5);}
    // Cap and metallic insignia.
    path(c,'M -48 -43 Q -41 -75 0 -75 Q 40 -73 48 -43 L 43 -32 L -43 -32 Z',p.uniform,ink,4);
    path(c,'M -45 -36 Q 3 -45 44 -35 Q 27 -18 -27 -27 L -51 -29 Z','#1e304a',ink,3);
    path(c,'M -9 -60 L 9 -60 L 9 -48 Q 0 -38 -9 -48 Z','#edcc81',ink,2);star(c,0,-52,4,'#fff5cd');
    if(kind==='heavy'){path(c,'M -48 -29 Q 2 -38 49 -28 L 44 -5 Q 0 -17 -45 -5 Z','#a7dae044','#8cc4d8',2);}
    c.restore();
    // Riot shield, carried in the offhand. All variants retain the knife/sheath and shield motif.
    const sx=kind==='heavy'?33:39,sy=kind==='heavy'?-40:-25,sz=kind==='heavy'?1.13:.87;
    c.save();c.translate(sx,sy);c.scale(sz,sz);
    path(c,'M -24 -18 Q 0 -29 26 -18 L 25 36 Q 21 56 0 67 Q -24 55 -27 34 Z','#314a65',ink,4);
    path(c,'M -19 -12 Q 0 -19 20 -12 L 18 31 Q 14 46 0 55 Q -16 43 -20 29 Z','#6f9ab3',p.trim,2);
    rect(c,-14,-5,27,13,3,'#b2d6e3','#263c54',2);star(c,0,29,12,'#cce7ed');
    path(c,'M -24 14 L 25 14',null,'#314a65',3);c.restore();
    c.restore();
  }

export function interactionFrame(state={},now=Date.now(),width=1280,height=720){
 const config=state.config||{};if(state.paused)now=state.pausedAt??now;
 const frame={guard:null,saw:null};if(state.enabled===false||!state.barsVisible||state.releaseAnimation||state.rescuePhase==='success')return frame;
 const presentation=prisonPresentation(state,now),fade=state.transitionFadeMs??250;
 if(config.rescueLikesEnabled!==false&&presentation.panel==='rescue'){
  const elapsed=now-(state.sawAnimation?.startedAt??-Infinity);
  const opacity=presentation.panelMotion==='in'?clamp((presentation.now-presentation.panelStartedAt)/fade):1;
  frame.saw={elapsed,opacity,fading:opacity<1,x:(config.sawX??.52)*width,y:(config.sawY??.54)*height,scale:clamp(Number(config.sawScale)||1,.25,20)*Math.min(width/1280,height/720),offset:elapsed>=0&&elapsed<360?Math.sin(elapsed/1000*48)*9:0};
 }
 const a=state.guardAnimation;if(!config.guardEnabled||!a||now<a.startedAt||now>=a.endsAt)return frame;
 const elapsed=now-a.startedAt,t=elapsed/1000,hit=(a.hitAt-a.startedAt)/1000,end=(a.endsAt-a.startedAt)/1000;
 const scale=clamp(Number(config.guardScale)||1,.25,3)*Math.min(width/1280,height/720),entry=clamp(t/.9);
 let x=(config.guardX??.75)*width+(1-ease(entry))*width*.45,y=(config.guardY??.65)*height,angle=0,baton=-.13,walk=t*22;
 if(t<.9){y-=Math.sin(entry*Math.PI)*145*scale;angle=Math.sin(entry*Math.PI)*-.3;}
 if(t>=.9&&t<1.15)y+=Math.sin((t-.9)/.25*Math.PI)*9*scale;
 if(t>=1.02&&t<hit-.16){baton=mix(-.13,1,ease((t-1.02)/(hit-.16-1.02)));angle=.08;}
 else if(t>=hit-.16&&t<hit)baton=mix(1,-1.18,ease((t-hit+.16)/.16));
 else if(t>=hit&&t<hit+.12)baton=mix(-1.18,-1.43,ease((t-hit)/.12));
 else if(t>=hit+.12)baton=mix(-1.43,-.13,ease((t-hit-.12)/.55));
 const local={x:(-32+120*Math.sin(baton))*art.size*scale,y:(-26-120*Math.cos(baton))*art.size*scale};
 const rotation=(Number(config.guardRotation)||0)*Math.PI/180;
 const offset={x:local.x*Math.cos(angle+rotation)-local.y*Math.sin(angle+rotation),y:local.x*Math.sin(angle+rotation)+local.y*Math.cos(angle+rotation)},contact={x:config.guardHitX??.5,y:config.guardHitY??.35};
 const reach=t<hit?ease((t-hit+.16)/.16):1-ease((t-hit)/.67);x=mix(x,contact.x*width-offset.x,reach);y=mix(y,contact.y*height-offset.y,reach);
 if(t>end-.85){x+=ease((t-end+.85)/.85)*width*.45;y-=Math.abs(Math.sin(t*19))*5*scale;}
 frame.guard={elapsed,x,y,scale,walk,baton,angle,rotation,contact,tip:{x:x+offset.x,y:y+offset.y},impact:t>=hit&&t<hit+.45?t-hit:null};return frame;
}
export function drawInteractions(c,width,height,frame){
 c.clearRect(0,0,width,height);
 if(frame.saw){c.save();c.globalAlpha=frame.saw.opacity??1;c.translate(frame.saw.x+frame.saw.offset*frame.saw.scale*Math.cos(frame.saw.rotation||0),frame.saw.y+frame.saw.offset*frame.saw.scale*Math.sin(frame.saw.rotation||0));c.scale(frame.saw.scale,frame.saw.scale);c.rotate(-.42+(frame.saw.rotation||0));let d='M -37 -8 L 23 -8 L 23 7';for(let x=20;x>=-37;x-=7)d+=' L '+x+' 11 L '+(x-3)+' 6';path(c,d+' Z','#c6dae2','#47647a',2);rect(c,20,-15,26,29,7,'#dba060','#31495c',3);rect(c,27,-8,12,15,3,'#15253c','#31495c',2);c.restore();}
 const g=frame.guard;if(!g)return;c.save();c.translate(g.x,g.y);c.rotate(g.rotation||0);c.scale(g.scale,g.scale);dog(c,art,0,0,g.walk,g.baton,g.angle,'heavy');c.restore();
 if(g.impact!==null){c.save();c.globalAlpha=1-g.impact/.45;for(let i=0;i<6;i++){let a=i*Math.PI/3;c.beginPath();c.moveTo(g.contact.x*width+Math.cos(a)*18,g.contact.y*height+Math.sin(a)*18);c.lineTo(g.contact.x*width+Math.cos(a)*(35+g.impact*45),g.contact.y*height+Math.sin(a)*(35+g.impact*45));c.strokeStyle='#ffda91';c.lineWidth=4;c.stroke();}c.restore();}
}
