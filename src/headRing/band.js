import {ringThemes,bandRatio} from './themes.js';

// One repeating strip is used by the picker, live preview and both VTS layers.
// All motif dimensions below are in percentages of the band height.
export function paintBand(b,c,width,h){
  const total=h;
  h/=bandRatio(c.theme);
  const {edge,accent,detail}=ringThemes[c.theme],w=width*100/h;
  const white='#ffffff';
  b.save();b.translate(0,(total-h)/2);b.scale(h/100,h/100);
  function rect(color,x,y,rw,rh){b.fillStyle=color;b.fillRect(x,y,rw,rh);}
  function circle(color,x,y,r){b.fillStyle=color;b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.fill();}
  function shape(color,path){b.fillStyle=color;b.fill(new Path2D(path));}
  function stroke(color,weight,path){b.strokeStyle=color;b.lineWidth=weight;b.stroke(new Path2D(path));}
  function star(color,x,y,r){
    b.save();b.translate(x,y);b.scale(r/10,r/10);
    shape(color,'M0 -10 Q1 -1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1 -1 0 -10');b.restore();
  }
  function repeat(step,fn){
    const n=Math.max(1,Math.round(w/step));
    for(let i=0;i<n;i++)fn(w*(i+.5)/n);
  }
  const rails=(color,t,margin=0)=>{rect(color,0,margin,w,t);rect(color,0,100-margin-t,w,t);};
  const wash=(opacity,fn)=>{b.save();b.globalAlpha=opacity;fn();b.restore();};
  rect(c.band,0,0,w,100);
  const sheen=b.createLinearGradient(0,0,0,100);
  sheen.addColorStop(0,'#ffffff2c');sheen.addColorStop(.4,'#ffffff00');sheen.addColorStop(1,'#00000017');
  rect(sheen,0,0,w,100);
  switch(c.theme){
    case 'tier':
      rails(edge,3);
      rect(accent,6,18,6,64);
      for(let j=0;j<3;j++)rect([edge,accent,detail][j],27+16*j,61-13*j,11,14+13*j);
      break;

    case 'christmas':{
      // Velvet ribbon, fine gold trim and hanging ornaments. The transparent
      // margins keep the tree topper and baubles outside the lettering.
      rails(edge,8);rails(accent,2.4,7);
      repeat(30,x=>{
        for(const y of [4,96])rect(accent,x-4,y-1,8,2);
      });
      const count=Math.max(1,Math.round((w-100)/102));
      for(let n=0;n<count;n++){
        const x=100+(w-100)*(n+.5)/count;
        rect(accent,x-1,99,2,7);
        circle(accent,x,111,7);circle(n%2?detail:edge,x,111,5.7);circle(white,x-2,109,1.8);
        star(accent,x,4,5);
      }
      rect(accent,44,68,10,21);
      for(const [y,r] of [[29,38],[10,30],[-7,22]]){
        b.save();b.translate(49,y);b.scale(r/36,1);
        shape('#072f2b','M0 -3L39 45Q0 56 -39 45Z');
        shape(detail,'M0 -1L36 43Q0 52 -36 43Z');
        shape('#11815b','M0 1L36 43Q16 48 0 47Z');
        shape(white,'M-36 42Q-11 45 0 38Q15 44 36 42L36 45Q14 50 0 45Q-17 51 -36 45Z');
        b.restore();
      }
      for(const [x,y] of [[36,58],[65,62],[51,45],[43,30],[58,25]]){
        circle(accent,x,y,4.8);circle(edge,x,y,3.6);circle(white,x-1,y-1,1.1);
      }
      shape(accent,'M49 -23L54 -12L66 -11L57 -3L59 9L49 3L39 9L41 -3L32 -11L44 -12Z');
      star(white,49,-7,6);star(accent,16,24,7);star(white,84,41,6);
      break;
    }
    case 'whiteFox':
      // Draw the ear tips outside the band on transparent pixels.
      rails(edge,5);rails(white,2,5);
      repeat(34,x=>rect(detail,x-7,86,14,2));
      for(const flip of [false,true]){
        b.save();if(flip){b.translate(100,0);b.scale(-1,1);}
        shape(edge,'M4 15 Q3 -11 8 -37 Q10 -41 14 -38 Q38 -22 47 6 L44 21 Z');
        shape(white,'M10 8 L13 -28 Q31 -14 40 9 Z');
        shape(accent,'M15 7 L17 -16 L32 5 Z');
        b.restore();
      }
      shape(edge,'M5 3 L32 6 Q50 0 68 6 L95 3 L85 38 L98 47 L84 51 L89 59 L52 86 Q50 88 48 86 L11 59 L16 51 L2 47 L15 38 Z');
      shape(white,'M12 9 L30 15 Q50 7 70 15 L88 9 L76 39 L86 45 L73 47 L80 56 L50 79 L20 56 L27 47 L14 45 L24 39 Z');
      stroke(edge,5,'M24 39 Q33 50 41 43 M59 43 Q67 50 76 39');
      shape(edge,'M43 57 Q50 54 57 57 Q50 68 43 57');
      star(edge,50,26,9);star(edge,100,60,7);
      break;
    case 'frostGlass':
      wash(.42,()=>repeat(187,x=>{
        b.save();b.translate(x,0);shape(white,'M-55 0 H4 L-64 100 H-84 Z M10 0 H45 L-40 100 H-56 Z');
        shape(detail,'M52 0 L98 76 L16 100 Z');b.restore();
      }));
      rails(edge,4);rails(white,3,5);
      star(edge,45,51,39);star(white,45,51,28);star(white,78,25,15);star(edge,74,74,10);
      break;
    case 'sakura':
      rails(edge,4);
      repeat(114,x=>{circle(white,x,12,6);circle(white,x+13,18,3);circle(edge,x+33,88,5);});
      stroke(detail,5,'M32 60 Q48 46 51 21 Q68 32 68 62');
      shape(detail,'M50 22 Q24 8 17 29 Q36 37 50 22');
      circle(accent,33,62,19);circle(accent,68,64,17);
      circle(white,27,56,5);circle(white,63,58,4);
      break;
    case 'cyber':{
      const beam=b.createLinearGradient(0,0,w,0);
      [detail,edge,accent,edge,detail].forEach((color,i)=>beam.addColorStop(i/4,color));
      rails(beam,6);
      repeat(115,x=>{rect(detail,x-14,9,28,3);rect(accent,x+17,88,17,3);});
      for(const color of [detail,edge,accent]){
        shape(color,'M12 73 L34 27 H47 L25 73 Z');b.translate(21,0);
      }
      break;
    }
    case 'jade':
      wash(.22,()=>repeat(91,x=>{b.save();b.translate(x,0);shape(detail,'M-8 0 H4 L-25 100 H-37 Z M12 0 H15 L-14 100 H-17 Z');b.restore();}));
      rails(edge,4);rails(accent,2,7);
      stroke(detail,4,'M14 82 Q42 42 87 28');
      shape(accent,'M26 65 Q21 32 53 16 Q53 46 26 65 M45 50 Q75 45 87 67 Q62 72 45 50');
      shape(detail,'M34 61 Q55 59 63 82 Q38 78 34 61');
      break;
    case 'amber':
      rails(edge,3);
      repeat(29,x=>{for(const y of [10,90]){circle(edge,x,y,6);circle(accent,x,y,4);circle(detail,x-1,y-1,2);}});
      shape(edge,'M50 17 L84 50 L50 83 L16 50 Z');
      star(accent,50,50,38);star(detail,50,50,23);
      break;
    case 'lunar':
      rails(edge,3);
      wash(.2,()=>repeat(260,x=>{circle(edge,x,97,39);circle(edge,x+50,3,22);}));
      repeat(147,x=>{star(detail,x,12,10);circle(white,x+14,19,2);star(accent,x+36,88,8);circle(detail,x+13,89,3);});
      shape(accent,'M63 18 A34 34 0 1 0 80 69 A29 29 0 0 1 63 18');
      star(white,69,40,17);star(detail,84,24,8);
      break;
    case 'ink':
      rails(edge,2,6);
      wash(.22,()=>repeat(230,x=>{b.save();b.translate(x,0);shape(edge,'M-111 94 L-43 54 L-55 68 L-11 47 L67 94 Z');b.restore();}));
      b.translate(50,50);b.rotate(.09);rect(accent,-31,-31,62,62);
      stroke('#ffe7cc',4,'M-23 -23 H23 V23 H-23 Z M-10 -14 V14 M-17 -6 H-3 M-17 7 H-3 M4 17 V-13 H15 V8 H9');
      break;
    case 'tide':
      rails(edge,3);
      for(const y of [11,87]){
        const n=Math.max(1,Math.round(w/150)),step=w/n;
        for(let i=0;i<n;i++){
          b.beginPath();b.moveTo(i*step,y);
          b.bezierCurveTo((i+.3)*step,y-18,(i+.7)*step,y+18,(i+1)*step,y);
          b.strokeStyle=y===11?edge:accent;b.lineWidth=4;b.stroke();
        }
      }
      for(const [j,v] of [12,32,55,40,22,10].entries())rect(j===2?white:detail,16+j*12,50-v/2,7,v);
      break;
    case 'mono':
      rails(edge,2);
      repeat(27,x=>{for(const y of [6,86]){b.beginPath();b.roundRect(x-8,y,16,8,2);b.fillStyle=accent;b.fill();}});
      rect(edge,5,18,2,64);rect(edge,91,18,2,64);
      circle(accent,47,50,27);circle(c.band,47,50,6);
      for(let j=0;j<5;j++)circle(c.band,47+16*Math.sin(j*1.257),50-16*Math.cos(j*1.257),6);
      rect(detail,47,73,35,4);
      break;
  }
  b.restore();
  return h;
}
