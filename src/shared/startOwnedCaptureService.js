export async function startOwnedCaptureService(createService, preferredPort) {
  const primary = createService(preferredPort);
  try {
    await primary.start();
    return primary;
  } catch (error) {
    if (error?.code !== "EADDRINUSE") throw error;
  }
  const isolated = createService(0);
  await isolated.start();
  return isolated;
}
