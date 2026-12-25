import {ringThemes,ringThemeId,stripHeight} from './themes.js';
import {normalizeCalibration} from '../vtsOrbit/orbitConfig.js';

export function ringPoint(input){
  const {headX,headY,reference}=normalizeCalibration(input||{});
  return {headX,headY,reference};
}
// Budget repeated strips for the fixed-angle VTS animation.
export function cycleBudget(speed){
  return [2,4,8,16,30].find(seconds=>seconds>=speed&&seconds*60+7<=120*speed)||speed;
}
export function forModel(c,id){
  const offset=c.offsets?.[id];
  return {...c,x:offset?.x??0,lift:offset?.lift??0};
}
export const offsetLimit=600;
const legacyUnit=.28/432;
// The same pin, logical canvas and scale are used for every pitch pose.
export const tiltLimit=40;
export const pitchExtent=c=>Math.min(tiltLimit,Math.abs(c.tilt)+(c.followPitch?c.pitchRange:0));
export function pitchAngles(c,copies=1){
  if(!c.followPitch)return [c.tilt];
  const low=Math.max(-tiltLimit,c.tilt-c.pitchRange),high=Math.min(tiltLimit,c.tilt+c.pitchRange);
  // Each pose needs a complete text loop. Spend spare frames on more poses,
  // with finer spacing around neutral where small nods would otherwise vanish.
  const budget=Math.floor(1024/Math.ceil(26*c.speed/copies));
  const half=c.pitchPriority==='spin'?2:Math.max(3,Math.min(10,c.pitchRange,Math.floor((budget-1)/2)));
  const angles=[c.tilt];
  for(const end of [low,high]){
    if(c.tilt===end)continue;
    const n=Math.max(1,Math.round(half*Math.abs(c.tilt-end)/c.pitchRange));
    for(let i=1;i<=n;i++){
      const t=i/n,weight=half===2?t:t*(.65+.35*t);
      angles.push(i===n?end:Math.round((c.tilt+(end-c.tilt)*weight)*10)/10);
    }
  }
  return angles.sort((a,b)=>a-b);
}
// Motion is in model axes. Rotating the ring must not remap either slider.
export function travelLimits(c){
  return {x:.234,lift:.48-.25*(Math.sin(pitchExtent(c)*Math.PI/180)+c.thickness/428)};
}
export function worldOffset(value=0,limit){
  const n=Math.abs(value);
  if(n<=128)return value*legacyUnit;
  return Math.sign(value)*(128*legacyUnit+(limit-128*legacyUnit)*(n-128)/(offsetLimit-128));
}
export function diameter(size){
  return size<=40 ? size/100 : .4+(size-40)/600;
}
// Only the vertical position of each strip column changes. Its pixels and
// the angular sampling of text and motifs are independent of the depth.
export function projectedDepth(c,tilt=c.tilt){
  return Math.sin(tilt*Math.PI/180)*((c.depthPercent??100)/100);
}
export function ringCenter(c,angle){
  const rad=angle*Math.PI/180,sin=Math.sin(rad),cos=Math.cos(rad);
  const limits=travelLimits(c);
  return {x:worldOffset(c.x,limits.x),y:worldOffset(c.lift,limits.lift),cos,sin};
}

// RelativeToWorld maps the API slider to a sprite multiplier, 1 + 79*s².
// A GIF sprite is measured in pixels, including no extra factor for its
// transparent margins. Calibrate one world unit to a 400px item at max scale.
const vtsMax=80,worldPixels=400*vtsMax;
export const decodedBudget=96000000;
export const ringResolution=432;
export const visibleDiameter=size=>diameter(size)*428/432;
export function minimumResolution(size){
  return 4+2*Math.ceil(visibleDiameter(size)*worldPixels/vtsMax/2);
}
export function maximumResolution(size){
  return Math.min(ringResolution,4+2*Math.floor(visibleDiameter(size)*worldPixels/2));
}
export function vtsPinSize(size,resolution=ringResolution){
  const multiplier=worldPixels*visibleDiameter(size)/(resolution-4);
  return Math.sqrt(Math.max(0,(multiplier-1)/(vtsMax-1)));
}
export function ringGeometry(c,resolution=ringResolution,contentOnly=false){
  const {x,y,sin,cos}=ringCenter(c,c.angle);
  const scale=(resolution-4)/visibleDiameter(c.size);
  const radius=(resolution-4)/2,depth=projectedDepth(c)*radius;
  const h=Math.max(1,Math.round(stripHeight(c)*radius/214));
  const halfHeight=Math.ceil(projectedDepth(c,pitchExtent(c))*radius+h/2+2);
  // Only allocate the transparent pixels required by the current pin.
  const ox=contentOnly?0:(x*cos-y*sin)*scale,oy=contentOnly?0:(x*sin+y*cos)*scale;
  const rect=f=>{
    const dx=Math.round(ox*f),dy=Math.round(oy*f);
    return {dx,dy,width:Math.max(64,resolution+2*Math.abs(dx)),height:Math.max(64,2*(halfHeight+Math.abs(dy)))};
  };
  let area=rect(1),constrained=false;
  // At the VTS maximum zoom we cannot drop another resolution tier. Only
  // then limit extreme travel instead of changing the physical diameter.
  if(!contentOnly&&resolution===minimumResolution(c.size)){
    const frames=Math.min(1024,Math.ceil(c.speed*60)*pitchAngles(c).length);
    const fits=r=>Math.max(r.width,r.height)<=2048&&r.width*r.height*frames<=decodedBudget;
    if(!fits(area)){
      let lo=0,hi=1;
      for(let i=0;i<18;i++){
        const mid=(lo+hi)/2;
        if(fits(rect(mid)))lo=mid;else hi=mid;
      }
      area=rect(lo);constrained=true;
    }
  }
  return {...area,h,radius,depth,constrained,pinSize:vtsPinSize(c.size,resolution)};
}
export function stripKey(c){
  return JSON.stringify([c.theme,c.text,c.font,c.ink,c.band,c.thickness,c.textSize,Math.ceil(cycleBudget(c.speed)*60/1024)]);
}
export function textureKey({theme='tier',text,font,ink,band,thickness,textSize,tilt,depthPercent=100,followPitch,pitchRange,pitchPriority='smooth',speed,reverse,x=0,lift=0,size,angle}){
  return JSON.stringify([theme,text,font,ink,band,thickness,textSize,tilt,depthPercent,followPitch?pitchRange:0,followPitch&&pitchPriority,speed,reverse,x,lift,
    size,angle]);
}

