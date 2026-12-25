import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {mkdtemp,writeFile,rm,readdir} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {downloadLatest,checkFile,signedFields} from '../src/updates/release.js';

test('stable release requires the correct platform, signature and file digest',async t=>{
 const folder=await mkdtemp(join(tmpdir(),'gugu-release-'));t.after(()=>rm(folder,{recursive:true,force:true}));
 const {publicKey,privateKey}=generateKeyPairSync('ed25519');
 const bytes=Buffer.from('test-only');const product='client-a';
 const data={product,version:'2.0.0',size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
 data.signature=sign(null,signedFields(data),privateKey).toString('base64');
 let content=Buffer.from('bad-bytes');let downloads=0;
 const options={repo:'example/test',product,folder,current:'1.0.0',publicKey:publicKey.export({type:'spki',format:'pem'}),fetcher:async url=>{
   assert.ok(url.startsWith('https://'));
   if(url.endsWith('/latest'))return Response.json({tag_name:'v2.0.0'});
   if(url.endsWith('.json'))return Response.json(data);
   downloads++;return new Response(content);
 }};
 assert.equal(await downloadLatest({...options,current:'2.0.1'}),null);
 await assert.rejects(downloadLatest({...options,product:'client-b'}),/签名/);
 data.size++;await assert.rejects(downloadLatest(options),/签名/);data.size--;assert.equal(downloads,0);
 await assert.rejects(downloadLatest(options),/校验/);assert.deepEqual(await readdir(folder),[]);
 content=bytes;const update=await downloadLatest(options);assert.equal(update.version,'2.0.0');
 assert.deepEqual(await downloadLatest(options),update);assert.equal(downloads,2);

 const limited={...options,fetcher:async url=>url.endsWith('/latest')?new Response(null,{status:403}):options.fetcher(url)};
 assert.deepEqual(await downloadLatest(limited),update);
 data.size++;await assert.rejects(downloadLatest(limited),/签名/);data.size--;
 await writeFile(update.path,'corrupted');await assert.rejects(checkFile(update),/校验/);
});

test('an empty release channel has no update',async()=>{
  assert.equal(await downloadLatest({repo:'sample/project',publicKey:'test',fetcher:async()=>new Response(null,{status:404})}),null);
});
