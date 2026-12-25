import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createReadStream,createWriteStream,realpathSync} from 'node:fs';
import {mkdir,readFile,writeFile,readdir,stat,open,rename,unlink} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const execute=promisify(execFile);
export async function compileLauncher(destination,{administrator=true}={}){
 const compiler=join(process.env.WINDIR||'C:/Windows','Microsoft.NET/Framework64/v4.0.30319/csc.exe');
 const args=['/nologo','/target:winexe','/platform:x64','/optimize+','/utf8output','/out:'+resolve(destination),'/win32icon:'+resolve('src/assets/Oni_Soup.ico'),'/reference:System.Windows.Forms.dll','/reference:System.Drawing.dll','/reference:System.IO.Compression.dll','/reference:System.IO.Compression.FileSystem.dll'];
 if(administrator)args.push('/win32manifest:'+resolve('native-launcher/app.manifest'));
 else {
  const manifest=destination+'.manifest';
  await writeFile(manifest,(await readFile('native-launcher/app.manifest','utf8')).replace('requireAdministrator','asInvoker'));
  args.push('/win32manifest:'+resolve(manifest));
 }
 args.push(resolve('native-launcher/Launcher.cs'));
 const {author,productName,version}=JSON.parse(await readFile('package.json','utf8'));
 const metadata=resolve(destination)+'.metadata.cs';
 const fields={Company:author,Title:productName,Product:productName,Copyright:'Copyright © '+new Date().getFullYear()+' '+author,FileVersion:version,InformationalVersion:version};
 const source=Object.entries(fields).map(([key,value])=>'[assembly: System.Reflection.Assembly'+key+'('+JSON.stringify(value)+')]').join('\n');
 await writeFile(metadata,'\ufeff'+source,{flag:'wx'});
 try{await execute(compiler,[...args,metadata],{windowsHide:true,maxBuffer:2e6});}
 finally{await unlink(metadata);}
}
export async function appendPayload(stub,payload,destination){
 const temporary=destination+'.building';
 await pipeline(createReadStream(stub),createWriteStream(temporary));
 const sha=createHash('sha256');for await(const chunk of createReadStream(payload))sha.update(chunk);
 await pipeline(createReadStream(payload),createWriteStream(temporary,{flags:'a'}));
 const footer=Buffer.alloc(48);footer.writeBigInt64LE(BigInt((await stat(payload)).size));sha.digest().copy(footer,8);footer.write('GUGUPKG1',40,'ascii');
 const file=await open(temporary,'a');try{await file.write(footer);}finally{await file.close();}
 await rename(temporary,destination);
}
async function build(){
 const info=JSON.parse(await readFile('package.json','utf8')),output=resolve(info.build.directories.output),unpacked=join(output,'win-unpacked');
 await mkdir(output,{recursive:true});
 await writeFile(join(unpacked,'.gugu-launcher'),info.version+'\n'+info.productName+'.exe\n');
 const toolsRoot=join(process.env.LOCALAPPDATA,'electron-builder/Cache/7zip@1.0.0');
 const tool=join(toolsRoot,(await readdir(toolsRoot)).find(n=>n.startsWith('7zip-win-x64')),'bin/7za.exe');
 const archive=join(output,'application-'+Date.now()+'.zip'),stub=join(output,'startup-loader.exe');
 console.log('Building native startup window and reusable application cache…');
 await compileLauncher(stub);
 // Retain ZIP Deflate for Windows/.NET extraction. A longer match search
 // reduces the download while keeping the release build time practical.
 await execute(tool,['a','-tzip','-mcu=on','-mm=Deflate','-mx=7','-mfb=96','-mpass=3','-mmt=4',archive,'.'],{cwd:unpacked,windowsHide:true,maxBuffer:2e6});
 await appendPayload(stub,archive,join(output,info.build.portable.artifactName));
 console.log(JSON.stringify({version:info.version,launcher:true,payloadBytes:(await stat(archive)).size}));
}
if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url))await build();
