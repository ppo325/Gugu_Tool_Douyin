// Transient editor geometry. Never contains content, account data or settings.
import { achievementScaleRange } from '../achievements/achievementPresentation.js';
const within=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const fields=(value,names,min,max)=>names.every(k=>within(value?.[k],min,max));
const id=value=>typeof value==='string'&&/^[\w:-]{1,130}$/.test(value)&&!['__proto__','constructor','prototype'].includes(value);
const pick=(value,keys)=>Object.fromEntries(keys.filter(k=>value[k]!==undefined).map(k=>[k,value[k]]));
export function normalizeLayoutPreview(path,value){
 let valid=false,payload=value,key=path,editor;
 switch(path){
  case 'danmaku-rect':editor='danmaku';valid=fields(value,['x','y'],-8192,16384)&&within(value.width,160,16384)&&within(value.height,120,16384);break;
  case 'target':editor='zazale';valid=Array.isArray(value?.points)&&value.points.length>=3&&value.points.length<=64&&value.points.every(p=>fields(p,['x','y'],0,1));break;
  case 'vote-position':editor='vote-prison';valid=fields(value,['x','y'],0,1);break;
  case 'vote-scale':editor='vote-prison';valid=within(value?.scale,.5,3);break;
  case 'overtime-time-layout':editor='overtime-time';valid=fields(value,['x','y'],0,1)&&within(value?.scale,.1,5)&&(value.width===undefined||within(value.width,160,3840));break;
  case 'overtime-layout':editor='overtime';valid=fields(value?.position,['x','y'],0,1)&&within(value?.scale,.1,5)&&(value.width===undefined||within(value.width,160,3840));break;
  case 'achievement-layout':editor='achievements';valid=within(value?.scale,achievementScaleRange.min,achievementScaleRange.max)
    && ((value.x===undefined&&value.y===undefined)||fields(value,['x','y'],0,1));break;
  case 'gift-menu-layout':case 'like-ranking-layout':case 'gift-queue-layout':editor=path==='gift-menu-layout'?'gift-menu':path==='like-ranking-layout'?'like-ranking':'gift-queue';valid=within(value?.x,-1,1)&&within(value?.y,0,1)&&within(value?.width,path==='like-ranking-layout'?240:160,3840)&&within(value?.scale,.1,5);break;
  case 'prison-guard-layout':editor='prison-guard';valid=fields(value,['guardX','guardY','guardHitX','guardHitY'],0,1)&&within(value?.guardScale,.25,3);break;
  case 'prison-saw-layout':editor='prison-saw';valid=fields(value,['sawX','sawY'],0,1)&&within(value?.sawScale,.25,20);break;
  case 'gift-media-layout':key+=':'+value?.id;editor=value?.id==='__banner__'?'gift-media-banner':'gift-media:'+value?.id;valid=id(value?.id)&&fields(value?.layout,['x','y'],0,1)&&fields(value?.layout,['width','height'],1e-8,2);break;
  case 'editor-angle':key+=':'+value?.id;editor=value?.id;valid=id(value?.id)&&within(value?.angle,-180,180);break;
  case 'gift-flight-region':key+=':'+value?.module;valid=['overtime','vote-prison','gift-queue'].includes(value?.module)&&fields(value,['x','y','width','height'],0,100);break;
 }
 if(!valid)return null;
 // Only geometry crosses this channel; strip unrelated settings and references.
 const keys={
  'danmaku-rect':['x','y','width','height'],'vote-position':['x','y'],'vote-scale':['scale'],
  'gift-menu-layout':['x','y','width','scale'],'like-ranking-layout':['x','y','width','scale'],'gift-queue-layout':['x','y','width','scale'],
  'achievement-layout':['x','y','scale'],'overtime-time-layout':['x','y','scale','width'],
  'prison-guard-layout':['guardX','guardY','guardHitX','guardHitY','guardScale'],
  'prison-saw-layout':['sawX','sawY','sawScale'],'editor-angle':['id','angle'],
  'gift-flight-region':['module','x','y','width','height']
 };
 if(path==='target')payload={points:value.points.map(p=>pick(p,['x','y']))};
 else if(path==='gift-media-layout')payload={id:value.id,layout:pick(value.layout,['x','y','width','height'])};
 else if(path==='overtime-layout')payload={position:pick(value.position,['x','y']),...pick(value,['scale','width'])};
 else payload=pick(value,keys[path]);
 return {path,key,editor,payload};
}

export function applyLayoutPreviews(config,previews){
 let next=config;
 const merge=(key,patch)=>{next={...next,[key]:{...next[key],...patch}};};
 for(const {path,payload:v}of previews){
  switch(path){
   case 'danmaku-rect':next={...next,danmakuStage:v};break;
   case 'target':next={...next,target:v};break;
   case 'vote-position':next={...next,votePrisonPosition:v};break;
   case 'vote-scale':merge('votePrison',{voteAreaScale:v.scale});break;
   case 'overtime-time-layout':merge('overtime',{countdownLayout:v});break;
   case 'overtime-layout':merge('overtime',v);break;
   case 'gift-menu-layout':merge('giftMenu',{layout:v});break;
   case 'like-ranking-layout':merge('likeRanking',{layout:v});break;
   case 'gift-queue-layout':merge('giftQueue',{layout:v});break;
   case 'achievement-layout':merge('achievementPresentation',v);break;
   case 'prison-guard-layout':case 'prison-saw-layout':merge('votePrison',v);break;
   case 'editor-angle':merge('editorAngles',{[v.id]:v.angle});break;
   case 'gift-media-layout':
    if(v.id==='__banner__')merge('giftMedia',{banner:{...next.giftMedia?.banner,layout:v.layout}});
    else merge('giftMedia',{rules:(next.giftMedia?.rules||[]).map(r=>r.id===v.id?{...r,layout:v.layout}:r)});
    break;
   case 'gift-flight-region':
    if(v.module==='overtime')merge('overtime',{giftAnimation:{...next.overtime?.giftAnimation,centerX:v.x,centerY:v.y,regionWidth:v.width,regionHeight:v.height}});
    else if(v.module==='gift-queue')merge('giftQueue',{giftAnimation:{...next.giftQueue?.giftAnimation,centerX:v.x,centerY:v.y,regionWidth:v.width,regionHeight:v.height}});
    else merge('votePrison',{giftAnimationX:v.x,giftAnimationY:v.y,giftAnimationRegionWidth:v.width,giftAnimationRegionHeight:v.height});
    break;
  }
 }
 return next;
}
