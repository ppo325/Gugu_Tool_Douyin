import { app } from "electron";
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { emojiRoot } from "../theme/emojiProtocol.js";
import { fontRoot } from "../theme/fontProtocol.js";
import { customThemeDirectory } from "../theme/customThemeFiles.js";
import { appendDisplayMessage, displayMessageTiming, pruneDisplayMessages } from "../../renderer/assets/displayMessageQueue.js";
import { BrowserSourceGate } from '../../../../../../shared/BrowserSourceGate.js';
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
function rendererRoot(rendererDirectory) {
    return rendererDirectory ?? join(app.getAppPath(), "dist", "renderer");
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
        "Access-Control-Allow-Origin": "*",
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
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store"
    });
    createReadStream(filePath).pipe(response);
}
export class BrowserCaptureServer {
    server;
    startPromise;
    clients = new Set();
    browserSources = new BrowserSourceGate(true, state => this.broadcast('browser-source', state));
    config;
    lastError;
    recentMessages = [];
    displayEntries = [];
    nextDisplayId = 0;
    constructor(config, rendererDirectory, port = browserCapturePort) {
        this.config = config;
        this.rendererDirectory = rendererDirectory;
        this.port = port;
    }
    getUrl() {
        return `http://${localHost}:${this.server?.address()?.port ?? this.port}/?view=browser-overlay`;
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
            void this.start().catch(() => undefined);
        }
        return this.getStatus();
    }
    async waitUntilStarted() {
        await this.start();
        return this.getStatus();
    }
    start() {
        if (this.isRunning())
            return Promise.resolve(this.getStatus());
        if (this.startPromise)
            return this.startPromise;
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
            const url = new URL(request.url ?? "/", this.getUrl());
            if (this.browserSources.handle(url, request, response)) return;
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
                this.sendEvent(response, 'browser-source', { enabled: this.browserSources.enabled });
                this.sendEvent(response, "config", this.config);
                this.sendEvent(response, "snapshot", this.snapshotMessages());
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
                if (!this.browserSources.enabled && url.searchParams.get('desktop') !== '1' && url.searchParams.get('stage') !== '1') return this.browserSources.page(url, response, '');
                readFile(join(rendererRoot(this.rendererDirectory), "index.html"), "utf8")
                    .then((html) => {
                    const isOutputStage = url.searchParams.get("stage") === "1";
                    const stageAttribute = isOutputStage ? ' data-output-stage="1"' : "";
                    const stageStyle = isOutputStage
                        ? '<style>html[data-output-stage="1"],html[data-output-stage="1"] body,html[data-output-stage="1"] #root,html[data-output-stage="1"] .overlayRoot{background:transparent!important;background-color:transparent!important;background-image:none!important;width:100%;height:100%;overflow:hidden}</style>'
                        : "";
                    const stageScript = isOutputStage
                        ? '<script>window.addEventListener("dblclick",event=>{if(event.target.closest?.(".handle"))return;window.parent.postMessage({source:"danmaku-stage",type:"toggle-danmaku-move-mode"},"*")},true)</script>'
                        : "";
                    this.browserSources.page(url, response, html.replace("<html", `<html${stageAttribute}`).replace("</head>", `<style>.bottomInfoDock { display: none !important; } html[data-view=overlay], html[data-view=overlay] body, html[data-view=overlay] #root, html[data-view=browser-overlay], html[data-view=browser-overlay] body, html[data-view=browser-overlay] #root { background: transparent !important; background-color: transparent !important; width: 100%; height: 100%; overflow: hidden; } html[data-view=overlay] .overlayRoot, html[data-view=browser-overlay] .overlayRoot { background: transparent !important; background-color: transparent !important; background-image: none !important; }</style>${stageStyle}${stageScript}</head>`));
                })
                    .catch(() => sendNotFound(response));
                return;
            }
            sendFile(response, rendererRoot(this.rendererDirectory), decodeURIComponent(url.pathname.replace(/^\/+/, "")));
        });
        const server = this.server;
        server.on("error", (error) => {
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
        this.startPromise = new Promise((resolve, reject) => {
            server.once("listening", () => {
                this.lastError = undefined;
                resolve(this.getStatus());
            });
            server.once("error", reject);
            server.listen(this.port, localHost);
        }).finally(() => {
            this.startPromise = undefined;
        });
        return this.startPromise;
    }
    updateConfig(config) {
        this.config = config;
        this.trimRecentMessages();
        this.broadcast("config", config);
    }
    broadcastMessage(message) {
        this.ensureStarted();
        const now = Date.now();
        this.displayEntries = appendDisplayMessage(this.displayEntries, message, {
            queueId: `capture-${this.nextDisplayId++}`,
            createdAt: now,
            ...displayMessageTiming(this.config, message, now)
        }, this.config.visual.maxVisible, now);
        this.trimRecentMessages();
        this.broadcast("message", message);
    }
    clearMessages() {
        this.ensureStarted();
        this.recentMessages = [];
        this.displayEntries = [];
        this.broadcast("clear", {});
    }
    isRunning() {
        return !!this.server?.listening;
    }
    trimRecentMessages() {
        this.displayEntries = pruneDisplayMessages(this.displayEntries.map(entry => ({
            ...entry, ...displayMessageTiming(this.config, entry.message, entry.createdAt)
        })), this.config.visual.maxVisible, Date.now());
        this.recentMessages = this.displayEntries.map(entry => entry.message);
    }
    snapshotMessages() {
        this.trimRecentMessages();
        return this.displayEntries.map(entry => ({ ...entry.message, danmakuDisplay: {
            createdAt: entry.createdAt, expireAt: entry.expireAt, removeAt: entry.removeAt,
            exiting: entry.exiting, bounceVersion: entry.bounceVersion, exitDuration: entry.exitDuration
        } }));
    }
    broadcast(event, payload) {
        if (!this.clients.size) return;
        let frame;
        try { frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`; } catch { return; }
        for (const client of this.clients) {
            this.sendEvent(client, event, payload, frame);
        }
    }
    sendEvent(client, event, payload, frame) {
        try {
            if (client.writableEnded || client.destroyed) throw new Error('closed');
            if (client.writableLength > 8 * 1024 * 1024) { client.destroy(); throw new Error('blocked'); }
            client.write(frame ?? `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
        }
        catch {
            this.clients.delete(client);
        }
    }
}
