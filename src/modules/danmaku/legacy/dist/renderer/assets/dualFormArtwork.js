const defs=`<defs>
 <linearGradient id="feather" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#fffef4"/><stop offset=".27" stop-color="#f9f8f4"/><stop offset=".55" stop-color="#dadce4"/><stop offset=".78" stop-color="#fbf4e8"/><stop offset="1" stop-color="#abb2c4"/></linearGradient>
 <linearGradient id="feather-edge" x1="0" x2="1" y2=".4"><stop stop-color="#b0a58f"/><stop offset=".48" stop-color="#fffbeb"/><stop offset="1" stop-color="#e6d1a4"/></linearGradient>
 <linearGradient id="pearl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset=".3" stop-color="#f0e4ca"/><stop offset=".5" stop-color="#fff"/><stop offset=".8" stop-color="#a4abbe"/><stop offset="1" stop-color="#eee8dc"/></linearGradient>
 <linearGradient id="gold" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#6e4f34"/><stop offset=".23" stop-color="#e2c28c"/><stop offset=".39" stop-color="#fff0c3"/><stop offset=".55" stop-color="#aa8052"/><stop offset=".8" stop-color="#ddbe87"/><stop offset="1" stop-color="#57402f"/></linearGradient>
 <linearGradient id="halo-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b2925a"/><stop offset=".25" stop-color="#fff6d3"/><stop offset=".5" stop-color="#e3c78b"/><stop offset=".8" stop-color="#fff3c3"/><stop offset="1" stop-color="#9f7948"/></linearGradient>
 <linearGradient id="membrane" x1=".4" y1="0" x2=".7" y2="1"><stop stop-color="#292733"/><stop offset=".3" stop-color="#1b1b25"/><stop offset=".7" stop-color="#0e1018"/><stop offset="1" stop-color="#181921"/></linearGradient>
 <linearGradient id="membrane-light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5a3b50" stop-opacity=".35"/><stop offset=".45" stop-color="#2b2637" stop-opacity=".3"/><stop offset="1" stop-color="#0e101c" stop-opacity=".05"/></linearGradient>
 <linearGradient id="bone" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#e3a792"/><stop offset=".2" stop-color="#783b48"/><stop offset=".55" stop-color="#21151f"/><stop offset=".8" stop-color="#9e4f5c"/><stop offset="1" stop-color="#3d1d2c"/></linearGradient>
 <linearGradient id="crimson" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e37578"/><stop offset=".2" stop-color="#8a233e"/><stop offset=".5" stop-color="#e44b67"/><stop offset=".8" stop-color="#5b1830"/><stop offset="1" stop-color="#c24b60"/></linearGradient>
 <linearGradient id="crown-metal" x1="0" y1="0" x2="1" y2=".7"><stop stop-color="#46313a"/><stop offset=".25" stop-color="#af8562"/><stop offset=".37" stop-color="#e9bf89"/><stop offset=".47" stop-color="#664747"/><stop offset=".65" stop-color="#ad7d58"/><stop offset=".8" stop-color="#e2b78a"/><stop offset="1" stop-color="#46303a"/></linearGradient>
 <linearGradient id="steel" x1="0" x2="1"><stop stop-color="#1b1520"/><stop offset=".4" stop-color="#734353"/><stop offset=".53" stop-color="#ce8b88"/><stop offset=".65" stop-color="#5a303f"/><stop offset="1" stop-color="#1a141d"/></linearGradient>
 <radialGradient id="ruby"><stop stop-color="#ffc3b5"/><stop offset=".18" stop-color="#fa687f"/><stop offset=".55" stop-color="#bd2449"/><stop offset="1" stop-color="#4e0b24"/></radialGradient>
 <radialGradient id="warm-aura"><stop stop-color="#fff0b8" stop-opacity=".17"/><stop offset=".35" stop-color="#f3d2a3" stop-opacity=".08"/><stop offset="1" stop-color="#edd9bc" stop-opacity="0"/></radialGradient>
 <radialGradient id="red-aura"><stop stop-color="#fd3c65" stop-opacity=".2"/><stop offset=".38" stop-color="#cc153c" stop-opacity=".07"/><stop offset="1" stop-color="#dc294a" stop-opacity="0"/></radialGradient>
 <linearGradient id="rainbow-paint" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="#a89cf6"/><stop offset=".23" stop-color="#d69cd8"/><stop offset=".46" stop-color="#f4bc9c"/><stop offset=".65" stop-color="#cfdbac"/><stop offset=".85" stop-color="#91d6e1"/><stop offset="1" stop-color="#b9a2e4"/></linearGradient>
 <linearGradient id="sweep-gold"><stop stop-color="#fce5ae" stop-opacity="0"/><stop offset=".75" stop-color="#fff0cf" stop-opacity=".7"/><stop offset="1" stop-color="#fff9e7"/></linearGradient>
 <linearGradient id="sweep-red"><stop stop-color="#c6244a" stop-opacity="0"/><stop offset=".75" stop-color="#ec5b7d" stop-opacity=".7"/><stop offset="1" stop-color="#ffcfbf"/></linearGradient>
 
 </defs>`;

