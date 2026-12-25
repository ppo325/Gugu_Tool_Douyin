export const MODULES = [
  {key:"vts-orbit",label:"礼物环绕",description:"VTS 前后环绕、砸头与常驻礼物",available:true},
  {key:"gift-menu",label:"礼物菜单",description:"礼物待办计数与全局快捷键",available:true},
  { key: "danmaku", label: "弹幕姬", description: "透明弹幕、主题与浏览器源", available: true },
  { key: "zazale", label: "砸砸乐", description: "礼物砸击、音效与 VTube Studio", available: true },
  { key: "vote-prison", label: "投票监禁", description: "礼物与弹幕投票、监禁与解救", available: true },
  { key: "overtime", label: "加班机", description: "礼物与点赞互动倒计时", available: true },
  { key: "read-danmaku", label: "读弹幕", description: "Edge 神经语音播报", available: true },
  { key: "key-sound", label: "按键音效", description: "全局快捷键与音频库", available: true }
];

export function canActivateModule(key) {
  return MODULES.some(module => module.key === key);
}
