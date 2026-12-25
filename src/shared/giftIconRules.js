export const giftIconModules = ['gift-menu', 'vote-prison', 'overtime'];

const text = value => typeof value === 'string' ? value.trim() : '';

export function normalizeGiftIconRules(value) {
  return Object.fromEntries(giftIconModules.map(module => {
    const rules = [];
    const selected = new Set();
    for (const row of Array.isArray(value?.[module]) ? value[module].slice(0, 150) : []) {
      const giftId = text(row?.giftId).slice(0, 128), giftName = text(row?.giftName).slice(0, 120);
      const key = giftId || giftName;
      if (!key || selected.has(key)) continue;
      selected.add(key);
      const scale = Number(row.scale);
      rules.push({ giftId, giftName, original: text(row.original).slice(0, 4096),
        image: text(row.image).slice(0, 4096), scale: Number.isFinite(scale) ? Math.max(.25, Math.min(4, scale)) : 1 });
    }
    return [module, rules];
  }));
}

export function giftIconOverride(rules, giftId, giftName) {
  if (!giftId && !giftName) return undefined;
  return rules?.find(rule => rule.image && (rule.giftId && giftId ? rule.giftId === String(giftId) : rule.giftName && rule.giftName === giftName));
}
