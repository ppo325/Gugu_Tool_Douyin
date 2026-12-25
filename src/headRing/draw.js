import {stripHeight} from './themes.js';
import {paintBand} from './band.js';
import {cycleBudget,ringGeometry,diameter,ringCenter,travelLimits,pitchExtent,projectedDepth} from './config.js';
// Frame the full travel range independently of the current position and size.
export function previewGeometry(c,angle,size){
  const rad=angle*Math.PI/180;
  const limits=travelLimits(c);
  const {x,y}=ringCenter(c,angle);
  const height=(Math.max(1,2*Math.sin(pitchExtent(c)*Math.PI/180))+c.thickness/428)/2;
  const units=238/(limits.lift+diameter(100)*height);
  return {cx:600+units*x,cy:250-units*y,
    scale:units*.28/432,zoom:diameter(size)/.28,rad};
}
// The mesh uses one high-density strip. Its lettering stays independent of
// playback speed, camera angle and distance from the pin.
export function paintStrip(c,radius=214,h=stripHeight(c),density=3) {
  const bandHeight=c.theme==='whiteFox'?h/1.8:h;
  const strip=new OffscreenCanvas(Math.round(2*Math.PI*radius),h);
  const b=strip.getContext('2d');
  const font='bold '+bandHeight*c.textSize/100+'px "'+c.font+'", sans-serif';
  b.font=font;
  const text=c.text.trim(), metrics=b.measureText(text), measured=metrics.width;
  // Centre the visible glyphs, including fallback fonts, on the shared strip.
  const baseline=(h+metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
  const seconds=cycleBudget(c.speed);
  const spacing=1.16;
  const natural=Math.floor(strip.width/(measured+bandHeight*spacing));
  const repeats=measured+bandHeight*spacing<=strip.width*.60?2:1;
  const copies=Math.min(8,Math.max(Math.ceil(seconds*60/1024),natural,repeats));
  const frames=Math.ceil(seconds*60/copies),period=Math.round(strip.width/copies);
  // Sample subpixels even when a revolution lasts thirty seconds.
  strip.width=density>1?period*density:Math.max(frames,period*2);
  strip.height=h*density;b.scale(strip.width/period,density);
  const inset=paintBand(b,c,period,h);
  b.font=font;b.fillStyle=c.ink;b.textAlign='center';b.textBaseline='alphabetic';
  b.fillText(text,(period+inset)/2,baseline,Math.max(1,period-inset-6));
  return {strip,copies,frames};
}

export function stripCache(){
  const recent=new Map();
  return async (key,c)=>{
    if(recent.has(key))return recent.get(key);
    const {strip,copies}=paintStrip(c);
    const pending=strip.convertToBlob().then(blob=>blob.arrayBuffer()).then(bytes=>({copies,png:new Uint8Array(bytes)}));
    recent.set(key,pending);
    if(recent.size>4)recent.delete(recent.keys().next().value);
    try{return await pending;}catch(error){
      if(recent.get(key)===pending)recent.delete(key);
      throw error;
    }
  };
}
// Project a seamless text strip onto the far and near walls of a cylinder.
export function createPainter(c,resolution=432,tilt=c.tilt) {
  const {dx,dy,width,height,radius,h}=ringGeometry(c,resolution,true);
  const {strip,copies,frames}=paintStrip(c,radius,h,1);
  const b=strip.getContext('2d');
  const curve=Float64Array.from({length:2*radius},(_,i)=>Math.sqrt(1-((i+.5)/radius-1)**2));
  const columnTop=(rise,x)=>Math.round(height/2-dy+rise*curve[x]-h/2);
  function project(pitch){
    const rise=projectedDepth(c,pitch)*radius;
    return [true,false].map(back=>{
      const w=2*radius,offsets=[],starts=[];
      let first=height,last=0;
      for(let x=0;x<w;x++){
        const theta=Math.acos((x+.5)/radius-1)*(back?-1:1);
        const y=columnTop(back?-rise:rise,x);
        first=Math.min(first,y);last=Math.max(last,y);
        offsets.push(Math.floor((1-theta/(2*Math.PI))*copies*strip.width)%strip.width);
        starts.push(y*w+x);
      }
      for(let x=0;x<w;x++)starts[x]-=first*w;
      return {back,offsets,starts,w,rows:last-first+h,left:width/2-radius+dx,first};
    });
  }
  const walls=project(tilt);
  // No preview buffers in the GIF worker. In the console, batch hundreds
  // of single-column canvas calls into a single draw per wall.
  let layers,previewPitch=tilt;
  function previewLayers(){
    const pixels=new Uint32Array(b.getImageData(0,0,strip.width,h).data.buffer);
    const source=new Uint32Array(pixels.length);
    for(let i=0;i<pixels.length;i++)source[(i%strip.width)*h+Math.floor(i/strip.width)]=pixels[i];
    // Reuse the strip and both image buffers as pitch changes. Only the
    // starting row of each column moves, never its horizontal texture phase.
    return walls.map(wall=>{
      const {back,offsets,w}=wall,rows=c.followPitch?height:wall.rows,first=c.followPitch?0:wall.first;
      const starts=c.followPitch?new Int32Array(w):wall.starts;
      let lastPitch=c.followPitch?undefined:tilt;
      const canvas=new OffscreenCanvas(w,rows),layer=canvas.getContext('2d');
      const image=layer.createImageData(w,rows),dest=new Uint32Array(image.data.buffer);
      return {back,draw(ctx,offset){
        if(lastPitch!==previewPitch){
          const rise=projectedDepth(c,previewPitch)*radius*(back?-1:1);
          dest.fill(0);
          for(let i=0;i<w;i++)starts[i]=columnTop(rise,i)*w+i;
          lastPitch=previewPitch;
        }
        for(let i=0;i<w;i++){
          let from=((offsets[i]+offset)%strip.width)*h,to=starts[i];
          for(let j=0;j<h;j++,to+=w)dest[to]=source[from++];
        }
        layer.putImageData(image,0,0);
        ctx.drawImage(canvas,-radius,first-height/2+dy);
      }};
    });
  }
  return {strip,width,height,period:strip.width,h,walls,project,copies,frames,
    setPitch(angle){if(c.followPitch)previewPitch=angle;},
    draw(ctx,phase,angle,size,pose=c,detail=false){
    const rad=angle*Math.PI/180;
    const offset=Math.floor((c.reverse?1-phase:phase)*strip.width);
    // The silhouette stands in for the Live2D model between the two items.
    layers??=previewLayers();
    if(detail){
      const a=Math.abs(Math.sin(rad)),b=Math.abs(Math.cos(rad)),z=projectedDepth(c,pitchExtent(c));
      const k=Math.min(550/(radius*Math.hypot(b,z*a)+a*h/2),230/(radius*Math.hypot(a,z*b)+b*h/2));
      ctx.save();ctx.translate(600,250);ctx.rotate(rad);ctx.scale(k,k);
      for(const {back,draw} of layers){ctx.globalAlpha=back ? .66 : 1;draw(ctx,offset);}
      ctx.restore();return;
    }
    const {zoom,cx,cy,scale}=previewGeometry(pose,angle,size);
    for(const {back,draw} of layers){
      if(!back){
        ctx.save();ctx.translate(600,250);ctx.scale(scale,scale);
        const shade=ctx.createLinearGradient(0,-94,0,180);
        shade.addColorStop(0,'#69738d');shade.addColorStop(1,'#30394c');ctx.fillStyle=shade;
        ctx.beginPath();ctx.ellipse(0,28,107,125,0,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }
      ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);
      ctx.rotate(rad);ctx.scale(zoom,zoom);
      ctx.globalAlpha=back ? .66 : 1;
      draw(ctx,offset);
      ctx.restore();
    }
    ctx.save();ctx.translate(cx,cy);
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(7,0);
    ctx.moveTo(0,-7);ctx.lineTo(0,7);ctx.stroke();ctx.restore();
  }};
}
