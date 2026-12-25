import {createHash,createPublicKey,verify,randomUUID} from 'node:crypto';
import {createReadStream,createWriteStream} from 'node:fs';
import {mkdir,rm,link,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {pipeline} from 'node:stream/promises';
import semver from 'semver';

const maxSize=768*1024*1024;
export function signedFields({product,version,sha256,size}){
  return Buffer.from(JSON.stringify([product,version,sha256,size]));
}
export async function hashFile(path){
  const hash=createHash('sha256');
  for await(const chunk of createReadStream(path))hash.update(chunk);
  return hash.digest('hex');
}
export async function checkFile(update){
  const info=await lstat(update.path);
  if(!info.isFile()||info.size!==update.size||await hashFile(update.path)!==update.sha256)throw Error('新版文件校验失败，已保留当前版本');
  return update;
}
async function request(url,fetcher,timeout){
  const response=await fetcher(url,{signal:AbortSignal.timeout(timeout),headers:{'User-Agent':'Gugu-Toolbox-Releases'}});
  if(response.status===404&&(url.endsWith('/releases/latest')||url.includes('/releases/latest/download/')))return null;
  if(!response.ok)throw Object.assign(Error('GitHub 请求失败 ('+response.status+')'),{status:response.status});
  if(response.url && new URL(response.url).protocol!=='https:')throw Error('下载地址无效');
  return response;
}
async function json(url,fetcher){
  const response=await request(url,fetcher,20000);if(!response)return null;
  let count=0;const chunks=[];
  for await(const chunk of response.body){count+=chunk.length;if(count>1048576)throw Error('版本信息过大');chunks.push(chunk);}
  return JSON.parse(Buffer.concat(chunks).toString());
}
export async function downloadLatest({repo,publicKey,product,current,folder,fetcher=fetch,progress=()=>{}}){
  if(!/^[a-z0-9][a-z0-9-]*[/][a-z0-9_-][a-z0-9_.-]*$/i.test(repo)||!publicKey)throw Error('尚未配置 GitHub 发布仓库和校验公钥');

  const releases='https://github.com/'+repo+'/releases/';
  let release,manifest;
  try{
    release=await json('https://api.github.com/repos/'+repo+'/releases/latest',fetcher);
  }catch(e){
    if(![403,429].includes(e.status))throw e;
    // Shared network addresses can exhaust the anonymous API quota.
    // GitHub also exposes stable assets directly, still signed and verified below.
    manifest=await json(releases+'latest/download/'+product+'.json',fetcher);
    if(manifest)release={tag_name:'v'+manifest.version};
  }
  if(!release)return null;
  const tag=String(release.tag_name),version=tag.replace(/^v/,'');
  if(release.draft||release.prerelease||!/^v?[0-9]+[.][0-9]+[.][0-9]+$/.test(tag)||!semver.valid(version)||!semver.gt(version,current))return null;
  const base=releases+'download/'+tag+'/';
  const name=product+'-'+version+'.exe';
  const data=manifest??await json(base+product+'.json',fetcher);
  const key=createPublicKey(publicKey);
  if(data.product!==product||data.version!==version||!Number.isSafeInteger(data.size)||data.size<1||data.size>maxSize||
    !/^[0-9a-f]{64}$/.test(data.sha256)||key.asymmetricKeyType!=='ed25519'||
    !verify(null,signedFields(data),key,Buffer.from(data.signature||'','base64')))throw Error('发布签名无效，已停止更新');
  const update={version,size:data.size,sha256:data.sha256,path:join(folder,name)};
  await mkdir(folder,{recursive:true});
  try{return await checkFile(update);}catch(e){if(e.code!=='ENOENT')throw e;}
  const temp=update.path+'.'+randomUUID()+'.part';
  try{
    const response=await request(base+name,fetcher,600000);let received=0;
    await pipeline(response.body,async function*(stream){
      for await(const bytes of stream){
        received+=bytes.length;if(received>data.size)throw Error('更新文件大小不符');
        progress(Math.floor(100*received/data.size));yield bytes;
      }
    },createWriteStream(temp,{flags:'wx'}));
    await checkFile({...update,path:temp});
    await link(temp,update.path);return update;
  }finally{await rm(temp,{force:true});}
}
