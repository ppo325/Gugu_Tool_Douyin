import {ringThemes,selectTheme} from '../headRing/themes.js';
import {treatTile,loadStickers} from '../headRing/catTreat.js';
import {paintBand} from '../headRing/band.js';
import {createPainter,stripCache} from '../headRing/draw.js';
import {normalizeHeadRing,textureKey,stripKey,forModel,offsetLimit,repositionRing} from '../headRing/config.js';
import {refreshFontPicker} from '../modules/danmaku/legacy/dist/renderer/assets/fontSearch.js';

export function createHeadRingConsole(host,api,render){
  const toggle=document.querySelector('[data-ring-toggle]');
  const range=(key,name,min,max)=>'<label class="like-ranking-field"><span>'+name+'<output></output></span><input data-ring="'+key+'" type="range" min="'+min+'" max="'+max+'"></label>';
  host.innerHTML='<header class="module-workspace-header"><div><p class="eyebrow">VTube Studio</p><h2>信息头环</h2><p>跟随模型移动和旋转，配置一、配置二共用。</p></div></header>'+
    '<div class="module-workspace-body like-ranking-content"><article class="panel"><div class="like-ranking-heading"><h3>头环预览</h3><div class="like-ranking-buttons"><button data-detail aria-pressed="true">查看位置</button><button data-connect>连接 VTS</button><button class="primary" data-point>点选锚点</button><button data-center hidden>圆心归位</button><button data-retry>重新应用</button></div></div>'+
    '<div class="ring-view"><canvas width="1200" height="500" style="display:block;width:100%;height:clamp(260px,35vh,370px);object-fit:contain;background:radial-gradient(ellipse,#393d55,#111521);border-radius:10px"></canvas>'+
    '</div><div class="ring-view-status"><p role="status"></p><div class="ring-lens" role="group" aria-label="位置预览缩放，不影响 VTS" hidden><button type="button" data-lens="1" aria-pressed="true">适应</button><button type="button" data-lens="2" aria-pressed="false">2×</button><button type="button" data-lens="4" aria-pressed="false">4×</button></div></div>'+
    '<div class="like-ranking-heading ring-theme-heading"><h3>头环样式<small data-current-theme></small></h3><div class="like-ranking-buttons"><button data-reset-theme>恢复本款配色</button></div></div>'+
    '<div class="ring-themes" role="group" aria-label="头环样式"></div>'+
    '<div data-position hidden><div class="like-ranking-fields">'+range('x','左右偏移',-offsetLimit,offsetLimit)+range('lift','上下偏移',-offsetLimit,offsetLimit)+'</div></div>'+
    '<div class="like-ranking-fields">'+range('size','横向宽度 / 整体大小 (%)',1,100)+range('depthPercent','纵向宽度 (%)',25,200)+range('angle','旋转角度 (°)',-60,60)+range('tilt','基础俯仰角 (°)',-40,40)+'</div>'+
    '<div class="like-ranking-fields"><label class="like-ranking-field"><span>跟随头部俯仰</span><select data-ring="followPitch"><option value="false">关闭 · 固定角度</option><option value="true">开启 · 跟随抬头和低头</option></select></label>'+
    '<div data-pitch-range>'+range('pitchRange','跟随幅度 (±°)',2,20)+'</div></div>'+
    '<div data-pitch-options><div class="like-ranking-fields"><label class="like-ranking-field"><span>跟随方向</span><select data-ring="invertPitch"><option value="false">正常</option><option value="true">反转</option></select></label>'+
    '<label class="like-ranking-field" data-legacy-priority><span>动画偏好</span><select data-ring="pitchPriority"><option value="smooth">平滑跟随</option><option value="spin">旋转优先</option></select></label></div>'+
    '<p data-pitch-reading></p><p class="muted" data-ring-engine></p></div>'+
    '<p class="muted">正值俯视，负值仰视。纵向宽度调节前后间距，100% 为原比例，0° 时前后重合。</p><p class="muted">点选锚点后，30 秒内在 VTS 中左键点击模型部位。前后层一起跟随，当前模型的偏移归零。</p></article>'+
    '<article class="panel"><h3>环带与文字</h3><label class="like-ranking-field"><span>展示内容</span><input data-ring="text" maxlength="80"></label><div class="like-ranking-fields">'+
    '<label class="like-ranking-field"><span>字体</span><select data-ring="font" aria-label="信息头环字体"></select></label>'+range('textSize','字号占环带高度 (%)',35,95)+
    '<label class="like-ranking-field"><span>文字颜色</span><input type="color" data-ring="ink"></label><label class="like-ranking-field"><span>环带颜色</span><input type="color" data-ring="band"></label>'+range('thickness','环带高度',28,96)+
    range('speed','每圈用时 (秒)',2,30)+'<label class="like-ranking-field"><span>转动方向</span><select data-ring="reverse"><option value="false">向左</option><option value="true">向右</option></select></label></div></article>'+
    '</div>';
  const $=q=>host.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),font=$('select[data-ring=font]');
  const inputs=[...host.querySelectorAll('[data-ring]')];
  const report=v=>$('[role=status]').textContent=v?.message||v;
  let modelID='',assetKey='',renderedKey='',config,connected,worker,frame,painter,loaded=false,tail=Promise.resolve(),pending=0;
  const fonts=new Set(['system-ui','Microsoft YaHei UI','SimHei','KaiTi','Arial']);
  function updateFonts(){
    fonts.add(config.font);font.replaceChildren(...[...fonts].map(f=>new Option(f==='system-ui'?'系统默认':f,f)));
    font.value=config.font;refreshFontPicker(font);
  }
  let pitch,poseKey;
  let onScreen=true,pose,dirty=true,detail=true;
  const detailButton=$('[data-detail]'),lens=$('.ring-lens');
  let magnification=1;
  function setLens(value){
    magnification=value;
    for(const button of lens.children)button.setAttribute('aria-pressed',String(Number(button.dataset.lens)===value));
  }
  for(const button of lens.children)button.onclick=()=>setLens(Number(button.dataset.lens));
  detailButton.onclick=()=>{
    detail=!detail;detailButton.setAttribute('aria-pressed',String(detail));
    lens.hidden=detail;setLens(1);
    detailButton.textContent=detail?'查看位置':'放大看样式';
  };
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;
    if(onScreen)preview();
  }).observe(canvas);
  function animate(time){
    frame=null;
    if(!onScreen||host.hidden||!config){painter=null;renderedKey='';return;}
    if(dirty){
      pose=forModel(config,modelID);poseKey=textureKey(pose);
      const c={...pose,x:0,lift:0},tilt=pitch?.key===poseKey?pitch.pitch:c.tilt;
      const key=textureKey({...c,size:0,angle:0});
      if(key!==renderedKey){painter=createPainter(c,c.theme==='slSmile'?860:432,tilt);renderedKey=key;}
      else painter.setPitch(tilt);
      if(c.followPitch)pitchReading(pose,poseKey);
      dirty=false;
    }
    ctx.clearRect(0,0,canvas.width,canvas.height);
    painter.draw(ctx,(time/1000/config.speed*painter.copies)%1,config.angle,config.size,pose,detail,magnification);
    frame=requestAnimationFrame(animate);
  }
  function preview(){
    if(!config||host.hidden)return;
    if(!loaded){loaded=true;api.danmaku.listFonts().then(result=>{
      for(const item of Array.isArray(result)?result:result?.fonts||[]){const name=typeof item==='string'?item:item?.name;if(name)fonts.add(name);}
      updateFonts();
    }).catch(()=>{loaded=false;});}
    dirty=true;
    if(onScreen&&!frame)frame=requestAnimationFrame(animate);
  }
  const getStrip=stripCache();
  let recent,release,live=null,generation=0;
  function engine(value){
    live=value;
    $('[data-legacy-priority]').hidden=!!live;
    $('[data-ring-engine]').textContent=live?'实时渲染 · 俯仰与文字旋转独立计算，跟随 VTS 帧率。':
      live===false?'兼容挂件 · 俯仰分档播放。安装并启用 VTS 头环插件后点击「重新应用」，即可切换为实时渲染。':
      '连接本机 VTS 后自动检测实时头环插件。';
  }
  engine(null);
  async function schedule(force=false){
    const ticket=++generation;
    const c=forModel(config,modelID),key=textureKey(c);
    if(worker&&(force||worker.key!==key||!connected||(!config.enabled))){worker.terminate();worker=null;}
    if(!config.enabled||!connected){recent=null;assetKey='';engine(null);}
    if(!config.enabled){report('仅预览 · 开关关闭');return;}
    if(!connected){report('等待 VTS 连接');return;}
    if(!modelID||!c.anchors[modelID]){report(modelID?'请点击「点选锚点」为当前模型定位':'等待 VTS 加载模型');return;}
    if(force||live===null){
      const available=await api.ringAction('probe').catch(()=>false);
      if(ticket!==generation)return;
      engine(available);
    }
    if(live){
      const id=stripKey(c);
      if(!force&&assetKey===id)return;
      try{
        const {copies,png,backPng}=await getStrip(id,c);
        if(ticket!==generation)return;
        const ok=await api.ringAction('strip',{key:id,copies,png,backPng});
        if(ticket!==generation)return;
        if(ok){assetKey=id;return;}
      }catch{if(ticket!==generation)return;}
      engine(false);
    }
    if(worker)return;
    if(!force&&key===assetKey)return;
    function apply(data){
      clearTimeout(release);
      recent={data,c};release=setTimeout(()=>{recent=null;},15000);
      assetKey=key;
      api.ringAction('apply',{key,...data}).then(ok=>{if(!ok&&key===assetKey)assetKey='';}).catch(e=>{
        if(key===assetKey){assetKey='';report(e);}
      });
    }
    if(!force&&recent&&repositionRing(recent.data,recent.c,c))return apply(recent.data);
    recent=null;
    report('正在生成头环动画…');
    const current=new Worker(new URL('../headRing/encode.js',import.meta.url),{type:'module'});
    current.key=key;worker=current;
    current.onerror=e=>{if(current===worker){worker=null;report(e.message||'动画生成失败');}current.terminate();};
    current.onmessage=({data})=>{
      current.terminate();if(current!==worker)return;worker=null;
      if(data.error){report(data.error);return;}
      apply(data);
    };
    current.postMessage(c);
  }
  function commit(patch){
    pending++;
    tail=tail.then(()=>api.save({headRing:patch})).then(next=>{pending--;render(next);},e=>{pending--;report(e);});
    return tail;
  }
  function switchTheme(id,reset=false){
    if(!config||(!reset&&id===config.theme))return;
    const patch=selectTheme(config,id,reset);
    config={...config,...patch};
    showControls();commit(patch);
  }
  const themes=$('.ring-themes');
  for(const [theme,style] of Object.entries(ringThemes)){
    const button=document.createElement('button');
    button.type='button';button.dataset.ringTheme=theme;
    const tile=document.createElement('canvas');tile.width=380;tile.height=100;
    tile.setAttribute('aria-hidden','true');
    if(theme==='slSmile'){
      const paint=()=>treatTile(tile.getContext('2d'),style);
      paint();
      loadStickers()?.then(()=>{
        paint();
        if(config?.theme===theme){renderedKey='';preview();}
      }).catch(()=>report('猫条贴图未加载，请重新打开百宝箱'));
    }else paintBand(tile.getContext('2d'),{...style,theme},380,100);
    const name=document.createElement('span');name.textContent=style.name;name.style.color=style.ink;
    button.append(tile,name);button.onclick=()=>switchTheme(theme);themes.append(button);
  }
  $('[data-reset-theme]').onclick=()=>switchTheme(config.theme,true);
  function pitchReading(c,key){
    const valid=c.followPitch&&c.enabled&&connected&&pitch?.model===modelID&&pitch.key===(key??textureKey(c));
    $('[data-pitch-reading]').textContent=valid&&pitch.source?
      (pitch.source==='ParamAngleY'?'模型':'面捕')+' · 当前 '+Number(pitch.pitch.toFixed(1))+'°':'等待俯仰数据 · 基础角度 '+c.tilt+'°';
  }
  function showControls(){
    const c=forModel(config,modelID);
    $('[data-pitch-range]').hidden=$('[data-pitch-options]').hidden=!c.followPitch;
    if(!connected||!config.enabled||!c.followPitch)pitch=null;
    pitchReading(c);
    $('[data-current-theme]').textContent=ringThemes[c.theme].name;
    for(const button of themes.children)button.setAttribute('aria-pressed',String(button.dataset.ringTheme===c.theme));
    $('[data-center]').hidden=$('[data-position]').hidden=!modelID||!c.anchors[modelID];
    for(const input of inputs){input.value=c[input.dataset.ring];counter(input);}
    preview();
  }
  function selectModel(id){
    if(!config||!connected||modelID===id)return;
    modelID=id;showControls();schedule();
  }
  let pointing=false;
  api.onRingStatus(value=>{
    if(value?.liveFailed){
      assetKey='';engine(false);
      if(config?.enabled&&connected)schedule();
      return;
    }
    if(Number.isFinite(value?.pitch)){
      if(config?.followPitch&&config.enabled&&value.model===modelID){
        
        pitch=value;
        if(host.hidden||!onScreen)return;
        if(painter&&!dirty&&poseKey===pitch.key){
          painter.setPitch(pitch.pitch);pitchReading(pose,poseKey);
        }else preview();
      }
    }else if(typeof value?.modelID==='string')selectModel(value.modelID);
    else if(pointing||config?.enabled)report(value);
  });
  new MutationObserver(preview).observe(host,{attributes:true,attributeFilter:['hidden']});
  toggle.onchange=()=>commit({enabled:toggle.checked});
  $('[data-connect]').onclick=()=>api.vtsInteractionAction('connect').catch(report);
  $('[data-point]').onclick=async e=>{
    const button=e.currentTarget;
    if(pointing){
      button.disabled=true;
      try{await api.ringAction('cancelPoint');}catch(error){report(error);}
      return;
    }
    if(detail)detailButton.click();else setLens(1);
    pointing=true;button.disabled=true;
    try{
      await tail;report('正在准备点选，请等待 VTS 连接…');
      button.textContent='取消点选';button.disabled=false;
      const result=await api.ringAction('pickPoint');
      if(!result){report('点选已取消或超时，原绑定不变');return;}
      modelID=result.id;render(result.next);showControls();schedule();
      report(config.enabled?'已记录锚点，偏移已归零':'已记录锚点，打开信息头环开关即可显示');
    }catch(error){report(error);}finally{
      button.textContent='点选锚点';pointing=false;button.disabled=false;
    }
  };
  $('[data-center]').onclick=()=>{
    if(detail)detailButton.click();else setLens(1);
    if(modelID&&config.anchors[modelID])commit({offsets:{[modelID]:{x:0,lift:0}}});
  };
  $('[data-retry]').onclick=async()=>{
    try{await tail;selectModel(await api.ringAction('resume'));schedule(true);}catch(error){report(error);}
  };
  const value=input=>input.type==='range'?Number(input.value):['reverse','followPitch','invertPitch'].includes(input.dataset.ring)?input.value==='true':input.value;
  function counter(input){if(input.type==='range')input.parentNode.querySelector('output').value=input.value;}
  for(const input of inputs){
    const key=input.dataset.ring,offset=key==='lift'||key==='x';
    const patch=()=>offset?{offsets:{[modelID]:{...config.offsets[modelID],[key]:value(input)}}}:{[key]:value(input)};
    input.oninput=()=>{
      if(detail&&(offset||key==='size'))detailButton.click();
      const change=patch();
      if(offset)config={...config,offsets:{...config.offsets,...change.offsets}};else config={...config,...change};
      counter(input);preview();
      if((['size','angle','speed'].includes(key)||live&&['x','lift','tilt','depthPercent','pitchRange'].includes(key))&&connected&&config.enabled)
        api.ringAction('preview',offset?{[key]:value(input)}:change).catch(report);
    };
    input.onchange=()=>commit(patch());
  }
  let last;
  return {flush:()=>tail,render(state){
    if(pending)return;const online=state.vts==='connected';
    const key=JSON.stringify(state.config.headRing);if(config&&key===last&&online===connected)return;last=key;
    const c=normalizeHeadRing(state.config.headRing);
    const start=c.enabled&&online&&(!connected||!config?.enabled);
    const fontChanged=config?.font!==c.font;config=c;connected=online;toggle.checked=c.enabled;
    if(!online)modelID='';
    if(fontChanged)updateFonts();showControls();
    if(start)api.ringAction('resume').then(selectModel).catch(report);
    schedule();
  }};
}
