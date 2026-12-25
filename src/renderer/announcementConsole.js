export function createAnnouncementConsole({api,document=globalThis.document}={}){
  if(!api?.announcementPending||!api?.onAnnouncement)return {dispose(){}};
  const popup=document.createElement('aside');
  popup.className='console-announcement';popup.setAttribute('popover','manual');popup.setAttribute('role','status');popup.setAttribute('aria-live','polite');popup.setAttribute('aria-label','软件公告');
  const heading=document.createElement('div');heading.className='console-announcement-heading';
  const label=document.createElement('span');label.className='console-announcement-label';label.textContent='软件公告';
  const close=document.createElement('button');close.type='button';close.dataset.announcementClose='';close.setAttribute('aria-label','关闭公告');close.className='control-icon-button';close.innerHTML="<svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg>";
  const title=document.createElement('h2'),time=document.createElement('time'),content=document.createElement('div');
  content.dataset.announcementContent='';content.className='console-announcement-content';
  heading.append(label,close);popup.append(heading,title,time,content);document.body.append(popup);
  const shown=new Set();let pending=null,disposed=false,revision=0;
  const hide=()=>{if(popup.matches(':popover-open'))popup.hidePopover();};
  function display(){
    if(disposed||!pending||document.visibilityState==='hidden'||shown.has(pending.key))return;
    const notice=pending;title.textContent=notice.title;content.textContent=notice.content;
    const date=new Date(notice.publishedAt);time.textContent=Number.isFinite(date.getTime())?date.toLocaleString():'';
    time.dateTime=notice.publishedAt||'';time.hidden=!time.textContent;
    // Manual popovers do not move focus, block controls, or activate the OS window.
    popup.showPopover();shown.add(notice.key);
    Promise.resolve(api.announcementSeen?.(notice.key)).catch(()=>{});
  }
  function receive(notice){revision++;pending=notice;if(!notice){hide();return;}if(shown.has(notice.key))return;display();}
  close.onclick=()=>{pending=null;hide();};
  document.addEventListener('visibilitychange',display);
  const unsubscribe=api.onAnnouncement(receive),initial=revision;
  Promise.resolve(api.announcementPending()).then(notice=>{if(!disposed&&initial===revision)receive(notice);}).catch(()=>{});
  return {dispose(){disposed=true;unsubscribe?.();document.removeEventListener('visibilitychange',display);hide();popup.remove();}};
}
