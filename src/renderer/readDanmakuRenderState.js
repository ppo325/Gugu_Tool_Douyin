export function isReadDanmakuTemplateEditing(activeElement) {
  return Boolean(activeElement?.matches?.("[data-read-danmaku-template]"));
}

export function isReadDanmakuUserTemplateEditing(container, activeElement) {
  return Boolean(container?.contains?.(activeElement) && activeElement?.matches?.("input, textarea, select, [contenteditable='true']"));
}

export function openUserTemplateIndexes(cards) {
  return new Set([...cards]
    .filter(card => card.open)
    .map(card => card.dataset.userTemplateIndex));
}

export function shouldOpenUserTemplateCard(openIndexes, index, userId) {
  return openIndexes.has(String(index)) || userId === "新抖音号";
}
