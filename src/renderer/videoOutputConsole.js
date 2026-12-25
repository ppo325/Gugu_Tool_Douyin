export function createVideoOutputConsole({api,onState}){
 const host=document.querySelector('#nativeVideoOutput');
 const dialog=document.querySelector('#nativeVideoOutputSettings');
 let config={},status={},pending=false;
 const clone=value=>structuredClone(value);
 const showError=message=>{dialog.querySelector('[data-native-notice]').textContent=message;};
 async function save(next){
  if(pending)return;pending=true;paint();
  try{const result=await api.videoOutputAction('save',next);onState(result);
   if(result.missingNdi){dialog.showModal?.();showError('尚未找到可用的 NDI 运行库。请安装官方运行库，再点击“重新检测”。');}
  }catch(error){showError(error.message);if(!dialog.open)dialog.showModal();}
  finally{pending=false;paint();}
 }
 function paint(){
  if(!config.spout)return;
  for(const input of [...host.querySelectorAll('[data-native-toggle]'),...dialog.querySelectorAll('[data-native-protocol]')]){
   const protocol=input.dataset.nativeToggle||input.dataset.nativeProtocol;
   input.checked=config[protocol]?.sources?.[input.dataset.nativeRole]===true;
   input.disabled=pending;
  }
  for(const input of dialog.querySelectorAll('[data-native-fps]')){if(document.activeElement!==input)input.value=config.sources?.[input.dataset.nativeFps]?.fps||30;input.disabled=pending;}
  for(const input of dialog.querySelectorAll('[data-native-name]')){if(document.activeElement!==input)input.value=config.sources?.[input.dataset.nativeName]?.name||'';input.disabled=pending;}
  const active=Object.values(status.sources||{}).filter(v=>v.state==='running'||v.state==='partial').length;
  const requested=[config.spout,config.ndi].some(protocol=>Object.values(protocol?.sources||{}).some(Boolean));
  host.querySelector('[data-native-summary]').textContent=pending?'正在保存…':active?`${active} 路输出中`:(requested?'查看输出状态':'');
  for(const node of dialog.querySelectorAll('[data-native-status]')){
   const s=status.sources?.[node.dataset.nativeStatus];node.classList.toggle('native-output-error',s?.state==='error'||s?.state==='partial');
   node.textContent=s?[s.message,s.spout?'Spout ✓':'',s.ndi?'NDI ✓':'',s.width&&s.state!=='off'?`${s.width} × ${s.height} · ${s.fps||30} FPS`:'',s.adapter].filter(Boolean).join(' · '):'已关闭';
  }
  const runtime=dialog.querySelector('[data-ndi-runtime]'),r=status.ndiRuntime;
  runtime.textContent=r?(r.available?`已检测到：${r.version}`:`未检测到可用运行库${r.error?' · '+r.error:''}`):'首次开启 NDI 时检测本机运行库。';
 }
 for(const input of [...host.querySelectorAll('[data-native-toggle]'),...dialog.querySelectorAll('[data-native-protocol]')])input.addEventListener('change',()=>{
  const protocol=input.dataset.nativeToggle||input.dataset.nativeProtocol;
  const next=clone(config);
  next[protocol].sources[input.dataset.nativeRole]=input.checked;
  void save(next);
 });
 host.querySelector('[data-native-settings]').addEventListener('click',()=>{showError('');paint();dialog.showModal();});
 dialog.querySelector('[data-native-close]').addEventListener('click',()=>dialog.close());
 for(const input of dialog.querySelectorAll('[data-native-fps]'))input.addEventListener('change',()=>{const next=clone(config);next.sources[input.dataset.nativeFps].fps=Number(input.value);void save(next);});
 for(const input of dialog.querySelectorAll('[data-native-name]'))input.addEventListener('change',()=>{const next=clone(config);next.sources[input.dataset.nativeName].name=input.value;void save(next);});
 dialog.querySelector('[data-ndi-install]').addEventListener('click',()=>void api.videoOutputAction('install-ndi'));
 dialog.querySelector('[data-ndi-probe]').addEventListener('click',async()=>{try{onState(await api.videoOutputAction('probe'));}catch(error){showError(error.message);}});
 api.onVideoOutputState?.(value=>{status=value;paint();});
 return {render(snapshot){config=snapshot.config.videoOutput||{};if(snapshot.videoOutput)status=snapshot.videoOutput;paint();}};
}
