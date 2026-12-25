import {readFile,mkdir,writeFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

// Imported assets remain available when the original file is moved or removed.
export async function importManagedImage(source,directory){
 const info=await stat(source);
 if(!info.isFile()||info.size>32*1024*1024)throw Error('请选择 32MB 以内的图片');
 const data=await readFile(source);
 let ext='';
 if(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))ext='png';
 else if(data[0]===255&&data[1]===216&&data[2]===255)ext='jpg';
 else if(['GIF87a','GIF89a'].includes(data.toString('ascii',0,6)))ext='gif';
 else if(data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP')ext='webp';
 if(!ext)throw Error('不支持的图片，请选择 PNG、JPEG、WebP 或 GIF');
 await mkdir(directory,{recursive:true});
 const path=join(directory,createHash('sha256').update(data).digest('hex')+'.'+ext);
 await writeFile(path,data);return path;
}
