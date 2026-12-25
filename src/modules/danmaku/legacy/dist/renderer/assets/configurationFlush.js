export async function flushDanmakuConfiguration({ timer, pending, draft, revision, save }) {
  if (timer.current !== undefined) clearTimeout(timer.current);
  timer.current = undefined;
  pending.current = undefined;
  // Ignore replies from older autosaves that were already in flight.
  revision.current += 1;
  return save(draft.current);
}
