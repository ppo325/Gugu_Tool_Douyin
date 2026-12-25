const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const positive=(value,fallback)=>Number.isFinite(Number(value))&&Number(value)>0?Number(value):fallback;

export function mediaCanvas(value={}) {
  return {width:positive(value.width,1280),height:positive(value.height,720)};
}

// Layouts use normalized centers and sizes; video width is authoritative for legacy data.
export function mediaRect(rule,canvas) {
  const size=mediaCanvas(canvas),value=rule.layout||{};
  const width=positive(value.width,.4)*size.width;
  const ratio=rule.video?.width>0&&rule.video?.height>0?rule.video.width/rule.video.height:width/(positive(value.height,.4)*size.height);
  return {x:(Number.isFinite(value.x)?value.x:.5)*size.width,y:(Number.isFinite(value.y)?value.y:.5)*size.height,width,height:width/ratio};
}

export function setMediaLayout(rule,patch,canvas) {
  const size=mediaCanvas(canvas),rect=mediaRect(rule,size),ratio=rect.width/rect.height;
  let width=rect.width;
  if(patch.width!==undefined)width=positive(patch.width,rect.width/size.width)*size.width;
  else if(patch.height!==undefined)width=positive(patch.height,rect.height/size.height)*size.height*ratio;
  width=Math.min(Math.max(8,width),size.width,size.height*ratio);
  const height=width/ratio;
  // The output crops at the canvas edge. Keep the center reachable while allowing full-size media to pan.
  const x=clamp(Number.isFinite(patch.x)?patch.x:rect.x/size.width,0,1);
  const y=clamp(Number.isFinite(patch.y)?patch.y:rect.y/size.height,0,1);
  return {x,y,width:width/size.width,height:height/size.height};
}

