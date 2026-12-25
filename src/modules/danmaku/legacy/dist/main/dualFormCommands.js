import {findSpecialUser} from '../renderer/assets/specialUsers.js';
import {normalizeDualFormBorder,normalizeDualFormState} from '../renderer/assets/dualFormBorder.js';

function isSwitchCommand(content) {
 if(typeof content!=='string')return false;
 const text=content.trim();if(text==='切换')return true;
 const chars=Array.from(text);
 return chars.length===3&&((chars[0]==='切'&&chars[1]==='换'&&!/\s/u.test(chars[2]))
  ||(chars[1]==='切'&&chars[2]==='换'&&!/\s/u.test(chars[0])));
}

export function createDualFormCommandHandler() {
 const seen=new Set();
 return (config,message,now=Date.now())=>{
  if(message?.type!=='chat'||!isSwitchCommand(message.content))return null;
  const user=findSpecialUser(message,config.specialUsers);
  if(user?.dualFormEnabled!==true)return null;
  const id=typeof message.id==='string'?message.id:'';
  if(id&&seen.has(id))return null;
  if(id){seen.add(id);if(seen.size>512)seen.delete(seen.values().next().value);}
  const before=normalizeDualFormState(user.dualFormState);
  if(before.changedAt<=now&&before.changedAt>0&&now<before.changedAt+before.duration)return null;
  const state={form:{normal:'angel',angel:'devil',devil:'normal'}[before.form],previousForm:before.form,changedAt:now,
   duration:Math.round(normalizeDualFormBorder(config.visual?.dualFormBorder).transitionSeconds*1000)};
  return {...config,specialUsers:config.specialUsers.map(u=>u===user?{...u,dualFormState:state}:u)};
 };
}
