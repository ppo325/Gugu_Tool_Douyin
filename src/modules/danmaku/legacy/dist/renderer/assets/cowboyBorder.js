export const cowboySettingFields = [
  ["hatScale", "牛仔帽大小", .3, 1.5, .05, "倍", .65],
  ["hatAngle", "牛仔帽旋转角度", -180, 180, 1, "°", -13],
  ["gunScale", "左轮手枪大小", .3, 1.5, .05, "倍", .65],
  ["hatOffsetX", "牛仔帽水平偏移", -180, 180, 1, "px", -40],
  ["hatOffsetY", "牛仔帽垂直偏移", -120, 120, 1, "px", 0],
  ["gunOffsetX", "左轮手枪水平偏移", -180, 180, 1, "px", 0],
  ["gunOffsetY", "左轮手枪垂直偏移", -180, 180, 1, "px", 0],
  ["gunSpinSpeed", "弹巢旋转速度", .5, 2, .05, "倍", 1],
  ["glow", "黄铜反光", 0, 1.5, .05, "倍", .75],
  ["motionSpeed", "动画速度", .1, 2, .05, "倍", 1],
];

export function normalizeCowboyBorder(value) {
  value={...value,gunScale:value?.gunScale??value?.whipScale};
  return Object.fromEntries(cowboySettingFields.map(([key,,min,max,,,fallback]) => [
    key, Number.isFinite(value?.[key]) ? Math.min(max, Math.max(min, value[key])) : fallback,
  ]));
}
