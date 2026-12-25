import {normalizeExclusiveRocket,exclusiveRocketStyle} from './exclusiveRocket.js';
export function normalizeExclusiveMoonBoat(value){
 return normalizeExclusiveRocket(value,{scale:.6,offsetX:66,offsetY:-13});
}
export function exclusiveMoonBoatStyle(value){return exclusiveRocketStyle(normalizeExclusiveMoonBoat(value));}
