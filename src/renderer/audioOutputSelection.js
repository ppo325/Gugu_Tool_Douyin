export function audioOutputSelection({ devices = [], selectedId = "default" } = {}) {
  const activeDevices = Array.isArray(devices)
    ? devices.filter(device => device?.id && device?.name).map(device => ({ id: String(device.id), label: String(device.name) }))
    : [];
  const savedId = String(selectedId || "default");
  const unavailable = savedId !== "default" && !activeDevices.some(device => device.id === savedId);

  return {
    options: [{ id: "default", label: "系统默认输出" }, ...activeDevices],
    selectedId: unavailable ? "default" : savedId,
    fallbackMessage: unavailable ? "已改为系统默认输出：已选设备不可用" : ""
  };
}
