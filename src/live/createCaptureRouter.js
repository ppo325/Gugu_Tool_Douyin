// Keep display messages and counter updates on their original, distinct channels.
export function createCaptureRouter({
  policy, getState, setState, emit, publish, paused, resetInteraction,
  acceptGift, interact, narrate, suggestRoom
}) {
  return function handleCapturePacket(packet) {
    const {type, message} = packet;
    if (type === 'metric' || type === policy.likeChannel) {
      if (!paused() && type === policy.likeChannel && policy.advanced(message)) interact(message);
      emit(type, message);
      return;
    }

    if (type === 'message') {
      if (!paused() && message?.type !== 'like' &&
          (message?.type !== 'gift' || acceptGift(message))) interact(message);
      if (!paused()) narrate(message);
      if (policy.rememberUser) policy.rememberUser(getState(), message);
      emit('message', message);
    } else {
      const state = getState();
      if (type === 'status' && (!packet.status?.running ||
          String(packet.status.room || '') !== String(state.room || ''))) resetInteraction();
      const next = policy.session(state, packet);
      if (state !== next) setState(next);
      if (type === 'login' && packet.ok && packet.roomUrl) suggestRoom?.(packet.roomUrl);
    }
    publish();
  };
}
