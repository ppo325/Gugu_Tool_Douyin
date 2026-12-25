function clampControlScale(scale) {
    if (!Number.isFinite(scale))
        return 1;
    return Math.min(1.25, Math.max(0.7, scale ?? 1));
}
export function applyControlWindowScale(window, scale) {
    if (!window || window.isDestroyed())
        return;
    window.webContents.setZoomFactor(clampControlScale(scale));
}
