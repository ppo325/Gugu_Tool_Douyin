export const types = {
  giftTotal:'礼物总价值', giftCount:'指定礼物数量 / 积分', giftValue:'指定礼物价值', gifters:'送礼人数',
  fans:'当前粉丝', follows:'新增粉丝', chat:'弹幕条数', keyword:'指定弹幕条数', keywordUsers:'指定弹幕人数',
  likes:'点赞数', likers:'点赞人数', online:'当前在线', peak:'最高在线', manual:'手动数值'
};
export const modes={over:'超额累计',stop:'达成停止',cycle:'循环挑战',raise:'自动提高目标',hide:'达成隐藏'};
export const shapes={bar:'横向进度条',ring:'环形',number:'纯数字',steps:'分段条',vertical:'纵向进度条',image:'图片填充'};
export const palettes={
  '极简纯色':['#20d6a2','#20d6a2','#172b34','#ffffff'],
  '冰晶玻璃':['#78baff','#b4fbff','#173151','#f0fbff'],
  '赛博霓虹':['#16edee','#ee48ff','#1a1239','#eafcff'],
  '樱花渐变':['#ff80a6','#ffcea4','#461f35','#fff2f3'],
  '黑白咕咕':['#ffffff','#dbdbdb','#101010','#ffffff'],
  '像素游戏':['#89da46','#fff252','#253327','#f7ffd7'],
  '流光渐变':['#9173ff','#3ee2ff','#191637','#faf6ff']
};
export const realtime=type=>['fans','online'].includes(type);
export const keyword=type=>['keyword','keywordUsers'].includes(type);
export const specified=type=>['giftCount','giftValue'].includes(type);
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,Number(n)||0));
export const fmt=n=>n==null?'—':n.toLocaleString('zh-CN',{maximumFractionDigits:3});
export const fields=['名称','当前','目标','百分比','剩余','完成次数'];
export function expand(text,r){
  const parts=[r.name,fmt(r.value),fmt(r.goal),r.value==null?'—':fmt(Math.round(r.value/r.goal*1000)/10)+'%',r.value==null?'—':fmt(Math.max(0,r.goal-r.value)),fmt(r.times)];
  return text.replace(/\{([^{}]+)\}/g,(whole,key)=>parts[fields.indexOf(key)]??whole);
}
export function theme(name){
  const [start,end,bg,color]=palettes[name],pixel=name==='像素游戏';
  return {theme:name,start,end,bg,gradient:start!==end,opacity:name==='冰晶玻璃'?64:88,
    radius:pixel?2:18,glow:['赛博霓虹','流光渐变'].includes(name)?12:0,
    titleColor:color,valueColor:color,percentColor:end};
}
export function styleDefaults(){
  const style={...theme('流光渐变'),shape:'bar',width:350,height:24,segments:12,
    title:'{名称}',value:'{当前} / {目标}',percent:'{百分比}',showTimes:false,
    icon:'',image:'',iconOn:false,iconPlace:'end',iconSize:42,dx:0,dy:0,angle:0,
    smooth:true,bounce:false,float:true,shine:true,particles:false,feedback:'none',speed:1};
  for(const key of ['title','value','percent']){
    style[key+'On']=true;style[key+'Font']='Microsoft YaHei UI';
    style[key+'Size']=key==='title'?18:16;style[key+'Stroke']=0;style[key+'Edge']='#000000';
  }
  return style;
}
export function viewDefaults(i=0,profile='landscape'){
  return {...styleDefaults(),x:profile==='portrait'?.5:.23,y:.16+(i%5)*.16,scale:1,group:'',axis:'column',gap:12,order:i};
}
export function newRule(id){
 return {id,name:'礼物目标',type:'giftTotal',target:1000,mode:'over',step:100,
  enabled:true,visible:true,keywords:'',contains:false,unique:true,gifts:[],points:false,
  celebrate:true,notice:'{名称} 达成！',sound:false,volume:50,media:'',achievement:'',seconds:0};
}
const str=(v,n=150)=>String(v??'').slice(0,n);
export function sourceKey(r){
 return JSON.stringify([r.type,keyword(r.type)?[...new Set(terms(r))].sort():null,
   keyword(r.type)&&r.contains,keyword(r.type)&&r.unique,
   specified(r.type)?r.gifts.map(g=>[g.id,r.type==='giftCount'&&r.points?g.points:null]).sort():null]);
}
export const terms=r=>r.keywords.split(/[\n,，]/).map(s=>s.trim().toLowerCase()).filter(Boolean);
export function normalize(raw){
 const r=newRule(raw.id);
 for(const k of Object.keys(r)){
   if(raw[k]===undefined||k==='gifts')continue;
   r[k]=typeof r[k]==='boolean'?raw[k]===true:typeof r[k]==='number'?Number(raw[k]):str(raw[k],k==='keywords'?2000:150);
 }
 if(!/^[a-z0-9_-]{1,80}$/i.test(r.id)||!r.name.trim()||!Object.hasOwn(types,r.type)||!Object.hasOwn(modes,r.mode))throw Error('请填写名称并选择统计方式');
 if(![r.target,r.step].every(n=>Number.isFinite(n)&&n>=.001&&n<=1e12))throw Error('目标和递增量应至少为 0.001');
 if(!Number.isSafeInteger(r.seconds)||Math.abs(r.seconds)>1e9)throw Error('加减班请输入整数秒');
 r.volume=clamp(r.volume,0,100);
 if(keyword(r.type)&&!terms(r).length)throw Error('请填写至少一个关键词');
 r.gifts=(raw.gifts||[]).map(g=>({id:str(g.id),name:str(g.name),points:Number(g.points??1)}));
 if(specified(r.type)&&(!r.gifts.length||r.gifts.some(g=>!g.id||!(g.points>0&&g.points<=1e9))||
  new Set(r.gifts.map(g=>g.id)).size!==r.gifts.length))throw Error('请选择礼物，去除重复项并填写正数积分');
 if(realtime(r.type)&&!['over','hide'].includes(r.mode))throw Error('实时读数仅支持超额累计或达成隐藏');
 return r;
}
export function cleanView(raw={},base=viewDefaults()){
 const v={...base};
 for(const [k,d] of Object.entries(viewDefaults())){
  if(raw[k]==null)continue;
  if(typeof d==='boolean')v[k]=raw[k]===true;
  else if(typeof d==='number')v[k]=clamp(raw[k],-1000,4000);
  else v[k]=str(raw[k],['icon','image'].includes(k)?4096:180);
 }
 for(const key of ['x','y'])v[key]=clamp(v[key],0,1);
 v.scale=clamp(v.scale,.1,5);v.width=clamp(v.width,100,1800);v.height=clamp(v.height,4,360);
 v.speed=clamp(v.speed,.25,4);v.segments=clamp(v.segments,2,100);
 if(!Object.hasOwn(shapes,v.shape))v.shape='bar';
 for(const k of ['icon','image'])if(!/^(https?:\/\/|upload\/[a-f0-9]{64}\.(png|jpg|gif|webp)$)/i.test(v[k]))v[k]='';
 return v;
}