function feather(rx,ry,tx,ty,width,index,small=false){
 const dx=tx-rx,dy=ty-ry,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;
 const p=(f,w=0)=>`${(rx+dx*f+nx*w).toFixed(2)},${(ry+dy*f+ny*w).toFixed(2)}`;
 const shape=`M${p(0)} C${p(.32,width*.53)} ${p(.72,width*.75)} ${p(1)} C${p(.78,-width*.48)} ${p(.36,-width*.4)} ${p(0)}Z`;
 let barbs='';for(let n=2;n<(small?5:9);n++){
  const f=n/(small?6:11),w=Math.sin(f*Math.PI)*width*.48;
  barbs+=`<path d="M${p(f-.035)} Q${p(f+.005,w*.5)} ${p(f+.1,w)} M${p(f-.035)} Q${p(f+.005,-w*.35)} ${p(f+.09,-w*.73)}"/>`;
 }
 return `<g class="feather" style="--feather-root:${rx}px ${ry}px;--feather-delay:${-(index%9)*.04}s"><path d="${shape}" fill="url(#feather)" stroke="#c8c5c1" stroke-width=".7"/><g fill="none" stroke="#a1a4b2" stroke-width=".6" opacity=".34">${barbs}</g><path d="M${p(.05)} Q${p(.5,1)} ${p(.97)}" fill="none" stroke="url(#feather-edge)" stroke-width="${small?.75:1.1}"/><path class="pearl-glint" style="--i:${index}" d="M${p(.45,width*.24)} Q${p(.78,width*.27)} ${p(.99)}" fill="none" stroke="#fff9df" stroke-width="1.1"/></g>`;
}
function angelWing(){
 let feathers='';
 const tips=[[-222,-146],[-229,-113],[-223,-78],[-208,-43],[-190,-10],[-166,17],[-138,40],[-108,58],[-78,65]];
 tips.forEach(([x,y],i)=>feathers+=feather(-22-i*2,-17+i*3,x,y,29-i*.65,i));
 for(let row=0;row<3;row++)for(let i=0;i<7-row;i++){
  const bx=-5-i*12-row*5,by=-18-i*6+row*16;
  feathers+=feather(bx,by,bx-49+row*3,by-38+row*8+i*3,18-row*2,10+i+row*4,true);
 }
 return `<g class="wing-scale"><g class="wing-fold"><g class="wing-flap"><path d="M2,14 C-31,34 -82,47 -140,9 C-183,-19 -220,-89 -225,-149 C-149,-123 -57,-109 -12,-28Z" fill="#e0d8ca" opacity=".12"/>${feathers}<path d="M1,5 C-15,-8 -19,-39 -50,-58 C-84,-79 -117,-82 -155,-104" fill="none" stroke="#f6eee0" stroke-width="8" stroke-linecap="round"/><path d="M0,5 C-18,-12 -20,-37 -51,-58 C-84,-79 -117,-82 -155,-104" fill="none" stroke="url(#feather-edge)" stroke-width="2"/><path d="M-13,10 C-17,-2 -18,-24 -32,-36 Q-9,-33 2,-7 Q11,0 -13,10Z" fill="url(#pearl)"/><path d="M-2,1 Q-15,-2 -16,-16" fill="none" stroke="#e5c790" stroke-width="1.5"/><ellipse cx="-5" cy="-3" rx="4" ry="7" fill="#fff8e8" stroke="#b6a98e" stroke-width="1"/></g></g></g>`;
}
function devilWing(){
 const outline='M0,10 C-24,-73 -91,-144 -205,-165 C-172,-118 -181,-76 -236,-46 C-181,-53 -147,-13 -168,32 C-122,-6 -91,23 -87,63 C-56,18 -27,22 0,10Z';
 return `<g class="wing-scale"><g class="wing-fold"><g class="wing-flap">
 <path d="${outline}" fill="url(#membrane)" stroke="#813348" stroke-width="1.6"/>
 <path d="M-5,6Q-89,-115 -205,-165Q-132,-88 -236,-46Q-126,-78 -5,6Z" fill="url(#membrane-light)"/>
 <path d="M-5,6Q-91,-86 -236,-46Q-99,-36 -168,32Q-75,-21 -5,6Z" fill="url(#membrane-light)" opacity=".6"/>
 <path d="M-3,9Q-69,-28 -168,32Q-105,-7 -87,63Q-47,18 -3,9Z" fill="url(#membrane-light)" opacity=".8"/>
 <g fill="none" stroke="url(#bone)" stroke-linecap="round"><path d="M0,10C-24,-73 -91,-144 -205,-165" stroke-width="5"/><path d="M-1,9Q-90,-92 -236,-46" stroke-width="3.2"/><path d="M0,9Q-68,-37 -168,32" stroke-width="2.8"/><path d="M0,10Q-53,-7 -87,63" stroke-width="2.3"/></g>
 <g fill="none" stroke="#a35266" stroke-width=".65" opacity=".32"><path d="M-25,-32Q-83,-81 -163,-83M-69,-78L-94,-110M-101,-77L-132,-111M-134,-73L-171,-104M-38,-10Q-90,-28 -141,-9M-74,-19L-103,-44M-104,-18L-129,-41M-26,7Q-58,2 -95,22M-65,9L-82,-4"/></g>
 <path d="M0,10C-24,-73 -91,-144 -205,-165" class="vein-light" fill="none" stroke="#e78e92" stroke-width="1.25"/>
 <path d="M-2,10Q-90,-92 -236,-46" class="vein-light" style="animation-delay:-2.7s" fill="none" stroke="#c3536b" stroke-width=".9"/>
 <path d="M-205,-165Q-194,-143 -192,-132Q-187,-142 -184,-143Z M-236,-46Q-215,-44 -208,-47Q-219,-38 -221,-36Z M-168,32Q-160,13 -154,10Q-154,24 -150,25Z" fill="url(#bone)" stroke="#a96871" stroke-width=".6"/>
 <path d="M6,12Q-4,-20 -24,-31Q-14,-6 -15,13Q-6,22 6,12Z" fill="url(#steel)" stroke="#905460" stroke-width="1.2"/><path d="m-8,-6 6,10 -6,10 -6,-10Z" fill="url(#ruby)" stroke="#ac775d" stroke-width="1"/>
 </g></g></g>`;
}
const mirrored=(art,type)=>`<g class="${type}-wing wing-left" transform="translate(300 280)">${art}</g><g transform="translate(1100 0) scale(-1 1)"><g class="${type}-wing wing-right" transform="translate(300 280)">${art}</g></g>`;
function stars(type){let out='';for(let i=0;i<19;i++){
 const x=160+(i*173%790),y=110+(i*73%264),size=i%4===0?4:1.5;
 if(type==='angel')out+=i%4===0?`<path class="twinkle" style="--d:${3.2+i%4}s;--delay:-${i*.37}s" d="M${x},${y-size}Q${x},${y} ${x+size},${y}Q${x},${y} ${x},${y+size}Q${x},${y} ${x-size},${y}Q${x},${y} ${x},${y-size}Z" fill="#e9ce9a"/>`:`<circle class="float-mote" style="--d:${4+i%4}s;--delay:-${i*.37}s" cx="${x}" cy="${y}" r="${size*.65}" fill="#ecdfba"/>`;
 else out+=`<path class="infernal-mote" style="--d:${3+i%4}s;--delay:-${i*.37}s" d="m${x},${y} 1,-4 1.6,3 -1,3Z" fill="${i%3===0?'#eab391':'#c4516b'}"/>`;
 }return out;}
