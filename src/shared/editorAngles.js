export const validEditorId = id => typeof id === 'string' && /^[\w:-]{1,130}$/.test(id) && !['__proto__','constructor','prototype'].includes(id);
export function normalizeEditorAngles(value) {
  return Object.fromEntries(Object.entries(value && typeof value === 'object' && !Array.isArray(value) ? value : {}).filter(([id,angle])=>validEditorId(id)&&typeof angle==='number'&&Number.isFinite(angle)).map(([id,angle])=>[id,Math.max(-180,Math.min(180,angle))]));
}
export function rotateTargetPoints(points, angle, width, height) {
  if(!points.length||!angle)return points;
  const center=points.reduce((sum,p)=>({x:sum.x+p.x*width/points.length,y:sum.y+p.y*height/points.length}),{x:0,y:0});
  const radians=angle*Math.PI/180,c=Math.cos(radians),s=Math.sin(radians);
  return points.map(p=>{const x=p.x*width-center.x,y=p.y*height-center.y;return {x:(center.x+x*c-y*s)/width,y:(center.y+x*s+y*c)/height};});
}
export function rotationBox(rect,angle){
  const a=angle*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  return {...rect,width:rect.width*c+rect.height*s,height:rect.width*s+rect.height*c};
}
export function moveRotatedTargetPoint(points,index,point,angle,width,height){
  if(points.length<3||!points[index])return points;
  const r=angle*Math.PI/180,c=Math.cos(r),s=Math.sin(r),n=points.length;
  const sum=points.reduce((v,p,i)=>i===index?v:{x:v.x+p.x*width,y:v.y+p.y*height},{x:0,y:0});
  // The centroid moves with the edited vertex. Invert that motion as well as R.
  const a=c+(1-c)/n,b=-s*(1-1/n),d=-b,det=a*a-b*d;
  const x=point.x*width-((1-c)*sum.x+s*sum.y)/n,y=point.y*height-(-s*sum.x+(1-c)*sum.y)/n;
  return points.map((p,i)=>i===index?{x:(a*x-b*y)/det/width,y:(-d*x+a*y)/det/height}:p);
}
export function resizeRotatedBox(rect,angle,dx,dy){
  const box=rotationBox(rect,angle),ratio=box.width/box.height;
  const factor=Math.max(8/rect.width,(box.width+(dx+dy/ratio)/(1+1/(ratio*ratio)))/box.width);
  return {...rect,width:rect.width*factor,height:rect.height*factor,x:rect.x+box.width*(factor-1)/2,y:rect.y+box.height*(factor-1)/2};
}
