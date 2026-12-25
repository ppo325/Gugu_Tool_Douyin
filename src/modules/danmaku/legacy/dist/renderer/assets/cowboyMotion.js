// Approved preview choreography, adapted to an unbounded card lifetime.
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
const mix=(a,b,p)=>a+(b-a)*p;
export function cowboyPose(time,{hatAngle=-13,gunSpinSpeed=1,exitElapsed=0,reducedMotion=false}={}){
 const t=Math.max(0,time),exit=smooth(exitElapsed/1350);
 const drop=reducedMotion?1:1-Math.pow(1-clamp((t-.3)/1.5),3);
 const lift=reducedMotion?0:Math.pow(Math.max(0,Math.sin((t-2.5)*Math.PI/4)),12);
 const spin=clamp((t-.28)/.9),lockAge=t-1.18,turns=Math.max(3,Math.round(7*gunSpinSpeed))*360;
 const angle=spin<.86?turns*spin:turns*(.86+.14*(1-Math.pow(1-(spin-.86)/.14,2)));
 const snap=!reducedMotion&&lockAge>=0&&lockAge<.18?Math.sin(lockAge*70)*6*Math.exp(-lockAge*26):0;
 const recoil=!reducedMotion&&lockAge>=0&&lockAge<.18?-Math.sin(lockAge*45)*2.6*Math.exp(-lockAge*20):0;
 return {opacity:1,frameScale:1,
  hatOpacity:(reducedMotion?1:smooth((t-.12)/.45))*(1-exit),
  hatX:mix(-35,0,drop),hatY:mix(-75,0,drop)-lift*5-exit*27,
  hatAngle:hatAngle-23*(1-drop)+lift*3-exit*9,
  hatTail:reducedMotion?0:Math.sin(t*1.65-.5)*3.3,
  gunOpacity:(reducedMotion?1:smooth((t-.12)/.32))*(1-exit),
  gunY:(reducedMotion?0:16*(1-smooth(t/.55)))+exit*18,
  gunAngle:-8+(reducedMotion?0:10*(1-smooth(t/.55)))+recoil+exit*6,
  cylinderAngle:reducedMotion?turns:angle+snap,
  lockFlash:!reducedMotion&&lockAge>=0&&lockAge<.16?Math.sin(Math.PI*lockAge/.16)*.9:0,
  glint:reducedMotion?0:Math.pow(Math.max(0,Math.sin(t*.85-.9)),28),glintX:140+((t*.13)%1)*620};
}