const halo=`<g class="halo-decoration"><g class="halo-float"><g class="halo-orbit">
 <ellipse class="ornament-glow" cx="550" cy="169" rx="112" ry="49" fill="url(#warm-aura)"/>
 <ellipse class="ornament-glow" cx="550" cy="171" rx="57" ry="14" fill="none" stroke="#e9c68d" stroke-width="8" opacity=".12"/>
 <ellipse cx="550" cy="175" rx="54" ry="11.5" fill="none" stroke="#b09160" stroke-width="3"/>
 <ellipse cx="550" cy="171.5" rx="54" ry="12.5" fill="none" stroke="url(#halo-gold)" stroke-width="3.5"/>
 <path d="M497,169Q550,146 603,169" fill="none" stroke="#fff8d7" stroke-width="1.2"/>
 <ellipse cx="550" cy="171.5" rx="47" ry="9" fill="none" stroke="#f0d9a3" stroke-width=".6" opacity=".5"/>
 <path class="halo-starlight" d="m513,155 1.5,6 6,1.5 -6,1.5 -1.5,6 -1.5,-6 -6,-1.5 6,-1.5Z" fill="#fff2cd"/>
 <circle cx="595" cy="175" r="1.5" fill="#fff5d3"/>
 </g></g></g>`;
const crown=`<g class="crown-decoration"><g class="crown-float">
 <ellipse class="ornament-glow" cx="550" cy="174" rx="94" ry="68" fill="url(#red-aura)"/>
 <g transform="translate(550 187)">
 <path d="M-40,2Q-67,-16 -58,-54Q-51,-30 -32,-19L-25,2Z M40,2Q67,-16 58,-54Q51,-30 32,-19L25,2Z" fill="url(#steel)" stroke="#8a515b" stroke-width="1.1"/>
 <path d="M-41,2 -46,-34Q-31,-22 -23,-19L-18,-49 0,-23 18,-49 23,-19Q31,-22 46,-34L41,2Z" fill="url(#crown-metal)" stroke="#d2a579" stroke-width="1" stroke-linejoin="round"/>
 <path d="M-35,-3 -38,-22 -23,-12 -17,-32 0,-13 17,-32 23,-12 38,-22 35,-3Z" fill="#302029" stroke="#99705d" stroke-width=".8"/>
 <path d="M-43,0Q0,14 43,0L40,13Q0,27 -40,13Z" fill="url(#crown-metal)" stroke="#b58a68" stroke-width="1"/>
 <path d="M-40,7Q0,20 40,7" fill="none" stroke="#efc99b" stroke-width="1.2"/>
 <path d="m0,-23 11,16 -11,17 -11,-17Z" fill="url(#ruby)" stroke="#dfb181" stroke-width="1.7"/>
 <path d="m0,-20 -7,13 7,-2 7,2Z" fill="#ffc3b5" opacity=".35"/><path d="m0,-9 -8,2 8,13Z" fill="#5e112e" opacity=".65"/>
 <path class="ruby-glow ornament-glow" d="m0,-19 6,12 -6,10 -6,-10Z" fill="#ff8b99" opacity=".4"/>
 <g fill="url(#ruby)" stroke="#d3a373" stroke-width=".7"><ellipse cx="-27" cy="6" rx="3.4" ry="4.2"/><ellipse cx="27" cy="6" rx="3.4" ry="4.2"/></g>
 <path d="M-18,-49 -17,-37M18,-49 17,-37" stroke="#ffe2b1" stroke-width=".9" stroke-linecap="round"/>
 </g></g></g>`;