// Re-use the last complete pair while editing placement. The two GIFs have
// identical frame data at any offset. Only the screen and frame origins move.
export function repositionRing(data,before,after){
  if(!data?.origins||before.speed!==after.speed||
    textureKey({...before,x:0,lift:0,size:0,angle:0})!==textureKey({...after,x:0,lift:0,size:0,angle:0}))return false;
  // Never carry a low-resolution fallback back towards the pin.
  if(data.limited||data.trimmed||before.size!==after.size)return false;
  const a=ringGeometry(before,data.resolution),b=ringGeometry(after,data.resolution);
  if(b.constrained||b.pinSize>1||Math.max(b.width,b.height)>2048||b.width*b.height*data.frames>decodedBudget)return false;
  const dx=(b.width-a.width)/2+b.dx-a.dx,dy=(b.height-a.height)/2-b.dy+a.dy;
  for(const [i,bytes] of [data.front,data.back].entries()){
    const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    v.setUint16(6,b.width,true);v.setUint16(8,b.height,true);
    for(const pos of data.origins[i]){
      v.setUint16(pos,v.getUint16(pos,true)+dx,true);
      v.setUint16(pos+2,v.getUint16(pos+2,true)+dy,true);
    }
  }
  data.width=b.width;data.height=b.height;
  return true;
}

// Old presets store just a mesh ID. Point anchors additionally retain one triangle.
export function normalizeAnchor(value){
  const mesh=typeof value==='string'?value:value?.artMeshID;
  if(typeof mesh!=='string'||!mesh||mesh.length>256)return null;
  if(typeof value==='string')return mesh;
  const point={artMeshID:mesh},ids=new Set();let sum=0;
  for(let i=1;i<=3;i++){
    const id=value['vertexID'+i],weight=value['vertexWeight'+i];
    if(!Number.isSafeInteger(id)||id<0||!Number.isFinite(weight)||weight<0||weight>1)return null;
    ids.add(id);sum+=weight;point['vertexID'+i]=id;point['vertexWeight'+i]=weight;
  }
  return ids.size===3&&Math.abs(sum-1)<1e-5?point:null;
}

export function normalizeHeadRing(input) {
  let v = input || {};
  const num = (key,low,high,fallback) => Number.isFinite(v[key]) ? Math.min(high,Math.max(low,v[key])) : fallback;
  const theme=ringThemeId(v.theme);
  if(theme==='whiteFox'&&v.ink==='#512d26'&&v.band==='#fff4dd')v={...v,ink:null,band:null};
  const validColor=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value);
  const themeColors={};
  for(const id of Object.keys(ringThemes)){
    const pair=v.themeColors?.[id];
    if(id==='whiteFox'&&pair?.ink==='#512d26'&&pair.band==='#fff4dd')continue;
    if(id!==theme&&validColor(pair?.ink)&&validColor(pair?.band))themeColors[id]={ink:pair.ink,band:pair.band};
  }
  return {
    enabled:v.enabled===true, text:String(v.text ?? '欢迎来到直播间  ✦  咕咕の百宝箱  ✦').slice(0,80),
    font:String(v.font || 'Microsoft YaHei UI').replace(/["';]/g,'').slice(0,100),
    theme,themeColors,ink:validColor(v.ink)?v.ink:ringThemes[theme].ink,band:validColor(v.band)?v.band:ringThemes[theme].band,
    size:num('size',1,100,28), thickness:num('thickness',28,96,56), textSize:num('textSize',35,95,70),
    depthPercent:num('depthPercent',25,200,100), tilt:num('tilt',-tiltLimit,tiltLimit,16),
    followPitch:v.followPitch===true,pitchRange:num('pitchRange',2,20,10),pitchPriority:v.pitchPriority==='spin'?'spin':'smooth',
    invertPitch:v.invertPitch===true, angle:num('angle',-60,60,-6), speed:num('speed',2,30,8),
    reverse:v.reverse===true,
    calibrations:Object.fromEntries(Object.entries(v.calibrations||{}).filter(([id,p])=>
      id&&id.length<=128&&p?.reference).slice(-64).map(([id,p])=>[id,ringPoint(p)])),
    offsets:Object.fromEntries(Object.entries(v.offsets||{}).filter(([id,p])=>id&&id.length<=128&&p).slice(-64).map(([id,p])=>[id,{
      x:Number.isFinite(p.x)?Math.round(Math.max(-offsetLimit,Math.min(offsetLimit,p.x))):0,
      lift:Number.isFinite(p.lift)?Math.round(Math.max(-offsetLimit,Math.min(offsetLimit,p.lift))):0
    }])),
    anchors:Object.fromEntries(Object.entries(v.anchors||{}).map(([id,value])=>[id,normalizeAnchor(value)])
      .filter(([id,anchor])=>id&&id.length<=128&&anchor).slice(-64))
  };
}
