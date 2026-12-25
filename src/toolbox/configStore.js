import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CONFIG_DIRECTORY = "gugu-live-toolbox";
const CONFIG_FILE = "toolbox-config.json";
const DEFAULT_CONFIG = { roomInput: "", activeModule: "danmaku" };

export function defaultToolboxConfig() {
  return { ...DEFAULT_CONFIG };
}

export function createToolboxConfigStore({ appDataPath } = {}) {
  const root = appDataPath || process.env.APPDATA;
  if (!root) throw new Error("APPDATA is required for toolbox configuration.");
  const directory = join(root, CONFIG_DIRECTORY);
  const file = join(directory, CONFIG_FILE);

  return {
    directory,
    file,
    load() {
      try {
        return mergeToolboxConfig(JSON.parse(readFileSync(file, "utf8")));
      } catch {
        return defaultToolboxConfig();
      }
    },
    save(patch = {}) {
      const config = mergeToolboxConfig({ ...this.load(), ...patch });
      mkdirSync(directory, { recursive: true });
      writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`, "utf8");
      return config;
    }
  };
}

function mergeToolboxConfig(value = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...value,
    roomInput: String(value.roomInput ?? DEFAULT_CONFIG.roomInput),
    activeModule: String(value.activeModule ?? DEFAULT_CONFIG.activeModule)
  };
}
