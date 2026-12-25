function iconUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}

// Old presets kept only gift identities. Enrich presentation from the local cache
// without changing the vote engine configuration or resetting a running round.
export function resolvePrisonGiftIcons(config = {}, entries = []) {
  const next = { ...config };
  for (const side of ["free", "jail", "rescue", "guard"]) {
    const id = String(config[`${side}GiftId`] || "");
    const name = config[`${side}GiftName`] || "";
    const entry = entries.find(entry => id ? String(entry.id) === id : name && entry.name === name);
    next[`${side}GiftIcon`] = id || name ? iconUrl(entry?.icon) || iconUrl(config[`${side}GiftIcon`]) : "";
  }
  return next;
}
