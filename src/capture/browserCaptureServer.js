import { app } from "electron";
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { emojiRoot } from "../theme/emojiProtocol.js";
import { fontRoot } from "../theme/fontProtocol.js";
import { customThemeDirectory } from "../theme/customThemeFiles.js";
const localHost = "127.0.0.1";
const browserCapturePort = 1099;
const contentTypes = {
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".ico": "image/x-icon",
    ".gif": "image/gif",
    ".js": "text/javascript; charset=utf-8",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml; charset=utf-8",
    ".webp": "image/webp",
    ".ttf": "font/ttf",
    ".woff": "font/woff",
    ".woff2": "font/woff2"
};
function rendererRoot() {
    return join(app.getAppPath(), "dist", "renderer");
}
function themeRoot() {
    if (app.isPackaged) {
        return join(process.resourcesPath, "resources", "themes");
    }
    return join(process.cwd(), "resources", "themes");
}
function sendJson(response, payload) {
    response.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    });
    response.end(JSON.stringify(payload));
}
function sendNotFound(response) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
}
function sendFile(response, root, pathname) {
    const normalizedRoot = normalize(root);
    const filePath = normalize(join(root, pathname));
    const rootPrefix = normalizedRoot.endsWith(sep) ? normalizedRoot : `${normalizedRoot}${sep}`;
    if (!filePath.startsWith(rootPrefix) || !existsSync(filePath)) {
        sendNotFound(response);
        return;
    }
    response.writeHead(200, {
        "Content-Type": contentTypes[extname(filePath)] ?? "application/octet-stream",
        "Cache-Control": "no-store"
    });
    createReadStream(filePath).pipe(response);
}
export class BrowserCaptureServer {
    server;
    clients = new Set();
    config;
    lastError;
    recentMessages = [];
    constructor(config) {
        this.config = config;
    }
    getUrl() {
        return `http://${localHost}:${browserCapturePort}/?view=browser-overlay`;
    }
    getStatus() {
        return {
            running: this.isRunning(),
            url: this.getUrl(),
            clients: this.clients.size,
            lastError: this.lastError
        };
    }
    ensureStarted() {
        if (!this.isRunning()) {
            this.start();
        }
        return this.getStatus();
    }
    start() {
        if (this.isRunning())
            return;
        if (this.server) {
            this.server.removeAllListeners();
            try {
                this.server.close();
            }
            catch {
                // The previous server may have failed before it reached LISTEN.
            }
            this.server = undefined;
        }
        this.server = createServer((request, response) => {
            const url = new URL(request.url ?? "/", `http://${localHost}:${browserCapturePort}`);
            if (url.pathname === "/api/config") {
                sendJson(response, this.config);
                return;
            }
            if (url.pathname === "/events") {
                response.writeHead(200, {
                    "Content-Type": "text/event-stream; charset=utf-8",
                    "Cache-Control": "no-store",
                    Connection: "keep-alive",
                    "Access-Control-Allow-Origin": "*"
                });
                response.write(": connected\n\n");
                this.clients.add(response);
                this.sendEvent(response, "config", this.config);
                this.sendEvent(response, "snapshot", this.recentMessages);
                request.on("close", () => this.clients.delete(response));
                return;
            }
            if (url.pathname.startsWith("/theme/")) {
                const [, , themeName, ...assetParts] = url.pathname.split("/");
                sendFile(response, join(themeRoot(), themeName), decodeURIComponent(assetParts.join("/")));
                return;
            }
            if (url.pathname.startsWith("/custom-theme/")) {
                const [, , themeId, ...assetParts] = url.pathname.split("/");
                try {
                    sendFile(response, customThemeDirectory(themeId), decodeURIComponent(assetParts.join("/")));
                }
                catch {
                    sendNotFound(response);
                }
                return;
            }
            if (url.pathname.startsWith("/font/")) {
                sendFile(response, fontRoot(), decodeURIComponent(url.pathname.replace(/^\/font\/+/u, "")));
                return;
            }
            if (url.pathname.startsWith("/emoji/")) {
                sendFile(response, emojiRoot(), decodeURIComponent(url.pathname.replace(/^\/emoji\/+/u, "")));
                return;
            }
            if (url.pathname === "/" || url.pathname === "/index.html") {
                readFile(join(rendererRoot(), "index.html"), "utf8")
                    .then((html) => {
                    response.writeHead(200, {
                        "Content-Type": "text/html; charset=utf-8",
                        "Cache-Control": "no-store"
                    });
                    response.end(html);
                })
                    .catch(() => sendNotFound(response));
                return;
            }
            sendFile(response, rendererRoot(), decodeURIComponent(url.pathname.replace(/^\/+/, "")));
        });
        this.server.on("error", (error) => {
            this.lastError = error.message;
            for (const client of this.clients) {
                client.end();
            }
            this.clients.clear();
            try {
                this.server?.close();
            }
            catch {
                // Already closed or never fully started.
            }
            this.server = undefined;
        });
        this.server.listen(browserCapturePort, localHost, () => {
            this.lastError = undefined;
        });
    }
    updateConfig(config) {
        this.config = config;
        this.trimRecentMessages();
        this.broadcast("config", config);
    }
    broadcastMessage(message) {
        this.ensureStarted();
        this.recentMessages = [message, ...this.recentMessages];
        this.trimRecentMessages();
        this.broadcast("message", message);
    }
    clearMessages() {
        this.ensureStarted();
        this.recentMessages = [];
        this.broadcast("clear", {});
    }
    isRunning() {
        return !!this.server?.listening;
    }
    trimRecentMessages() {
        const visibleLimit = Math.max(1, this.config.visual.maxVisible);
        const keepLimit = Math.max(visibleLimit + 6, visibleLimit);
        this.recentMessages = this.recentMessages.slice(0, keepLimit);
    }
    broadcast(event, payload) {
        for (const client of this.clients) {
            this.sendEvent(client, event, payload);
        }
    }
    sendEvent(client, event, payload) {
        try {
            client.write(`event: ${event}\n`);
            client.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
        catch {
            this.clients.delete(client);
        }
    }
}
