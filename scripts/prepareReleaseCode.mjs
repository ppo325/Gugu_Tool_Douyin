import {minify} from 'terser';
import {readFile,writeFile,rm,mkdir,readdir,lstat} from 'node:fs/promises';
import {dirname,join,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=resolve('src'),stage=resolve('.release-code');
const digest=b=>createHash('sha256').update(b).digest('hex');
export const isCode=file=>/^src\/.*\.(js|cjs|mjs)$/.test(file);
export function verifyReleaseCode(file,original,packed,manifest){
 const info=manifest[file];
 if(!info||digest(original)!==info.source||digest(packed)!==info.output)
  throw Error('Source or generated code changed after staging: '+file);
}
export default async function prepare(){
 const manifest={};
 let before=0,after=0;
 if(relative(process.cwd(),stage)!=='.release-code') throw Error('Invalid staging directory');
 if((await lstat(stage).catch(e=>{if(e.code!=='ENOENT')throw e}))?.isSymbolicLink())throw Error('Unexpected staging link');
 if((await readdir(stage,{recursive:true,withFileTypes:true}).catch(e=>{if(e.code==='ENOENT')return [];throw e})).some(item=>item.isSymbolicLink()))throw Error('Unexpected link in staging directory');
 await rm(stage,{recursive:true,force:true});
 await mkdir(stage,{recursive:true});
 for(const name of await readdir(root,{recursive:true})){
  const file='src/'+name.replaceAll('\\','/');
  if(!isCode(file))continue;
  const source=await readFile(join(root,name));
  // Preserve script globals, function/class identities, exports and public properties.
  const module=!file.endsWith('.cjs')&&!file.endsWith('/preload.js')&&/^\s*(?:import |export )/m.test(source.toString());
  const {code}=await minify(source.toString(),{module,ecma:2022,keep_classnames:true,keep_fnames:true,
   compress:file.endsWith('orbitAssetPainter.js')?false:{passes:2,unsafe:false,keep_fargs:true},mangle:{toplevel:false},format:{comments:'some',inline_script:false}});
  const output=Buffer.from(code+'\n'),data=output.length<source.length?output:source;
  const dest=join(stage,name);
  await mkdir(dirname(dest),{recursive:true});await writeFile(dest,data);
  manifest[file]={source:digest(source),output:digest(data)};
  before+=source.length;after+=data.length;
 }
 await writeFile('.release-manifest.json',JSON.stringify(manifest));
 console.log('JS bytes',before,'->',after);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await prepare();
