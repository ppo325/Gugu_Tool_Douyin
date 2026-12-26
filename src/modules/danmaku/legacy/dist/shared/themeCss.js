import { redesignedThemeCss,newSkinNames } from "../renderer/assets/builtInThemeTemplates.js";
export const skinLabels = {
    tier: "\u57fa\u7840\u4e3b\u9898",
    whiteFox: "\u5495\u5495\u4e3b\u9898",
    frostGlass: "\u51b0\u6676\u73bb\u7483",
    sakura: "\u6a31\u6843\u82cf\u6253",
    cyber: "\u8d5b\u535a\u9713\u8679",
    fullscreenRandom: "\u5168\u5c4f\u968f\u673a",
    fullscreenRandomII: "全屏随机II",
    christmas: "圣诞主题",
    transparent: "透明模版",...newSkinNames
};
export const themeCssDefaults = {
    ...redesignedThemeCss,
    fullscreenRandom: `:root {
  --fullscreen-random-bg-rgb: 24, 24, 26;
  --fullscreen-random-bg-alpha: 0.78;
  --fullscreen-random-border-rgb: 226, 218, 207;
  --fullscreen-random-border-alpha: 0.18;
  --fullscreen-random-name: #e7d1af;
  --fullscreen-random-text: #f8fafc;
  --fullscreen-random-message: #f8fafc;
  --fullscreen-random-shadow: 0 8px 24px rgba(0, 0, 0, 0.24);
}`,
transparent: `.danmakuCard.skin-transparent {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
}

.danmakuCard.skin-transparent.isGlow {
  box-shadow: none !important;
}

.danmakuCard.skin-transparent:not(.skin-whiteFox):not(.customThemeCard)::before {
  content: none !important;
}

.danmakuCard.skin-transparent .skinMark {
  display: none !important;
}`
};
