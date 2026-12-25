export function configureWindowsGpuSandboxCompatibility({ platform = process.platform, appendSwitch }) {
  if (platform !== "win32") return false;
  appendSwitch("disable-gpu-sandbox");
  return true;
}
