import { app, protocol } from "electron";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
export function emojiRoot() {
    if (app.isPackaged) {
        return join(process.resourcesPath, "resources", "emojis");
    }
    return join(process.cwd(), "resources", "emojis");
}
export function registerEmojiProtocol() {
    protocol.handle("emoji", async (request) => {
        const url = new URL(request.url);
        const assetName = decodeURIComponent(`${url.host}${url.pathname}`).replace(/^\/+/, "");
        const root = emojiRoot();
        const normalizedRoot = normalize(root);
        const filePath = normalize(join(root, assetName));
        if ((filePath !== normalizedRoot && !filePath.startsWith(`${normalizedRoot}${sep}`)) ||
            !existsSync(filePath)) {
            return new Response("", { status: 404 });
        }
        const contentType = extname(filePath).toLowerCase() === ".png" ? "image/png" : "image/webp";
        return new Response(await readFile(filePath), {
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "no-store"
            }
        });
    });
}
