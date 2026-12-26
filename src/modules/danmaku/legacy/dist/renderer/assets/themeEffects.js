import {newSkinNames} from "./builtInThemeTemplates.js";
import {findSpecialUser} from './specialUsers.js';
import {normalizeDualFormState} from './dualFormBorder.js';
const record=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const keys=['ornamentsEnabled','rocketEnabled','moonEnabled','crownEnabled','moonBoatEnabled','flowerEnabled','tierEffectsEnabled','borderEffectsEnabled','dualFormEnabled','cowboyEnabled'];
export const isRandomSkin=skin=>skin==="fullscreenRandom"||skin==="fullscreenRandomII"||skin==="christmas";
export function themeEffectSettings(visual={},skin=visual.cardSkin??'tier'){
 const effects=record(visual.themeEffects),full=isRandomSkin(skin);
 const value=skin==='christmas'?{...record(effects.fullscreenRandom),...record(effects.christmas)}:record(effects[skin]);
 return Object.fromEntries(keys.map(key=>[key,
  // Older profiles wrote a default false even when the theme's rim was enabled.
  key==='dualFormEnabled' && !full && value.borderEffectsEnabled && !value.dualFormManual ? true :
  typeof value[key]==='boolean'?value[key]:
  key==='tierEffectsEnabled'?(Object.hasOwn(newSkinNames,skin)||['tier','whiteFox','frostGlass','sakura','cyber','transparent'].includes(skin)):
  ['rocketEnabled','moonEnabled','crownEnabled','moonBoatEnabled','flowerEnabled'].includes(key)?true:full && skin!=='fullscreenRandomII']));
}
export function normalizeThemeEffects(value){
 return Object.fromEntries(Object.entries(record(value)).filter(([skin])=>skin!=='__proto__'&&skin!=='constructor'&&skin!=='prototype').slice(0,200).map(([skin,settings])=>[skin,
  Object.fromEntries([...keys,'dualFormManual'].filter(key=>typeof record(settings)[key]==='boolean').map(key=>[key,settings[key]]))]));
}
export function updateThemeEffects(visual={},patch={},skin=visual.cardSkin??'tier'){
 const saved=normalizeThemeEffects(visual.themeEffects);
 const entry={...saved[skin],...Object.fromEntries(keys.filter(key=>typeof patch[key]==='boolean').map(key=>[key,patch[key]]))};
 if(typeof patch.dualFormEnabled==='boolean')entry.dualFormManual=true;
 return {...visual,themeEffects:{...saved,[skin]:entry}};
}
export function messageThemeEffects(config={},message={},now=Date.now()){
 const settings=themeEffectSettings(config.visual),user=findSpecialUser(message,config.specialUsers),state=normalizeDualFormState(user?.dualFormState);
 const cowboyEnabled=settings.cowboyEnabled&&user?.cowboyEnabled===true;
 const dualFormEnabled=settings.dualFormEnabled&&user?.dualFormEnabled===true&&!cowboyEnabled;
 const decorated=cowboyEnabled||dualFormEnabled&&(state.form!=='normal'||(state.previousForm!=='normal'&&now<state.changedAt+state.duration));
 return {...settings,user,cowboyEnabled,dualFormEnabled,dualFormState:state,decorated,
  borderEffectsEnabled:settings.borderEffectsEnabled&&!decorated,
  ...Object.fromEntries(['rocketEnabled','moonEnabled','crownEnabled','moonBoatEnabled','flowerEnabled'].map(key=>[key,settings.ornamentsEnabled&&settings[key]&&user?.[key]===true]))};
}

