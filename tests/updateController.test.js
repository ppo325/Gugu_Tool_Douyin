import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {EventEmitter,once} from 'node:events';
import {generateKeyPairSync,createHash,sign} from 'node:crypto';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {signedFields} from '../src/updates/release.js';

test('switch requires consent, idle stream and valid cached file',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'gugu-update-test-'));
  const app=new EventEmitter(),webContents=new EventEmitter();
  const previous=globalThis.fetch;
  t.after(async()=>{app.emit('before-quit');globalThis.fetch=previous;await rm(dir,{recursive:true,force:true});});
  const {publicKey,privateKey}=generateKeyPairSync('ed25519');
  const channel={repo:'sample/project',product:'test-client',publicKey:publicKey.export({format:'pem',type:'spki'})};
  const hooks=registerHooks({load(url,context,next){
    if(url.endsWith('/updates/channel.js'))return {format:'module',shortCircuit:true,source:'export const channel='+JSON.stringify(channel)};
    return next(url,context);
  }});
  const {installUpdates}=await import('../src/updates/controller.js');hooks.deregister();
  const bytes=Buffer.from('mock file');
  const data={product:channel.product,version:'2.0.0',size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  data.signature=sign(null,signedFields(data),privateKey).toString('base64');
  let requests=0,action,busy=true,decision=0,prompts=0;
  globalThis.fetch=async url=>{
    requests++;
    if(url.endsWith('/latest'))return Response.json({tag_name:'v2.0.0'});
    if(url.endsWith('.json'))return Response.json(data);
    return new Response(bytes);
  };
  const calls=[];
  Object.assign(app,{isPackaged:true,getVersion:()=> '1.0.0',getPath:()=>dir,relaunch:o=>calls.push(o.execPath),quit:()=>calls.push('quit')});
  webContents.send=(_,s)=>{if(s.version)webContents.emit('ready',s);};
  const win={webContents,isDestroyed:()=>false};
  installUpdates({app,getWindow:()=>win,requireSender:event=>assert.equal(event,win),online:()=>busy,
    ipcMain:{handle:(name,handler)=>{assert.equal(name,'release:action');action=handler;}},
    dialog:{showMessageBox:async()=>{prompts++;if(decision===2)busy=true;return {response:decision?1:0};}}});
  const ready=once(webContents,'ready',{signal:AbortSignal.timeout(4000)});
  webContents.emit('did-finish-load');assert.equal((await ready)[0].version,'2.0.0');assert.equal(requests,3);
  await action(win);assert.equal(prompts,0);
  busy=false;await action(win);assert.equal(prompts,1);assert.deepEqual(calls,[]);
  decision=2;await action(win);assert.deepEqual(calls,[]);
  const path=join(dir,'GuguToolbox','test-client-2.0.0.exe');
  busy=false;decision=1;await writeFile(path,'bad bytes');assert.match((await action(win)).text,/校验失败/);assert.deepEqual(calls,[]);
  await writeFile(path,bytes);await action(win);await action(win);assert.deepEqual(calls,[path,'quit']);
});
