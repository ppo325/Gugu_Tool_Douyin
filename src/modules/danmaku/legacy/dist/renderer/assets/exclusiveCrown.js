import {normalizeExclusiveRocket,exclusiveRocketStyle} from './exclusiveRocket.js';

export function normalizeExclusiveCrown(value){
 return normalizeExclusiveRocket(value,{scale:.8,offsetX:35,offsetY:-25});
}

export function exclusiveCrownStyle(value){
 return exclusiveRocketStyle(normalizeExclusiveCrown(value));
}
