import { normalizeExclusiveRocket, ornamentOffsetLimit } from './exclusiveRocket.js';

const defaultFlowerColor='#ff8cba';
export function normalizeExclusiveFlower(value) {
  return {
    ...normalizeExclusiveRocket(value, { scale: 1, offsetX: 0, offsetY: 0 }),
    color: /^#[0-9a-f]{6}$/i.test(value?.color) ? value.color : defaultFlowerColor,
    rpm: Number.isFinite(value?.rpm) ? Math.max(0, Math.min(30, value.rpm)) : 4
  };
}

// Keep the platform glyph untouched at its default color. Color emoji fonts
// ignore the text fill, so custom colors shift the glyph's hue and brightness.
function flowerTint(color) {
  if (color.toLowerCase() === defaultFlowerColor) return 'none';
  const [r,g,b] = color.slice(1).match(/../g).map(v=>parseInt(v,16)/255);
  const max=Math.max(r,g,b), delta=max-Math.min(r,g,b);
  const hue=!delta ? 0 : 60*(max===r ? (g-b)/delta : max===g ? 2+(b-r)/delta : 4+(r-g)/delta);
  return 'hue-rotate('+(hue-335)+'deg) saturate('+(max ? 2*delta/max : 0)+') brightness('+(0.18+max*.91)+')';
}

export function flowerArtwork(i, settings, preview = false) {
  const {color, rpm, scale, offsetX, offsetY} = settings;
  return i.jsx('span',{className:preview?'flowerPreview':'exclusiveFlower','aria-hidden':true,
    style:preview?{}:{scale:String(scale),right:(-22-offsetX)+'px',top:(-24+offsetY)+'px'},
    children:i.jsx('span',{className:'flowerRotor',children:'🌸',
      style:{filter:flowerTint(color),animationDuration:rpm?60/rpm+'s':'0s',animationPlayState:rpm?'running':'paused'}})
  },'flower');
}

export function colorChip(i,label,value,onChange) {
  return i.jsxs('div',{className:'effectColorChip',children:[
    i.jsx('span',{children:label}),
    i.jsx('input',{type:'color','aria-label':label,value,onChange:e=>onChange(e.currentTarget.value)})
  ]},label);
}

export function flowerSettings({runtime:i,Slider,value,onChange}) {
  const s=normalizeExclusiveFlower(value);
  return i.jsxs('details',{className:'panel flowerPanel ornamentSettingsPanel','data-gugu-collapse-id':'exclusive-flower-settings',children:[
    i.jsxs('summary',{className:'panelTitle',children:[
      i.jsx('h2',{children:'花花挂件设置'}),i.jsx('span',{className:'panelHint',children:'在当前主题和专属用户中开启花花'})
    ]}),
    i.jsxs('div',{className:'effectColorRow',children:[flowerArtwork(i,s,true),
      colorChip(i,'花花色调',s.color,color=>onChange({...s,color})),
      s.color.toLowerCase()!==defaultFlowerColor && i.jsx('button',{type:'button',onClick:()=>onChange({...s,color:defaultFlowerColor}),children:'恢复原色'}),
      i.jsx('span',{className:'panelHint',children:s.rpm?'约 '+Number((60/s.rpm).toFixed(1))+' 秒转一圈':'静止'})]}),
    i.jsx('div',{className:'simpleSliderStack',children:[
      ['rpm','旋转速度',0,30,.5,'转/分'],['scale','花花大小',.1,5,.05,'倍'],
      ['offsetX','水平偏移',-ornamentOffsetLimit,ornamentOffsetLimit,1,'px'],
      ['offsetY','垂直偏移',-ornamentOffsetLimit,ornamentOffsetLimit,1,'px']
    ].map(([key,label,min,max,step,suffix])=>{
      const change=n=>onChange({...s,[key]:n});
      return i.jsx(Slider,{label,min,max,step,suffix,value:s[key],onInput:change,onSlide:change},key);
    })})
  ]});
}
