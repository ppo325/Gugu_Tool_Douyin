const splitName = new Intl.Segmenter("zh", { granularity: "grapheme" });

export function displayedNickname(name, visual) {
  if (visual.nicknameMode === "hidden") return "";
  if (!name || visual.nicknameMode !== "limit") return name;
  const limit = Math.max(1, Math.trunc(Number(visual.nicknameLimit) || 3));
  if (name.length <= limit) return name;
  let count = 0;
  for (const { index } of splitName.segment(name)) {
    if (count++ === limit) return name.slice(0, index) + "…";
  }
  return name;
}
