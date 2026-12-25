import { join } from "node:path";

export function appResourceDirectory({ isPackaged, resourcesPath, cwd }) {
  return isPackaged ? join(resourcesPath, "app.asar", "resources") : join(cwd, "resources");
}
