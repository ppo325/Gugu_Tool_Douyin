import {app,BrowserWindow,dialog,globalShortcut} from 'electron';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {Server} from 'node:net';

const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const archive=process.env.BUNDLE?path.resolve(pkg.build.directories.output,'win-unpacked/resources/app.asar'):process.cwd();
app.setAppPath(archive);
const moduleUrl=name=>pathToFileURL(path.join(archive,'src',name)).href;
const listen=Server.prototype.listen;
Server.prototype.listen=function(...args){if([1099,17902].includes(args[0]))args[0]=0;return listen.apply(this,args);};
// Keep the test independent of shortcuts already registered by the running desktop release.
const shortcuts = new Set();
globalShortcut.register = key => shortcuts.has(key) ? false : (shortcuts.add(key), true);
globalShortcut.unregister = key => { shortcuts.delete(key); };
globalShortcut.unregisterAll = () => shortcuts.clear();
const {BrowserCaptureServer}=await import(moduleUrl('modules/danmaku/legacy/dist/main/capture/browserCaptureServer.js'));
const getUrl=BrowserCaptureServer.prototype.getUrl;
BrowserCaptureServer.prototype.getUrl=function(){const url=new URL(getUrl.call(this)),address=this.server?.address();if(address&&typeof address==='object')url.port=address.port;return url.href;};
const {OverlayServer}=await import(moduleUrl('overlay/overlayServer.js'));
const start=OverlayServer.prototype.start;
OverlayServer.prototype.start=async function(){await start.call(this);this.port=this.server.address().port;return this;};
// Development Electron starts the packaged JavaScript with the packaged native dependencies.
const resources=process.env.BUNDLE?path.dirname(archive):process.cwd();
const {FfmpegDecoder}=await import(moduleUrl('keySound/FfmpegDecoder.js'));
const runFfmpeg=FfmpegDecoder.prototype.run;
FfmpegDecoder.prototype.run=function(...args){
  this.ffmpegPath=path.join(resources,'app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe');
  return runFfmpeg.apply(this,args);
};
const {NativeAudioHost}=await import(moduleUrl('nativeAudio/NativeAudioHost.js'));
const startNative=NativeAudioHost.prototype.start;
NativeAudioHost.prototype.start=function(){
  this.executablePath=path.join(resources,'resources/native-audio-host/GuguNativeAudio.exe');
  return startNative.call(this);
};
const failures=[];setTimeout(()=>{console.error('timeout',failures);app.exit(1);},40000).unref();
dialog.showErrorBox=(title,message)=>failures.push(`${title}: ${message}`);
const run=(win,code)=>win.webContents.executeJavaScript(code);
const wait=async(fn,label)=>{for(let n=0;n<400;n++){if(failures.length)throw Error(failures.join(';'));const result=await fn();if(result)return result;await new Promise(resolve=>setTimeout(resolve,50));}throw Error(label);};

