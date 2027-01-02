import { createReadStream, existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { appVersion } from "../appInfo.js";
import {validEditorId} from '../shared/editorAngles.js';
import { BrowserSourceGate } from '../shared/BrowserSourceGate.js';
import {normalizeLayoutPreview} from '../shared/layoutPreview.js';
import { OUTPUT_ROLES, normalizeBrowserSources } from '../shared/outputLayers.js';
import { controlModule, moduleInRole, outputEvents, outputModulesForState, projectOutputState, roleEditMode } from './outputProjection.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, "..", "..");
const MIME_TYPES = { ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".flac": "audio/flac", ".webm": "video/webm", ".mp4": "video/mp4", ".mov": "video/quicktime" };

export class OverlayServer {
  constructor({ port = 17902, danmakuUrl = "", onTargetChange = () => {}, onDanmakuRect = () => {}, onVotePosition = () => {}, onVoteScale = () => {}, onPrisonGuardLayout = () => {}, onPrisonSawLayout = () => {}, onOvertimeLayout = () => {}, onGiftFlightRegion = () => {}, onGiftMenuLayout = () => {}, onLikeRankingLayout = () => {}, onGiftQueueLayout = () => {}, onAchievementLayout = () => {}, onVtsImpact = () => {}, onEditorLock = () => {}, onEditorAngle = () => {}, onEditorMode = () => {}, onGiftMediaLayout = () => {}, accessToken = randomUUID(), mediaDirectories = [], allowedMediaFiles = [], maxBodyBytes = 64 * 1024, requestTimeoutMs = 5000 } = {}) {
    this.port = port;
    this.onTargetChange = onTargetChange;
    this.onDanmakuRect = onDanmakuRect;
    this.onVotePosition = onVotePosition;
    this.onVoteScale = onVoteScale;
    this.onPrisonGuardLayout = onPrisonGuardLayout;
    this.onPrisonSawLayout = onPrisonSawLayout;
    this.onOvertimeLayout = onOvertimeLayout;
    this.onGiftFlightRegion = onGiftFlightRegion;
    this.onGiftMenuLayout=onGiftMenuLayout;this.giftMenuState=null;
    this.onLikeRankingLayout=onLikeRankingLayout;this.likeRankingState=null;
    this.onGiftQueueLayout=onGiftQueueLayout;this.giftQueueState=null;
    this.onAchievementLayout = onAchievementLayout;
    this.onVtsImpact = onVtsImpact;
    Object.assign(this,{onEditorLock,onEditorAngle,onEditorMode,onGiftMediaLayout});
    this.giftMediaState = null;
    this.danmakuUrl = String(danmakuUrl || "");
    this.accessToken = String(accessToken || randomUUID());
    this.mediaDirectories = mediaDirectories.map(directory => resolve(String(directory))).filter(Boolean);
    this.allowedMediaFiles = new Set(allowedMediaFiles.map(file => resolve(String(file))));
    this.maxBodyBytes = maxBodyBytes;
    this.requestTimeoutMs = requestTimeoutMs;
    this.server = null;
    this.clients = new Map();
    this.layoutPreviews = new Map();
    this.streams = new Set();
    this.state = { target: { points: [] }, impact: {}, vts: {}, connected: false };
    this.outputModules = outputModulesForState(this.state);
    this.prisonState = null;
    this.overtimeState = null;
    this.browserSources = new BrowserSourceGate({ foreground: true, background: true }, (state, role) => {
      for (const [response, view] of this.clients) {
        if (view.role === role && !view.internal) this.write(response, 'browser-source', state);
      }
    });
  }

  get url() { return this.authorizedUrl("/overlay"); }
  get browserUrl() { return this.browserUrlForRole('foreground'); }
  browserUrlForRole(role) {
    if (!OUTPUT_ROLES.includes(role)) throw new RangeError('Unknown output role');
    return `http://localhost:${this.port}/browser-output/${role}`;
  }

  setDanmakuUrl(url) { this.danmakuUrl = String(url || ""); }

  async start() {
    if (this.server?.listening) return this;
    this.server = createServer((request, response) => void this.handle(request, response));
    await new Promise((resolveStart, reject) => {
      this.server.once("error", reject);
      this.server.listen(this.port, "localhost", resolveStart);
    });
    return this;
  }

  async stop() {
    for(const entry of this.layoutPreviews.values())clearTimeout(entry.timer);
    this.layoutPreviews.clear();
    this.browserSources.dispose();
    for (const response of this.clients.keys()) response.end();
    this.clients.clear();
    for (const stream of this.streams) stream.destroy();
    this.streams.clear();
    const server = this.server;
    this.server = null;
    if (!server) return;
    await new Promise(resolveStop => server.close(() => resolveStop()));
  }

  updateState(state) {
    const previousModules = this.outputModules;
    this.state = state;
    this.outputModules = outputModulesForState(state);
    const sourceSettings = normalizeBrowserSources(state.browserSources);
    for (const role of OUTPUT_ROLES) this.browserSources.setEnabled(role, sourceSettings[role]);
    for (const [key, preview] of this.layoutPreviews) {
      if (preview.role && !this.canEdit(preview.role, preview.module, preview.editor)) this.endPreview(key, preview);
    }
    const sound = state?.impact?.hitSound || {};
    if (sound.mode === "folder" && sound.path) this.registerMediaDirectory(sound.path);
    if (sound.mode !== "folder" && sound.path) this.registerMediaFile(sound.path);
    const frames=new Map();
    for (const [response, view] of this.clients) {
      if (!view.role) this.write(response, 'config', state);
      else if (this.viewActive(view)) {
        this.writeConfig(response, view, frames);
        this.writeModuleSnapshots(response, view.role, previousModules);
      }
    }
  }

  updatePrisonState(state) {
    this.prisonState = state || null;
    if (state) this.broadcast("prison", state);
  }

  updateOvertimeState(state) {
    this.overtimeState = state || null;
    if (state) this.broadcast("overtime", state);
  }

  updateGiftMenuState(state){this.giftMenuState=state;this.broadcast('gift-menu',state);}
  updateLikeRankingState(state){this.likeRankingState=state;this.broadcast('like-ranking',state);}
  updateGiftQueueState(state){this.giftQueueState=state;this.broadcast('gift-queue',state);}

  bonk(event) { this.broadcast("bonk", event); }

  updateGiftMediaState(state) { this.giftMediaState=state;this.broadcast('gift-media',state); }

  updateAchievements(state) {
    this.achievementState = state;
    this.broadcast('achievements', state);
  }

  async handle(request, response) {
    const url = new URL(request.url || "/", this.url);
    if (this.browserSources.handle(url, request, response)) return;
    const role = url.searchParams.get('role');
    const native = url.searchParams.get('nativeOutput') === '1';
    const desktop = url.searchParams.get('desktop') === '1';
    if (role && !OUTPUT_ROLES.includes(role)) return response.writeHead(404).end();
    if (url.pathname.startsWith('/control/') && request.method === 'POST' && role) {
      if (!this.isAuthorized(url)) return this.unauthorized(response);
      const module = controlModule(url.pathname.slice('/control/'.length));
      if (native || (!desktop && !this.browserSources.isEnabled(role)) ||
          (module && !this.canEdit(role, module))) return this.editorInactive(response);
    }
    if (['/overlay/achievementToasts.js','/overlay/achievementOutput.js'].includes(url.pathname)) {
      return this.file(response, join(__dirname, url.pathname.split('/').at(-1)));
    }
    if (url.pathname === '/achievements/achievementPresentation.js') return this.file(response, join(projectRoot, 'src', 'achievements', 'achievementPresentation.js'));
    if(['/statistics/model.js','/statistics/card.js','/statistics/card.css','/overlay/statistics.js'].includes(url.pathname))
      return this.file(response,join(projectRoot,'src',url.pathname.slice(1)));
    if(url.pathname==='/statistics-image'){
      if(!this.isAuthorized(url))return this.unauthorized(response);
      const key=url.searchParams.get('key')||'';
      if(!this.statisticsImages||!/^upload\/[a-f0-9]{64}\.(png|jpg|gif|webp)$/.test(key))return response.writeHead(404).end();
      return this.file(response,join(this.statisticsImages,key.slice(7)),{immutable:true});
    }
    if(url.pathname==='/control/statistics-layout'&&request.method==='POST'){
      if(!this.isAuthorized(url))return this.unauthorized(response);
      const body=await readJson(request,{maxBytes:2048,timeoutMs:this.requestTimeoutMs});
      if(!body.ok)return response.writeHead(body.status).end();
      if(!role||!this.canEdit(role,'statistics','statistics:'+body.value?.id))return this.editorInactive(response);
      try{this.onStatisticsLayout(body.value);return response.writeHead(204).end();}
      catch{return response.writeHead(400).end('Invalid statistics layout');}
    }
    if (url.pathname === '/achievement-image') {
      if (!this.isAuthorized(url)) return this.unauthorized(response);
      const key = url.searchParams.get('key') ?? '';
      const upload = /^upload\/([a-f0-9]{64}\.(?:png|jpg|gif|webp))$/.exec(key);
      if (upload && this.achievementImages) return this.file(response, join(this.achievementImages, upload[1]), {immutable:true});
      const sprite = this.achievementAssets?.sprite(key);
      if (!sprite) return response.writeHead(404).end();
      return response.writeHead(200, {'Content-Type':'image/png', 'Cache-Control':'no-cache'}).end(sprite);
    }
    if (['/control/editor-angle','/control/editor-lock','/control/editor-mode','/control/gift-media-layout'].includes(url.pathname) && request.method==='POST') {
      if (!this.isAuthorized(url)) return this.unauthorized(response);
      return this.updateEditorControl(url.pathname,request,response,role);
    }
    if (['/overlay/giftMedia.js','/overlay/giftMedia.css'].includes(url.pathname)) return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if (url.pathname === "/events") return this.isAuthorized(url) ? this.openEventStream(request, response, {role,native,internal:native||desktop}) : this.unauthorized(response);
    if(url.pathname==='/control/editor-preview'&&request.method==='POST')return this.isAuthorized(url)?this.updateLayoutPreview(request,response,role):this.unauthorized(response);
    if(url.pathname==='/overlay/layoutSync.js')return this.file(response,join(__dirname,'layoutSync.js'));
    if(url.pathname==='/shared/layoutPreview.js')return this.file(response,join(projectRoot,'src/shared/layoutPreview.js'));
    if (url.pathname === "/api/prison/state") return this.isAuthorized(url) ? (this.prisonState ? this.json(response, this.prisonState) : response.writeHead(204).end()) : this.unauthorized(response);
    if (url.pathname === "/api/overtime/state") return this.isAuthorized(url) ? (this.overtimeState ? this.json(response, this.overtimeState) : response.writeHead(204).end()) : this.unauthorized(response);
    if (url.pathname === "/control/target" && request.method === "POST") return this.isAuthorized(url) ? this.updateTarget(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/danmaku-rect" && request.method === "POST") return this.isAuthorized(url) ? this.updateDanmakuRect(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/vote-scale" && request.method === "POST") return this.isAuthorized(url) ? this.updateVoteScale(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/vote-position" && request.method === "POST") return this.isAuthorized(url) ? this.updateVotePosition(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/prison-guard-layout" && request.method === "POST") return this.isAuthorized(url) ? this.updatePrisonGuardLayout(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/prison-saw-layout" && request.method === "POST") return this.isAuthorized(url) ? this.updatePrisonSawLayout(request, response) : this.unauthorized(response);
    if(url.pathname==='/control/gift-menu-layout'&&request.method==='POST')return this.isAuthorized(url)?this.updateGiftMenuLayout(request,response):this.unauthorized(response);
    if(url.pathname==='/control/like-ranking-layout'&&request.method==='POST')return this.isAuthorized(url)?this.updateLikeRankingLayout(request,response):this.unauthorized(response);
    if(url.pathname==='/control/gift-queue-layout'&&request.method==='POST')return this.isAuthorized(url)?this.updateGiftQueueLayout(request,response):this.unauthorized(response);
    if (url.pathname === '/control/achievement-layout' && request.method === 'POST') {
      if (!this.isAuthorized(url)) return this.unauthorized(response);
      const body = await readJson(request, {maxBytes:this.maxBodyBytes, timeoutMs:this.requestTimeoutMs});
      if (!body.ok) return response.writeHead(body.status).end(body.message);
      const layout = normalizeLayoutPreview('achievement-layout', body.value);
      if (!layout) return response.writeHead(400).end('Invalid achievement layout');
      try {
        await this.onAchievementLayout(layout.payload);
        return response.writeHead(204).end();
      } catch {
        return response.writeHead(500).end('Unable to save achievement layout');
      }
    }
    if(['/overlay/likeRanking.js','/overlay/likeRanking.css'].includes(url.pathname))return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if(url.pathname==='/likeRanking/likeRankingConfig.js')return this.file(response,join(projectRoot,'src','likeRanking','likeRankingConfig.js'));
    if(['/overlay/giftMenu.js','/overlay/giftMenu.css'].includes(url.pathname))return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if(url.pathname==='/giftMenu/giftMenuConfig.js')return this.file(response,join(projectRoot,'src','giftMenu','giftMenuConfig.js'));
    if(['/overlay/giftQueue.js','/overlay/giftQueue.css'].includes(url.pathname))return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if (url.pathname === '/shared/giftIconRules.js') return this.file(response, join(projectRoot, 'src', 'shared', 'giftIconRules.js'));
    if(url.pathname==='/giftQueue/giftQueueConfig.js')return this.file(response,join(projectRoot,'src','giftQueue','giftQueueConfig.js'));
    if (url.pathname === '/control/gift-flight-region' && request.method === 'POST') return this.isAuthorized(url) ? this.updateGiftFlightRegion(request,response,role) : this.unauthorized(response);
    if (['/overlay/giftFlightRegion.js','/overlay/giftFlightRegion.css'].includes(url.pathname)) return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if (url.pathname === '/control/overtime-time-layout' && request.method === 'POST') {
      if (!this.isAuthorized(url)) return this.unauthorized(response);
      const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
      if (!body.ok) return response.writeHead(body.status).end(body.message);
      const layout = normalizeLayoutPreview('overtime-time-layout', body.value);
      if (!layout) return response.writeHead(400).end('Invalid countdown layout');
      try {
        await this.onOvertimeLayout({ countdownLayout: layout.payload });
        return response.writeHead(204).end();
      } catch { return response.writeHead(500).end('Unable to save countdown layout'); }
    }
    if (url.pathname === "/control/overtime-layout" && request.method === "POST") return this.isAuthorized(url) ? this.updateOvertimeLayout(request, response) : this.unauthorized(response);
    if (url.pathname === "/control/vts-impact" && request.method === "POST") return this.isAuthorized(url) ? this.sendVtsImpact(request, response) : this.unauthorized(response);
    if (url.pathname === "/assets/heart.png") return this.file(response, join(projectRoot, "resources", "themes", "preview", "gift-heart.png"));
    if (url.pathname === "/assets/zazale-plugin-icon.ico") return this.file(response, join(projectRoot, "src", "assets", "Oni_Soup.ico"));
    if (url.pathname === "/media") return this.isAuthorized(url) ? this.media(url, response, request) : this.unauthorized(response);
    if (url.pathname === "/sound") return this.isAuthorized(url) ? this.sound(response) : this.unauthorized(response);
    if (["/emoji/", "/font/", "/theme/", "/custom-theme/"].some(prefix => url.pathname.startsWith(prefix))) return this.danmakuAsset(url, response);
    const outputRole = OUTPUT_ROLES.find(role => url.pathname === '/browser-output/' + role);
    if (outputRole) {
      if ((native || desktop || url.searchParams.has("token")) && !this.isAuthorized(url)) return this.unauthorized(response);
      return this.browserOutput(response, url, outputRole, native || desktop);
    }
    if (url.pathname === "/browser-output.js") return this.file(response, join(__dirname, "browserOutput.js"));
    if (url.pathname === '/overlay/mediaPlayback.js') return this.file(response, join(__dirname, 'mediaPlayback.js'));
    if (url.pathname === '/giftMedia/giftMediaLayout.js') return this.file(response, join(projectRoot, 'src', 'giftMedia', 'giftMediaLayout.js'));
    if (url.pathname === '/giftMedia/giftMediaBanner.js') return this.file(response, join(projectRoot, 'src', 'giftMedia', 'giftMediaBanner.js'));
    if (['/overlay/giftMediaBanner.js','/overlay/giftMediaBanner.css'].includes(url.pathname)) return this.file(response,join(__dirname,url.pathname.split('/').pop()));
    if (url.pathname === "/overlay/editorAppearance.js") return this.file(response, join(__dirname, "editorAppearance.js"));
    if (url.pathname === "/browser-output.css") return this.file(response, join(__dirname, "browserOutput.css"));
    if (url.pathname === "/shared/danmaku-rect-bounds.js") return this.file(response, join(projectRoot, "src", "shared", "danmakuRectBounds.js"));
    if (url.pathname === '/shared/editorAngles.js') return this.file(response,join(projectRoot,'src','shared','editorAngles.js'));
    if (url.pathname === "/modules/danmaku/legacy/dist/renderer/assets/textOutline.js") return this.file(response, join(projectRoot, "src", "modules", "danmaku", "legacy", "dist", "renderer", "assets", "textOutline.js"));
    if (url.pathname === "/overlay" || url.pathname === "/overlay/") return this.file(response, join(__dirname, "index.html"));
    if (url.pathname === "/overlay/bonk.js") return this.file(response, join(__dirname, "bonk.js"));
    if (url.pathname === "/shared/karasubonkThrow.js" || url.pathname === "/overlay/karasubonkThrow.js") return this.file(response, join(projectRoot, "src", "shared", "karasubonkThrow.js"));
    if (url.pathname === "/overlay/bonk.css") return this.file(response, join(__dirname, "bonk.css"));
    if (url.pathname === "/overlay/vote-prison.js") return this.file(response, join(__dirname, "vote-prison.js"));
    if (url.pathname === "/overlay/prisonGiftAnimation.js") return this.file(response, join(__dirname, "prisonGiftAnimation.js"));
    if (url.pathname === "/votePrison/prisonGiftAnimationTiming.js") return this.file(response, join(projectRoot, "src", "votePrison", "prisonGiftAnimationTiming.js"));
    if (url.pathname === "/overlay/prisonInteractions.js") return this.file(response, join(__dirname, "prisonInteractions.js"));
    if (url.pathname === "/overlay/votePrisonPresentation.js") return this.file(response, join(__dirname, "votePrisonPresentation.js"));
    if (url.pathname === "/overlay/vote-prison.css") return this.file(response, join(__dirname, "vote-prison.css"));
    if (url.pathname === "/overlay/overtime.js") return this.file(response, join(__dirname, "overtime.js"));
    if (url.pathname === "/overlay/giftFlight.css") return this.file(response, join(__dirname,"giftFlight.css"));
    if (url.pathname === "/overlay/overtimeGiftAnimation.js") return this.file(response, join(__dirname, "overtimeGiftAnimation.js"));
    if (url.pathname === "/overlay/overtime.css") return this.file(response, join(__dirname, "overtime.css"));
    if (url.pathname === "/overtime/time.js") return this.file(response, join(projectRoot, "src", "overtime", "time.js"));
    if (url.pathname === "/overtime/decimal.js") return this.file(response, join(projectRoot, "src", "overtime", "decimal.js"));
    if (url.pathname === "/shared/giftAnimationTiming.js" || url.pathname === "/overtime/giftAnimationTiming.js") return this.file(response, join(projectRoot, "src", "shared", "giftAnimationTiming.js"));
    const voteAsset = url.pathname.slice("/overlay/vote-prison-assets/".length);
    if (url.pathname.startsWith("/overlay/vote-prison-assets/") && ["unified.css", "images/arrest-character.png", "images/praise-character.png", "images/rescued-character.png", "images/gift-heart.png", "images/gift-douyin.png"].includes(voteAsset)) return this.file(response, join(__dirname, "vote-prison-assets", voteAsset));
    response.writeHead(404).end("Not found");
  }

  browserOutput(response, url, role, internal) {
    if (!internal && !this.browserSources.isEnabled(role)) return this.browserSources.page(url, response, '', {role});
    const markup = readFileSync(join(__dirname, "browserOutput.html"), "utf8")
      .replace("__VOTE_PRISON_MARKUP__", () => readFileSync(join(__dirname, "vote-prison.html"), "utf8"))
      .replace("__DANMAKU_URL_VALUE__", JSON.stringify(this.danmakuUrl))
      .replaceAll("__OUTPUT_ROLE_VALUE__", JSON.stringify(role))
      .replaceAll("__OVERLAY_TOKEN_VALUE__", JSON.stringify(this.accessToken))
      .replaceAll("__OUTPUT_VERSION__", appVersion);
    this.browserSources.page(url, response, markup, {role, internal});
  }

  danmakuAsset(url, response) {
    try {
      const origin = new URL(this.danmakuUrl).origin;
      response.writeHead(302, { Location: new URL(`${url.pathname}${url.search}`, origin).toString(), "Cache-Control": "no-store" });
      response.end();
    } catch {
      response.writeHead(404).end("Not found");
    }
  }

  openEventStream(request, response, view = {}) {
    response.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", Connection: "keep-alive" });
    response.flushHeaders?.();
    this.clients.set(response, view);
    response.on("close", () => this.clients.delete(response));
    request.on("close", () => this.clients.delete(response));
    if (view.role && !view.internal) {
      this.write(response, 'browser-source', { enabled: this.browserSources.isEnabled(view.role) });
    }
    if (this.viewActive(view)) {
      this.writeConfig(response, view);
      for (const entry of this.layoutPreviews.values()) {
        if (this.viewAcceptsPreview(view, entry)) this.write(response, 'editor-preview', entry.message);
      }
      this.writeModuleSnapshots(response, view.role);
    }
  }

  writeConfig(response, view, frames) {
    if (!view.role) return this.write(response,'config',this.state);
    const key=view.role+(view.native?':native':'');
    let frame=frames?.get(key);
    if (!frame) {
      const config=projectOutputState(this.state,this.outputModules,view.role,view.native);
      frame='event: config\ndata: '+JSON.stringify(config)+'\n\n';
      frames?.set(key,frame);
    }
    this.write(response,'config',null,frame);
  }

  writeModuleSnapshots(response, role, previousModules) {
    for (const [type, [module, property]] of Object.entries(outputEvents)) {
      if (!property || !this[property]) continue;
      if (role && (!moduleInRole(this.outputModules, role, module) ||
          (previousModules && moduleInRole(previousModules, role, module)))) continue;
      this.write(response, type, this[property]);
    }
  }

  viewActive(view) {
    return !view.role || view.internal || this.browserSources.isEnabled(view.role);
  }

  viewAcceptsPreview(view, entry) {
    return this.viewActive(view) && (view.role || null) === (entry.role || null);
  }

  canEdit(role, module, editor) {
    return roleEditMode(this.state, role) && moduleInRole(this.outputModules, role, module) && !this.state.editorLocks?.[editor];
  }

  editorInactive(response) { return response.writeHead(409).end('Editor is locked or inactive'); }

  sendPreview(entry, message) {
    for (const [response, view] of this.clients) {
      if (this.viewAcceptsPreview(view, entry)) this.write(response, 'editor-preview', message);
    }
  }

  endPreview(key, entry) {
    clearTimeout(entry.timer);
    this.layoutPreviews.delete(key);
    this.sendPreview(entry, { ...entry.message, end: true });
  }

  async updateLayoutPreview(request,response,role){
    const body=await readJson(request,{maxBytes:8192,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const {client,path,payload,end}=body.value||{},entry=normalizeLayoutPreview(path,payload);
    if(!entry||typeof client!=='string'||!/^[\w-]{1,64}$/.test(client)||typeof end!=='boolean')return response.writeHead(400).end('Invalid preview');
    const key = (role || '') + '/' + entry.key;
    const previous=this.layoutPreviews.get(key);
    if(end){
      if(previous?.message.client===client)this.endPreview(key,previous);
    }else{
      const module = controlModule(path, payload);
      if (role ? !this.canEdit(role,module,entry.editor) :
          !roleEditMode(this.state,'foreground') || this.state.editorLocks?.[entry.editor]) return this.editorInactive(response);
      if(!previous&&this.layoutPreviews.size>=256)return response.writeHead(429).end('Too many previews');
      clearTimeout(previous?.timer);
      const message={client,path,payload:entry.payload,end:false};
      const record={role,module,editor:entry.editor,message,timer:setTimeout(()=>{
        if (this.layoutPreviews.get(key) === record) this.endPreview(key,record);
      },15000)};
      record.timer.unref?.();this.layoutPreviews.set(key,record);this.sendPreview(record,message);
    }
    response.writeHead(204).end();
  }

  async updateTarget(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    if (!Array.isArray(value?.points) || value.points.length < 3) return response.writeHead(400).end("Invalid target");
    this.onTargetChange({ points: value.points.map(point => ({ x: clamp(point.x), y: clamp(point.y) })) });
    response.writeHead(204).end();
  }

  async updateDanmakuRect(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    const rectangle = { x: Number(value?.x), y: Number(value?.y), width: Number(value?.width), height: Number(value?.height) };
    if (![rectangle.x, rectangle.y, rectangle.width, rectangle.height].every(Number.isFinite) || rectangle.width < 160 || rectangle.height < 120) return response.writeHead(400).end("Invalid Danmaku rectangle");
    this.onDanmakuRect(rectangle);
    response.writeHead(204).end();
  }

  async updateVoteScale(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const scale = body.value?.scale;
    if (typeof scale !== "number" || !Number.isFinite(scale) || scale < .5 || scale > 3) return response.writeHead(400).end("Invalid vote scale");
    try { await this.onVoteScale(scale); response.writeHead(204).end(); }
    catch { response.writeHead(500).end("Unable to save vote scale"); }
  }

  async updateVotePosition(request, response) {
    const body = await readJson(request, { maxBytes:this.maxBodyBytes, timeoutMs:this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    if (![value?.x, value?.y].every(item => typeof item === "number" && Number.isFinite(item) && item >= 0 && item <= 1)) return response.writeHead(400).end("Invalid vote position");
    this.onVotePosition({ x:value.x, y:value.y });
    response.writeHead(204).end();
  }

  async sendVtsImpact(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    const hit = { eventId: value?.eventId, direction: Number(value?.direction), angle: Number(value?.angle), weight: Number(value?.weight) };
    if (typeof hit.eventId !== "string" || !hit.eventId || ![hit.direction, hit.angle, hit.weight].every(Number.isFinite)) return response.writeHead(400).end("Invalid impact");
    this.onVtsImpact(hit);
    response.writeHead(204).end();
  }

  async updatePrisonGuardLayout(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    const keys = ["guardX", "guardY", "guardHitX", "guardHitY"];
    if (!keys.every(key => typeof value?.[key] === "number" && Number.isFinite(value[key]) && value[key] >= 0 && value[key] <= 1)
      || typeof value?.guardScale !== "number" || !Number.isFinite(value.guardScale) || value.guardScale < .25 || value.guardScale > 3) return response.writeHead(400).end("Invalid guard layout");
    const layout = Object.fromEntries([...keys, "guardScale"].map(key => [key, value[key]]));
    try { await this.onPrisonGuardLayout(layout); response.writeHead(204).end(); }
    catch { response.writeHead(500).end("Unable to save guard layout"); }
  }

  async updatePrisonSawLayout(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const value = body.value;
    const keys = ["sawX", "sawY"];
    if (!keys.every(key => typeof value?.[key] === "number" && Number.isFinite(value[key]) && value[key] >= 0 && value[key] <= 1)
      || typeof value?.sawScale !== "number" || !Number.isFinite(value.sawScale) || value.sawScale < .25 || value.sawScale > 20) return response.writeHead(400).end("Invalid saw layout");
    const layout = Object.fromEntries([...keys, "sawScale"].map(key => [key, value[key]]));
    try { await this.onPrisonSawLayout(layout); response.writeHead(204).end(); }
    catch { response.writeHead(500).end("Unable to save saw layout"); }
  }

  async updateGiftMenuLayout(request,response){
    const body=await readJson(request,{maxBytes:this.maxBodyBytes,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const {x,y,width,scale}=body.value||{};
    if(![x,y,width,scale].every(v=>typeof v==='number'&&Number.isFinite(v))||x< -1||x>1||y<0||y>1||width<160||width>3840||scale<.1||scale>5)return response.writeHead(400).end('Invalid menu layout');
    try{await this.onGiftMenuLayout({x,y,width,scale});response.writeHead(204).end();}catch{response.writeHead(500).end('Unable to save menu layout');}
  }

  async updateLikeRankingLayout(request,response){
    const body=await readJson(request,{maxBytes:this.maxBodyBytes,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const {x,y,width,scale}=body.value||{};
    if(![x,y,width,scale].every(v=>typeof v==='number'&&Number.isFinite(v))||x< -1||x>1||y<0||y>1||width<240||width>3840||scale<.1||scale>5)return response.writeHead(400).end('Invalid ranking layout');
    try{await this.onLikeRankingLayout({x,y,width,scale});response.writeHead(204).end();}catch{response.writeHead(500).end('Unable to save ranking layout');}
  }

  async updateGiftQueueLayout(request,response){
    const body=await readJson(request,{maxBytes:8192,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const {x,y,width,scale}=body.value||{};
    if(![x,y,width,scale].every(v=>typeof v==='number'&&Number.isFinite(v))||x< -1||x>1||y<0||y>1||width<160||width>3840||scale<.1||scale>5)return response.writeHead(400).end('Invalid gift queue layout');
    try{await this.onGiftQueueLayout({x,y,width,scale});response.writeHead(204).end();}catch{response.writeHead(500).end('Unable to save gift queue layout');}
  }

  async updateGiftFlightRegion(request,response,role){
    const body=await readJson(request,{maxBytes:this.maxBodyBytes,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const {module,x,y,width,height}=body.value||{};
    if(!['overtime','vote-prison','gift-queue'].includes(module)||![x,y,width,height].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=100))return response.writeHead(400).end('Invalid gift region');
    if(role&&!this.canEdit(role,module))return this.editorInactive(response);
    try{await this.onGiftFlightRegion({module,x,y,width,height});response.writeHead(204).end();}catch{response.writeHead(500).end('Unable to save gift region');}
  }

  async updateOvertimeLayout(request, response) {
    const body = await readJson(request, { maxBytes: this.maxBodyBytes, timeoutMs: this.requestTimeoutMs });
    if (!body.ok) return response.writeHead(body.status).end(body.message);
    const { position, scale, width } = body.value || {};
    if (![position?.x, position?.y].every(item => typeof item === "number" && Number.isFinite(item) && item >= 0 && item <= 1)
      || typeof scale !== "number" || !Number.isFinite(scale) || scale < .1 || scale > 5
      || (width !== undefined && (typeof width !== "number" || !Number.isFinite(width) || width < 160 || width > 3840))) return response.writeHead(400).end("Invalid overtime layout");
    try {
      await this.onOvertimeLayout({ position: { x: position.x, y: position.y }, scale, ...(width !== undefined ? { width } : {}) });
      response.writeHead(204).end();
    } catch { response.writeHead(500).end("Unable to save overtime layout"); }
  }

  async updateEditorControl(path,request,response,role) {
    const body=await readJson(request,{maxBytes:this.maxBodyBytes,timeoutMs:this.requestTimeoutMs});
    if(!body.ok)return response.writeHead(body.status).end(body.message);
    const value=body.value;
    const module = controlModule(path.slice('/control/'.length), value);
    try {
      if(path==='/control/editor-angle') {
        if(!validEditorId(value?.id)||typeof value.angle!=='number'||!Number.isFinite(value.angle)||Math.abs(value.angle)>180)return response.writeHead(400).end('Invalid angle');
        if(role && !this.canEdit(role,module,value.id)) return this.editorInactive(response);
        await this.onEditorAngle({id:value.id,angle:value.angle});
      }else if(path==='/control/editor-lock') {
        if(!/^[\w:-]{1,130}$/.test(value?.id)||typeof value?.locked!=='boolean')return response.writeHead(400).end('Invalid lock');
        if(role && !this.canEdit(role,module)) return this.editorInactive(response);
        await this.onEditorLock(value);
      }else if(path==='/control/editor-mode'){
        if(typeof value?.enabled!=='boolean')return response.writeHead(400).end('Invalid mode');
        await this.onEditorMode(value.enabled,role || 'foreground');
      }else{
        const layout = normalizeLayoutPreview('gift-media-layout',value);
        if(!layout)return response.writeHead(400).end('Invalid media layout');
        if(role && !this.canEdit(role,module,layout.editor)) return this.editorInactive(response);
        await this.onGiftMediaLayout(layout.payload.id,layout.payload.layout);
      }
      response.writeHead(204).end();
    }catch{response.writeHead(500).end('Unable to save editor state');}
  }

  media(url, response, request) {
    const rawPath = url.searchParams.get("path") || "";
    const file = resolve(rawPath);
    if (!rawPath || !this.isAllowedMediaFile(file) || !existsSync(file)) return response.writeHead(404).end("Not found");
    response.setHeader('Cache-Control','public, max-age=31536000, immutable');
    const size=statSync(file).size;
    const range=request?.headers?.range;
    if(range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(range);
      let start=match?.[1]?Number(match[1]):Math.max(0,size-Number(match?.[2]));
      let end=match?.[1]?(match[2]?Math.min(size-1,Number(match[2])):size-1):size-1;
      if(!match||(!match[1]&&!match[2])||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return response.writeHead(416,{'Content-Range':'bytes */'+size}).end();
      response.writeHead(206,{'Content-Type':MIME_TYPES[extname(file).toLowerCase()]||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':end-start+1,'Content-Range':'bytes '+start+'-'+end+'/'+size});
      const stream=createReadStream(file,{start,end});this.streams.add(stream);stream.once('close',()=>this.streams.delete(stream));stream.once('error',()=>response.destroy());response.once('close',()=>stream.destroy());return stream.pipe(response);
    }
    response.setHeader('Accept-Ranges','bytes');response.setHeader('Content-Length',size);
    return this.file(response, file, { immutable: true });
  }

  sound(response) {
    const sound = this.state.impact?.hitSound || {};
    if (sound.mode === "off" || !sound.path) return response.writeHead(404).end("No sound");
    if (sound.mode !== "folder") return this.isAllowedMediaFile(resolve(sound.path)) ? this.file(response, sound.path) : response.writeHead(404).end("No sound");
    try {
      if (!this.isAllowedMediaDirectory(resolve(sound.path))) return response.writeHead(404).end("No audio file");
      const choices = readdirSync(sound.path).map(name => join(sound.path, name)).filter(file => MIME_TYPES[extname(file).toLowerCase()]?.startsWith("audio/") && this.isAllowedMediaFile(resolve(file)));
      if (!choices.length) return response.writeHead(404).end("No audio file");
      return this.file(response, choices[Math.floor(Math.random() * choices.length)]);
    } catch {
      return response.writeHead(404).end("No audio file");
    }
  }

  file(response, file, { immutable = false } = {}) {
    if (!existsSync(file)) return response.writeHead(404).end("Not found");
    // Managed media is content-addressed by MediaLibrary; a year-long immutable cache
    // avoids reloading the same converted file every time an output window starts.
    response.writeHead(200, { "Content-Type": MIME_TYPES[extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-store" });
    const stream = createReadStream(file);
    this.streams.add(stream);
    const cleanup = () => { this.streams.delete(stream); stream.destroy(); };
    response.once("close", cleanup);
    stream.once("close", () => { this.streams.delete(stream); response.removeListener("close", cleanup); });
    stream.once("error", cleanup);
    stream.pipe(response);
  }

  json(response, value) {
    response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    response.end(JSON.stringify(value));
  }

  broadcast(type, payload) {
    if (!this.clients.size) return;
    let frame;
    try { frame = `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`; } catch { return; }
    const module = Object.hasOwn(outputEvents, type) ? outputEvents[type][0] : undefined;
    for (const [client, view] of this.clients) {
      if (!this.viewActive(view) || (view.role && module && !moduleInRole(this.outputModules, view.role, module))) continue;
      this.write(client, type, payload, frame);
    }
  }

  write(client, type, payload, frame) {
    try {
      if (client.writableEnded || client.destroyed) throw new Error("closed");
      // A frozen output must reconnect and take a fresh snapshot instead of retaining unlimited updates.
      if (client.writableLength > 8 * 1024 * 1024) { client.destroy(); throw new Error('blocked'); }
      client.write(frame ?? `event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`);
    } catch { this.clients.delete(client); }
  }

  authorizedUrl(path) {
    const url = new URL(path, `http://localhost:${this.port}`);
    url.searchParams.set("token", this.accessToken);
    return `${url.pathname}${url.search}`.startsWith("http") ? url.toString() : `http://localhost:${this.port}${url.pathname}${url.search}`;
  }

  isAuthorized(url) { return url.searchParams.get("token") === this.accessToken; }

  unauthorized(response) { return response.writeHead(401).end("Unauthorized"); }

  isAllowedMediaFile(file) {
    if (this.allowedMediaFiles.has(file)) return true;
    return this.mediaDirectories.some(directory => {
      const relativePath = relative(directory, file);
      return relativePath && !relativePath.startsWith("..") && !isAbsolute(relativePath);
    });
  }

  registerMediaFile(file) { this.allowedMediaFiles.add(resolve(String(file))); }
  registerMediaDirectory(directory) {
    const resolved = resolve(String(directory));
    if (!this.mediaDirectories.includes(resolved)) this.mediaDirectories.push(resolved);
  }
  isAllowedMediaDirectory(directory) { return this.mediaDirectories.includes(resolve(directory)); }
}

function clamp(value) { return Math.max(0, Math.min(1, Number(value) || 0)); }

export function readJson(request, { maxBytes = 64 * 1024, timeoutMs = 5000 } = {}) {
  return new Promise(resolve => {
    let body = "";
    let finished = false;
    const finish = result => { if (finished) return; finished = true; clearTimeout(timeout); resolve(result); };
    const timeout = setTimeout(() => finish({ ok: false, status: 408, message: "Request timed out" }), timeoutMs);
    request.setEncoding("utf8");
    request.on("data", chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > maxBytes) finish({ ok: false, status: 413, message: "Request body too large" });
    });
    request.on("end", () => { try { finish({ ok: true, value: JSON.parse(body) }); } catch { finish({ ok: true, value: null }); } });
  });
}
