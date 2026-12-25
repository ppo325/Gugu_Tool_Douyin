import { normalizeExclusiveRocket, exclusiveRocketStyle } from './exclusiveRocket.js';

export function normalizeExclusiveMoon(value) {
  return normalizeExclusiveRocket(value, { scale: .6, offsetX: 50, offsetY: -7 });
}

export function exclusiveMoonStyle(value) {
  return exclusiveRocketStyle(normalizeExclusiveMoon(value));
}
