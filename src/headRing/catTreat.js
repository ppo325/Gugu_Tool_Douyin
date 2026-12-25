import {stickerSheet} from './catArtwork.js';

// Decode the two cropped stickers once per renderer/encoder, never per frame.
let sheet,loading;
export function loadStickers(){
  if(!stickerSheet)return;
  return loading??=createImageBitmap(new Blob([Uint8Array.fromBase64(stickerSheet)],{type:'image/webp'}))
    .then(bitmap=>{sheet=bitmap});
}
const edge='#2d2664', milk='#fffdf2', lime='#ddf78e';
function gradient(g,stops){
  const fill=g.createLinearGradient(0,0,0,100);
  for(const [position,color] of stops)fill.addColorStop(position,color);
  return fill;
}
const foil=g=>gradient(g,[[0,'#bab3ff'],[.12,'#8270ef'],[.5,'#6556d7'],[.83,'#5740c1'],[1,'#353395']]);

export function treatTile(g,c){
  g.fillStyle=foil(g);g.fillRect(0,0,380,100);
  g.fillStyle=c.band;g.beginPath();g.roundRect(72,8,330,84,36);g.fill();
  if(sheet)g.drawImage(sheet,0,0,298,338,4,0,88,100);
}
export function treatCopies(circumference,textWidth){
  // Leave the cup, the fish label and both seals at their natural aspect ratio.
  // Longer messages get a wider packet instead of squeezing the stickers.
  const body=Math.max(9.98,6.64+textWidth*.84);
  return Math.max(1,Math.min(6,Math.floor(circumference/9.96+.02),Math.round(circumference/body)));
}

