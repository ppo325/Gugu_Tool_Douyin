import { app, net, protocol } from "electron";
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import { customThemeAssetPath } from "./customThemeFiles.js";
function themeRoot() {
    if (app.isPackaged) {
        const unpackedRoot = join(process.resourcesPath, "resources", "themes");
        if (existsSync(unpackedRoot))
            return unpackedRoot;
        return join(app.getAppPath(), "resources", "themes");
    }
    return join(process.cwd(), "resources", "themes");
}
export function registerThemeProtocol() {
    protocol.handle("theme", (request) => {
        const url = new URL(request.url);
        const themeName = url.hostname;
        const assetName = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        const root = themeRoot();
        const filePath = normalize(join(root, themeName, assetName));
        if (!filePath.startsWith(normalize(join(root, themeName))) || !existsSync(filePath)) {
            return new Response("", { status: 404 });
        }
        return net.fetch(pathToFileURL(filePath).toString());
    });
    protocol.handle("gugu-theme", (request) => {
        const url = new URL(request.url);
        try {
            const filePath = customThemeAssetPath(url.hostname, decodeURIComponent(url.pathname).replace(/^\/+/, ""));
            if (!existsSync(filePath))
                return new Response("", { status: 404 });
            return net.fetch(pathToFileURL(filePath).toString());
        }
        catch {
            return new Response("", { status: 404 });
        }
    });
}
