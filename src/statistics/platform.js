export const roomLikes=true;
export const identity=m=>[m.stableViewerId,m.userId!==m.nickname?m.userId:null,m.secUid,m.douyinId].map(x=>String(x??'').trim()).find(x=>x&&x!=='0');
export const amount=(m,n,catalog)=>n*(Number(m.giftValue??m.diamondCount)||Number(catalog?.get(String(m.giftId))?.diamondCount)||0);

// Runs with the existing page health check. Only anchored labels or dedicated
// counters qualify; lifetime views and chat text are deliberately excluded.
export function readRoomNumbers(page){
 const result={};
 const read=(key,selector,label)=>{
  for(const node of page.querySelectorAll(selector)){
   const raw=(node.innerText||'').trim().replace(/[,，\s]/g,'');
   const text=raw.replace(label,'');
   const part=/^(\d+(?:\.\d+)?)(万|亿)?$/.exec(text);
   if(!part||key==='fans'&&(part[2]||part[1].includes('.')))continue;
   const n=Math.round(Number(part[1])*(part[2]==='万'?10000:part[2]==='亿'?100000000:1));
   if(Number.isSafeInteger(n)){result[key]=n;break;}
  }
 };
 read('online','[data-e2e="live-room-online-count"],[data-e2e="live-room-user-count"],[data-e2e="live-room-online"],[class*="onlineCount"],[class*="online-count"]',/^(?:当前)?在线(?:人数)?[:：]?|人?在线$/g);
 // Legacy layouts may expose a dedicated exact count. Rounded text is
 // unsuitable for a threshold and fan-club badges are not followers.
 read('fans','[data-e2e="live-room-fans-count"],[data-e2e="live-room-follower-count"]',/^粉丝(?:数)?[:：]?|粉丝$/g);
 return result;
}
