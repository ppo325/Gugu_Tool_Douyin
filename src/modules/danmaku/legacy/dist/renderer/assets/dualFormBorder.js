export const dualFormSettingFields = [
 ['borderWidth','双形态边框粗细',0,12,.1,'px',2.8],
 ['wingSize','双翼大小',.3,2.5,.05,'倍',1],
 ['wingSpread','双翼展开距离',-100,300,1,'px',0],
 ['topSize','光环与王冠大小',.3,3,.05,'倍',1],
 ['topHeight','顶部装饰高度',-100,300,1,'px',0],
 ['tridentSize','三叉戟大小',.3,3,.05,'倍',1],
 ['tridentOffsetX','三叉戟水平偏移',-300,500,1,'px',0],
 ['tridentOffsetY','三叉戟垂直偏移',-300,500,1,'px',0],
 ['glow','双形态光效强度',0,2,.05,'倍',.85],
 ['motionSpeed','双形态动画速度',.1,3,.05,'倍',.85],
 ['transitionSeconds','形态切换时长',.4,5,.1,'秒',1.2],
];

export function normalizeDualFormBorder(value) {
 const color=key=>typeof value?.[key]==='string' && /^#[0-9a-f]{6}$/i.test(value[key])?value[key]:'';
 return {angelColor:color('angelColor'),devilColor:color('devilColor'),...Object.fromEntries(dualFormSettingFields.map(([key,,min,max,,,fallback])=>[
  key,Number.isFinite(value?.[key])?Math.min(max,Math.max(min,value[key])):fallback,
 ]))};
}

export function normalizeDualFormState(value) {
 const forms=['normal','angel','devil'],form=forms.includes(value?.form)?value.form:'normal';
 return {form,previousForm:forms.includes(value?.previousForm)?value.previousForm:form,
  changedAt:Number.isFinite(value?.changedAt)&&value.changedAt>0?value.changedAt:0,
  duration:Number.isFinite(value?.duration)?Math.min(5000,Math.max(400,value.duration)):1200};
}

// Only a later authoritative switch may replace a persisted form. A settings
// autosave can have been composed immediately before the live command arrived.
export function mergeDualFormStates(next,current) {
 if(!Array.isArray(next?.specialUsers))return next;
 return {...next,specialUsers:next.specialUsers.map(user=>{
  const old=(current?.specialUsers||[]).find(u=>user.id?u.id===user.id:u.match===user.match);
  if(old&&old.match!==user.match)return {...user,dualFormState:normalizeDualFormState()};
  const incoming=normalizeDualFormState(user.dualFormState),saved=normalizeDualFormState(old?.dualFormState);
  if(saved.changedAt>0&&saved.changedAt>=incoming.changedAt)return {...user,dualFormState:saved};
  return user.dualFormState!==undefined?{...user,dualFormState:incoming}:user;
 })};
}

export function dualFormBounds(width,height,value) {
 const s=normalizeDualFormBorder(value),unit=Math.max(.35,Math.min(1.5,width/500));
 const wing=(300*s.wingSize+s.wingSpread)*unit;
 return {left:Math.min(0,-wing),right:width+Math.max(wing,(66+100*s.tridentSize+s.tridentOffsetX)*unit),
  top:Math.min(0,height/2-290*s.wingSize*unit,-(104*s.topSize+s.topHeight)*unit,height/2+(-215*s.tridentSize+s.tridentOffsetY)*unit),
  bottom:Math.max(height,height/2+190*s.wingSize*unit,height/2+(165*s.tridentSize+s.tridentOffsetY)*unit)};
}
