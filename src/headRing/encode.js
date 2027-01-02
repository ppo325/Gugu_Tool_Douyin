import {loadStickers} from './catTreat.js';
import {ringGif} from './gif.js';
import {ringGeometry,pitchAngles,minimumResolution,maximumResolution,decodedBudget} from './config.js';
import {createPainter} from './draw.js';

import {ringThemes} from './themes.js';

function paletteFor(c){
  const rgb=value=>value.slice(1).match(/../g).map(channel=>parseInt(channel,16));
  const band=rgb(c.band),ink=rgb(c.ink),palette=[[0,0,0]];
  const mix=(a,b,t)=>a.map((v,k)=>Math.round(v+(b[k]-v)*t));
  for(let i=0;i<=6;i++)palette.push(mix(band,ink,i/6));
  const {edge,accent,detail}=ringThemes[c.theme];
  const extras=[edge,accent,detail,'#ffffff'].map(rgb);
  palette.push(...extras,mix(band,extras[0],.25),mix(band,extras[2],.45),mix(band,extras[3],.13),mix(band,[0,0,0],.09));
  if(c.theme==='slSmile'){
    // Preserve the ink outlines, cream label, skin tones and lime garnish in GIF mode.
    palette.push(...['#19182d','#343341','#584b94','#7155bd','#8f83ef','#a4a6f7','#c9c1fb','#dddafa',
      '#ffe6dc','#c4f2ff','#9ad4ff','#99af3f','#e4aa60','#bb85ed','#2d2664','#fffdf2'].map(rgb));
  }
  return palette;
}
function closest(palette,p,i){
  let best=Infinity,index=1;
  for(let j=1;j<palette.length;j++){
    const color=palette[j];
    const d=(p[i]-color[0])**2+(p[i+1]-color[1])**2+(p[i+2]-color[2])**2;
    if(d<best){best=d;index=j;if(!d)break;}
  }
  return index;
}

function encode(c,resolution){
  const box=ringGeometry(c,resolution);
  if(box.pinSize>1||Math.max(box.width,box.height)>2048)return 'offsetLimit';
  const colors=paletteFor(c);
  const {strip,inside,period,h,width:baseWidth,height:baseHeight,walls,project,copies,frames:budgetFrames}=createPainter({...c,x:0,lift:0},resolution);
  // Use actual decoded canvas cost, not a second limit based on uncropped
  // source bounds. Spare playback frames are spent before any detail.
  const angles=pitchAngles(c,copies),count=angles.length;
  const capacity=Math.floor(decodedBudget/(box.width*box.height*count));
  // VTS accepts 1024 frames per item. Pitch clips share that limit.
  const required=Math.min(Math.floor(1024/count),Math.ceil(c.speed*60/copies));
  let frames=c.followPitch?required:Math.min(budgetFrames,capacity);
  if(capacity<required)return 'offsetLimit';
  const clips=angles.map(a=>a===c.tilt?walls:project(a));
  const left=(box.width-baseWidth)/2+box.dx,top=(box.height-baseHeight)/2-box.dy;
  const origins=[];
  // Index each distinct texture once, reusing it for all poses and frames.
  function indexStrip(canvas){
    const pixels=canvas.getContext('2d').getImageData(0,0,period,h).data;
    const source=new Uint8Array(period*h);
    for(let x=0;x<period;x++)for(let y=0;y<h;y++){
      const i=(y*period+x)*4;
      if(pixels[i+3]>=115)source[x*h+y]=closest(colors,pixels,i);
    }
    return source;
  }
  const outside=indexStrip(strip),rear=inside?indexStrip(inside):outside;
  let fps=frames*copies/c.speed;
  // Transparent regions around motifs can move. Only retain unchanged pixels
  // between frames when the entire source strip is opaque.

  function wall(far){
    const source=far?rear:outside,keep=!source.includes(0);
    const gif=ringGif(box,far&&!inside?colors.map(rgb=>rgb.map(v=>Math.round(v*.66))):colors,fps);
    for(const clip of clips){
      const {w:stride,rows,offsets,starts,left:x0,first}=clip[far?0:1];
      const indices=new Uint8Array(stride*rows);
      const ox=left+x0,oy=top+first;
      let last=0;
      for(let frame=0;frame<frames;frame++){
        const shift=Math.floor(period*frame/frames),offset=c.reverse?period-shift:shift;
        for(let x=0;x<stride;x++){
          let from=((offsets[x]+offset)%period)*h,to=starts[x];
          if(keep&&frame){
            let before=((offsets[x]+last)%period)*h;
            for(let y=0;y<h;y++,to+=stride){
              const value=source[from++];
              indices[to]=value===source[before++]?0:value;
            }
          }else{
            for(let y=0;y<h;y++,to+=stride)indices[to]=source[from++];
          }
        }
        last=offset;
        const length=gif.frame(indices,ox,oy,stride,rows,keep&&(count===1||frame<frames-1));
        if((frames>required&&gif.origins.length===12&&length*frames*count/12>5400000)||length>=4900000)return null;
      }
    }
    origins.push(gif.origins);
    return gif.finish();
  }
  let front=wall(false),back=front&&wall(true);
  // The speed editing cache reserves up to 120 fps. Spend that reserve before
  // sacrificing spatial detail. Rebuild both layers with identical timing.
  if(!back&&frames>required){
    frames=required;
    fps=frames*copies/c.speed;
    origins.length=0;
    front=wall(false);back=front&&wall(true);
  }
  if(!back)return null;
  return {front,back,fps,frames:frames*count,copies,origins,trimmed:frames<budgetFrames,width:box.width,height:box.height,resolution};
}

self.onmessage=async({data:c})=>{
  try{
    if(c.theme==='slSmile')await loadStickers();
    const floor=minimumResolution(c.size);
    const ceiling=maximumResolution(c.size);
    const tiers=[400,368,336,304,280,256,240,224,208,192,168,144,128,112,96,80,64,56,48,40,32,24,18,14,10];
    for(const width of [ceiling,...tiers.filter(n=>n<ceiling&&n>floor),floor]){
      const result=encode(c,width);
      if(result==='offsetLimit')continue;
      if(result){self.postMessage({...result,limited:width<ceiling},[result.front.buffer,result.back.buffer]);return;}
    }
    throw Error('动画超过 VTS 的图片限制，请缩短内容或减小环宽');
  }catch(error){self.postMessage({error:error.message});}
};
