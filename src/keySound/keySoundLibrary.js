import { extname, join } from "node:path";
import { readdirSync } from "node:fs";

export const SUPPORTED_AUDIO_EXTENSIONS = new Set([
  ".mp3", ".wav", ".flac", ".alac", ".ape", ".wv", ".tta",
  ".ogg", ".opus", ".m4a", ".aac", ".wma", ".aiff", ".aif", ".dsf", ".dff"
]);

export function normalizeKeySoundBindings(value) {
  if (!Array.isArray(value)) return [];
  return value.map(binding => {
    const mode = binding?.source?.mode === "folder" ? "folder" : binding?.source?.mode === "file" ? "file" : "";
    const path = String(binding?.source?.path || "").trim();
    if (!mode || !path) return null;
    const accelerator = String(binding?.accelerator || "").trim();
    return {
      id: String(binding?.id || "").trim(),
      source: { mode, path },
      accelerator,
      displayHotkey: String(binding?.displayHotkey || accelerator || "未设置快捷键").trim(),
      loop: Boolean(binding?.loop)
    };
  }).filter(Boolean);
}

export function normalizeKeySoundStopHotkey(value) {
  const accelerator = String(value?.accelerator || "").trim();
  return {
    accelerator,
    displayHotkey: String(value?.displayHotkey || accelerator || "未设置快捷键").trim()
  };
}

export function findAudioFiles(root, fsApi = { readdirSync }) {
  const files = [];
  const visit = directory => {
    let entries;
    try {
      entries = fsApi.readdirSync(directory, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (SUPPORTED_AUDIO_EXTENSIONS.has(extname(entry.name).toLowerCase())) files.push(path);
    }
  };
  visit(root);
  return files;
}

export function pickRandomAudio(paths, random = Math.random) {
  return paths.length ? paths[Math.floor(random() * paths.length)] : "";
}

export function keySoundFileKey(path){return String(path||'').trim().replaceAll('\\','/').toLocaleLowerCase('en-US');}
export function normalizeKeySoundFileVolumes(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return {};
 return Object.fromEntries(Object.entries(value).filter(([p,v])=>keySoundFileKey(p)&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100).map(([p,v])=>[keySoundFileKey(p),v]));
}
export function keySoundFileVolume(path,volumes={}){const value=volumes[keySoundFileKey(path)];return typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):100;}
export function keySoundPlaybackVolume(path,options={}){return Math.max(0,Math.min(100,Number(options.volume??100)||0))/100*keySoundFileVolume(path,options.fileVolumes)/100;}
