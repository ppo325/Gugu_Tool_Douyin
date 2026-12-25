const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const number=(value,fallback,min,max)=>value!==null&&value!==''&&Number.isFinite(Number(value))?Math.max(min,Math.min(max,Number(value))):fallback;
const text=(value,fallback='',max=200)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,max)||fallback:fallback;
const color=(value,fallback)=>/^#[\da-f]{6}$/i.test(value)?value:fallback;
export const LIKE_RANKING_TEXT_PARTS=Object.freeze([
 {key:'title',label:'大标题',scale:1.2},{key:'podiumName',label:'前三名昵称',scale:1},
 {key:'podiumCount',label:'前三名点赞数',scale:1.7},{key:'podiumUnit',label:'“点赞”小字',scale:1.7*.38},
 {key:'podiumRank',label:'前三名名次',scale:.8},{key:'rowName',label:'下方昵称',scale:1},
 {key:'rowCount',label:'下方点赞数',scale:1},{key:'rowRank',label:'下方名次',scale:.8},
 {key:'increment',label:'点赞增量提示（+数字）',scale:1.05}
]);
const defaultStyle={fontFamily:'Microsoft YaHei UI',fontSize:16,color:'#f7f1e5',strokeColor:'#000000',strokeWidth:0};
function normalizeStyle(value,fallback=defaultStyle,maxSize=160){value=object(value);return {
 fontFamily:text(value.fontFamily,fallback.fontFamily),fontSize:number(value.fontSize,fallback.fontSize,8,maxSize),
 color:color(value.color,fallback.color),strokeColor:color(value.strokeColor,fallback.strokeColor),strokeWidth:number(value.strokeWidth,fallback.strokeWidth,0,12)
};}
export function resolveLikeRankingTextStyle(config,key){
 const base=normalizeStyle(config?.textStyle),part=LIKE_RANKING_TEXT_PARTS.find(p=>p.key===key);
 const fallback={...base,fontSize:Math.max(8,Math.min(160,base.fontSize*(part?.scale||1)))};
 return normalizeStyle(config?.textStyles?.[key],fallback);
}
export function normalizeLikeRankingConfig(value={}){
 value=object(value);const layout=object(value.layout),spacing=object(value.spacing),style=object(value.textStyle);
 const textStyle=normalizeStyle(style,defaultStyle,100),styles=object(value.textStyles);
 return {displayCount:Math.round(number(value.displayCount,8,3,50)),title:text(value.title,'点赞荣誉榜',50),showTitle:value.showTitle!==false,podiumOpacity:number(value.podiumOpacity,65,0,100),
  layout:{x:number(layout.x,.05,-1,1),y:number(layout.y,.08,0,1),width:number(layout.width,540,240,3840),scale:number(layout.scale,1,.1,5)},
  spacing:{avatarSize:number(spacing.avatarSize,83,24,180),podiumHeight:number(spacing.podiumHeight,150,80,360),rowGap:number(spacing.rowGap,0,0,100),rowHeight:number(spacing.rowHeight,46,30,180),sectionGap:number(spacing.sectionGap,28,0,160),identityGap:number(spacing.identityGap,12,0,60)},
  textStyle,textStyles:Object.fromEntries(LIKE_RANKING_TEXT_PARTS.filter(p=>Object.hasOwn(styles,p.key)).map(p=>[p.key,resolveLikeRankingTextStyle({textStyle,textStyles:styles},p.key)]))};
}
export function mergeLikeRankingConfig(previous,patch){
 previous=normalizeLikeRankingConfig(previous);patch=object(patch);
 const textStyles={...previous.textStyles};for(const part of LIKE_RANKING_TEXT_PARTS)if(Object.hasOwn(object(patch.textStyles),part.key))textStyles[part.key]={...textStyles[part.key],...object(patch.textStyles[part.key])};
 return normalizeLikeRankingConfig({...previous,...patch,...Object.fromEntries(['layout','spacing','textStyle'].map(key=>[key,{...previous[key],...object(patch[key])}])),textStyles});
}
export function safeRankingAvatar(value){return typeof value==='string'&&/^(https?:\/\/|data:image\/(?:png|webp|jpeg|gif|svg\+xml)[;,]|\/(?!\/))/i.test(value)?value.slice(0,8192):'';}
