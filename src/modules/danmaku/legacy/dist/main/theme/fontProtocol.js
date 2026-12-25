import { app, net, protocol } from "electron";
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
export function fontRoot() {
    if (app.isPackaged) {
        return join(process.resourcesPath, "resources", "fonts");
    }
    return join(process.cwd(), "resources", "fonts");
}
export function registerFontProtocol() {
    protocol.handle("font", (request) => {
        const url = new URL(request.url);
        const assetName = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        const root = fontRoot();
        const filePath = normalize(join(root, assetName));
        if (!filePath.startsWith(normalize(root)) || !existsSync(filePath)) {
            return new Response("", { status: 404 });
        }
        return net.fetch(pathToFileURL(filePath).toString());
    });
}