const trident=`<g class="trident-float"><g transform="translate(866 280) rotate(16)">
 <ellipse class="ornament-glow" cy="-88" rx="76" ry="108" fill="url(#red-aura)"/>
 <path d="M-4,-96H4V123L0,146 -4,123Z" fill="url(#steel)" stroke="#a95a68" stroke-width="1"/>
 <path d="M0,-186 -15,-142 -7,-149 -10,-108 -19,-94 -8,-98 -6,-61 0,-45 6,-61 8,-98 19,-94 10,-108 7,-149 15,-142Z" fill="url(#steel)" stroke="#ce7985" stroke-width="1.3" stroke-linejoin="miter"/>
 <path d="M-6,-77Q-47,-74 -50,-116L-61,-151 -39,-135 -40,-123 -32,-129 -30,-114Q-29,-97 -6,-101Z M6,-77Q47,-74 50,-116L61,-151 39,-135 40,-123 32,-129 30,-114Q29,-97 6,-101Z" fill="url(#steel)" stroke="#ac5869" stroke-width="1.5"/>
 <path d="M-6,-83Q-39,-82 -44,-116L-54,-141M6,-83Q39,-82 44,-116L54,-141M0,-177V-100" fill="none" stroke="#f0a095" stroke-width="1.2"/>
 <path d="M-7,-73 -31,-64 -20,-61 -27,-49 -7,-57 0,-44 7,-57 27,-49 20,-61 31,-64 7,-73Z" fill="url(#crown-metal)" stroke="#cb8f74" stroke-width="1"/>
 <path d="m0,-88 11,17 -11,20 -11,-20Z" fill="url(#ruby)" stroke="#e9ac83" stroke-width="1.4"/>
 <path class="ruby-glow ornament-glow" d="m0,-84 5,13 -5,13 -5,-13Z" fill="#ff9b9f"/>
 <path d="M0,-178 -5,-145 -3,-103M-48,-119Q-44,-91 -13,-88M48,-119Q44,-91 13,-88M0,-48V38" fill="none" stroke="#ed425f" stroke-width="1.2"/>
 <g fill="url(#crown-metal)" stroke="#c28a78" stroke-width=".6"><path d="M-6,-38H6V-32H-6Z M-6,50H6V56H-6Z M-6,88H6V94H-6Z"/></g>
 <path d="M-3,60 3,64 -3,69 3,74 -3,79 3,84" fill="none" stroke="#aa6f77" stroke-width="1.6"/>
 <path d="M-4,111 -13,121 -5,118 0,146 5,118 13,121 4,111Z" fill="url(#steel)" stroke="#c77c86" stroke-width=".8"/>
 <g class="trident-sparks ornament-glow" fill="#ff9c8d"><path d="m-27,-154 2,-7 2,6 -2,4Z"/><path d="m39,-84 2,-6 2,5 -2,4Z"/><circle cx="12" cy="-164" r="1.4"/></g>
 </g></g>`;

