import {GiftFlightAudio} from '../shared/GiftFlightAudio.js';
import {PRISON_GIFT_DURATION_MS,PRISON_GIFT_IMPACT_MS} from './prisonGiftAnimationTiming.js';
export class PrisonGiftEffects extends GiftFlightAudio {
  constructor(options){super({...options,cues:[['flight',180],['impact',PRISON_GIFT_IMPACT_MS]],durationMs:PRISON_GIFT_DURATION_MS,lazy:true});}
  update(state){const legacy=!Array.isArray(state?.giftAnimations);this.updateFlights(legacy?(state?.giftAnimation?[state.giftAnimation]:[]):state.giftAnimations,{legacy,enabled:Boolean(state?.enabled&&!state.paused&&state.config?.giftAnimationEnabled!==false),volume:Number.isFinite(state?.config?.giftAnimationVolume)?Math.max(0,Math.min(1,state.config.giftAnimationVolume)):.8});}
}
