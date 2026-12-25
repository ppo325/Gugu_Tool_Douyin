import {session} from 'electron';
import {installDouyinExternalProtocolBlocker} from './douyinNavigation.js';
import {douyinRequestUrls,shouldBlockDouyinRequest,completeDouyinGiftListUrl} from './douyinRequestFilter.js';

export const partitionName='persist:gugu-douyin';
export const userAgent=`Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${[120,0,0,0].join('.')} Safari/537.36`;
function getRoomSession(partition) {
  const browserSession = session.fromPartition(partition);
  installDouyinExternalProtocolBlocker(browserSession);
  installDouyinMediaFilter(browserSession);
  browserSession.setUserAgent(userAgent);
  return browserSession;
}
export const getDouyinSession = () => getRoomSession(partitionName);
export const getDouyinLikeGuestSession = () => getRoomSession("gugu-douyin-like-guest");
let attentionPage;
export function setDouyinAttentionPage(window){attentionPage=window;}
export function showDouyinAttentionPage(){
  if(!attentionPage||attentionPage.isDestroyed()){attentionPage=undefined;return false;}
  if(attentionPage.isMinimized())attentionPage.restore();attentionPage.show();attentionPage.focus();return true;
}

// Apply the shared filter before either login or live-page navigation.
const installed=new WeakSet();
export function installDouyinMediaFilter(browserSession){
  if(installed.has(browserSession))return;installed.add(browserSession);
  browserSession.webRequest.onBeforeRequest({urls:douyinRequestUrls},(details,callback)=>{
    const redirectURL=completeDouyinGiftListUrl(details);
    callback(redirectURL ? {redirectURL} : {cancel:shouldBlockDouyinRequest(details)});
  });
}
