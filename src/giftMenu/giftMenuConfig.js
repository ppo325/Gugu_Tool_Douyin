const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const number=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
const text=(value,max=200)=>String(value??'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max);
const color=(value,fallback)=>/^#[\da-f]{6}$/i.test(value)?value:fallback;
const giftIcon=value=>/^(https?:|data:image\/(?:png|webp|jpeg|gif);base64,|\/)/i.test(value)?String(value).slice(0,8192):'';
const validId=value=>/^[\w:-]{1,130}$/.test(value)&&!['__proto__','prototype','constructor'].includes(value);
export const newGiftMenuId=()=>globalThis.crypto.randomUUID();
export const DEFAULT_CLEAR_GIFT_DISPLAY_TEXT='清空礼物数量';
export const MENU_COUNT_TRIGGERS = {
 clearGift: DEFAULT_CLEAR_GIFT_DISPLAY_TEXT,
 doubleGift: '礼物数量翻倍',
 halfGift: '礼物数量减半'
};
function normalizeCountTrigger(value){
 const trigger=object(value),id=text(trigger.id);
 return id?{id,name:text(trigger.name,100),icon:giftIcon(trigger.icon),displayText:text(trigger.displayText,120)}:null;
}
export function normalizeMenuTextStyle(value={}){
 value=object(value);return {fontFamily:text(value.fontFamily,200)||'Microsoft YaHei',fontSize:number(value.fontSize,28,8,200),color:color(value.color,'#ffffff'),strokeColor:color(value.strokeColor,'#000000'),strokeWidth:number(value.strokeWidth,0,0,12)};
}
export function normalizeGiftMenuConfig(value={}){
 value=object(value);const layout=object(value.layout),spacing=object(value.spacing);
 const triggers=Object.fromEntries(Object.keys(MENU_COUNT_TRIGGERS).map(key=>[key,normalizeCountTrigger(value[key])]));
 const rules=(Array.isArray(value.rules)?value.rules:[]).slice(0,200).map(rule=>({
  timerEnabled:rule?.timerEnabled===true,timerSeconds:Math.round(number(rule?.timerSeconds,30,1,Math.floor(Number.MAX_SAFE_INTEGER/1000))),
  countEnabled:typeof rule?.countEnabled==='boolean'?rule.countEnabled:value.showCount!==false,
  id:validId(rule?.id)?rule.id:newGiftMenuId(),giftId:text(rule?.giftId),giftName:text(rule?.giftName,100),giftIcon:giftIcon(rule?.giftIcon),
  name:text(rule?.name,120),actionText:text(rule?.actionText,500)||'待执行动作',accelerator:text(rule?.accelerator,100),style:rule?.style?normalizeMenuTextStyle(rule.style):null
 }));
 const entries=new Set([...rules.map(r=>r.id),...Object.keys(triggers).filter(k=>triggers[k]).map(k=>'@'+k)]);
 const order=(Array.isArray(value.order)?value.order:[]).filter(id=>entries.delete(id));
 return {...triggers,rules,order:[...order,...entries],layout:{x:number(layout.x,.05,-1,1),y:number(layout.y,.1,0,1),width:number(layout.width,480,160,3840),scale:number(layout.scale,1,.1,5)},
 spacing:{padding:number(spacing.padding,16,0,120),rowGap:number(spacing.rowGap,12,0,160),iconSize:number(spacing.iconSize,48,16,240),iconTextGap:number(spacing.iconTextGap,12,0,120)},textStyle:normalizeMenuTextStyle(value.textStyle),feedback:{volume:number(object(value.feedback).volume,.55,0,1)}};
}
// Upgrades the duplicate “我爱上班” rows shipped in the old horizontal preset.
export function repairFactoryGiftMenu(config) {
 const rules = config?.rules;
 if (!Array.isArray(rules)) return config;
 const obsolete = rules.find(rule => rule?.id === "dd59fea5-1bd8-4ede-a7c6-d70c03630772" && rule.giftId === '3992');
 const canonical = rules.find(rule => rule?.id === "817d6415-bce2-4e75-b6f0-dbb0e4da019b" && rule.giftId === '3992');
 if (!obsolete || !canonical || obsolete.actionText !== canonical.actionText) return config;
 return {...config, rules:rules.flatMap(rule => rule === obsolete ? [{...canonical, accelerator:canonical.accelerator || obsolete.accelerator}] : rule === canonical ? [] : [rule])};
}
export function validateGiftMenuConfig(value){
 const config=normalizeGiftMenuConfig(value),ids=new Set(),gifts=new Set(),names=new Map(),keys=new Set();
 const triggerIds=Object.keys(MENU_COUNT_TRIGGERS).map(key=>config[key]?.id).filter(Boolean);
 if(new Set(triggerIds).size!==triggerIds.length)throw Error('清空、翻倍和减半请分别选择不同礼物');
 for(const rule of config.rules){
  if(ids.has(rule.id))throw Error('礼物菜单规则标识重复');ids.add(rule.id);
  const identity=rule.giftId?'id:'+rule.giftId:rule.giftName?'name:'+rule.giftName:'';
  if(identity&&gifts.has(identity))throw Error('同一种礼物只能添加一条菜单规则');if(identity)gifts.add(identity);
  const previous=names.get(rule.giftName);if(rule.giftName&&previous&&(!previous.giftId||!rule.giftId))throw Error('同一种礼物只能添加一条菜单规则');if(rule.giftName)names.set(rule.giftName,rule);
  if(rule.countEnabled && rule.accelerator){
   if(!/^(?:(?:Control|Alt|Shift|Super)\+)*(?:[A-Z0-9]|F(?:[1-9]|1\d|2[0-4])|Space|Enter|Tab|Escape|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Left|Right|Up|Down|num[0-9]|numadd|numsub|nummult|numdiv|numdec)$/.test(rule.accelerator))throw Error('无效的全局快捷键');
   const parts=rule.accelerator.split('+'),key=parts.pop(),signature=[...new Set(parts)].sort().join('+')+'+'+key;
   if(keys.has(signature))throw Error('菜单规则的快捷键不能重复');keys.add(signature);
  }
 }
 return config;
}

export function menuTime(seconds){
 return seconds+'秒';
}

// Share one timeout per view. Use the original deadline after
// throttling, sleep or reconnect. No render loop, IPC or disk writes per tick.
export function menuClock(){
 let timer,active=[];
 function tick(){
  const now=Date.now();
  let delay=1000;
  active=active.filter(({end,element})=>{
   const seconds=Math.max(0,Math.ceil((end-now)/1000));
   if(seconds)delay=Math.min(delay,(end-now-1)%1000+1);
   const next=seconds?menuTime(seconds):'';
   if(element.textContent!==next)element.textContent=next;
   if(element.hidden!==!seconds)element.hidden=!seconds;
   return seconds>0;
  });
  if(active.length)timer=setTimeout(tick,delay+4);
 }
 function reset(){
  clearTimeout(timer);
  for(const {element} of active){element.hidden=true;element.textContent='';}
  active=[];
 }
 return {reset,show(list){
  if(active.length===list.length&&list.every(({element,end},i)=>active[i].element===element&&active[i].end===end))return;
  if(active.length){
   const keep=new Set(list.map(item=>item.element));
   for(const {element} of active)if(!keep.has(element)){element.hidden=true;element.textContent='';}
  }
  clearTimeout(timer);active=list;tick();
 }};
}
