// Controller navigation. The engine keeps the active module mounted while the desk is open.
const paths = {
  home:'M3 4h7v9H3z M14 4h7v5h-7z M3 17h7v3H3z M14 13h7v7h-7z',
  radio:'M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  search:'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0M15 15l6 6',
  audio:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
  monitor:'M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2M12 17v4m-5 0h10',
  web:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  gift:'M2 8h20v4H2zM4 12v9h16v-9M12 8v13M12 8C-1 8 7-5 12 8c13 0 5-13 0 0',
  folder:'M2 7V5q0-2 2-2h5l3 3h8q2 0 2 2v11q0 2-2 2H4q-2 0-2-2zM2 10h20',
  test:'M9 3h6M10 3v6L3 19q-1 2 2 2h14q3 0 2-2L14 9V3M7 14h10',
  heart:'M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13z',
  danmaku:'M5 4h14q3 0 3 3v9q0 3-3 3h-9l-6 3v-3q-2 0-2-3V7q0-3 3-3M7 9h10M7 14h6',
  'gift-media':'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M10 8l6 4-6 4z',
  overtime:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 2h6M12 10v4l3 2M19 7l2-2',
  'vote-prison':'M5 20V10M12 20V4M19 20v-7M2 21h20',
  'gift-menu':'M4 4h16v16H4zM8 9h8m-8 4h8m-8 4h4',
  statistics:'M3 3v18h18M7 16l4-5 4 2 6-9M16 4h5v5',
  'gift-queue':'M3 5h2m-2 7h2m-2 7h2M9 5h12M9 12h12M9 19h12',
  achievements:'M6 3h12v7a6 6 0 1 1-12 0z M6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 16v5m-4 0h8',
  'like-ranking':'M7 21H3V10h4zM7 10l5-8q4 0 2 7h6q2 0 1 4l-2 7q0 1-2 1H7',
  'head-ring':'M2 9a10 4 0 1 0 20 0a10 4 0 1 0 -20 0M2 9v5a10 4 0 1 0 20 0V9',
  'vts-orbit':'M2 15a11 5-25 1 0 20-6 11 5-25 1 0-20 6 M7 10a6 6 0 1 1 9 7M15 4v-2m-1 1h2',
  'read-danmaku':'M2 10v4M7 5v14M12 2v20m5-16v12m5-8v4',
  'key-sound':'M2 5h20v14H2zM6 9h.5m3 0h.5m3 0h.5m3 0h.5M7 15h10',
  arrow:'M5 12h14m-6-6 6 6-6 6'
};
function icon(name){
  const template=document.createElement('template');
  template.innerHTML='<svg class="studio-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[name]||paths.layers)+'"/></svg>';
  return template.content.firstChild;
}
export function createStudio({selectModule,ensureDanmakuEmbed,syncDanmakuFrameHeight}){
  const id=name=>document.getElementById(name);
  const home=id('studioHome'), frame=id('danmakuFrame'), modal=id('finder'), field=id('findInput'), list=id('findResults');
  const modules=[...document.querySelectorAll('#moduleNav [data-module]')];
  const label=button=>button.textContent.trim();
  for(const el of document.querySelectorAll('[data-icon]'))el.prepend(icon(el.dataset.icon));
  for(const button of modules)button.prepend(icon(button.dataset.module));
  for(const [key,name] of Object.entries({eventTestToggle:'test',openConfigurationFolder:'folder',openDonate:'heart'}))id(key).prepend(icon(name));
  let noticeTimer;
  for(const btn of modules)btn.setAttribute('aria-current','false');
  const offsets=new Map();
  function notice(message,error=true){
    if(!error || !message)return;
    const toast=id('studioNotice');
    clearTimeout(noticeTimer);
    toast.textContent=message;toast.hidden=false;
    noticeTimer=setTimeout(()=>toast.hidden=true,5500);
  }
  function navigate(key){
    const target=key||'home', current=document.body.dataset.view;
    for(const popup of document.querySelectorAll('#eventTestPopover:popover-open,#soundMenu:popover-open'))popup.hidePopover();
    if(current!==target)offsets.set(current,window.scrollY);
    document.body.dataset.view=target;
    home.setAttribute('aria-current',key?'false':'page');
    for(const btn of modules)btn.setAttribute('aria-current',String(key===btn.dataset.module));
    if(key==='danmaku')syncDanmakuFrameHeight();
    requestAnimationFrame(()=>{if(document.body.dataset.view===target)window.scrollTo(0,current===target||target==='home'?0:offsets.get(target)||0)});
  }
  function syncPage(key){
    if(document.body.dataset.view!=='home' && document.body.dataset.view!==key)navigate(key);
  }
  function openModule(key){
    navigate(key);
    if(key)void selectModule(key);
  }
  home.onclick=id('goRoom').onclick=()=>openModule('');
  const statusName=id('goRoom').querySelector('span');
  function status(state){
    const problem=['error','disconnected','account-conflict','verification'].includes(state.extraInfo?.state);
    const name=problem?'采集异常':state.room?'已连接 '+state.room:state.giftCatalogConnecting?'正在同步礼物库':'未连接直播间';
    if(statusName.textContent!==name)statusName.textContent=name;
    id('goRoom').classList.toggle('connected',!problem && Boolean(state.room));
    id('goRoom').classList.toggle('problem',problem);
    id('goRoom').title=(state.giftCatalogConnectError||state.extraInfo?.text||name)+' · 返回工作台';
  }
  let scopeKey='';
  function index(){
    const items=[
      {name:'直播工作台',hint:'直播间连接 登录 账号 采集线路',icon:'home'},
      {name:'声音输出',hint:'音频设备',icon:'audio',open:()=>id('audioButton').click()},
      {name:'功能测试',hint:'弹幕 礼物 进房 点赞 关注',icon:'test',open:()=>id('eventTestToggle').click()},
      {name:'共享礼物库',hint:'同步礼物',icon:'gift',open:()=>id('giftLibraryCard').scrollIntoView({block:'nearest'})},
      {name:'输出窗口',hint:'前景 后景 NDI Spout 鼠标穿透 尺寸',node:id('nativeVideoOutput'),icon:'monitor'},
      {name:'浏览器源',hint:'网页源 地址 复制',node:document.querySelector('.output-browser-sources'),icon:'web'},
      {name:'配置方案',hint:'导入 导出 保存 重命名',node:document.querySelector('.configuration-presets'),icon:'layers'}
    ];
    for(const btn of modules)items.push({key:btn.dataset.module,name:label(btn),hint:'功能模块'});
    const unique=new Set();
    const shortcuts={
      danmaku:[
        ['标签样式','.identityDesignPicker','用户标签 身份图标 粉丝团 星守护 会员 流光珐琅 星轨线刻 彩带徽章'],
        ['昵称显示与字数','.nicknameModeRow','隐藏用户名 省略号 限制昵称长度'],
        ['灯牌等级分级','.fanPanel .rangeToolbar','等级范围 添加删除'],
        ['随机弹幕外圈分级','.fullscreenRandomBadgePanel .rangeToolbar','心跳 乱码 双色渐变 双色轮换 双色换边 添加删除'],
        ['花花挂件设置','.flowerPanel .effectColorRow','旋转 速度 花瓣 颜色'],
        ['天使／恶魔双形态边框','.dualFormBorderPanel .effectColorRow','颜色 外圈 配色'],
        ['固定主题','.skinCategory[aria-label="固定主题"]','主题样式 基础 咕咕 冰晶 樱桃 赛博 透明 竹影 琥珀 月相 朱印 深海 银盐'],
        ['全屏随机II 配色','.iiPalette','固定色系 调色盘 逐条随机 随机颜色'],
        ['全屏主题','.skinCategory[aria-label="全屏主题"]','主题样式 全屏随机 全屏随机II 圣诞']
      ],
      'gift-menu':[['按规则累计数量','[data-menu-rule] .menuCountSwitch','计数 仅动画'],['惩罚倒计时','[data-menu-timer-enabled]','送礼加时 每个礼物增加 秒'],['整体操作','.menuKinds','清空 翻倍 减半 乘 除']],
      overtime:[['显示礼物名','[data-overtime-new="showGiftName"]','自定义礼物名称 直播显示名']]
    };
    for(const btn of modules){
      const key=btn.dataset.module;
      if(scopeKey&&key!==scopeKey)continue;
      const scope=key==='danmaku'?frame.contentDocument:id(key+'Workspace');
      if(!scope)continue;
      for(const [name,selector,tags] of shortcuts[key]||[]){
        const node=scope.querySelector(selector);
        if(node)items.push({key,name,node,hint:label(btn),tags});
      }
      for(const node of scope.querySelectorAll('summary, .panel h3, .simpleCardTitle h2, .card-heading h2, .overtime-heading h2, .gift-media-toolbar h3, .key-sound-global-heading h2, .simpleSlider > span > b, .textStyleEditor h4, .gift-menu-heading h3, .vote-prison-panel h2, .orbit-heading h3, .overtime-heading h3')){
        const hidden=node.closest('[hidden], .connectionPanel, .cssBox, .simpleHeader, dialog, [popover], .simpleCard:has(.windowTools)');
        if(hidden && hidden!==scope)continue;
        if(node.tagName!=='SUMMARY'&&node.closest('summary'))continue;
        if(scopeKey&&node.closest('details details, .simpleSlider'))continue;
        const name=(node.querySelector('strong, h3, b')?.textContent||node.textContent).trim().replace(/\s+/g,' ').slice(0,44);
        if(!name||unique.has(key+name))continue;
        unique.add(key+name);items.push({key,node,name,hint:label(btn)});
      }
    }
    return scopeKey?items.filter(item=>item.key===scopeKey):items;
  }
  let entries=[],matches=[],cursor=0;
  function paint(){
    const terms=field.value.trim().toLowerCase().split(/\s+/);
    matches=entries.filter(item=>terms.every(term=>(item.name+' '+item.hint+' '+(item.tags||'')).toLowerCase().includes(term)));
    list.replaceChildren();cursor=0;
    if(!matches.length){list.textContent='没有找到匹配的设置';return;}
    for(const [i,item] of matches.entries()){
      const button=document.createElement('button'),hint=document.createElement('small');
      button.type='button';button.tabIndex=-1;button.classList.toggle('current',i===0);
      hint.textContent=item.hint;
      button.append(icon(item.icon||item.key),item.name,hint,icon('arrow'));
      button.onclick=()=>jump(item);
      list.append(button);
    }
    list.scrollTop=0;
  }
  function jump(item){
    modal.close();
    if(item.open){item.open();return}
    if(!item.node || document.body.dataset.view!==(item.key||'home'))openModule(item.key);
    if(!item.node)return;
    requestAnimationFrame(()=>{
      const node=item.node.isConnected?item.node:index().find(o=>o.key===item.key&&o.name===item.name)?.node;
      if(!node)return;
      for(let parent=node.parentElement;parent;parent=parent.parentElement){
        if(parent.tagName==='DETAILS')parent.open=true;
      }
      if(item.key==='danmaku')syncDanmakuFrameHeight();
      requestAnimationFrame(()=>{
        if(!node.isConnected || !node.getClientRects().length)return;
        node.scrollIntoView({block:'center',behavior:'instant'});
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        node.animate([{outline:'2px solid #ac9aff',outlineOffset:'2px'},{outline:'2px solid transparent',outlineOffset:'4px'}],{duration:1250});
      });
    });
  }
  function search(local=false){
    if(modal.open||document.querySelector('dialog[open]')||id('windowLayoutsControl').ariaBusy==='true')return;
    scopeKey=local?document.body.dataset.view:'';
    field.placeholder=scopeKey?'本页目录 · 输入关键词筛选':'搜索模块和设置，如「灯牌」「图腾」';
    field.value='';entries=index();paint();modal.showModal();field.focus();
    if(!frame.hasAttribute('data-ready'))ensureDanmakuEmbed().then(()=>{if(modal.open){entries=index();paint()}}).catch(e=>notice(e.message));
  }
  id('findSetting').onclick=()=>search();id('sectionList').onclick=()=>search(true);id('exitFinder').onclick=()=>modal.close();
  modal.addEventListener('close',()=>{entries=[];matches=[];list.replaceChildren()});
  field.oninput=paint;
  field.onkeydown=event=>{
    if(event.isComposing||!matches.length)return;
    if(event.key==='Enter'){event.preventDefault();jump(matches[cursor]);return;}
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;
    event.preventDefault();list.children[cursor].classList.remove('current');
    cursor=(cursor+(event.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
    const btn=list.children[cursor];btn.classList.add('current');btn.scrollIntoView({block:'nearest'});
  };
  function shortcut(event){
    if(event.defaultPrevented || event.repeat || event.target.closest?.('dialog, [popover], [data-hotkey]'))return;
    if(event.ctrlKey&&!event.altKey&&!event.shiftKey&&event.code==='KeyK'&&!event.isComposing){
      event.preventDefault();search();
    }
  }
  document.addEventListener('keydown',shortcut);
  frame.addEventListener('load',()=>frame.contentDocument?.addEventListener('keydown',shortcut));
  return {status,notice,syncPage,openModule};
}