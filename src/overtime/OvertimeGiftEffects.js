import {GiftFlightAudio} from '../shared/GiftFlightAudio.js';
import {GIFT_ANIMATION_DURATION_MS,GIFT_ANIMATION_IMPACT_MS} from '../shared/giftAnimationTiming.js';
export class OvertimeGiftEffects extends GiftFlightAudio {
  constructor(options){super({...options,cues:[['pop',180,.65],['flutter',300,.4],['impact',GIFT_ANIMATION_IMPACT_MS,.85]],durationMs:GIFT_ANIMATION_DURATION_MS});}
  update(state){const legacy=!Array.isArray(state?.giftAnimations);this.updateFlights(legacy?(state?.giftAnimation?[state.giftAnimation]:[]):state.giftAnimations,{legacy,enabled:Boolean(state?.enabled&&state.config?.giftAnimation?.enabled),volume:state?.config?.giftAnimation?.volume??1});}
}
