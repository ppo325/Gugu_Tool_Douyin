import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {EventEmitter} from 'node:events';
import {createCustomTheme} from '../src/modules/danmaku/legacy/dist/shared/customThemes.js';
import {defaultConfig} from '../src/modules/danmaku/legacy/dist/shared/defaultConfig.js';

if(process.versions.electron){
 void(async()=>{
  const {app,BrowserWindow,ipcMain}=await import('electron');
  app.disableHardwareAcceleration();
  const profile=await mkdtemp(join(tmpdir(),'gugu-random-II-'));app.setPath('userData',profile);app.setPath('sessionData',profile);
  const config=structuredClone(defaultConfig);
  Object.assign(config.visual,{cardSkin:'fullscreenRandom',maxVisible:10,fullscreenRandomHoldSeconds:30,fullscreenRandomMotion:0});
  config.specialUsers=[{id:'a',match:'alice',label:'天使恶魔',dualFormEnabled:true,dualFormState:{form:'angel'},moonBoatEnabled:true,rocketEnabled:true,moonEnabled:true,crownEnabled:true},{id:'b',match:'bob',label:'另一位观众',dualFormEnabled:true}];
  let toolbox={danmakuConfig:config};const storeFile=join(profile,'config.json');
  const {createDanmakuConfigStore}=await import('../src/modules/danmaku/danmakuConfigStore.js');
  const store=createDanmakuConfigStore({defaultLegacyConfig:defaultConfig,getToolboxConfig:()=>toolbox,saveToolboxConfig:p=>{toolbox={...toolbox,...p};void writeFile(storeFile,JSON.stringify(toolbox))}});
  const {Server}=await import('node:net');const listen=Server.prototype.listen;
  Server.prototype.listen=function(...args){if(args[0]===1099)args[0]=0;return listen.apply(this,args)};
  const {BrowserCaptureServer}=await import('../src/modules/danmaku/legacy/dist/main/capture/browserCaptureServer.js');
  const getUrl=BrowserCaptureServer.prototype.getUrl;
  BrowserCaptureServer.prototype.getUrl=function(){const u=new URL(getUrl.call(this));const address=this.server?.address();if(address&&typeof address==='object')u.port=address.port;return u.href};
  const renderer=fileURLToPath(new URL('../src/modules/danmaku/legacy/dist/renderer/',import.meta.url));
  const source=process.env.RANDOM_II_RENDER_ROOT?new URL(process.env.RANDOM_II_RENDER_ROOT):new URL('../src/modules/danmaku/legacy/dist/renderer/',import.meta.url);
  const browserCapture=new BrowserCaptureServer(store.load(),fileURLToPath(source));
  const capture=new EventEmitter();capture.updateConfig=()=>{};
  const {registerIpc}=await import('../src/modules/danmaku/legacy/dist/main/ipc/registerIpc.js');
  let overlay,control,browser,late,stage='setup';const errors=[];
  const runtime=registerIpc({configStore:store,capture,browserCapture,getControlWindow:()=>control,getOverlayWindow:()=>overlay,getThemeStudioWindow:()=>undefined});
  // Keep verification local and deterministic; these optional console services
  // are independent of renderer/config/message IPC being exercised here.
  for(const [name,result]of [['fonts:list',['Arial','Microsoft YaHei UI']],['sponsor-messages:status',{messages:[]}],['online-usage:status',{}],['updates:check',{}],['douyin:login-status',{loggedIn:false}],['capture:status',{}]]){ipcMain.removeHandler(name);ipcMain.handle(name,()=>result)}
  await app.whenReady();await browserCapture.waitUntilStarted();
  const create=preload=>{const w=new BrowserWindow({show:false,paintWhenInitiallyHidden:true,width:1400,height:1100,useContentSize:true,webPreferences:{backgroundThrottling:false,...(preload?{preload:fileURLToPath(new URL('../src/modules/danmaku/legacy/dist/preload.cjs',import.meta.url)),contextIsolation:true,sandbox:false}:{})}});w.webContents.on('console-message',(_e,...args)=>{const m=typeof args[0]==='object'?args[0]:{level:args[0],message:args[1]};if(m.level==='error'||m.level===3)errors.push(m.message)});return w};
  const run=(win,code)=>win.webContents.executeJavaScript(code),pause=ms=>new Promise(r=>setTimeout(r,ms));
  const until=async(fn,label)=>{for(let i=0;i<240;i++){if(await fn())return;await pause(25)}throw Error('Timeout '+label)};
  const both=async code=>Promise.all([run(overlay,code),run(browser,code)]);
  const message=(id,user,content='今晚的月色，分你一半。')=>({id,type:'chat',userId:user,douyinId:user,identityKey:user,roomId:'123',fanBadgeRoomId:'123',nickname:user==='alice'?'月光小狐狸':'另一位观众',content,timestamp:Date.now(),fanBadgeLevel:13});
  try{
   config.visual.customThemes=[createCustomTheme('custom-effect-test','自定义特效测试')];

   const reset=()=>{browserCapture.clearMessages();overlay.webContents.send('overlay:clear-messages');};
   overlay=create(true);browser=create(false);
   await overlay.loadURL(new URL('index.html?view=overlay',source).href);await browser.loadURL(browserCapture.getUrl());
   await until(async()=>(await both('!!document.querySelector(".isFullscreenRandom")')).every(Boolean),'two renderers');
   stage='random II';
   const next=store.load();
   delete next.visual.themeVisualSettings.fullscreenRandomII;
   delete next.visual.themeTextStyles.fullscreenRandomII;
   next.messages.gift=true;
   runtime.applyConfig(next);reset();await pause(150);
   control=create(true);await control.loadURL(new URL('index.html',source).href);
   const select=async skin=>{
    const button='document.querySelector("[data-skin='+skin+']")';
    await until(()=>run(control,'!!'+button),'button '+skin);
    await run(control,button+'.click()');
    await until(()=>store.load().visual.cardSkin===skin,'save '+skin);
    await pause(200);
   };
   await select('fullscreenRandomII');
   assert.equal(await run(control,"document.querySelector('[data-skin=fullscreenRandomII]').textContent"),'全屏随机II');
   assert.equal(await run(control,"document.querySelector('.iiPalette').nextElementSibling.querySelector('summary').textContent"),'整体画面');
   assert.equal(await run(control,"document.querySelector('.iiModes [aria-pressed=true]').dataset.mode"),'fixed');
   const groups=await run(control,`[...document.querySelectorAll('.skinCategory')].map(group=>({
     title:group.getAttribute('aria-label'),skins:[...group.querySelectorAll('[data-skin]')].map(b=>b.dataset.skin)
   }))`);
   assert.deepEqual(groups.map(g=>g.title),['固定主题','全屏主题']);
   assert.deepEqual(groups[1].skins.sort(),['christmas','fullscreenRandom','fullscreenRandomII']);
   assert.ok(groups[0].skins.length && groups[0].skins.every(s=>!groups[1].skins.includes(s)));
   const style=store.load();
   Object.assign(style.visual,{fullscreenRandomHoldSeconds:30,fullscreenRandomSize:32,fullscreenRandomMotion:0});
   runtime.applyConfig(style);await pause(200);
   const changeDesign=async key=>{
     await run(control,`document.querySelector('.idChoices [data-design='+${JSON.stringify(key)}+']').click()`);
     await run(control,'window.guguFlushConfiguration()');
     await until(()=>store.load().visual.identityBadges.design===key,'persist design '+key);
     await until(async()=>(await both("document.querySelector('.badges')?.dataset.design==='"+key+"'")).every(Boolean),'design '+key);
   };
   const first={...message('ii1' ,'alice','今天也要开播！'),member:true,guard:true,fanBadgeLevel:21};
   capture.emit('message',first);
   await until(async()=>(await both('!!document.querySelector(".randomIIFrame")')).every(Boolean),'both renderers');
   const frames=await both("document.querySelector('.randomIIFrame').getBoundingClientRect().width");
   await pause(1050);
   const info=await both(`(()=>{
    const card=document.querySelector('.randomII'),frame=card.querySelector('.randomIIFrame'),text=frame.querySelector('.cardTextPart');
    const r=frame.getBoundingClientRect(),t=text.getBoundingClientRect(),c=card.getBoundingClientRect();
    return {icons:card.querySelectorAll('.randomIIIcon').length,header:card.querySelector('header b').textContent,level:card.querySelector('.ii-fan span').textContent,
      gap:r.top-card.querySelector('header').getBoundingClientRect().bottom,
      outer:getComputedStyle(card).backgroundColor,shadow:getComputedStyle(frame).boxShadow,outerBorder:getComputedStyle(card).borderWidth,
      w:r.width,dx:t.x+t.width/2-r.x-r.width/2,dy:t.y+t.height/2-r.y-r.height/2,
      rect:{x:Math.max(0,Math.floor(c.x)-45),y:Math.max(0,Math.floor(c.y)-45),width:Math.ceil(c.width)+90,height:Math.ceil(c.height)+90}};
   })()`);
   console.log('measured',info);
   await both("document.querySelector('.fullscreenRandomLayer').style.background='radial-gradient(ellipse at 50% 50%,#21364d,#091526)'");
   await pause(120);
   await mkdir('outputs',{recursive:true});
   await writeFile('outputs/randomII.png',(await overlay.webContents.capturePage(info[0].rect,{stayHidden:true})).toPNG());
   for(const [idx,result] of info.entries()){
    assert.equal(result.icons,3);assert.equal(result.level,'21');assert.ok(result.gap<7 && result.gap>=0);assert.equal(result.header,first.nickname);assert.equal(result.outer,'rgba(0, 0, 0, 0)');
    assert.equal(result.outerBorder,'0px');assert.notEqual(result.shadow,'none');assert.equal(result.w,frames[idx]);
    assert.ok(Math.abs(result.dx)<=1 && Math.abs(result.dy)<=1,'centered text');
   }
   for(const key of ['B','C','A']){
     await changeDesign(key);
     for(const count of await both("document.querySelectorAll('.randomIIIcon svg').length"))assert.equal(count,3);
   }
   const tint=()=>both("document.querySelector('.randomII').style.getPropertyValue('--ii-tint')");
   const setPalette=async(code,mode,color)=>{
     await run(control,code);await run(control,'window.guguFlushConfiguration()');
     await until(()=>{const cfg=store.load().visual.randomIIPalette;return cfg.mode===mode&&cfg.color===color},'saved '+mode+' '+color);
     await until(async()=>(await tint()).every(t=>mode==='fixed'?t===color:t.startsWith('hsl(')),'tint '+mode);
   };
   assert.deepEqual(await tint(),['#6bbbff','#6bbbff']);
   await setPalette("document.querySelector('.iiSwatches [aria-label=玫瑰]').click()",'fixed','#ff69ac');
   await setPalette(`(()=>{const el=document.querySelector('.iiSwatches input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'#ff31c6');el.dispatchEvent(new Event('input',{bubbles:true}))})()`,'fixed','#ff31c6');
   await pause(220);
   await writeFile('outputs/ii-pink.png',(await overlay.webContents.capturePage(info[0].rect,{stayHidden:true})).toPNG());
   await setPalette("document.querySelector('.iiModes [data-mode=random]').click()",'random','#ff31c6');
   const firstTint=await tint();assert.equal(firstTint[0],firstTint[1]);
   capture.emit('message',{...message('ii2' ,'bob'),type:'gift',giftName:'小心心',giftId:'test',giftCount:5,giftDeltaCount:5});
   capture.emit('message',{...message('ii3','other','测试多行居中'.repeat(10)),nickname:'昵称'.repeat(50),guard:true});
   await until(async()=>(await both('document.querySelectorAll(".randomIIFrame").length===3')).every(Boolean),'gift and long text');
   await pause(1050);
   for(const ok of await both(`[...document.querySelectorAll('.randomIIFrame')].every(f=>f.scrollWidth<=f.clientWidth+1&&getComputedStyle(f).textAlign==='center') && getComputedStyle(document.querySelector('.fullscreenRandomGiftLine')).justifyContent==='center'`))assert.ok(ok);
   const getColors=()=>both(`[...document.querySelectorAll('.randomII')].map(c=>c.style.getPropertyValue('--ii-tint'))`);
   const [palette1,palette2]=await getColors();
   assert.deepEqual(palette1,palette2);assert.ok(new Set(palette1).size>1 && palette1.includes(firstTint[0]));
   capture.emit('message',{...message('ii2-more','bob'),type:'gift',giftName:'小心心',giftId:'test',giftCount:2,giftDeltaCount:2});
   await until(async()=>(await both("document.querySelector('.fullscreenRandomGiftLine strong')?.textContent==='x7'")).every(Boolean),'gift merge');
   assert.deepEqual(await getColors(),[palette1,palette2],'gift merge keeps colors');
   stage='narrow display';
   reset();await pause(150);
   for(const win of [overlay,browser])win.setContentSize(360,640);
   const narrow=store.load();narrow.visual.fullscreenRandomSize=18;
   runtime.applyConfig(narrow);await pause(300);
   capture.emit('message',{...first,id:'ii-narrow',nickname:'昵称很长的观众'.repeat(8)});
   await until(async()=>(await both('!!document.querySelector(".randomIIFrame")')).every(Boolean),'narrow II');
   await pause(1050);
   for(const result of await both(`(()=>{
     const head=document.querySelector('.randomII header'),icons=head.querySelectorAll('.randomIIIcon');
     return [innerWidth,head.scrollWidth<=head.clientWidth+1,icons.length,icons[2].getBoundingClientRect().right<=innerWidth];
   })()`))assert.deepEqual(result,[360,true,3,true]);
   reset();for(const win of [overlay,browser])win.setContentSize(1400,1100);
   narrow.visual.fullscreenRandomSize=32;runtime.applyConfig(narrow);await pause(250);
   stage='classic';
   await select('fullscreenRandom');
   assert.equal(await run(control,"!!document.querySelector('.iiPalette')"),false);
   assert.equal(store.load().visual.fullscreenRandomSize,18);
   reset();await pause(120);
   capture.emit('message',{...first,id:'ii4',userId:'ordinary',identityKey:'ordinary',douyinId:'ordinary',nickname:'来自远方的观众',content:'你好！'});
   await until(async()=>(await both('!document.querySelector(".randomIIFrame") && !!document.querySelector(".fullscreenRandomCard .badge")')).every(Boolean),'original restored');
   await until(async()=>(await both(`[...document.querySelectorAll('.randomClassic')].some(c=>c.querySelector('.cardTextPart')?.textContent==='你好！' && !c.querySelector('.fullscreenRandomMessage').getAnimations().length && !c.getAnimations().some(a=>a.animationName==='randomClassicIn'))`)).every(Boolean),'classic entry complete');
   const classic=await both(`(()=>{
     const card=[...document.querySelectorAll('.randomClassic')].find(c=>c.querySelector('.cardTextPart')?.textContent==='你好！'),body=card.querySelector('.fullscreenRandomMessage');
     const r=card.getBoundingClientRect(),t=body.querySelector('.cardTextPart').getBoundingClientRect(),b=body.getBoundingClientRect();
     return {dx:t.x+t.width/2-r.x-r.width/2,dy:t.y+t.height/2-b.y-b.height/2,
       animations:[card,card.querySelector('header'),body].map(e=>getComputedStyle(e).animationName),
       rect:{x:Math.max(0,Math.floor(r.x)-45),y:Math.max(0,Math.floor(r.y)-45),width:Math.ceil(r.width)+90,height:Math.ceil(r.height)+90}};
   })()`);
   console.log('classic',classic);
   await writeFile('outputs/randomClassic.png',(await overlay.webContents.capturePage(classic[0].rect,{stayHidden:true})).toPNG());
   for(const result of classic){
     assert.deepEqual(result.animations,['randomClassicIn','fullscreenRandomIn','randomBodyPush']);
     assert.ok(Math.abs(result.dx)<=1 && Math.abs(result.dy)<=1,'classic centered text');
   }
   stage='rim glow';
   const colors=store.load();
   for(const range of Object.values(colors.visual.fullscreenRandomBadgeEffects)){
     Object.assign(range,{mode:'swap',color:'#ff1641',colorEnd:'#16aeff',width:3,heartbeatEnabled:false,obfuscatedEnabled:false,speed:10});
   }
   runtime.applyConfig(colors);
   await until(async()=>(await both("!!document.querySelector('.randomClassic.badgeSwap .rimLight')")).every(Boolean),'classic glow');
   await both("document.querySelector('.fullscreenRandomLayer').style.background='#070708'");
   await Promise.all([browser,overlay].map(w=>w.webContents.capturePage(undefined,{stayHidden:true})));
   await pause(350);
   for(const win of [overlay,browser]){
     const rect=await run(win,`(()=>{
       const card=document.querySelector('.randomClassic.badgeSwap'),r=card.getBoundingClientRect();
       return {x:Math.round(r.x)-10,y:Math.round(r.y),width:Math.round(r.width)+20,height:Math.round(r.height)};
     })()`);
     const shot=await win.webContents.capturePage(rect,{stayHidden:true}),pixels=shot.toBitmap({scaleFactor:1});
     const {width,height}=shot.getSize();
     const edge=x=>{const n=(Math.floor(height/2)*width+x)*4;return pixels[n+2]-pixels[n]};
     await writeFile(win===overlay?'outputs/classic-glow.png':'outputs/browser-glow.png',shot.toPNG());
     assert.ok(edge(7)>10&&edge(width-8)<-10,'outside pixels follow left red and right blue segments');

   }
   stage='identity labels';
   for(const [idx,key] of ['A','B','C'].entries()){
     await changeDesign(key);
     for(const result of await both(`(async()=>{
       const tags=[...document.querySelectorAll('.randomClassic .badge.identityTag')];
       const s=getComputedStyle(tags[0].querySelector('.idEmblem'));
       const img=new Image();img.src=s.backgroundImage.slice(5,-2);await img.decode();
       return [tags.length,s.backgroundPositionY,tags.every(t=>t.clientWidth>=t.scrollWidth-1),img.naturalWidth];
     })()`))assert.deepEqual(result,[3,(idx*50)+'%',true,108]);
     await pause(150);
     await writeFile('outputs/label-'+key+'.png',(await overlay.webContents.capturePage(classic[0].rect,{stayHidden:true})).toPNG());
   }
   await select('fullscreenRandomII');
   assert.equal(store.load().visual.identityBadges.design,'C');
   assert.equal(store.load().visual.fullscreenRandomSize,32);
   assert.deepEqual(store.load().visual.randomIIPalette,{mode:'random',color:'#ff31c6'});
   assert.equal(await run(control,"document.querySelector('.iiModes [aria-pressed=true]').dataset.mode"),'random');
   assert.deepEqual(errors,[]);console.log('RANDOM_II_OK');
   for(const w of [overlay,browser,late,control])w?.destroy();for(const c of browserCapture.clients)c.end();browserCapture.server?.close();await rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});app.exit(0);

  }catch(e){console.error('STAGE '+stage,e.stack||e);console.error(errors);for(const w of [overlay,browser,late,control])if(w&&!w.isDestroyed())w.destroy();for(const c of browserCapture.clients)c.end();browserCapture.server?.close();app.exit(1)}
 })().catch(e=>{console.error(e);process.exit(1)});
}