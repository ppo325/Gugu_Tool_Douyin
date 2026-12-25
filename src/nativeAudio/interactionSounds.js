import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_GUARD_SOUND = fileURLToPath(new URL('../assets/sounds/guard-hit.mp3', import.meta.url));
export const DEFAULT_SAW_SOUND = fileURLToPath(new URL('../assets/sounds/saw-metal.wav', import.meta.url));
export const DEFAULT_BONK_SOUNDS = [1, 2, 3].map(index => fileURLToPath(new URL(`../assets/sounds/bonk-hit-${index}.mp3`, import.meta.url)));
export const DEFAULT_OVERTIME_SOUNDS = Object.fromEntries(['pop', 'flutter', 'impact'].map(name => [name, fileURLToPath(new URL(`../assets/sounds/overtime-${name}.wav`, import.meta.url))]));
export const DEFAULT_PRISON_GIFT_SOUNDS = Object.fromEntries(['flight', 'impact'].map(name => [name, fileURLToPath(new URL(`../assets/sounds/prison-gift-${name}.mp3`, import.meta.url))]));
export const DEFAULT_MENU_SOUNDS=Object.fromEntries(['increase','decrease'].map(name=>[name,fileURLToPath(new URL(`../assets/sounds/menu-${name}.wav`,import.meta.url))]));
export const DEFAULT_ORBIT_SOUNDS=Object.fromEntries(['flight','impact'].map(name=>[name,fileURLToPath(new URL(`../assets/sounds/orbit-${name}.wav`,import.meta.url))]));
const bundledSounds = new Set([...Object.values(DEFAULT_ORBIT_SOUNDS),...Object.values(DEFAULT_MENU_SOUNDS), DEFAULT_GUARD_SOUND, DEFAULT_SAW_SOUND, ...DEFAULT_BONK_SOUNDS, ...Object.values(DEFAULT_OVERTIME_SOUNDS), ...Object.values(DEFAULT_PRISON_GIFT_SOUNDS)]);
const audioExtensions = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac']);

export function resolveBonkSound(sound = {}, random = Math.random) {
  if (sound.mode === 'muted') return '';
  // Older releases used off/empty for both unselected and disabled sound.
  if (!sound.path || sound.mode === 'default') return DEFAULT_BONK_SOUNDS[Math.floor(random() * DEFAULT_BONK_SOUNDS.length)];
  if (sound.mode !== 'folder') return sound.path;
  try {
    const files = readdirSync(sound.path).map(name => join(sound.path, name)).filter(file => audioExtensions.has(extname(file).toLowerCase()));
    return files[Math.floor(random() * files.length)] || '';
  } catch { return ''; }
}

export function decodeInteractionSound(source, decoder) {
  // FFmpeg cannot open app.asar entries. The existing buffer decoder writes a real cached input file.
  return bundledSounds.has(source) ? decoder.decodeBuffer(readFileSync(source), extname(source)) : decoder.decodePath(source);
}
