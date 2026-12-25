export function normalizeRenderingMode() { return 'gpu'; }

// Rendering is fixed to GPU; legacy configuration and environment overrides
// cannot silently switch an upgraded installation back to software rendering.
export function outputRenderingPolicy(role, platform) {
  if (!['foreground','background'].includes(role) || platform !== 'win32') return { mode: 'default', disableHardwareAcceleration: false, switches: [] };
  return { mode: 'gpu', disableHardwareAcceleration: false, switches: [
    'enable-gpu-rasterization', 'enable-accelerated-2d-canvas'
  ] };
}
