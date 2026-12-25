// Every output seeks the same main-process clock; progress ticks never own time.
export function prisonPresentation(state = {}, now = Date.now()) {
  const config = state.config || {};
  const fadeMs = state.transitionFadeMs ?? 250;
  if (state.paused) now = state.pausedAt ?? now;
  const success = state.rescuePhase === "success" || state.releaseAnimation === "up";
  const type = success ? "rescued" : state.outcome || (state.barsVisible && state.triggeredAt != null ? "imprisoned" : "");
  const startedAt = success ? state.releaseStartedAt ?? state.triggeredAt ?? now : state.triggeredAt ?? now;
  const animationStartsAt = startedAt + fadeMs + (type === "imprisoned" ? state.animationDelayMs ?? config.animationDelayMs ?? 1500 : 0);
  const animationEndsAt = animationStartsAt + (success ? Math.max(state.rescueSuccessDurationMs ?? 3000, state.releaseDurationMs ?? config.releaseDurationMs ?? 1488) : type === "imprisoned" ? state.displayMs ?? config.audioDurationMs ?? 2208 : config.durationMs ?? 5000);
  const timeline = state.transition || { type, startedAt, animationStartsAt, animationEndsAt, fadeInStartsAt: animationEndsAt + fadeMs, autoRelease: config.autoRelease };
  let phase = "";
  let fading = false;
  let panel = "vote";
  let panelMotion = "";
  let panelStartedAt = 0;
  let cardStartedAt = timeline.animationStartsAt ?? 0;
  const boundaries = [];
  const panelFade = (name, motion, start) => {
    panel = name;
    panelMotion = motion;
    panelStartedAt = start;
    boundaries.push(start + fadeMs);
  };
  if (timeline.type === "round") {
    if (now < timeline.startedAt + fadeMs) panelFade("vote", "in", timeline.startedAt);
  } else if (timeline.type) {
    const imprisoned = timeline.type === "imprisoned";
    const rescuing = ["rescued", "released"].includes(timeline.type);
    const beforeAnimation = now < timeline.animationStartsAt;
    phase = beforeAnimation ? rescuing ? "locked" : "pending" : imprisoned ? "active" : rescuing ? "rescuing" : "freed";
    if (now >= timeline.animationEndsAt) {
      fading = now < timeline.fadeInStartsAt;
      cardStartedAt = timeline.animationEndsAt;
      if (!fading) phase = imprisoned ? "locked" : "";
    }
    panel = "";
    if (now < timeline.startedAt + fadeMs) panelFade(rescuing ? "rescue" : "vote", "out", timeline.startedAt);
    else if (now >= timeline.fadeInStartsAt) {
      panel = imprisoned ? "rescue" : "vote";
      if (now < timeline.fadeInStartsAt + fadeMs) panelFade(panel, "in", timeline.fadeInStartsAt);
    }
    boundaries.push(timeline.animationStartsAt, timeline.fadeInStartsAt);
    boundaries.push(timeline.animationEndsAt);
  } else if (state.barsVisible) {
    phase = "locked";
    panel = "rescue";
  }
  const next = boundaries.filter(time => time > now).sort((a, b) => a - b)[0];
  return {
    phase, fading, panel, panelMotion, panelStartedAt, cardStartedAt,
    animationStartedAt: timeline.animationStartsAt ?? 0,
    elapsed: Math.max(0, now - (timeline.animationStartsAt ?? now)),
    now, nextIn: state.paused ? 0 : next ? next - now : 0,
    key: `${state.startedAt ?? 0}:${timeline.type}:${timeline.startedAt ?? 0}`
  };
}
