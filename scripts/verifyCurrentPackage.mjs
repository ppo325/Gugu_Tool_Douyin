import {isCode,verifyReleaseCode} from './prepareReleaseCode.mjs';
const manifest=JSON.parse(readFileSync('.release-manifest.json','utf8'));
import assert from "node:assert/strict";
import { readFileSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import asar from "@electron/asar";

const info = JSON.parse(readFileSync("package.json", "utf8"));
assert.equal(info.build.portable.artifactName, info.productName + '.exe', 'Portable filename must match current version for local builds');
const output = resolve(info.build.directories.output);
const unpacked = join(output, "win-unpacked");
assert.deepEqual(readdirSync(unpacked).filter(name => /\.exe$/i.test(name)).sort(), [info.build.productName + '.exe'], 'Output hosts must be created at runtime, not bundled as duplicate Electron binaries');
const archive = join(unpacked, "resources", "app.asar");
for(const file of ['src/vtsInteraction/VtsInteractionModule.js','src/vtsInteraction/interactionConfig.js','src/vtsInteraction/motion.js','src/renderer/vtsInteractionConsole.js'])assert.ok(asar.extractFile(archive,join(...file.split('/'))).length,'Missing unified VTS interaction: '+file);
for(const file of ['src/vtsOrbit/VtsOrbitModule.js','src/vtsOrbit/orbitConfig.js','src/vtsOrbit/orbitMotion.js','src/vtsOrbit/OrbitAssets.js','src/vtsOrbit/OrbitAudio.js','src/vtsOrbit/orbitAssetPainter.js','src/vtsOrbit/orbitShortcuts.js','src/renderer/vtsOrbitConsole.js','src/renderer/vtsOrbitConsole.css'])assert.ok(asar.extractFile(archive,join(...file.split('/'))).length,'Missing gift orbit module file: '+file);
for(const file of ['src/bonk/VtsBonkModule.js','src/renderer/vtsBonkConsole.js','src/renderer/vtsSetupPanel.js','src/vts/VtsImagePermissions.js','src/renderer/readDanmakuLayout.css'])assert.ok(asar.extractFile(archive,join(...file.split('/'))).length,'Missing VTS bonk file: '+file);
assert.equal(JSON.parse(asar.extractFile(archive, "package.json")).version, info.version);
let verified = 0;
for (const path of asar.listPackage(archive)) {
  const file = path.replaceAll("\\", "/").replace(/^\//, "");
  const archivePath = join(...file.split("/"));
  if (!/^(src|resources|licenses)\//.test(file) || asar.statFile(archive, archivePath).files) continue;
  if(isCode(file))verifyReleaseCode(file,readFileSync(file),asar.extractFile(archive,archivePath),manifest);
  else assert.deepEqual(asar.extractFile(archive, archivePath), readFileSync(file), "Packaged/source mismatch: " + file);
  verified++;
}
for (const file of [
  "src/modules/danmaku/legacy/dist/renderer/assets/nicknameDisplay.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/builtInThemeTemplates.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/dualFormBorder.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/dualFormEffect.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/dualFormArtwork.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveDualForm.css",
  "src/modules/danmaku/legacy/dist/main/dualFormCommands.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveMoonBoat.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveMoonBoat.css",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveMoonBoatArtwork.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/moonBoatEffect.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/moonBoatMotion.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveCrown.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveCrown.css",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusive-crown.webp",
  "src/likeRanking/likeRankingConfig.js",
  "src/likeRanking/LikeRankingModule.js",
  "src/likeRanking/LikeRankingStore.js",
  "src/renderer/likeRankingConsole.js",
  "src/renderer/likeRankingConsole.css",
  "src/overlay/likeRanking.js",
  "src/overlay/likeRanking.css",
  "src/giftMenu/GiftMenuEffects.js",
  "src/assets/sounds/menu-increase.wav",
  "src/assets/sounds/menu-decrease.wav",
  "src/giftMenu/giftMenuConfig.js",
  "src/giftMenu/GiftMenuModule.js",
  "src/giftMenu/GiftMenuCountStore.js",
  "src/renderer/giftMenuConsole.js",
  "src/renderer/giftMenuConsole.css",
  "src/overlay/giftMenu.js",
  "src/overlay/giftMenu.css",
  "src/preload.js",
  "src/default-settings.json",
  "src/configurationPresets.js",
  "src/configurationTransfer.js",
  "src/giftMedia/giftMediaConfig.js",
  "src/giftMedia/giftMediaBanner.js",
  "src/giftMedia/GiftMediaModule.js",
  "src/giftMedia/MediaLibrary.js",
  "src/giftMedia/VideoAcceleration.js",
  "src/giftMedia/mediaWarmup.js",
  "src/giftMedia/MediaHotkeys.js",
  "src/renderer/giftMediaConsole.js",
  "src/renderer/giftMediaConsole.css",
  "src/audio/BackgroundMusic.js",
  "src/renderer/backgroundMusicConsole.js",
  "src/renderer/backgroundMusicConsole.css",
  "src/overlay/mediaPlayback.js",
  "src/shared/editorAngles.js",
  "src/outputBootstrap.js",
  "src/modules/outputStage/RemoteOutputWindow.js",
  "src/modules/outputStage/outputHost.js",
  "src/modules/outputStage/renderingPolicy.js",
  "src/shared/BrowserSourceGate.js",
  "src/renderer/browserSourcesConsole.js",
  "src/overlay/giftMediaBanner.js",
  "src/overlay/giftMediaBanner.css",
  "src/overlay/giftMedia.js",
  "src/overlay/giftMedia.css",
  "src/overlay/editorAppearance.js",
  "src/gifts/GiftCatalog.js",
  "src/gifts/douyinGiftCatalog.js",
  "src/capture/DouyinPageCapture.js",
  "src/capture/douyinPageSession.js",
  "src/capture/douyinNavigation.js",
  "src/capture/douyinRequestFilter.js",
  "src/capture/douyinLoginFocus.js",
  "src/capture/douyinLoginCredentials.js",
  "src/capture/liveMessageDecoder.js",
  "src/capture/douyinProtocol.js",
  "src/capture/douyinBrowserLogin.js",
  "src/capture/embeddedDouyinBrowser.js",
  "src/parsers/userMembership.js",
  "src/renderer/controlStyles.css",
  "src/renderer/giftLibrary.js",
  "src/renderer/giftLibrary.css",
  "src/readDanmaku/ReadDanmakuService.js",
  "src/readDanmaku/EdgeSpeechSynthesis.js",
  "src/readDanmaku/edgeVoices.js",
  "src/readDanmaku/edgeGec.js",
  "src/overtime/OvertimeModule.js",
  "src/overtime/overtimeConfig.js",
  "src/overtime/time.js",
  "src/overtime/randomInteger.js",
  "src/shared/giftAnimationTiming.js",
  "src/shared/karasubonkThrow.js",
  "src/shared/giftIncrementTracker.js",
  "src/live/createCaptureRouter.js",
  "src/live/bindAchievementEvents.js",
  "src/capture/packetPolicy.js",
  "src/statistics/model.js",
  "src/statistics/runtime.js",
  "src/statistics/connect.js",
  "src/statistics/platform.js",
  "src/statistics/card.js",
  "src/renderer/statisticsConsole.js",
  "src/overlay/statistics.js",
  "src/overtime/OvertimeGiftEffects.js",
  "src/renderer/overtimeConsole.js",
  "src/renderer/overtimeConsole.css",
  "src/overlay/overtime.js",
  "src/overtime/decimal.js",
  "src/overlay/overtime.css",
  "src/overlay/overtimeGiftAnimation.js",
  "src/overlay/giftQueue.js",
  "src/overlay/giftQueue.css",
  "src/overlay/giftFlightRegion.js",
  "src/giftQueue/GiftQueueModule.js",
  "src/giftQueue/giftQueueConfig.js",
  "src/renderer/giftQueueConsole.js",
  "src/renderer/giftTotemSettings.js",
  "src/overlay/prisonInteractions.js",
  "src/overlay/prisonGiftAnimation.js",
  "src/votePrison/prisonGiftAnimationTiming.js",
  "src/votePrison/PrisonGiftEffects.js",
  "src/assets/sounds/prison-gift-flight.mp3",
  "src/assets/sounds/prison-gift-impact.mp3",
  "src/votePrison/PrisonGuardEffects.js",
  "src/nativeAudio/interactionSounds.js",
  "src/assets/sounds/guard-hit.mp3",
  "src/assets/sounds/saw-metal.wav",
  "src/assets/sounds/overtime-pop.wav",
  "src/assets/sounds/overtime-flutter.wav",
  "src/assets/sounds/overtime-impact.wav",
  "src/assets/sounds/bonk-hit-1.mp3",
  "src/assets/sounds/bonk-hit-2.mp3",
  "src/assets/sounds/bonk-hit-3.mp3",
  "src/modules/danmaku/legacy/dist/renderer/assets/configurationFlush.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/heartbeatSettings.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/heartbeatEffect.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/displayMessageQueue.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/specialUsers.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveRocket.css",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveRocket.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveMoon.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusiveMoon.css",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusive-moon.webp",
  "src/modules/danmaku/legacy/dist/renderer/assets/textOutline.js",
  "src/modules/danmaku/legacy/dist/renderer/assets/exclusive-rocket.webp",
  "node_modules/ws/package.json"
]) assert.ok(asar.extractFile(archive, join(...file.split("/"))).length);
assert.equal(info.devDependencies.electron, "43.4.0");
assert.equal(readFileSync("node_modules/electron/dist/version", "utf8").trim(), "43.4.0");
assert.equal(asar.listPackage(archive).some(path => /src[\\/]preload\.mjs$/.test(path)), false, "The Chromium 120 preload must not ship in the 5.2.0-based build");
assert.equal(asar.listPackage(archive).some(path => /WindowsSpeechSynthesis|BreezeLocalTtsClient/.test(path)), false, "Removed speech providers must not ship");
assert.equal(asar.listPackage(archive).some(path => /dycastGiftClient|dycastProxyServer|dycastProxyAddress|douyinCookieVault/.test(path)), false, "Obsolete capture/Cookie vault implementations must not ship");
for(const file of ['src/capture/Legacy466Capture.js','src/capture/legacy466Proxy.js','resources/dycast/dycastCapture.js','resources/dycast/mssdk.js','src/bonk/bonkRules.js','src/renderer/bonkRulesConsole.js','src/renderer/prisonResultImages.js','src/runtime/managedImages.js'])assert.ok(asar.extractFile(archive,join(...file.split('/'))).length,'Missing 5.7.2 file: '+file);
for (const path of [
  "resources/resources/native-audio-host/GuguNativeAudio.exe",
  "resources/resources/emojis",
  "resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe"
]) assert.ok(existsSync(join(unpacked, path)), "Missing runtime resource: " + path);
assert.deepEqual(readFileSync(join(unpacked, "resources/resources/native-audio-host/GuguNativeAudio.exe")), readFileSync("resources/native-audio-host/GuguNativeAudio.exe"), "Packaged native audio helper differs from the verified build");
const payload = readFileSync(join(unpacked, info.build.productName + ".exe"));
assert.equal(payload.readUInt16LE(payload.readUInt32LE(60) + 4), 0x8664);
const name = info.build.portable.artifactName;
const source = join(output, name);
const bytes = readFileSync(source);
assert.equal(bytes.toString("ascii", 0, 2), "MZ");
assert.equal(bytes.toString('ascii',bytes.length-8),'GUGUPKG1','Native startup payload footer is missing');
const payloadSize=Number(bytes.readBigInt64LE(bytes.length-48));
assert.ok(payloadSize>0&&payloadSize<bytes.length-48);
const payloadStart=bytes.length-48-payloadSize;
assert.deepEqual(createHash('sha256').update(bytes.subarray(payloadStart,bytes.length-48)).digest(),bytes.subarray(bytes.length-40,bytes.length-8),'Startup archive SHA256 mismatch');
assert.equal(bytes.readUInt16LE(bytes.readUInt32LE(60)+4),0x8664,'Startup launcher must be x64');

assert.deepEqual(readFileSync(join(unpacked, 'resources/resources/native-video-output/video-output.node')), readFileSync('resources/native-video-output/video-output.node'), 'Native GPU bridge must match the tested build');
const bundledFiles=asar.listPackage(archive).join('\n');
assert.ok(!/GiftMediaOutputWindow\.js|giftMediaOutput\.(html|js|css)/i.test(bundledFiles),'Obsolete standalone media output must be absent');assert.ok(!/Processing\.NDI\.Lib.*\.dll/i.test(bundledFiles),'NDI runtime must not be bundled');

const destination = source;
assert.deepEqual(readFileSync(destination), bytes);
console.log(JSON.stringify({ version: info.version, verifiedSources: verified, destination, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") }, null, 2));
