const clients=new WeakMap();
const permissionName='LoadCustomImagesAsItems';

// These modules authenticate as the same VTS plugin on one client. Permission
// state belongs to that connection, never to a particular effect module.
export function imagePermissionsFor(client){
  if(clients.has(client))return clients.get(client);
  let state='unknown',connected,epoch=0,pending=null;
  const listeners=new Set();
  function publish(value){state=value;for(const listener of listeners)listener(state);}
  function request(prompt){
    if(pending){
      if(!prompt||pending.prompt)return pending.job;
      return pending.job.catch(()=>{}).then(()=>state==='granted'?state:request(true));
    }
    if(prompt&&state==='granted')return Promise.resolve(state);
    const generation=epoch,operation={prompt};
    operation.job=Promise.resolve().then(()=>client.request('PermissionRequest',{
      requestedPermission:prompt?permissionName:''
    },{timeoutMs:prompt?180000:4000})).then(result=>{
      if(generation===epoch)publish(result.permissions?.some(p=>p.name===permissionName&&p.granted)?'granted':'denied');
      return state;
    }).catch(error=>{
      if(generation===epoch)publish('unknown');
      throw error;
    }).finally(()=>{if(pending===operation)pending=null;});
    pending=operation;return operation.job;
  }
  const shared={
    subscribe(listener){listeners.add(listener);listener(state);return ()=>listeners.delete(listener);},
    connectionChanged(authorized){
      if(connected===authorized)return;
      connected=authorized;++epoch;pending=null;publish('unknown');
    },
    refresh:()=>request(false),authorize:()=>request(true),
  };
  clients.set(client,shared);return shared;
}
