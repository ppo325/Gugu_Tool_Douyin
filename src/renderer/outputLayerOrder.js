export function moveOutputLayer(order, module, role, beforeModule) {
  const next = {
    foreground: order.foreground.filter(id => id !== module),
    background: order.background.filter(id => id !== module)
  };
  const index = next[role].indexOf(beforeModule);
  next[role].splice(index === -1 ? next[role].length : index, 0, module);
  return next;
}
