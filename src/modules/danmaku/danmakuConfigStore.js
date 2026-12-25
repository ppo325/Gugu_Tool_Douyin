import { refreshBuiltInThemeCss } from "./legacy/dist/renderer/assets/builtInThemeTemplates.js";
import { updateThemeVisual } from "./legacy/dist/renderer/assets/themeSettings.js";
import { normalizeFullscreenRandomBadgeEffects } from "./legacy/dist/shared/customThemes.js";
import {mergeDualFormStates} from './legacy/dist/renderer/assets/dualFormBorder.js';

export function createDanmakuConfigStore({ getToolboxConfig, saveToolboxConfig, migrateLegacy, defaultLegacyConfig = {} } = {}) {
  if (typeof getToolboxConfig !== "function" || typeof saveToolboxConfig !== "function") throw new TypeError("Danmaku config store requires toolbox config accessors.");
  let cached;
  const normalize = value => {
    const config = structuredClone(value);
    if (config.visual && defaultLegacyConfig.visual) {
      config.visual.themeCss = refreshBuiltInThemeCss(config.visual.themeCss);
      config.visual = updateThemeVisual(config.visual, {}, defaultLegacyConfig.visual);
      config.visual.fullscreenRandomBadgeEffects = normalizeFullscreenRandomBadgeEffects(config.visual.fullscreenRandomBadgeEffects);
    }
    return config;
  };

  return {
    load() {
      if (cached) return structuredClone(cached);
      const toolboxConfig = getToolboxConfig() || {};
      cached = toolboxConfig.danmakuConfig && typeof toolboxConfig.danmakuConfig === "object"
        ? normalize(toolboxConfig.danmakuConfig)
        : normalize(migrateLegacy?.() ?? {});
      if (!toolboxConfig.danmakuConfig) saveToolboxConfig({ danmakuConfig: cached });
      return structuredClone(cached);
    },
    save(nextConfig = {}) {
      cached = normalize(mergeDualFormStates(nextConfig,cached??getToolboxConfig()?.danmakuConfig));
      saveToolboxConfig({ danmakuConfig: cached });
      return structuredClone(cached);
    }
  };
}
