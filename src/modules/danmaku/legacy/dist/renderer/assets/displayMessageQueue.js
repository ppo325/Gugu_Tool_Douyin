import {findSpecialUser} from './specialUsers.js';
import {normalizeDualFormState} from './dualFormBorder.js';
import {messageThemeEffects,isRandomSkin} from './themeEffects.js';
import {normalizeCowboyBorder} from './cowboyBorder.js';
export const displayExitDuration = 560;

export function displayMessageTiming(config, message, at) {
 const effective=messageThemeEffects(config,message),boat=effective.moonBoatEnabled;
 let expireAt=displayExpiration(config.visual,at);
 if(boat&&expireAt!==undefined)expireAt=Math.max(expireAt,at+2300);
 if(effective.cowboyEnabled&&expireAt!==undefined)expireAt=Math.max(expireAt,at+2300/normalizeCowboyBorder(config.visual.cowboyBorder).motionSpeed);
 const user=findSpecialUser(message,config.specialUsers),state=normalizeDualFormState(user?.dualFormState);
 if(effective.dualFormEnabled&&expireAt!==undefined&&state.changedAt>0
  &&expireAt>=state.changedAt&&at<=state.changedAt+state.duration)expireAt=Math.max(expireAt,state.changedAt+state.duration+180);
 return {expireAt,exitDuration:boat||effective.cowboyEnabled?1560:displayExitDuration};
}

// Hold time starts after the last character has slid into place.
export function bodyEntrySeconds(visual) {
  return visual.displayDurationEnabled ? Math.min(0.92, visual.displayDurationSeconds * 0.7) : 0.92;
}

export function displayExpiration(visual, at) {
  const random = isRandomSkin(visual.cardSkin);
  if (!random && !visual.displayDurationEnabled) return undefined;
  const seconds = visual.displayDurationEnabled
    ? visual.displayDurationSeconds
    : visual.fullscreenRandomHoldSeconds + bodyEntrySeconds(visual);
  return Math.min(Number.MAX_VALUE, at + Math.max(0.2, seconds) * 1000);
}

export function pruneDisplayMessages(rows, maxVisible, now) {
  const visible = Math.max(1, maxVisible);
  return rows.map((row, index) => {
    const exitDuration=row.exitDuration===1560?1560:displayExitDuration;
    if ((row.removeAt && row.removeAt <= now) || (row.expireAt && row.expireAt + exitDuration <= now)) return undefined;
    if (row.exiting && row.removeAt) return row;
    if (row.expireAt && row.expireAt <= now) return { ...row, exiting: true, removeAt: row.expireAt + exitDuration };
    if (index < visible) return !row.exiting && !row.removeAt ? row : { ...row, exiting: false, removeAt: undefined };
    return { ...row, exiting: true, removeAt: now + exitDuration };
  }).filter(Boolean).slice(0, visible + 6);
}

function giftKey(message) {
  return JSON.stringify([message.roomId || "", message.userId || message.nickname || "", message.giftId || message.giftName || ""]);
}

export function appendDisplayMessage(rows, message, entry, maxVisible, now) {
  rows = pruneDisplayMessages(rows, maxVisible, now);
  if (message.type === "gift") {
    const increment = Number(message.giftDeltaCount ?? message.giftCount ?? 1);
    if (!Number.isFinite(increment) || increment <= 0) return rows;
    message = { ...message, giftCount: Math.max(1, Math.floor(increment)) };
    const key = giftKey(message);
    const index = rows.findIndex(row => row.message.type === "gift" && giftKey(row.message) === key);
    if (index >= 0) {
      const previous = rows[index];
      const next = rows.slice();
      next[index] = {
        ...previous,
        message: { ...message, giftCount: (previous.message.giftCount ?? 1) + message.giftCount },
        createdAt: entry.createdAt,
        expireAt: entry.expireAt,
        exitDuration: entry.exitDuration ?? previous.exitDuration,
        bounceVersion: (previous.bounceVersion ?? 0) + 1,
        exiting: false,
        removeAt: undefined
      };
      return pruneDisplayMessages(next, maxVisible, now);
    }
  }
  return pruneDisplayMessages([{ ...entry, message }, ...rows], maxVisible, now);
}
