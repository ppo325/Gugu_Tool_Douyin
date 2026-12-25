import {normalizeOrbitConfig,normalizeCalibration} from '../vtsOrbit/orbitConfig.js';
import {transformPoint} from '../vtsOrbit/orbitMotion.js';

const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const numeric=(value,fallback,min,max)=>value!==null&&value!==''&&Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
const color=(value,fallback)=>typeof value==='string'&&/^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(value)?value:fallback;
export function normalizeSenderStyle(value={}){
  const v=record(value);
  const oldDefaults={avatarSize:44,nameSize:24,gap:8,offsetX:0,offsetY:0,fontFamily:'Microsoft YaHei',nameColor:'#ffffff',strokeColor:'#111111',strokeWidth:3};
  const migrate=v.defaultStyleVersion!==2&&Object.entries(oldDefaults).every(([key,old])=>v[key]===undefined||v[key]===old)&&v.fontSize===undefined;
  const font=String(v.fontFamily??v.nameFont??'Microsoft YaHei').replace(/[\u0000-\u001f\u007f"'`;\\(){}<>]/g,'').trim().slice(0,100);
  return {
    avatarEnabled:v.avatarEnabled!==false,nameEnabled:v.nameEnabled!==false,
    defaultStyleVersion:2,
    avatarSize:migrate?48:numeric(v.avatarSize,48,16,120),nameSize:migrate?36:numeric(v.nameSize??v.fontSize,36,12,72),
    fontFamily:font||'Microsoft YaHei',nameColor:color(v.nameColor??v.color,'#ffffff'),
    strokeColor:color(v.strokeColor??v.outlineColor,'#111111'),strokeWidth:numeric(v.strokeWidth??v.outlineWidth,3,0,8),
    gap:migrate?10:numeric(v.gap,10,0,48),offsetX:numeric(v.offsetX,0,-160,160),offsetY:numeric(v.offsetY,0,-160,160),
  };
}

function calibrationPatch(current={},patch={}){
  return {...record(current),...record(patch),reference:{...record(current.reference),...record(patch.reference)}};
}
function mergeCalibrations(current={},patch={}){
  const a=record(current),b=record(patch);
  return Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].slice(0,200).map(id=>[id,calibrationPatch(a[id],b[id])]));
}
function migrateCalibrations(legacy){
  const orbit=record(legacy.vtsOrbit?.calibrations),bonk=record(legacy.impact?.vtsCalibrations);
  const result={};
  for(const id of [...new Set([...Object.keys(orbit),...Object.keys(bonk)])].slice(0,200)){
    if(!orbit[id]){result[id]=normalizeCalibration(bonk[id]);continue;}
    const c=normalizeCalibration(orbit[id]);
    if(bonk[id]){
      const head=normalizeCalibration(bonk[id]);
      const center=transformPoint({x:head.headX,y:head.headY},head.reference,c.reference);
      // The two legacy modules could be calibrated at different transforms.
      // Convert the head and ellipse bounds to the chosen orbit reference.
      const xEdge=transformPoint({x:head.headX+head.headWidth/2,y:head.headY},head.reference,c.reference);
      const yEdge=transformPoint({x:head.headX,y:head.headY+head.headHeight/2},head.reference,c.reference);
      c.headX=center.x;c.headY=center.y;
      c.headWidth=2*Math.hypot(xEdge.x-center.x,yEdge.x-center.x);
      c.headHeight=2*Math.hypot(xEdge.y-center.y,yEdge.y-center.y);
    }
    result[id]=normalizeCalibration(c);
  }
  return result;
}

export function orbitEndPolicy({mode,orbitExit}){
  // 旧版本的持续环绕按互动模式使用不同的替换规则。
  return orbitExit==='persistent' ? (mode==='bonk-orbit'?'newest':'value') : orbitExit;
}

export function normalizeInteractionConfig(value,legacy={}){
  const v=record(value),old=record(legacy),orbit=record(old.vtsOrbit);
  const mode=['bonk','orbit','orbit-impact','bonk-orbit'].includes(v.mode)?v.mode:orbit.enabled===true?(orbit.animationMode==='persistent'?'orbit':'orbit-impact'):'bonk';
  const inherited={...orbit,...v,sounds:{flight:{...record(orbit.sounds?.flight),...record(v.sounds?.flight)},impact:{...record(orbit.sounds?.impact),...record(v.sounds?.impact)}},
    calibrations:mergeCalibrations(migrateCalibrations(old),v.calibrations),ui:{...record(orbit.ui),...record(v.ui)}};
  const normalized=normalizeOrbitConfig(inherited);
  const speedMin=numeric(v.randomSpeedMin,90,10,300),speedMax=numeric(v.randomSpeedMax,110,10,300);
  const tiltMin=numeric(v.randomTiltMin,-11.5,-90,90),tiltMax=numeric(v.randomTiltMax,11.5,-90,90);
  return {...normalized,
    bonkDirectionEnabled:v.bonkDirectionEnabled===true,
    bonkDirection:v.bonkDirection==='right'?'right':'left',
    gravityEnabled:v.gravityEnabled!==false,gravityStrength:numeric(v.gravityStrength,.55,0,.85),
    randomHeightEnabled:v.randomHeightEnabled===true,randomHeightMin:Math.min(numeric(v.randomHeightMin,-.15,-2,2),numeric(v.randomHeightMax,.15,-2,2)),randomHeightMax:Math.max(numeric(v.randomHeightMin,-.15,-2,2),numeric(v.randomHeightMax,.15,-2,2)),
    randomSpeedEnabled:v.randomSpeedEnabled!==false,
    randomSpeedMin:Math.min(speedMin,speedMax),randomSpeedMax:Math.max(speedMin,speedMax),
    randomTiltEnabled:v.randomTiltEnabled!==false,
    randomTiltMin:Math.min(tiltMin,tiltMax),randomTiltMax:Math.max(tiltMin,tiltMax),
    orbitHorizontalAngle:numeric(v.orbitHorizontalAngle,0,-180,180),
    orbitVerticalAngle:numeric(v.orbitVerticalAngle,0,-75,75),
    enabled:Object.hasOwn(v,'enabled')?v.enabled===true:orbit.enabled===true||old.outputModules?.enabled?.zazale===true,
    mode,orbitExit:['turns','value','newest'].includes(v.orbitExit)?v.orbitExit:'persistent',
    orbitTurns:Math.floor(numeric(v.orbitTurns,2,1,100)),senderStyle:normalizeSenderStyle(v.senderStyle),
  };
}

export function mergeInteractionConfig(current={},patch={}){
  const a=record(current),b=record(patch);
  return normalizeInteractionConfig({...a,...b,
    sounds:{flight:{...record(a.sounds?.flight),...record(b.sounds?.flight)},impact:{...record(a.sounds?.impact),...record(b.sounds?.impact)}},
    senderStyle:{...record(a.senderStyle),...record(b.senderStyle)},
    calibrations:mergeCalibrations(a.calibrations,b.calibrations),ui:{...record(a.ui),...record(b.ui)},
  });
}
