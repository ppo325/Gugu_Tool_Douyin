// One owner for cross-module subscriptions. No capture sockets or UI handles.
export function bindAchievementEvents({
  liveHub, likeChannel, votePrison, giftMenu, overtime, achievements, paused, catalog
}) {
  const subscriptions = [];
  function listen(source, name, listener) {
    source.on(name, listener);
    subscriptions.push(() => source.off(name, listener));
  }
  for (const type of [likeChannel, 'message']) {
    listen(liveHub, type, message => {
      if (!paused()) achievements.capture({type, message}, catalog());
    });
  }
  const outcomes = new Map([['rescued','rescue'], ['imprisoned','jail'], ['free','free']]);
  listen(votePrison, 'result', ({type}, source) => {
    const outcome = outcomes.get(type);
    if (outcome && !paused()) achievements.consumeGiftOutcome({type:outcome}, source);
  });
  listen(giftMenu, 'effect', (effect, source) => {
    if (!effect.animationOnly && !paused()) achievements.menuEffect(effect, source);
  });
  listen(overtime, 'change', value => {
    if (!paused() && value.enabled) {
      achievements.consume({type:'overtime', seconds:value.remainingSeconds.split('.')[0]});
    }
  });
  listen(overtime, 'gift-credited', (seconds, source) => {
    if (!paused()) achievements.consumeGiftOutcome({type:'overtime', seconds:seconds.split('.')[0]}, source);
  });
  return () => {
    for (const unsubscribe of subscriptions.splice(0)) unsubscribe();
  };
}
