export const OUTPUT_ROLES = ['foreground', 'background'];
export const DEFAULT_OUTPUT_GROUPS = Object.freeze({
  foreground: Object.freeze(['gift-media', 'danmaku', 'overtime', 'vote-prison', 'gift-menu', 'gift-queue', 'statistics']),
  background: Object.freeze(['achievements', 'like-ranking'])
});
export const OUTPUT_MODULES = Object.freeze(OUTPUT_ROLES.flatMap(role => DEFAULT_OUTPUT_GROUPS[role]));

export function normalizeOutputGroups(value) {
  const groups = { foreground: [], background: [] };
  const remaining = new Set(OUTPUT_MODULES);
  for (const role of OUTPUT_ROLES) {
    if (!Array.isArray(value?.[role])) continue;
    for (const id of value[role]) if (remaining.delete(id)) groups[role].push(id);
  }
  for (const role of OUTPUT_ROLES) groups[role].push(...DEFAULT_OUTPUT_GROUPS[role].filter(id => remaining.has(id)));
  return groups;
}

export function normalizeOutputModules(value) {
  return {
    ...normalizeOutputGroups(value),
    enabled: Object.fromEntries(OUTPUT_MODULES.map(id => [
      id, ['danmaku', 'achievements'].includes(id) ? value?.enabled?.[id] !== false : value?.enabled?.[id] === true
    ]))
  };
}

export function outputRoleForModule(groups, module) {
  return OUTPUT_ROLES.find(role => groups?.[role]?.includes(module));
}

export function normalizeOutputWindows(windows = {}, defaults = {}) {
  const { giftMedia, ...input } = windows || {};
  const stage = { width:1280, height:720, ...defaults.stage, ...(input.stage || input.zazale) };
  const background = { ...(input.background || { ...(stage.x !== undefined && {x:stage.x}), ...(stage.y !== undefined && {y:stage.y}) }),
    width:stage.width, height:stage.height };
  return { ...defaults, ...input, main:{...defaults.main,...input.main}, stage, background };
}

export function normalizeBrowserSources(value) {
  return Object.fromEntries(OUTPUT_ROLES.map(role => [role, typeof value?.[role] === 'boolean' ? value[role] : value?.enabled !== false]));
}
