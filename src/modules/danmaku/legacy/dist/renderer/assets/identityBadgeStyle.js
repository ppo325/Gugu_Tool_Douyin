const number=(v,d,min,max)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
const color=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
export function normalizeIdentityBadges(value={}){
 return Object.fromEntries([['guard','星守护','#ca8a04'],['member','会员','#2563eb']].map(([kind,label,background])=>{
  const v=value?.[kind]??{};
  return [kind,{text:typeof v.text==='string'?v.text.replace(/[\u0000-\u001f]/g,'').slice(0,40):label,
   fontFamily:typeof v.fontFamily==='string'?v.fontFamily.replace(/[<>;{}]/g,'').slice(0,100):'system-ui',
   fontSize:number(v.fontSize,12,6,128),color:color(v.color,'#ffffff'),background:color(v.background,background),
   opacity:number(v.opacity,1,0,1),outlineWidth:number(v.outlineWidth,0,0,8),outlineColor:color(v.outlineColor,'#000000'),
   borderWidth:number(v.borderWidth,0,0,12),borderColor:color(v.borderColor,'#ffffff'),radius:number(v.radius,5,0,60),paddingX:number(v.paddingX,5,0,50),paddingY:number(v.paddingY,2,0,30)}];
 }));
}
export function identityBadgeStyle(value,kind,scale=1){
 const s=normalizeIdentityBadges(value)[kind],rgb=[1,3,5].map(i=>parseInt(s.background.slice(i,i+2),16));
 const shadow=s.outlineWidth?Array.from({length:16},(_,i)=>`${Math.cos(i*Math.PI/8)*s.outlineWidth}px ${Math.sin(i*Math.PI/8)*s.outlineWidth}px 0 ${s.outlineColor}`).join(','):'none';
 return {backgroundColor:`rgba(${rgb.join(',')},${s.opacity})`,backgroundImage:'none',color:s.color,
  '--text-badges-color':s.color,'--text-badges-font-family':s.fontFamily,'--text-badges-font-size':`${s.fontSize*scale}px`,'--text-badges-outline-shadow':shadow,
  fontFamily:s.fontFamily,fontSize:s.fontSize*scale,textShadow:shadow,border:`${s.borderWidth}px solid ${s.borderColor}`,borderRadius:s.radius,padding:`${s.paddingY}px ${s.paddingX}px`,lineHeight:1.3};
}
export function identityBadgeSettings({runtime:i,Slider,FontSelect='select',settings,onChange,fontOptions=[]}){
 const all=normalizeIdentityBadges(settings);
 const installedFonts=fontOptions.map(font=>typeof font==='string'?font:font?.name??font?.value).filter(Boolean);
 return i.jsxs('details',{className:'advancedBox',children:[i.jsx('summary',{children:'星守护与会员标签'}),i.jsx('div',{className:'advancedStack',children:['guard','member'].map(kind=>{
  const s=all[kind],update=(key,value)=>onChange({...all,[kind]:{...s,[key]:value}});
  const text=(key,label,type='text')=>i.jsxs('label',{className:'field',children:[i.jsx('span',{children:label}),i.jsx('input',{type,value:s[key],onChange:e=>update(key,e.target.value),'aria-label':(kind==='guard'?'星守护':'会员')+label})]},key);
  return i.jsxs('details',{className:'objectSettingsGroup danmaku-appearance-details',children:[i.jsx('summary',{children:kind==='guard'?'星守护标签':'会员标签'}),i.jsxs('div',{className:'objectSettingsFields simpleSliderStack',children:[
   text('text','标签文字'),i.jsxs('label',{className:'field',children:[i.jsx('span',{children:'字体'}),i.jsx(FontSelect,{'aria-label':(kind==='guard'?'星守护':'会员')+'字体',value:s.fontFamily,onChange:e=>update('fontFamily',e.target.value),children:[...new Set(['system-ui',s.fontFamily,...installedFonts])].map(font=>i.jsx('option',{value:font,children:font==='system-ui'?'系统默认':font},font))})]}),
   ...[['fontSize','字号',6,128,1],['outlineWidth','文字描边粗细',0,8,.5],['opacity','底色透明度',0,1,.05],['borderWidth','边框粗细',0,12,.5],['radius','圆角',0,60,1],['paddingX','左右留白',0,50,1],['paddingY','上下留白',0,30,1]].map(([key,label,min,max,step])=>i.jsx(Slider,{label,value:s[key],min,max,step,onInput:v=>update(key,v),onSlide:v=>update(key,v)},key)),
   text('color','文字颜色','color'),text('outlineColor','文字描边颜色','color'),text('background','底色','color'),text('borderColor','边框颜色','color')
  ]})]},kind);
 })})]});
}