export function paintTreat(g,c,period,height,back){
  // 100 art units for the body, plus transparent headroom for the straw.
  const scale=Math.min(height/216,period/996),w=period/scale,end=w-1000;
  g.save();g.translate(0,height/2);g.scale(scale,scale);g.translate(0,-50);
  g.lineJoin='round';g.lineCap='round';g.imageSmoothingQuality='high';
  function path(p,f,s,width=1){
    const a=new Path2D(p);
    if(f){g.fillStyle=f;g.fill(a)}
    if(s){g.strokeStyle=s;g.lineWidth=width;g.stroke(a)}
    return a;
  }
  function dot(x,y,r,f,ry=r){
    g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);g.fillStyle=f;g.fill();
  }
  function at(x,y,t,k,paint){
    g.save();g.translate(x,y);g.rotate(t);g.scale(k,k);paint();g.restore();
  }
  function sparkle(x,y,k,f){
    at(x,y,0,k,()=>path('M0 -11 Q1 -1 9 0 Q1 1 0 11 Q-1 1 -9 0 Q-1 -1 0 -11',f));
  }
  function paw(x,y,k,t,color){
    at(x,y,t,k,()=>{
      path('M-10 8 Q-12 3 -6 -1 Q0 -10 6 -1 Q12 3 10 8 Q8 11 3 9 Q0 7 -3 9 Q-8 11 -10 8',color);
      for(const i of [-1.5,-.5,.5,1.5])dot(i*7,-12+i*i*2.9,3.1,color,4.2);
    });
  }
  function fish(x,y,k,t,f){
    at(x,y,t,k,()=>{path('M-23 0 Q-9 -19 13 -4 L23 -12 L22 12 L13 4 Q-9 19 -23 0',f);dot(-13,-1,2,edge)});
  }
  function grapes(x,y){
    at(x,y,-.22,1,()=>{
      path('M1 -5Q-2 -22 18 -22Q15 -5 1 -5',lime,edge,1.5);
      for(const [a,b] of [[0,13],[6,1],[-7,2]]){dot(a,b,9,edge);dot(a,b,7.5,'#aa87ee');dot(a-2,b-3,2,milk)}
    });
  }
  function lettering(text,x,y,size,font,color,maxWidth,shadow=false){
    if(!text)return;
    g.save();g.font='bold '+size+'px "'+font+'",sans-serif';g.textAlign='center';
    const m=g.measureText(text),baseline=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
    if(shadow){
      g.strokeStyle='#d6bafa';g.lineWidth=3;g.strokeText(text,x,baseline+2,maxWidth);
      g.strokeStyle=color;g.lineWidth=1.1;g.strokeText(text,x,baseline,maxWidth);
    }
    g.fillStyle=color;g.fillText(text,x,baseline,maxWidth);g.restore();
  }
  let outer='M3 3 L49 3 L65 0 H'+(w-65)+' L'+(w-49)+' 3 H'+(w-3);
  for(let y=3;y<96;y+=6)outer+=' L'+(w-(y===21?18:10))+' '+(y+3)+' L'+(w-3)+' '+(y+6);
  outer+=' L'+(w-48)+' 97 L'+(w-65)+' 100 H65 L49 97 H3 ';
  for(let y=99;y>5;y-=6)outer+='L'+(y===27?18:10)+' '+(y-3)+' L3 '+(y-6)+' ';
  const boundary=path(outer+'Z',foil(g),edge,3.5);
  g.save();g.clip(boundary);
  if(back){
    g.fillStyle=gradient(g,[[0,'#9286e3'],[.1,'#beb7fa'],[.5,'#ccc5ff'],[.9,'#b2a3ee'],[1,'#796bc7']]);
    g.fillRect(0,0,w,100);
    const n=Math.max(1,Math.round((w-100)/150));
    for(let j=0;j<n;j++){
      const x=60+j*(w-115)/n;
      paw(x+10,48,.88,-.25,'#9a8ce0');fish(x+80,51,.77,.14,'#ece8ff');
      sparkle(x+45,29,.58,'white');sparkle(x+120,74,.64,'#ece7ff');
    }
  }else{
    for(let x=52;x<w-50;x+=18){dot(x,14,1.35,'#ccc9ff');dot(x,86,1.35,'#c6bdff')}
    g.save();g.translate(180,0);g.scale((w-360)/640,1);g.translate(-180,0);
    path('M180 1 Q257 50 324 14 T486 8 Q566 27 630 14 T811 22 L854 98 Q778 65 673 89 T492 90 Q403 80 317 92 T175 87 Z','#aea1fa');
    path('M186 5 C246 51 258 2 342 10 S503 3 610 10 S744 19 804 9 L846 93 C737 70 761 95 625 90 S463 94 351 89 S254 114 166 90Z',c.band,edge,2.5);
    path('M216 18Q222 16 259 23 M263 84Q307 80 332 82 M628 82Q651 82 669 83',null,'#ddbbed',2.5);
    g.restore();
    paw(104,47,1.2,-.38,milk);sparkle(138,27,.83,lime);sparkle(77,70,.55,'#bbedff');dot(147,72,4,'#dcbaff');
    grapes(end+875,56);sparkle(end+904,25,.76,lime);sparkle(end+846,28,.65,'white');fish(end+920,63,.72,-.43,milk);
    at(end+698,49,-.09,1,()=>{
      path('M-56 0Q-48 -25 -13 -25Q11 -25 26 -9L48 -21Q53 -22 53 -15L49 0L53 15Q53 22 48 21L26 9Q11 25 -13 25Q-48 25 -56 0',lime,edge,2.8);
      dot(-42,-1,2.7,edge);lettering('猫条',-6,0,24,'Microsoft YaHei UI',edge,52);
    });
    lettering(c.text.trim(),w/2-43,49,c.textSize*.91,c.font,c.ink,w-664,true);
    sparkle(end+630,25,.62,'#8f6ce5');sparkle(274,72,.6,'#8575e5');
  }
  for(const flip of [false,true]){
    g.save();if(flip){g.translate(w,0);g.scale(-1,1)}
    for(let x=12;x<=47;x+=6){path('M'+x+' 5v90',null,'#392d8866',2.7);path('M'+(x+2)+' 5v90',null,'#fff6',1.5)}
    path('M49 3V97',null,'#382e82',3);path('M51 4V95',null,'#f1eeff',2);path('M57 22L67 16L67 28Z',milk);g.restore();
  }
  path('M58 6 H'+(w-58)+' M58 94 H'+(w-58),null,'#fff9',2);
  g.fillStyle=gradient(g,[[0,'#fff0'],[.05,'#ffffff42'],[.22,'#fff0'],[.65,'#fff0'],[1,'#21176128']]);
  g.fillRect(0,0,w,100);g.restore();
  if(!back){
    if(sheet){
      g.drawImage(sheet,0,0,298,338,143,-54,149,169);
      g.drawImage(sheet,298,0,141,172,end+745,-8,102,124);
    }else{
      grapes(215,50);paw(end+790,52,2.5,.1,edge);
    }
    sparkle(149,9,1,lime);sparkle(277,-6,.94,'#fff');sparkle(end+844,91,.72,lime);
  }
  g.restore();
}
