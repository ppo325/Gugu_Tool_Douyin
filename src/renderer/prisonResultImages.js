export function createPrisonResultImages(host,{choose,onState}){
 const details=document.createElement('details');details.className='vote-prison-display prison-result-images';
 details.innerHTML='<summary>结果图片 · 自定义素材</summary><div class="vote-prison-display-grid"></div>';
 const rows=[];
 for(const [key,title] of [['imprisoned','监禁'],['free','放过'],['rescued','解救成功']]){
  const row=document.createElement('div');row.className='prison-image-setting';
  const name=document.createElement('strong');name.textContent=title;
  const image=document.createElement('img');image.alt=title+'结果图片';image.hidden=true;
  const status=document.createElement('span');status.className='muted';
  const upload=document.createElement('button');upload.className='quiet';upload.textContent='上传图片';
  const reset=document.createElement('button');reset.className='quiet';reset.textContent='恢复默认';
  const run=async action=>{upload.disabled=reset.disabled=true;try{onState(await choose(key,action));}catch(error){status.textContent=error.message;}finally{upload.disabled=reset.disabled=false;}};
  upload.onclick=()=>run('choose');reset.onclick=()=>run('reset');
  row.append(name,image,status,upload,reset);details.lastElementChild.append(row);rows.push({key,image,status,reset});
 }
 host.append(details);
 return {render(state){
  for(const {key,image,status,reset} of rows){
   const path=state.config.votePrison.resultImages?.[key];status.textContent=path?'已设置自定义图片':'使用默认图片';reset.disabled=!path;image.hidden=!path;
   if(path&&state.moduleImageBaseUrl){const url=new URL(state.moduleImageBaseUrl);url.searchParams.set('path',path);if(image.src!==url.href)image.src=url.href;}
   else image.removeAttribute('src');
  }
 }};
}
