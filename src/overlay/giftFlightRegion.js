import {previewLayout,endLayoutPreview} from './layoutSync.js';
// Coordinates are percentages of the output canvas, shared by desktop and browser.
export function createGiftFlightRegion({module,label,save}) {
  const frame=document.createElement('div');
  frame.className='gift-flight-region';frame.dataset.giftRegion=module;frame.hidden=true;
  frame.innerHTML='<span class="gift-region-caption"></span><i class="gift-region-center">＋</i><i class="gift-region-edge top"></i><i class="gift-region-edge right"></i><i class="gift-region-edge bottom"></i><i class="gift-region-edge left"></i><button class="gift-region-resize" aria-label="调整随机区域大小">↘</button><span class="gift-region-error"></span>';
  const resizeOnLeft = module === 'gift-queue';
  if (resizeOnLeft) frame.querySelector('.gift-region-resize').textContent = '↙';
  frame.querySelector('.gift-region-caption').textContent=label+(resizeOnLeft?' · 拖动 / 左下缩放':' · 拖动 / 右下缩放');
  document.body.append(frame);
  let layout={x:50,y:50,width:30,height:24},latest={...layout},editing=false,enabled=false,drag,saving=false;
  const clamp=n=>Math.max(0,Math.min(100,n));
  function render(){
    frame.hidden=!editing||!enabled;
    Object.assign(frame.style,{left:(layout.x-layout.width/2)+'%',top:(layout.y-layout.height/2)+'%',width:layout.width+'%',height:layout.height+'%'});
    frame.querySelector('.gift-region-center').title=`中心 ${layout.x.toFixed(1)}%, ${layout.y.toFixed(1)}% · ${layout.width.toFixed(1)}% × ${layout.height.toFixed(1)}%`;
  }
  function cancel(){if(!drag)return;endLayoutPreview('gift-flight-region',{module,...layout});const id=drag.id;drag=undefined;layout={...latest};if(frame.hasPointerCapture(id))frame.releasePointerCapture(id);render();}
  frame.addEventListener('pointerdown',e=>{
    if(e.button!==0||saving||!editing)return;
    e.stopPropagation();e.preventDefault();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,layout:{...layout},resize:!!e.target.closest('.gift-region-resize'),w:innerWidth,h:innerHeight};
    frame.querySelector('.gift-region-error').textContent='';frame.setPointerCapture(e.pointerId);
  });
  frame.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const d=drag,dx=(e.clientX-d.x)/d.w*100,dy=(e.clientY-d.y)/d.h*100;
    layout=d.resize?{...d.layout,width:clamp(d.layout.width+dx*(resizeOnLeft?-2:2)),height:clamp(d.layout.height+dy*2)}:{...d.layout,x:clamp(d.layout.x+dx),y:clamp(d.layout.y+dy)};render();previewLayout('gift-flight-region',{module,...layout});
  });
  frame.addEventListener('pointerup',async e=>{
    if(drag?.id!==e.pointerId)return;e.stopPropagation();
    drag=undefined;frame.releasePointerCapture(e.pointerId);saving=true;
    const submitted={module,...layout};
    try{await save(submitted);latest={...layout};}
    catch(error){layout={...latest};frame.querySelector('.gift-region-error').textContent='保存失败，请重试';console.error(error);}
    finally{endLayoutPreview('gift-flight-region',submitted);saving=false;render();}
  });
  frame.addEventListener('pointercancel',cancel);frame.addEventListener('lostpointercapture',cancel);
  frame.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();});
  addEventListener('blur',cancel);addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
  addEventListener('output-editor-state',e=>{if(typeof e.detail?.enabled==='boolean')editing=e.detail.enabled;if(!editing)cancel();render();});
  return {setConfig(config={},active=false){
    enabled=active;
    latest={x:config.x??50,y:config.y??50,width:config.width??30,height:config.height??24};
    if(!enabled)cancel();if(!drag&&!saving)layout={...latest};render();
  }};
}
