// Full ranking data is fetched only by the controller, one page at a time.
export function createLikeRankingUserTable(host,{users,clearUser,onError=()=>{},isVisible=()=>true}){
 let page=0,query='',revision=-1,loadedRevision=-2,request=0,timer,lastLoad=0,disposed=false;
 host.classList.add('like-ranking-user-list');
 host.innerHTML=`<div class="like-ranking-user-toolbar"><label>搜索观众<input type="search" data-ranking-search placeholder="昵称或用户标识" aria-label="搜索点赞用户"></label><button type="button" data-ranking-refresh>刷新</button></div><div class="like-ranking-table-scroll"><table class="like-ranking-user-table"><thead><tr><th>名次</th><th>观众昵称／用户标识</th><th>点赞数</th><th>操作</th></tr></thead><tbody data-ranking-users></tbody></table></div><p class="muted" data-ranking-users-empty hidden>暂无匹配的点赞信息</p><div class="like-ranking-user-pages"><button type="button" data-ranking-prev>上一页</button><span data-ranking-page role="status"></span><button type="button" data-ranking-next>下一页</button></div><p class="muted">显示所有已统计观众，每页 25 人。单人清空仅移除该观众当前点赞数，之后的新点赞仍会正常累计。</p>`;
 const $=s=>host.querySelector(s),body=$('[data-ranking-users]');
 function schedule(delay=0){clearTimeout(timer);timer=null;if(!disposed&&isVisible())timer=setTimeout(()=>{timer=null;void load();},delay);}
 async function load(){
  if(disposed||!isVisible())return;
  const serial=(request += 1),targetRevision=revision;lastLoad=Date.now();
  try{
   const result=await users({query,page,pageSize:25});if(disposed||serial!==request)return;
   page=result.page;loadedRevision=targetRevision;body.replaceChildren();
   for(const row of result.rows){
    const tr=document.createElement('tr'),rank=document.createElement('td'),identity=document.createElement('td'),count=document.createElement('td'),action=document.createElement('td');
    rank.textContent=row.rank;const name=document.createElement('span'),id=document.createElement('small');name.textContent=row.nickname;id.textContent=row.id;identity.append(name,id);
    count.textContent=BigInt(row.count).toLocaleString('en-US');const button=document.createElement('button');button.type='button';button.className='quiet';button.dataset.rankingClearUser=row.id;button.textContent='清空';button.setAttribute('aria-label',`清空 ${row.nickname} 的点赞`);
    button.onclick=async()=>{
     if(!window.confirm(`确定清空“${row.nickname}”当前的点赞数吗？其他观众不受影响。`))return;
     button.disabled=true;try{await clearUser(row.id);schedule();}catch(error){onError(error);}finally{if(button.isConnected)button.disabled=false;}
    };
    action.append(button);tr.append(rank,identity,count,action);body.append(tr);
   }
   $('[data-ranking-users-empty]').hidden=result.rows.length>0;
   $('[data-ranking-page]').textContent=`第 ${page+1} / ${result.pages} 页 · ${result.total} 位观众`;
   $('[data-ranking-prev]').disabled=page===0;$('[data-ranking-next]').disabled=page+1>=result.pages;
   if(revision!==loadedRevision)schedule(1000);
  }catch(error){if(!disposed&&serial===request)onError(error);}
 }
 $('[data-ranking-search]').oninput=event=>{query=event.target.value;page=0;request++;schedule(250);};
 $('[data-ranking-refresh]').onclick=()=>{request++;schedule();};
 $('[data-ranking-prev]').onclick=()=>{page=Math.max(0,page-1);request++;schedule();};
 $('[data-ranking-next]').onclick=()=>{page++;request++;schedule();};
 return {update(nextRevision){revision=nextRevision;if(revision!==loadedRevision&&!timer)schedule(Math.max(0,1000-(Date.now()-lastLoad)));},dispose(){disposed=true;request++;clearTimeout(timer);}};
}
