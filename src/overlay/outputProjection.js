import { normalizeOutputModules, outputRoleForModule } from '../shared/outputLayers.js';

export const outputEvents = {
  bonk: ['zazale'],
  prison: ['vote-prison', 'prisonState'],
  overtime: ['overtime', 'overtimeState'],
  'gift-media': ['gift-media', 'giftMediaState'],
  'gift-menu': ['gift-menu', 'giftMenuState'],
  'gift-menu-effect': ['gift-menu'],
  'like-ranking': ['like-ranking', 'likeRankingState'],
  'like-ranking-effects': ['like-ranking'],
  statistics: ['statistics','statisticsState'],
  'gift-queue': ['gift-queue', 'giftQueueState'],
  achievements: ['achievements', 'achievementState']
};

const controls = {
  'danmaku-rect': 'danmaku',
  target: 'zazale',
  'vote-position': 'vote-prison',
  'vote-scale': 'vote-prison',
  'prison-guard-layout': 'vote-prison',
  'prison-saw-layout': 'vote-prison',
  'overtime-layout': 'overtime',
  'overtime-time-layout': 'overtime',
  'gift-menu-layout': 'gift-menu',
  'like-ranking-layout': 'like-ranking',
  'statistics-layout': 'statistics',
  'gift-queue-layout': 'gift-queue',
  'gift-media-layout': 'gift-media',
  'achievement-layout': 'achievements'
};

export function controlModule(path, data) {
  if (path === 'gift-flight-region') return data?.module;
  if (path === 'editor-angle' || path === 'editor-lock') {
    const id = data?.id;
    if (id?.startsWith?.('statistics:')) return 'statistics';
    if (id === 'gift-media-banner' || id?.startsWith?.('gift-media:')) return 'gift-media';
    if (id === 'overtime-time') return 'overtime';
    if (id === 'prison-guard' || id === 'prison-saw') return 'vote-prison';
    return id;
  }
  return Object.hasOwn(controls, path) ? controls[path] : undefined;
}

export function moduleInRole(modules, role, module) {
  return outputRoleForModule(modules, module) === role && modules.enabled[module] === true;
}

export function roleEditMode(state, role) {
  return state.outputEditModes?.[role] ??
    (role === 'foreground' ? state.outputEditMode === true : false);
}

export function projectOutputState(state, modules, role, native) {
  // Only the layer receiving the module needs its settings. Danmaku has
  // a separate live config stream. Never duplicate the controller's profiles.
  const enabled=Object.fromEntries(Object.keys(modules.enabled).map(id=>[id,moduleInRole(modules,role,id)]));
  const icons=state.giftIconRules;
  return {
    connected:state.connected,windows:{stage:state.windows?.stage},target:state.target,
    editorAngles:state.editorAngles,editorLocks:state.editorLocks,danmakuStage:state.danmakuStage,
    giftMenu:enabled['gift-menu']?state.giftMenu:undefined,
    giftMedia:enabled['gift-media']?state.giftMedia:undefined,
    giftQueue:enabled['gift-queue']?state.giftQueue:undefined,
    likeRanking:enabled['like-ranking']?state.likeRanking:undefined,
    achievementPresentation:enabled.achievements?state.achievementPresentation:undefined,
    overtime:enabled.overtime?state.overtime:undefined,
    votePrison:enabled['vote-prison']?state.votePrison:undefined,
    votePrisonPosition:enabled['vote-prison']?state.votePrisonPosition:undefined,
    giftIconRules:icons&&Object.fromEntries(Object.entries(icons).filter(([id])=>enabled[id])),
    outputEditMode: !native && roleEditMode(state, role),
    giftMediaPreviewId: !native && moduleInRole(modules, role, 'gift-media') ? state.giftMediaPreviewId : '',
    outputModules: {
      foreground: modules.foreground,
      background: modules.background,
      enabled
    }
  };
}

export function outputModulesForState(state) {
  return normalizeOutputModules(state?.outputModules);
}
