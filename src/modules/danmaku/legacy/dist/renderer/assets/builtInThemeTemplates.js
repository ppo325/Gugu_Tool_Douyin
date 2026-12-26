// Shared by embedded control, local and HTTP overlays. Decorative layers never receive input.
export const newSkinNames = { jade:"竹影青岚", amber:"琥珀剧场", lunar:"月相星河", ink:"朱印墨笺", tide:"深海回声", mono:"银盐胶片" };
const glow = (rgb,a=1) => `rgba(${rgb},calc(${a} * var(--card-opacity)))`;
const edge = (rgb,a=1) => `rgba(${rgb},calc(${a} * var(--border-opacity)))`;
const line=(angle,start,end)=>`linear-gradient(${angle}deg,${glow(start)},${glow(end)})`;
const dot=(pos,r,color)=>`radial-gradient(circle at ${pos},${color} 0 ${r}px,transparent ${r+.8}px)`;
const metal='246,197,114',ice='107,198,246',rose='235,68,110',aqua='54,232,247';
const styles={
 tier:["signal","15px","var(--tier-border)","var(--tier-bg)",
   `linear-gradient(108deg,${glow('255,255,255',.09)},transparent 45%),linear-gradient(var(--tier-accent) 0 0) left 0 center / 4px 52% no-repeat`,
   "var(--tier-accent)", "6px", "26px"],
 frostGlass:["ice-prism","20px 6px",edge(ice,.94),line(120,'244,252,255','185,225,251'),
   `linear-gradient(124deg,transparent 58%,#ffffff77 58% 69%,transparent 69% 72%,#fff5 72%),linear-gradient(35deg,transparent 78%,#5baee038 78%)`,
   "#51acdf","16px","16px","clip-path:polygon(50% 0,65% 35%,100% 50%,65% 65%,50% 100%,35% 65%,0 50%,35% 35%)"],
 sakura:["cherry-fizz","29px 29px 29px 9px",edge(rose,.54),line(109,'255,247,240','255,205,218'),
   [dot('83% 14%',6,'#ffffff88'),dot('96% 67%',12,'#fff7'),dot('78% 88%',3,'#eb527230'),dot('89% 45%',3,'#ffffffb0')].join(','),
   "#ed3f68","10px","10px","border-radius:50%;box-shadow:-9px 3px #fa6f86,-4px -6px 0 -3px #4c9763"],
 cyber:["neon-terminal","3px 16px 3px 16px",edge(aqua,.9),line(125,'8,21,37','38,16,62'),
   "linear-gradient(90deg,#38e8ff,#b981ff,#ff4ccf) left bottom/76% 3px no-repeat,repeating-linear-gradient(115deg,#9773ff27 0 1px,transparent 1px 12px) right top/25% 100% no-repeat",
   "repeating-linear-gradient(115deg,#48faff 0 4px,transparent 4px 7px)","28px","8px","filter:drop-shadow(0 0 4px #52f1ff88)"],
 jade:["bamboo","22px 5px",edge('109,222,176',.67),line(104,'10,40,40','23,81,65'),
   "repeating-linear-gradient(105deg,transparent 0 16px,#86ffd514 16px 20px,transparent 20px 27px) right/31% 100% no-repeat",
   "#9af9cd","20px","8px","border-radius:100% 0;transform:rotate(-16deg);box-shadow:-9px 8px 0 -1px #71c796"],
 amber:["marquee","10px",edge(metal),line(164,'69,40,23','34,23,26'),
   "radial-gradient(circle,#edc281 1.2px,transparent 1.6px) top/12px 10px repeat-x,radial-gradient(circle,#edc281 1.2px,transparent 1.6px) bottom/12px 10px repeat-x",
   "#f4cb88","14px","14px","clip-path:polygon(50% 0%,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0% 50%,37% 37%)"],
 lunar:["moon","28px",edge('190,161,255',.65),line(118,'26,25,57','78,53,123'),
   [dot('78% 22%',1.1,'#ffdfff'),dot('96% 74%',1.6,'#fff'),dot('70% 12%',1.6,'#b89afb'),dot('84% 62%',1,'#e5e5ff'),"radial-gradient(ellipse at right bottom,#b888ff45,transparent 57%)"].join(','),
   "transparent","18px","18px","border-radius:50%;box-shadow:-5px 2px #ffebbd"],
 ink:["seal","3px 18px 3px 3px",edge('209,175,151',.5),line(94,'26,23,28','55,42,46'),
   "linear-gradient(165deg,transparent 73%,#ffddc30e 73% 80%,transparent 80%),linear-gradient(#cc4e3b 0 0) left top / 4px 100% no-repeat",
   "linear-gradient(90deg,transparent 44%,#f47b61 44% 55%,transparent 55%)","13px","14px","border:2px solid #f47b61;transform:rotate(7deg);border-radius:3px"],
 tide:["sonar","6px 24px",edge('91,204,255',.8),line(105,'8,26,58','10,79,116'),
   "repeating-radial-gradient(ellipse at 92% 120%,transparent 0 7px,#52e4ff30 7px 8px,transparent 9px 14px) right bottom / 46% 66% no-repeat",
   "#83ebff","24px","15px","clip-path:polygon(0 40%,10% 40%,10% 60%,0 60%,0 40%,22% 40%,22% 15%,32% 15%,32% 85%,22% 85%,22% 40%,44% 40%,44% 0,54% 0,54% 100%,44% 100%,44% 40%,66% 40%,66% 22%,76% 22%,76% 78%,66% 78%,66% 40%,88% 40%,88% 32%,100% 32%,100% 68%,88% 68%,88% 40%)"],
 mono:["film","4px",edge('218,220,231',.74),line(135,'41,43,50','16,17,20'),
   "repeating-linear-gradient(90deg,#cfd2db99 0 7px,transparent 7px 14px) center top 3px / 96% 4px no-repeat,repeating-linear-gradient(90deg,#cfd2db99 0 7px,transparent 7px 14px) center bottom 3px / 96% 4px no-repeat",
   "#eee","9px","9px","border-radius:50%;box-shadow:-11px 0 #999"]
};
function card([skin,[name,radius,border,bg,pattern,mark,w,h,extra='']]){
 const c='.danmakuCard.skin-'+skin;
 return [skin,`${c}{
 --template-design:${name};border:1px solid ${border};background:${bg};border-radius:${radius};
 padding:15px 19px;align-items:center;gap:14px;isolation:isolate;
 box-shadow:0 6px 14px ${glow('5,9,22',.18)},inset 0 1px ${edge('255,255,255',.15)}
}
${c}:not(.customThemeCard)::before{content:"";position:absolute;inset:0;width:auto;border-radius:inherit;background:${pattern};opacity:var(--border-opacity);pointer-events:none;z-index:0}
${c}::after{content:"";position:absolute;top:15px;right:14px;width:${w};height:${h};background:${mark};pointer-events:none;z-index:0;opacity:var(--border-opacity);${extra}}
${c} .avatar{box-shadow:0 0 0 2px ${edge('255,255,255',.3)}}
${c} .cardBody{position:relative;z-index:1;gap:6px}
${c} .cardMeta{margin:0;padding-right:min(25%,36px)}
${c} .giftInlineLine{justify-self:start;border-radius:8px;padding:3px 7px;background:${glow('128,128,148',.14)}}
${c} .giftInlineCount{padding-inline:3px}
`];
}
export const randomIIText = {
 nickname:{fontSize:15,fontWeight:700,color:"#ecfbff"},
 content:{fontSize:18,fontWeight:700,color:"#f5fbff"}
};
export const redesignedThemeCss = {
 fullscreenRandomII:`:root {
  --random-ii-edge: 221, 247, 255;
  --random-ii-glow: 107, 187, 255;
  --random-ii-radius: .82em;
 }`,
 christmas:":root { --fullscreen-random-bg-alpha: .78; --fullscreen-random-border-rgb: 226, 218, 207; --fullscreen-random-border-alpha: .18; }",
 ...Object.fromEntries(Object.entries(styles).map(card)),
 whiteFox:`:root{--gugu-card-bg-rgb:255,247,231;--gugu-card-border:#76463c;--gugu-card-border-width:3px;--gugu-card-text:#422935;--gugu-card-gap:10px;--gugu-card-padding:16px 22px;--gugu-card-side-width:calc(var(--avatar-size,70px) + 8px)}
.guguFrameShape{fill:rgba(var(--gugu-card-bg-rgb),var(--card-opacity));stroke:var(--gugu-card-border)}
.danmakuCard.skin-whiteFox .guguFrame{filter:drop-shadow(0 4px 0 rgba(235,145,93,var(--border-opacity)))}
.danmakuCard.skin-whiteFox .avatar{box-shadow:0 0 0 3px rgba(243,153,94,var(--border-opacity))}
.danmakuCard.skin-whiteFox .cardMeta{margin:0;border-bottom:1px dashed rgba(185,102,70,calc(.38 * var(--border-opacity)));padding-bottom:4px}
.danmakuCard.skin-whiteFox .giftInlineCount{padding:2px 7px;background:rgba(247,189,104,calc(.32 * var(--card-opacity)));border-radius:10px}`
};

// Only replace known factory revisions. Keep hand-edited CSS, including copied templates.
const oldVersions={"tier": ["379-1455181207"], "whiteFox": ["535-2097368116"], "frostGlass": ["2290-1303393983", "727-3552902418"], "sakura": ["2504-486773991", "819-1481115878"], "cyber": ["2240-2492354808", "727-2125440528"]};
function signature(css) {
 const compact=css.replace(/\s+/g,'');
 let hash=2166136261;
 for(let n=0;n<compact.length;n++) hash=Math.imul(hash^compact.charCodeAt(n),16777619);
 return compact.length+"-"+(hash>>>0);
}
export function refreshBuiltInThemeCss(saved) {
 const result={...saved};
 for (const [key,value] of Object.entries(redesignedThemeCss)){
  const css=result[key];
  if(typeof css!=="string" || (css!==value && oldVersions[key]?.includes(signature(css))))result[key]=value;
 }
 return result;
}