function cornerOrnaments(form){
 let a='';for(const [x,y,sx,sy] of [[300,218,1,1],[800,218,-1,1],[300,346,1,-1],[800,346,-1,-1]]){
 a+=`<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${form==='angel'?`<path d="M6,34Q-6,8 21,7Q39,7 42,-3Q21,2 14,17Q9,26 19,30Q31,33 34,19Q28,12 23,19Q22,24 27,24" fill="none" stroke="url(#halo-gold)" stroke-width="1.5"/><path d="M5,39Q15,33 18,40Q12,47 5,39Z" fill="url(#pearl)"/>`:`<path d="M6,39Q-9,12 10,-5Q22,-13 37,-6Q15,-3 17,11Q5,19 6,39Z" fill="url(#steel)" stroke="#a75063" stroke-width=".8"/><path d="M4,26Q3,8 20,4" fill="none" stroke="#e28b93" stroke-width="1"/>`}</g>`;
 }return a;
}
function border(form){return form==='angel'?`
 <rect class="ornament-glow" x="298" y="216" width="504" height="132" rx="26" fill="none" stroke="var(--angel-tint,#eee4c6)" stroke-width="5" opacity=".09"/>
 <rect x="300" y="218" width="500" height="128" rx="24" fill="none" stroke="url(#pearl)" stroke-width="2.8"/>
 <rect x="305" y="223" width="490" height="118" rx="19" fill="none" stroke="var(--angel-tint,#e7d4b0)" stroke-width=".65" opacity=".55"/>
 <rect class="frame-shimmer" x="300" y="218" width="500" height="128" rx="24" fill="none" stroke="var(--angel-tint,#fff8dd)" stroke-width="1.5"/>
 ${cornerOrnaments(form)}<path d="m550,340 7,7 -7,9 -7,-9Z" fill="url(#halo-gold)" stroke="#efdaac" stroke-width=".7"/><path d="M540,348Q525,355 512,348M560,348Q575,355 588,348" fill="none" stroke="#cdb58b" stroke-width="1"/>`:`
 <rect class="ornament-glow" x="297" y="215" width="506" height="134" rx="27" fill="none" stroke="var(--devil-tint,#9f2946)" stroke-width="6" opacity=".16"/>
 <rect x="300" y="218" width="500" height="128" rx="24" fill="none" stroke="url(#crimson)" stroke-width="3"/>
 <rect x="305" y="223" width="490" height="118" rx="19" fill="none" stroke="var(--devil-tint,#924052)" stroke-width=".65" opacity=".6"/>
 <rect class="infernal-line" x="300" y="218" width="500" height="128" rx="24" fill="none" stroke="var(--devil-tint,#f8a4a0)" stroke-width="1.4"/>
 ${cornerOrnaments(form)}<path d="m550,339 7,9 -7,10 -7,-10Z" fill="url(#ruby)" stroke="#c48d6c" stroke-width="1"/><path d="M540,348Q524,363 511,352M560,348Q576,363 589,352" fill="none" stroke="#90545b" stroke-width="1.2"/>`;}

