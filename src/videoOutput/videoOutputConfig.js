import { OUTPUT_ROLES } from '../shared/outputLayers.js';

export const VIDEO_ROLES = OUTPUT_ROLES;
export const NDI_RUNTIME_URL = 'https://downloads.ndi.tv/SDK/NDI_SDK/NDI%206%20Runtime.exe';
const defaults = { foreground: 'Gugu - Foreground', background: 'Gugu - Background' };
const safeName = (name, fallback) => String(name || '').replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) || fallback;

export function normalizeVideoOutput(value = {}) {
  const settings = { sources: {} };
  for (const role of VIDEO_ROLES) {
    const input = value?.sources?.[role];
    settings.sources[role] = {
      fps: (input?.fps ?? (role === 'foreground' ? value?.sources?.plugin?.fps : 30)) === 60 ? 60 : 30,
      name: safeName(input?.name, defaults[role])
    };
  }
  if (settings.sources.foreground.name === settings.sources.background.name) settings.sources.background.name = settings.sources.background.name.slice(0, 87) + ' - Background';
  for (const protocol of ['spout', 'ndi']) {
    const input = value?.[protocol];
    settings[protocol] = { sources: Object.fromEntries(VIDEO_ROLES.map(role => {
      const legacy = role === 'foreground' && input?.enabled === true && input?.sources?.plugin !== false;
      const enabled = typeof input?.sources?.[role] === 'boolean' ? input.sources[role] : legacy;
      return [role, enabled];
    })) };
  }
  return settings;
}

export function sourceOutputOptions(settings, role) {
  return { ...settings.sources[role], spout: settings.spout.sources[role], ndi: settings.ndi.sources[role] };
}
