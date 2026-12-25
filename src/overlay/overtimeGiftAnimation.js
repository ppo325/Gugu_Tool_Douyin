import {createPrisonGiftAnimation} from './prisonGiftAnimation.js';
import {GIFT_ANIMATION_DURATION_MS} from '../overtime/giftAnimationTiming.js';

// Reuse the prison gift visual, including its official batch quantity badge.
export function createOvertimeGiftAnimation(host,targets){
 const view=createPrisonGiftAnimation(host,host,{overtime:targets,durationMs:GIFT_ANIMATION_DURATION_MS});
 return {render(effect,settings={},effects){view.render({enabled:settings.enabled!==false,giftAnimation:effect,...(Array.isArray(effects)?{giftAnimations:effects}:{}),config:{giftAnimationEnabled:settings.enabled!==false,giftAnimationScale:settings.scale,giftAnimationX:settings.centerX,giftAnimationY:settings.centerY,senderStyle:settings.senderStyle}});},dispose:()=>view.dispose()};
}
