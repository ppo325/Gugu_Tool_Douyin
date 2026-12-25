import { DEFAULT_BANNER_LAYOUT } from './giftMediaBanner.js';

const number = (value, fallback, min, max) => Number.isFinite(Number(value)) ? Math.max(min, Math.min(max, Number(value))) : fallback;
export function normalizeGiftMediaConfig(value = {}) {
  const ids = new Set();
  return { banner:{enabled:value?.banner?.enabled!==false,open:value?.banner?.open===true,layout:{
    x:number(value?.banner?.layout?.x,DEFAULT_BANNER_LAYOUT.x,0,1),
    y:number(value?.banner?.layout?.y,DEFAULT_BANNER_LAYOUT.y,0,1),
    width:number(value?.banner?.layout?.width,DEFAULT_BANNER_LAYOUT.width,1e-8,2),
    height:number(value?.banner?.layout?.height,DEFAULT_BANNER_LAYOUT.height,1e-8,2)
  }}, rules: (Array.isArray(value?.rules) ? value.rules : []).filter(rule => {
    if (!rule || typeof rule.id !== 'string' || !/^[\w-]{1,100}$/.test(rule.id) || ids.has(rule.id)) return false;
    ids.add(rule.id); return true;
  }).map((rule,index) => {
    const videoFolder=folder(rule.videoFolder),audioFolder=folder(rule.audioFolder);
    return {
    id:rule.id, name:String(rule.name || '媒体规则').slice(0,100), enabled:rule.enabled !== false,
    zIndex:Math.round(number(rule.zIndex,index,-100000,100000)),
    giftId:String(rule.giftId || ''), giftName:String(rule.giftName || ''), giftIcon:String(rule.giftIcon || ''),
    threshold:/^[1-9]\d{0,99}$/.test(String(rule.threshold)) ? String(rule.threshold) : '1',
    randomGift:rule.randomGift === true,
    giftValueThreshold:/^[1-9]\d{0,99}$/.test(String(rule.giftValueThreshold)) ? String(rule.giftValueThreshold) : '1',
    giftValueMax:/^[1-9]\d{0,99}$/.test(String(rule.giftValueMax)) ? String(rule.giftValueMax) : '',
    accelerator:String(rule.accelerator || ''), displayHotkey:String(rule.displayHotkey || '未设置'),
    video:videoFolder ? videoFolder.items[0] || null : media(rule.video),
    audio:audioFolder ? audioFolder.items[0] || null : media(rule.audio),
    videoFolder, audioFolder,
    videoPlaybackMode:rule.videoPlaybackMode === 'sequence' ? 'sequence' : 'random',
    audioPlaybackMode:rule.audioPlaybackMode === 'sequence' ? 'sequence' : 'random',
    videoVolume:number(rule.videoVolume,100,0,100), audioVolume:number(rule.audioVolume,100,0,100),
    fadeIn:number(rule.fadeIn,.3,0,60), fadeOut:number(rule.fadeOut,.3,0,60),
    bannerDelay:number(rule.bannerDelay,2,0,60), bannerLead:number(rule.bannerLead,3,0,60),
    audioFadeIn:number(rule.audioFadeIn,.3,0,60), audioFadeOut:number(rule.audioFadeOut,.3,0,60),
    layout:layout(rule.giftMediaOutput ?? rule.layout),
    open:rule.open === true
  };}) };
}

export function migrateGiftMediaCanvas(value, previous, next) {
  if (![previous?.width, previous?.height, next?.width, next?.height].every(number=>Number.isFinite(number)&&number>0)) return value;
  const heightFactor = (next.width / next.height) / (previous.width / previous.height);
  const normalized = normalizeGiftMediaConfig(value);
  return {...normalized, rules:normalized.rules.map(rule=>{
    const knowsAspect = rule.video?.width > 0 && rule.video?.height > 0;
    return knowsAspect ? rule : {...rule,layout:{...rule.layout,height:rule.layout.height*heightFactor}};
  })};
}

export function giftMediaFiles(rule) {
  return [...new Set([rule.video,rule.audio,...(rule.videoFolder?.items||[]),...(rule.audioFolder?.items||[])]
    .filter(Boolean).flatMap(media=>[media.path,media.audioPath,media.playbackPath]).filter(Boolean))];
}
function layout(value) {
  return {x:number(value?.x,.5,0,1),y:number(value?.y,.5,0,1),width:number(value?.width,.4,1e-8,2),height:number(value?.height,.4,1e-8,2)};
}
function media(value) {
  return value && typeof value.path === 'string' && value.path ? {
    path:value.path, name:String(value.name || ''), duration:number(value.duration,0,0,86400),
    width:number(value.width,0,0,32768), height:number(value.height,0,0,32768), audioPath:String(value.audioPath || ''),
    ...(typeof value.playbackPath === 'string' && value.playbackPath && ['video','alpha-sbs'].includes(value.playbackFormat) ? {
      playbackPath:value.playbackPath, playbackFormat:value.playbackFormat,
      ...(value.playbackFormat === 'alpha-sbs' ? {packedWidth:number(value.packedWidth,Math.ceil(Number(value.width)/2)*4,2,65536),packedHeight:number(value.packedHeight,Math.ceil(Number(value.height)/2)*2,2,32768)} : {})
    } : {})
  } : null;
}
function folder(value) {
  return value && typeof value.path === 'string' && value.path ? {
    path:value.path, name:String(value.name || value.path),
    items:(Array.isArray(value.items) ? value.items : []).map(media).filter(Boolean),
    failed:(Array.isArray(value.failed) ? value.failed : []).map(entry => ({name:String(entry?.name || ''),error:String(entry?.error || '')}))
  } : null;
}
