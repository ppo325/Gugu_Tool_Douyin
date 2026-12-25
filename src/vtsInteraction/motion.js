import {transformPoint} from '../vtsOrbit/orbitMotion.js';

const finite=(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback;
export function giftBounds(value={}){
  if(Number.isFinite(value.halfWidth)&&Number.isFinite(value.halfHeight))return {
    centerX:finite(value.centerX,0),centerY:finite(value.centerY,0),
    halfWidth:Math.max(.001,value.halfWidth),halfHeight:Math.max(.001,value.halfHeight)
  };
  const width=finite(value.width,300/384),height=finite(value.height,300/384);
  return {centerX:finite(value.x,42/384)+width/2-.5,centerY:.5-finite(value.y,18/384)-height/2,halfWidth:width/2,halfHeight:height/2};
}

// The ellipse and the rotated visible gift rectangle share one supporting
// plane. Put the gift's inward support corner exactly at the ellipse point:
// every other part stays outside that plane, so no gift body penetrates it.
export function ellipseContact(c,normal,size,bounds,rotation=0){
  const aspect=c.reference?.aspect||1,length=Math.hypot(normal.x,normal.y)||1;
  const nx=normal.x/length,ny=normal.y/length;
  const rx=Math.max(.01,(c.headWidth??.3)*aspect/2),ry=Math.max(.01,(c.headHeight??.25)/2);
  const denominator=Math.hypot(rx*nx,ry*ny)||1;
  const sx=rx*rx*nx/denominator,sy=ry*ry*ny/denominator;
  const b=giftBounds(bounds),angle=-rotation*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
  const ux=cos,uy=sin,vx=-sin,vy=cos,extent=size*2;
  const sign=v=>Math.abs(v)<1e-10?0:Math.sign(v);
  const a=sign(nx*ux+ny*uy),d=sign(nx*vx+ny*vy);
  const supportX=a*b.halfWidth*extent*ux+d*b.halfHeight*extent*vx;
  const supportY=a*b.halfWidth*extent*uy+d*b.halfHeight*extent*vy;
  const offsetX=(b.centerX*ux+b.centerY*vx)*extent,offsetY=(b.centerX*uy+b.centerY*vy)*extent;
  return {x:c.headX+(sx+supportX-offsetX)/aspect,y:c.headY+sy+supportY-offsetY,
    contactX:c.headX+sx/aspect,contactY:c.headY+sy,normalX:nx,normalY:ny,
    separation:0};
}

export function toWorld(p,c,position,size){
  const world=transformPoint(p,c.reference,position);
  return {x:world.x,y:world.y,size:Math.max(.001,Math.min(1,size*world.scale)),scale:world.scale};
}

export function keepOutsideEllipse(point,c,size,bounds,rotation=0,normal){
  const aspect=c.reference?.aspect||1;
  const outward=normal??{x:(point.x-c.headX)*aspect,y:point.y-c.headY};
  const contact=ellipseContact(c,outward,size,bounds,rotation);
  const nx=contact.normalX,ny=contact.normalY;
  const separation=(point.x-contact.x)*aspect*nx+(point.y-contact.y)*ny;
  return separation>=0?point:{x:point.x-separation*nx/aspect,y:point.y-separation*ny};
}

export function orbitDuration(task,duration){
  return duration/Math.max(.1,Math.min(3,finite(task.orbitSpeed,1)));
}
export function orbitLocal(task,elapsed,duration,c,options={}){
  const strength=options.gravityEnabled===true?Math.max(0,Math.min(.85,finite(options.gravityStrength,.55))):0;
  const phase=finite(task.phase,0),mean=phase+strength*.5*Math.sin(phase*2)+task.direction*elapsed/orbitDuration(task,duration)*Math.PI*4;
  let theta=mean;for(let i=0;i<12;i++)theta-=(theta+strength*.5*Math.sin(theta*2)-mean)/(1+strength*Math.cos(theta*2));
  const pitch=finite(task.pitch,0)+finite(options.orbitVerticalAngle,0)*Math.PI/180;
  const tilt=finite(task.tilt,0)+finite(options.orbitHorizontalAngle,0)*Math.PI/180;
  const aspect=c.reference?.aspect||1;
  const dx=Math.cos(theta)*c.width/2*task.widthFactor*aspect;
  const dy=Math.sin(theta)*c.height/2*task.heightFactor;
  const depth=Math.sin(theta)*c.width/2*task.widthFactor*aspect;
  const y=dy*Math.cos(pitch)+depth*Math.sin(pitch),z=depth*Math.cos(pitch)-dy*Math.sin(pitch);
  return {x:c.centerX+(dx*Math.cos(tilt)-y*Math.sin(tilt))/aspect,
    y:c.centerY+finite(task.heightOffset,0)+dx*Math.sin(tilt)+y*Math.cos(tilt),depth:z,
    front:z>=0?1:0,rotation:Math.sin(theta)*8};
}

export const ORBIT_TRANSFER_MS=1800;
const clamp01=v=>Math.max(0,Math.min(1,v));
const smooth=v=>v*v*(3-2*v);
const cubic=(a,b,c,d,t)=>{const s=1-t;return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d;};
// Totem-like spin-up: leave along the orbital tangent, rise while rotating,
// then plunge into the calibrated contact. The two arcs share the apex velocity.
export function orbitApproachPose(task,elapsed,duration,c,contact,options={}){
  const departure=orbitDuration(task,duration);
  if(elapsed<departure)return orbitLocal(task,elapsed,duration,c,options);
  const start=orbitLocal(task,departure,duration,c,options);
  const before=orbitLocal(task,departure-1,duration,c,options),after=orbitLocal(task,departure+1,duration,c,options);
  const vx=(after.x-before.x)/2,vy=(after.y-before.y)/2,vr=(after.rotation-before.rotation)/2;
  const transfer=Math.max(ORBIT_TRANSFER_MS,(task.hitAt??departure+ORBIT_TRANSFER_MS)-departure),age=Math.max(0,elapsed-departure),rise=transfer*.7,fall=transfer-rise;
  const apex={x:contact.x+(start.x-contact.x)*.12,y:Math.max(start.y,contact.y)+Math.max(.34,c.height*.9)};
  const drift=(contact.x-start.x)*.15/transfer,turns=(task.direction<0?-1:1)*1080;
  if(age<rise){
    const t=clamp01(age/rise),s=smooth(t),depth=start.depth*(1-s)+.4*s;
    return {x:cubic(start.x,start.x+vx*rise/3,apex.x-drift*rise/3,apex.x,t),
      y:cubic(start.y,start.y+vy*rise/3,apex.y,apex.y,t),
      rotation:cubic(start.rotation,start.rotation+vr*rise/3,turns,turns,t),front:depth>=0?1:0,depth};
  }
  const t=clamp01((age-rise)/fall);
  return {x:cubic(apex.x,apex.x+drift*fall/3,contact.x,contact.x,t),
    y:cubic(apex.y,apex.y,apex.y,contact.y,t),rotation:t>=1?0:turns,front:1,depth:.4};
}

// Fall away from contact, then follow the receiving orbit's tangent without a snap.
export function bonkOrbitPose(task,age,duration,c,contact,options={}){
 const transfer=Math.max(100,task.fallDuration),orbitAge=age-transfer;
 if(orbitAge>=0)return orbitLocal(task,orbitAge,duration,c,options);
 const end=orbitLocal(task,0,duration,c,options),next=orbitLocal(task,1,duration,c,options),before=orbitLocal(task,-1,duration,c,options),t=clamp01(age/transfer),s=smooth(t);
 const vx=(next.x-before.x)/2,vy=(next.y-before.y)/2,vr=(next.rotation-before.rotation)/2;
 return {x:cubic(contact.x,contact.x-task.direction*.2,end.x-vx*transfer/3,end.x,t),
  y:cubic(contact.y,contact.y-.65,end.y-vy*transfer/3,end.y,t),
  rotation:cubic(contact.rotation,contact.rotation+task.spin*360/1000*transfer/3,end.rotation-vr*transfer/3,end.rotation,t),
  front:t<.8?1:end.front,depth:.4*(1-s)+end.depth*s};
}
