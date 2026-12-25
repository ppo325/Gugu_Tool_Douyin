// Runs on an unattached canvas in the existing console renderer, once per cached texture.
// This function deliberately has no module-scope dependencies so main can serialize it.
export async function paintOrbitAsset({kind='gift',image='',count=1,sender}={}) {
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const ctx=canvas.getContext('2d');
 const rounded=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};
 if(kind==='gift'||kind==='throw'){
  const loadImage=source=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('礼物图片无法解码'));i.src=source;});
  const img=await loadImage(image),style=sender?.style;
  let name='',nameWidth=0,rowWidth=0,rowHeight=0;
  if(style){
   name=style.nameEnabled?String(sender.nickname||'神秘观众'):'';
   ctx.font=`700 ${style.nameSize}px ${style.fontFamily==='system-ui'?'system-ui':`"${style.fontFamily}"`},sans-serif`;
   const maxNameWidth=260;
   while(name&&ctx.measureText(name).width>maxNameWidth){name=Array.from(name).slice(0,-2).join('')+'…';if(name==='…')break;}
   nameWidth=name?Math.min(maxNameWidth,ctx.measureText(name).width)+style.strokeWidth*2:0;
   rowWidth=(style.avatarEnabled?style.avatarSize:0)+(style.avatarEnabled&&name?style.gap:0)+nameWidth;
   rowHeight=Math.max(style.avatarEnabled?style.avatarSize:0,name?style.nameSize+style.strokeWidth*2:0);
   const size=Math.ceil(Math.max(384,2*Math.abs(style.offsetX)+rowWidth+64,408+style.offsetY+rowHeight/2+32));
   canvas.width=canvas.height=size;
  }
  const dimension=canvas.height,centerX=dimension/2;
  const fit=Math.min(300/img.width,300/img.height),giftWidth=img.width*fit,giftHeight=img.height*fit;
  ctx.drawImage(img,centerX-giftWidth/2,168-giftHeight/2,giftWidth,giftHeight);
  const result=()=>({base64:canvas.toDataURL('image/png').split(',')[1],textureSize:dimension,
   giftBounds:{centerX:0,centerY:(dimension/2-168)/dimension,halfWidth:giftWidth/(dimension*2),halfHeight:giftHeight/(dimension*2)}});
  if(kind==='throw')return result();
  const text='×'+String(count);ctx.font='900 58px "Microsoft YaHei",sans-serif';
  const width=Math.min(340,Math.max(112,ctx.measureText(text).width+36)),x=centerX+182-width;
  const gradient=ctx.createLinearGradient(x,284,x,366);gradient.addColorStop(0,'#ffb543');gradient.addColorStop(1,'#e65d13');
  rounded(x,280,width,84,28);ctx.fillStyle='#17131b';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=gradient;ctx.stroke();
  ctx.fillStyle='#fff5dc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x+width/2,324,width-24);
  if(style){
   const rowCenterY=408+style.offsetY,left=centerX+style.offsetX-rowWidth/2;
   if(rowWidth>0){
    rounded(left-12,rowCenterY-rowHeight/2-8,rowWidth+24,rowHeight+16,(rowHeight+16)/2);
    ctx.fillStyle='rgba(13,20,32,.84)';ctx.fill();
    ctx.lineWidth=1.5;ctx.strokeStyle='rgba(200,222,255,.35)';ctx.stroke();
   }
   if(style.avatarEnabled){
    const x=left+style.avatarSize/2,y=rowCenterY,r=style.avatarSize/2;
    let avatar;try{if(sender.avatar)avatar=await loadImage(sender.avatar);}catch{}
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
    ctx.fillStyle='#34445c';ctx.fillRect(x-r,y-r,style.avatarSize,style.avatarSize);
    if(avatar){const scale=Math.max(style.avatarSize/avatar.width,style.avatarSize/avatar.height);ctx.drawImage(avatar,x-avatar.width*scale/2,y-avatar.height*scale/2,avatar.width*scale,avatar.height*scale);}
    else{ctx.fillStyle='#c9d8ee';ctx.beginPath();ctx.arc(x,y-r*.25,r*.3,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(x,y+r*.65,r*.65,r*.55,0,0,Math.PI*2);ctx.fill();}
    ctx.restore();
   }
   if(name){
    const textX=left+(style.avatarEnabled?style.avatarSize+style.gap:0)+style.strokeWidth;
    ctx.font=`700 ${style.nameSize}px ${style.fontFamily==='system-ui'?'system-ui':`"${style.fontFamily}"`},sans-serif`;ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';
    if(style.strokeWidth>0){ctx.lineWidth=style.strokeWidth*2;ctx.strokeStyle=style.strokeColor;ctx.strokeText(name,textX,rowCenterY,260);}
    ctx.fillStyle=style.nameColor;ctx.fillText(name,textX,rowCenterY,260);
   }
  }
  return result();
 }else if(kind==='orbit-hit'){
  ctx.strokeStyle='#ff74c7';ctx.fillStyle='#ff74c7';ctx.lineWidth=12;
  ctx.beginPath();ctx.arc(192,192,60,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(192,60);ctx.lineTo(192,132);ctx.moveTo(192,252);ctx.lineTo(192,324);ctx.moveTo(60,192);ctx.lineTo(132,192);ctx.moveTo(252,192);ctx.lineTo(324,192);ctx.stroke();
  ctx.beginPath();ctx.arc(192,192,14,0,Math.PI*2);ctx.fill();
 }else if(kind==='head'){
  ctx.strokeStyle='#ffb54a';ctx.lineWidth=10;ctx.beginPath();ctx.arc(192,192,80,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(192,40);ctx.lineTo(192,344);ctx.moveTo(40,192);ctx.lineTo(344,192);ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(192,192,15,0,Math.PI*2);ctx.fill();
 }else if(kind==='orbit'){
  ctx.strokeStyle='#54e1ff';ctx.lineWidth=15;ctx.beginPath();ctx.arc(192,192,75,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#54e1ff';ctx.beginPath();ctx.arc(192,192,18,0,Math.PI*2);ctx.fill();
 }
 return canvas.toDataURL('image/png').split(',')[1];
}
