// Mapping extracted from the installed VTS CurrentModel/MoveModel assembly.
// Installed VTS 1.35.10 scene overrides the constructor limits with [0.05,7.5].
// level0 TransformController 24334, ScaleLimit floats at offsets 44 and 48.
export function modelScaleRatio(reference = 0, current = 0) {
  const scale = (value) =>
    0.05 +
    ((Math.max(-100, Math.min(100, Number(value) || 0)) + 100) / 200) * 7.45;
  return scale(current) / scale(reference);
}
export function transformPoint(point, reference = {}, current = {}) {
  const scale = modelScaleRatio(reference.size, current.size);
  const angle =
    (((current.rotation ?? 0) - (reference.rotation ?? 0)) * Math.PI) / 180;
  const x = (point.x - (reference.positionX ?? 0)) * scale * (reference.aspect??1),
    y = (point.y - (reference.positionY ?? 0)) * scale;
  return {
    x: (current.positionX ?? 0) + (x * Math.cos(angle) + y * Math.sin(angle))/(current.aspect??reference.aspect??1),
    y: (current.positionY ?? 0) - x * Math.sin(angle) + y * Math.cos(angle),
    scale,
  };
}
export function orbitPose(task, elapsed, duration, c, size) {
  const theta =
    task.phase + ((task.direction * elapsed) / duration) * Math.PI * 4;
  const dx = ((Math.cos(theta) * c.width) / 2) * task.widthFactor,
    dy = ((Math.sin(theta) * c.height) / 2) * task.heightFactor;
  return {
    x: c.centerX + dx * Math.cos(task.tilt) - dy * Math.sin(task.tilt),
    y: c.centerY + dx * Math.sin(task.tilt) + dy * Math.cos(task.tilt),
    size: size * (1 + 0.15 * Math.sin(theta)),
    rotation: Math.sin(theta) * 12,
    front: Math.sin(theta) >= 0 ? 1 : 0,
  };
}
