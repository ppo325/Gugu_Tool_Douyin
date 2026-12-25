import { normalizeBackgroundMusic, musicHotkeyCode } from '../audio/BackgroundMusic.js';
import { keyEventToHotkey } from '../keySound/keySoundHotkey.js';

export function createBackgroundMusicConsoles({api,onState,targets}){
  let config=normalizeBackgroundMusic(),tail=Promise.resolve(),pending=0,error='',notice='',recording=null,revision=0,recovery=false;
  const views=targets.map(({host,module})=>{
    const panel=document.createElement('details');panel.className='background-music-settings';panel.dataset.collapseId=`backgroundMusic-${module}`;
    panel.innerHTML=`<summary>背景音乐联动 <small data-music-badge>未开启</small></summary><div class="background-music-body">
      <div class="background-music-switch"><label class="apple-switch"><input type="checkbox" data-music-module aria-label="本模块暂停背景音乐"></label><span>本模块播放时暂停背景音乐</span></div>
      <p class="muted">按键音效与礼物媒体共用播放器设置。请先播放背景音乐；联动通过播放器的播放/暂停快捷键切换状态。</p>
      <div class="background-music-players">${[0,1].map(index=>`<div class="background-music-player" data-music-player="${index}"><div class="background-music-switch"><label class="apple-switch"><input type="checkbox" data-music-enabled="${index}" aria-label="启用播放器 ${index+1}"></label><strong>播放器 ${index+1}</strong></div><div class="background-music-buttons"><button type="button" data-music-record="${index}">未设置快捷键</button><button type="button" data-music-test="${index}">测试</button><button type="button" data-music-clear="${index}">清除</button></div></div>`).join('')}</div>
      <label class="background-music-delay"><span>全部播放结束后，延迟恢复（秒）</span><input type="number" data-music-delay min="0" max="60" step="0.1" value="0.5" required></label>
      <p class="muted">录制 Ctrl + 一个按键，与播放器内设置的全局快捷键一致。测试按钮只发送一次，确认后可再点一次恢复。</p>
      <p class="background-music-status muted" data-music-status role="status"></p><button type="button" data-music-retry hidden>重试保存</button><button type="button" data-music-recover hidden>重试恢复背景音乐</button></div>`;
    host.append(panel);
    const playerPatch=(index,patch)=>commit({players:config.players.map((p,i)=>i===index?{...p,...patch}:p)});
    panel.querySelector('[data-music-module]').onchange=event=>commit({[module]:event.target.checked});
    panel.querySelector('[data-music-delay]').onchange=event=>{if(event.target.validity.valid)commit({resumeDelay:Number(event.target.value)});};
    for(const node of panel.querySelectorAll('[data-music-enabled]'))node.onchange=()=>playerPatch(Number(node.dataset.musicEnabled),{enabled:node.checked});
    for(const node of panel.querySelectorAll('[data-music-clear]'))node.onclick=()=>playerPatch(Number(node.dataset.musicClear),{accelerator:''});
    for(const node of panel.querySelectorAll('[data-music-test]'))node.onclick=async()=>{
      node.disabled=true;
      try{await tail;if(error)throw Error(error);const next=await api.backgroundMusicTest(Number(node.dataset.musicTest));notice='已发送一次播放/暂停快捷键。';if(next)onState(next);}
      catch(e){notice=String(e.message||e);}finally{node.disabled=false;paint();}
    };
    for(const node of panel.querySelectorAll('[data-music-record]')){
      const finish=()=>{if(recording!==node)return;recording=null;delete node.dataset.recording;api.prisonSawTyping?.(false);paint();};
      node.onclick=()=>{recording?.blur();recording=node;node.dataset.recording='true';node.textContent='按 Ctrl + 按键，Esc 取消';node.focus();api.prisonSawTyping?.(true);};
      node.onblur=finish;
      node.onkeydown=event=>{
        if(recording!==node)return;event.preventDefault();event.stopPropagation();if(event.repeat)return;
        if(event.key==='Escape'){finish();return;}
        const hotkey=keyEventToHotkey(event);if(hotkey.error)return;
        if(!musicHotkeyCode(hotkey.accelerator)){notice='请按 Ctrl + 一个按键，不添加 Alt、Shift 或 Win。';paint();return;}
        finish();playerPatch(Number(node.dataset.musicRecord),{accelerator:hotkey.accelerator});
      };
    }
    panel.querySelector('[data-music-retry]').onclick=()=>commit({});
    panel.querySelector('[data-music-recover]').onclick=async event=>{
      const button=event.currentTarget;button.disabled=true;
      try{const next=await api.backgroundMusicRecover();if(next)onState(next);}catch(e){notice=String(e.message||e);}finally{button.disabled=false;paint();}
    };
    return {panel,module};
  });
  function commit(patch){
    config=normalizeBackgroundMusic({...config,...patch});const saved=structuredClone(config),version=++revision;pending++;error='';notice='';paint();
    tail=tail.catch(()=>{}).then(()=>api.save({backgroundMusic:saved})).then(next=>{
      if(version===revision){error='';if(next?.config)config=normalizeBackgroundMusic(next.config.backgroundMusic);}if(next)onState(next);
    }).catch(e=>{error=String(e.message||e);}).finally(()=>{pending--;paint();});
  }
  function paint(){
    for(const {panel,module} of views){
      panel.querySelector('[data-music-badge]').textContent=config[module]?'已开启':'未开启';
      panel.querySelector('[data-music-module]').checked=config[module];
      for(const [index,player] of config.players.entries()){
        panel.querySelector(`[data-music-enabled="${index}"]`).checked=player.enabled;
        const button=panel.querySelector(`[data-music-record="${index}"]`);if(button!==recording)button.textContent=player.displayHotkey;
      }
      const delay=panel.querySelector('[data-music-delay]');if(document.activeElement!==delay)delay.value=config.resumeDelay;
      panel.querySelector('[data-music-status]').textContent=error?`保存失败：${error}`:notice||(pending?'正在保存…':'修改自动保存');
      panel.querySelector('[data-music-retry]').hidden=!error;
      panel.querySelector('[data-music-recover]').hidden=!recovery;
    }
  }
  return {async flush(){await tail;if(error)throw Error(error);},render(snapshot){if(!pending&&!error)config=normalizeBackgroundMusic(snapshot.config?.backgroundMusic);recovery=snapshot.backgroundMusicRecovery===true;if(snapshot.backgroundMusicStatus)notice=snapshot.backgroundMusicStatus;paint();}};
}
