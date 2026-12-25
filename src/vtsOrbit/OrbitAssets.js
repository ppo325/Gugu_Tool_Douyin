import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {normalizeSenderStyle} from '../vtsInteraction/interactionConfig.js';

const MAX_BYTES=5*1024*1024;
const fallbackUrl=new URL('../overlay/vote-prison-assets/images/gift-heart.png',import.meta.url);
function imageType(bytes){
 if(bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))return 'image/png';
 if(bytes[0]===255&&bytes[1]===216)return 'image/jpeg';
 if(bytes.subarray(0,3).toString()==='GIF')return 'image/gif';
 if(bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP')return 'image/webp';
 throw Error('礼物图片格式不支持');
}
async function download(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('礼物图片下载失败');
 if(Number(response.headers.get('content-length'))>MAX_BYTES)throw Error('礼物图片超过5MB');
 const reader=response.body.getReader(),chunks=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('礼物图片超过5MB');chunks.push(Buffer.from(value));}}
 catch(error){await reader.cancel().catch(()=>{});throw error;}finally{reader.releaseLock();}
 return Buffer.concat(chunks);
}
export class OrbitAssets {
 constructor({renderCanvas,fetchImage=download,fallbackImage=()=>readFile(fallbackUrl)}={}){Object.assign(this,{renderCanvas,fetchImage,fallbackImage});this.sources=new Map();this.avatars=new Map();this.rendered=new Map();}
 _remember(map,key,make,limit){
  if(map.has(key)){const value=map.get(key);map.delete(key);map.set(key,value);return value;}
  const promise=Promise.resolve().then(make).catch(error=>{if(map.get(key)===promise)map.delete(key);throw error;});map.set(key,promise);
  while(map.size>limit)map.delete(map.keys().next().value);return promise;
 }
 async _source(source){
  return this._remember(this.sources,source,async()=>{
   let bytes;
   try{
    if(/^https?:\/\//i.test(source))bytes=await this.fetchImage(source);
    else if(/^data:image\/(png|jpeg|gif|webp);base64,/i.test(source))bytes=Buffer.from(source.split(',')[1],'base64');
    else throw Error('无礼物图片');
    if(bytes.length>MAX_BYTES)throw Error('礼物图片超过5MB');imageType(bytes);
   }catch{bytes=await this.fallbackImage();}
   return 'data:'+imageType(bytes)+';base64,'+bytes.toString('base64');
  },12);
 }
 async _avatar(source){
  if(!source)return '';
  return this._remember(this.avatars,source,async()=>{
   try{
    const bytes=/^https?:\/\//i.test(source)?await this.fetchImage(source):/^data:image\/(png|jpeg|gif|webp);base64,/i.test(source)?Buffer.from(source.split(',')[1],'base64'):null;
    if(!bytes||bytes.length>MAX_BYTES)return '';
    return 'data:'+imageType(bytes)+';base64,'+bytes.toString('base64');
   }catch{return '';}
  },64);
 }
 async prepareGift(gift={},count=1,style){
  const image=await this._source(String(gift.giftImageUrl||gift.giftIcon||gift.image||''));
  let sender;
  if(style){
   const senderStyle=normalizeSenderStyle(style);
   if(senderStyle.avatarEnabled||senderStyle.nameEnabled)sender={
    userId:String(gift.userId??gift.douyinId??gift.secUid??gift.nickname??''),
    nickname:String(gift.nickname||gift.userName||gift.userId||'神秘观众').replace(/[\u0000-\u001f\u007f]/g,'').slice(0,100),
    avatar:senderStyle.avatarEnabled?await this._avatar(String(gift.avatarUrl||'')):'',style:senderStyle,
   };
  }
  return this._render({kind:'gift',image,count,...(sender?{sender}:{})});
 }
 async prepareBonk(source){return this._render({kind:'throw',image:await this._source(String(source||''))});}
 prepareMarker(kind){return this._render({kind:['head','orbit-hit'].includes(kind)?kind:'orbit'});}
 _render(payload){
  const digest=createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0,16);
  return this._remember(this.rendered,digest,async()=>{
   const rendered=await this.renderCanvas(payload),base64=typeof rendered==='string'?rendered:rendered?.base64;
   if(!base64||Buffer.byteLength(base64,'base64')>=MAX_BYTES)throw Error('礼物纹理生成失败或超过5MB');
   const bounds=rendered?.giftBounds;
   const giftBounds=bounds&&['centerX','centerY','halfWidth','halfHeight'].every(key=>Number.isFinite(bounds[key]))?bounds:
    payload.kind==='gift'||payload.kind==='throw'?{centerX:0,centerY:24/384,halfWidth:150/384,halfHeight:150/384}:undefined;
   return {fileName:'gugu-orbit-'+digest+'.png',base64,...(giftBounds?{giftBounds}:{}),...(rendered?.textureSize?{textureSize:rendered.textureSize}:{})};
  },48);
 }
 clear(){this.sources.clear();this.avatars.clear();this.rendered.clear();}
}
