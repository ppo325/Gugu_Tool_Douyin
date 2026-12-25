import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
let bridge;
export function loadVideoBridge(){
 if(process.platform!=='win32')throw Error('Spout / NDI 原生输出目前仅支持 Windows x64');
 const file=process.resourcesPath&&existsSync(path.join(process.resourcesPath,'resources/native-video-output/video-output.node'))?path.join(process.resourcesPath,'resources/native-video-output/video-output.node'):fileURLToPath(new URL('../../resources/native-video-output/video-output.node',import.meta.url));
 return bridge??=require(file);
}
export function findNdiRuntime(env=process.env){
 const folders=[env.NDI_RUNTIME_DIR_V6,env.NDI_RUNTIME_DIR_V5,...[env.ProgramFiles||'C:/Program Files',env['ProgramFiles(x86)']].filter(Boolean).flatMap(p=>['NDI/NDI 6 Runtime/v6','NDI/NDI 6 Runtime','NDI/NDI 6 Tools/Runtime','NDI/NDI 5 Runtime/v5','NDI/NDI 5 Tools/Runtime'].map(n=>path.join(p,n)))];
 return folders.filter(Boolean).map(p=>path.join(p,'Processing.NDI.Lib.x64.dll')).find(p=>existsSync(p))||'';
}
export function probeNdiRuntime(){try{const path=findNdiRuntime();return {...loadVideoBridge().probeNdi(path),path};}catch(error){return {available:false,path:'',error:error.message};}}