if(!process.env.APPDATA?.includes('studio-qa-')) throw Error('Requires disposable user directory');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
BrowserWindow.prototype.show=function(){this.setOpacity(0);this.showInactive()};
app.on('web-contents-created',(_,wc)=>wc.on('console-message',e=>{if(e.level==='error'&&!e.message.includes('upgrade-insecure'))console.error(e.message.slice(0,190))}));
const {SharedCaptureClient}=await import(moduleUrl('shared/captureClient.js'));
let testClient;
const originalConnect=SharedCaptureClient.prototype.connect;
SharedCaptureClient.prototype.connect=function(){testClient=this;return originalConnect.call(this);};
await import(moduleUrl('outputBootstrap.js'));
async function check(){
try {
const main=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/renderer/index.html')),'main');
const js=s=>run(main,s);
await wait(()=>js('!!document.querySelector("#danmakuFrame")?.contentDocument?.querySelector(".simpleLayout")'),'embedded settings');
fs.mkdirSync('outputs',{recursive:true}); const dir='outputs/'+process.env.SET+'-';
async function capture(win) {
  for(let n=0;n<5;n++) {
    try{return await win.webContents.capturePage(undefined,{stayHidden:true});}
    catch(err){if(n===4)throw err;await delay(250);}
  }
}
const shot=async name=>{await delay(320); const img=await capture(main);fs.writeFileSync(dir+name+'.png',img.toPNG());console.log(name,await js("JSON.stringify([innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,document.querySelector('.module-workspace:not([hidden])')?.id])"))};
const size=async(w,h)=>{main.setContentSize(w,h);await delay(200)};
await size(1210,865);
const click=selector=>js('document.querySelector('+JSON.stringify(selector)+').click()');
const field=async(k,value)=>js('(()=>{const el=document.querySelector(\'[data-editor] [data-key="'+k+'"]\');el.value='+JSON.stringify(value)+';el.dispatchEvent(new Event("input",{bubbles:true}));})()');
const get=()=>js("window.zazale.statisticsAction('state')");
await click('[data-module="statistics"]');
await wait(()=>js('!!document.querySelector("#statisticsWorkspace [data-do=giftTotal]")'),'open statistics');
await click('[data-output-module-switch=statistics]');
await wait(async()=>(await get()).enabled,'module enabled');
const fansPacket=n=>testClient.emit('packet',{type:'status',status:{connected:true,running:true,room:'123',extraInfo:{statistics:{fans:n}}}});
const fansReading='document.querySelector(".st-scene .goal-card [data-part=value]")?.textContent';
await click('[data-do=fans]');
await field('target',10000);
const rounded='[...document.querySelectorAll(".goal-card [data-part]")].filter(s=>s.shadowRoot?.querySelector("svg[stroke-linejoin=round]")&&s.shadowRoot.querySelector("text").textContent===s.textContent).length';
for(const part of ['title','value','percent'])await field(part+'Stroke',8);
assert.equal(await js(rounded),3);
await field('titleStroke',0);
assert.equal(await js('document.querySelector(".st-scene [data-part=title]").shadowRoot.querySelector("svg").style.display'),'none');
await field('titleStroke',20);
assert.ok((await js(fansReading)).includes('—'));
await click('#statisticsWorkspace [data-do=save]');
await wait(async()=>(await get()).rules.length===1,'save fans');
fansPacket(8123);
await wait(()=>js('document.querySelector("[data-reading]")?.textContent.includes("8,123")'),'first reading');
await click('[data-do=edit]');
await wait(async()=>(await js(fansReading))?.includes('8,123'),'edit reflects live value');
fansPacket(12020);
await wait(async()=>(await js(fansReading))?.includes('12,020'),'edit refresh');
assert.equal(await js('document.querySelector(".st-scene [data-part=percent]").textContent'),'120.2%');
await click('#statisticsWorkspace [data-do=save]');
await wait(()=>js('document.querySelector("#statisticsWorkspace [data-editor]").hidden'),'closed');
await wait(()=>js('document.querySelector(".st-meter i").style.width==="100%"'),'full bar');
const fanOutput=new BrowserWindow({width:900,height:620,show:false,webPreferences:{backgroundThrottling:false}});
await js("window.zazale.save({browserSources:{foreground:true,background:true}})");
await fanOutput.loadURL((await js('window.zazale.state()')).browserUrls.foreground);
const outputNumber='document.querySelector(".goal-card [data-part=value]")?.textContent';
await wait(async()=>(await run(fanOutput,outputNumber))?.includes('12,020'),'output number');
assert.equal(await run(fanOutput,rounded),3);
fansPacket(6120);
await wait(async()=>(await run(fanOutput,outputNumber))?.includes('6,120'),'output decrease');
assert.ok((await run(fanOutput,'document.querySelector(".goal-card .goal-fill").style.clipPath')).includes('38.8%'));
assert.equal(await run(fanOutput,rounded),3);console.log('OUTLINE_OK');console.log('FANS_UI_OK');fanOutput.destroy();
await js("window.zazale.statisticsAction('delete',{id:"+JSON.stringify((await get()).rules[0].id)+"})");
await wait(()=>js('!!document.querySelector("[data-do=giftTotal]")'),'empty');
await click('[data-do=giftTotal]');
await field('type','manual');await field('name','解锁新衣服');await field('target',1000);
await js("document.querySelectorAll('#statisticsWorkspace details')[1].open=true");
await js("scrollTo(0,0)");
await shot('editor');
await click('#statisticsWorkspace [data-do=save]');
await wait(async()=>(await get()).rules.length===1,'save');
const id=(await get()).rules[0].id;
const call=(op,payload)=>js('window.zazale.statisticsAction('+JSON.stringify(op)+','+JSON.stringify(payload)+')');
await call('adjust',{id,op:'add',value:682});
await js("scrollTo(0,0)");await shot('item');
const state=await js('window.zazale.getState?.()||window.zazale.state()');
// Disable overlapping default editors in this temporary profile only.
for(const [module,on] of Object.entries(state.config.outputModules.enabled)){
 if(on&&module!=='statistics')await js('window.zazale.setOutputModuleEnabled('+JSON.stringify(module)+',false)');
}
const out=new BrowserWindow({width:900,height:620,show:false,webPreferences:{backgroundThrottling:false}});
await js("window.zazale.save({browserSources:{foreground:true,background:true}})");
await out.loadURL(state.browserUrls.foreground);


await wait(()=>run(out,'document.querySelector(".goal-card [data-part=value]")?.textContent.includes("682")'),'rendered output');
await js("window.zazale.outputWindow('foreground','move')");
await wait(()=>run(out,'!!document.querySelector(".goal-edit.output-editor-active:not([hidden])")'),'edit mode');
await run(out,'document.querySelector(".goal-edit .output-editor-lock").click()');
await wait(async()=>await js('window.zazale.state().then(s=>s.config.editorLocks["statistics:'+id+'"])'),'lock saved');
await run(out,'document.querySelector(".goal-edit .output-editor-lock").click()');
await wait(async()=>await js('window.zazale.state().then(s=>!s.config.editorLocks["statistics:'+id+'"])'),'unlocked');
await wait(()=>run(out,'!document.querySelector(".goal-edit").classList.contains("output-editor-locked")'),'confirmed unlock');
await delay(120);
const before=(await get()).rules[0].view;
async function drag(sel,dx){
 const pos=await run(out,'(()=>{const r=document.querySelector("'+sel+'").getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)}})()');
 assert.ok(await run(out,'!!document.elementFromPoint('+pos.x+','+pos.y+')?.closest("'+sel+'")'),sel+' blocked by '+await run(out,'document.elementFromPoint('+pos.x+','+pos.y+')?.outerHTML.slice(0,140)'));
 for(const [type,off] of [['mouseMove',0],['mouseDown',0],['mouseMove',dx],['mouseUp',dx]]){
  out.webContents.sendInputEvent({type,x:pos.x+off,y:pos.y,button:'left',clickCount:1});
  await delay(40);
 }
}
await drag('.goal-edit',50);
await wait(async()=>(await get()).rules[0].view.x>before.x,'drag position');
await drag('.goal-edit .browser-resize-handle',28);
await wait(async()=>(await get()).rules[0].view.scale>before.scale,'drag size');
await js("window.zazale.outputWindow('foreground','move')");
const r=(await get()).rules[0];
dialog.showOpenDialog=async()=>({canceled:false,filePaths:[path.resolve('src/headRing/anchor.png')]});
const key=await call('image',{});
assert.ok(key.startsWith('upload/'));
for(const shape of ['ring','steps','vertical','number','image']){
 const view={...r.view,width:190,shape,image:key,icon:key,iconOn:true,group:'示例',axis:'row'};
 const rule={...r,id:'sample-'+shape,name:shape,visible:true};
 await call('save',{rule,view});await call('adjust',{id:rule.id,op:'set',value:510});
}
await wait(()=>run(out,'document.querySelectorAll(".goal-card").length===6'),'six shapes');
await wait(()=>run(out,'document.querySelector(".goal-card[data-shape=image] img")?.naturalWidth>0'),'local image available');
assert.ok(await run(out,'document.querySelector(".goal-card[data-shape=image] .goal-fill").style.maskImage.includes("statistics-image")'));
await delay(520);
assert.equal(await run(out,'document.querySelectorAll(".goal-group").length'),2);
await js("window.zazale.setOutputLayerOrder({background:['statistics'],foreground:[]})");
await wait(()=>run(out,'document.querySelector("#statisticsHost").hidden'),'moved off foreground');
await out.loadURL(state.browserUrls.background);
await wait(()=>run(out,'document.querySelectorAll(".goal-card").length===6'),'moved to background');
await js("document.querySelector('[data-module=statistics]').click()");
await delay(250);
if(failures.length)throw Error(failures.join(';'));
console.log('STATISTICS_SMOKE_OK');app.quit();
}catch(e){console.error(e,failures);app.exit(1);}
}
void check();