// SVG paint servers are shared between the frame and its ornaments.
// Generate the optional tints once, preserving every original stop when unset.
const accentStops = defs.replace(/<(?:linear|radial)Gradient id="(pearl|gold|halo-gold|feather-edge|warm-aura|sweep-gold|bone|crimson|steel|ruby|red-aura|sweep-red)"[^>]*>[\s\S]*?<\/(?:linear|radial)Gradient>/g,(gradient,id)=>{
 const form=['pearl','gold','halo-gold','feather-edge','warm-aura','sweep-gold'].includes(id)?'angel':'devil';
 return gradient.replace(/stop-color="(#[a-f0-9]{3,6})"/gi,(_,hex)=>{
  const raw=hex.length===4?hex.slice(1).split('').map(c=>c+c).join(''):hex.slice(1);
  const lum=[.25,.6,.15].reduce((v,k,n)=>v+k*parseInt(raw.slice(n*2,n*2+2),16)/255,0);
  const mix=Math.round((lum-.55)*(lum>.55?105:135));
  const neutral=mix>0?'white':'black';
  const paint='color-mix(in srgb,var(--'+form+'-tint) '+(100-Math.abs(mix))+'%,'+neutral+')';
  return 'stop-color="'+hex+'" style="--paint:'+paint+';stop-color:var(--paint,'+hex+')"';
 });
});
export function createDualFormArtwork(){
 const wings=accentStops+`<g id="angel-decor" class="form-art active">${mirrored(angelWing(),'angel')}${halo}<g class="ornament-glow">${stars('angel')}</g></g><g id="devil-decor" class="form-art">${mirrored(devilWing(),'devil')}${crown}${trident}<g class="ornament-glow">${stars('devil')}</g></g>`;
 return `<svg class="decor-svg" viewBox="0 0 1100 500" role="img" aria-label="分层白羽天使双翼与黑红恶魔膜翼、光环、王冠及三叉戟">${wings}</svg>
 <svg id="frame-svg" class="dual-frame-svg" viewBox="0 0 1100 500" aria-hidden="true"><g id="angel-frame" class="form-art active">${border('angel')}</g><g id="devil-frame" class="form-art">${border('devil')}</g><g id="transition-fx" class="transition-fx"><ellipse id="burst-ring" cx="550" cy="282" rx="32" ry="36" fill="none" stroke="#ffe9b9" stroke-width="2"/><g id="sweep-left"><path d="M550,215Q450,232 303,215L303,224Q450,240 550,224Z" fill="url(#sweep-gold)"/><path d="M550,343Q450,328 303,343L303,352Q450,338 550,352Z" fill="url(#sweep-gold)"/></g><g id="sweep-right" transform="translate(1100 0) scale(-1 1)"><path d="M550,215Q450,232 303,215L303,224Q450,240 550,224Z" fill="url(#sweep-gold)"/><path d="M550,343Q450,328 303,343L303,352Q450,338 550,352Z" fill="url(#sweep-gold)"/></g></g></svg>`;
}
