import test from "node:test";
import assert from "node:assert/strict";
import { defaultConfig } from "../src/modules/danmaku/legacy/dist/shared/defaultConfig.js";
import { updateThemeVisual } from "../src/modules/danmaku/legacy/dist/renderer/assets/themeSettings.js";
import { themeEffectSettings, updateThemeEffects } from "../src/modules/danmaku/legacy/dist/renderer/assets/themeEffects.js";
import { displayExpiration } from "../src/modules/danmaku/legacy/dist/renderer/assets/displayMessageQueue.js";

for (const legacy of [true, false]) {
  test("Christmas inherits random layout once, " + (legacy ? "existing" : "fresh") + " profile", () => {
    const apply = (visual, patch) => updateThemeVisual(visual, patch, defaultConfig.visual);
    const start = structuredClone(defaultConfig.visual);
    if (legacy) delete start.themeVisualSettings.christmas;
    const random = apply(start, {cardSkin:"fullscreenRandom", opacity:.62, fullscreenRandomSize:26, fullscreenRandomHoldSeconds:13, fullscreenRandomShowAvatar:true});
    const winter = apply(random, {cardSkin:"christmas"});
    assert.equal(winter.opacity, 0);
    assert.equal(winter.fullscreenRandomSize, 26);
    assert.equal(winter.fullscreenRandomShowAvatar, true);
    assert.equal(displayExpiration(winter, 100), 14020);
    assert.equal(displayExpiration(random, 100), 14020);
    assert.equal(displayExpiration({...random,cardSkin:"fullscreenRandomII"}, 100), 14020);
    assert.equal(displayExpiration({...random,displayDurationEnabled:true,displayDurationSeconds:.5}, 100), 600);
    assert.deepEqual(winter.fullscreenRandomBadgeEffects, random.fullscreenRandomBadgeEffects);
    const back = apply(apply(winter, {fullscreenRandomSize:23, opacity:.15}), {cardSkin:"fullscreenRandom"});
    assert.equal(back.opacity,.62);
    assert.equal(back.fullscreenRandomSize,26);
    const again = apply(back, {cardSkin:"christmas"});
    assert.equal(again.opacity,.15);
    assert.equal(again.fullscreenRandomSize,23);
  });
}
test("Christmas respects existing effects and can override an individual switch", () => {
  const random = updateThemeEffects({}, {borderEffectsEnabled:true, dualFormEnabled:false, flowerEnabled:false}, "fullscreenRandom");
  assert.deepEqual(themeEffectSettings(random,"christmas"), themeEffectSettings(random,"fullscreenRandom"));
  const edited = updateThemeEffects(random, {flowerEnabled:true}, "christmas");
  assert.equal(themeEffectSettings(edited,"christmas").flowerEnabled, true);
  assert.equal(themeEffectSettings(edited,"fullscreenRandom").flowerEnabled, false);
  assert.equal(themeEffectSettings(edited,"christmas").dualFormEnabled, false);
});
