import { app } from 'electron';
import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const OUTPUT_EXECUTABLES = Object.freeze({ foreground: '前景输出.exe', background: '后景输出.exe' });

function hostExecutable(role) {
  const name = OUTPUT_EXECUTABLES[role];
  if (!name) throw new Error(`Unknown output host role: ${role}`);
  const executable = path.join(path.dirname(process.execPath), name);
  // Electron's DLLs/resources stay beside the running executable. A hardlink
  // gives Windows capture a stable process basename without another download.
  if (!fs.existsSync(executable)) {
    try { fs.linkSync(process.execPath, executable); }
    catch (error) {
      if (error.code !== 'EEXIST') fs.copyFileSync(process.execPath, executable, fs.constants.COPYFILE_EXCL);
    }
  }
  return executable;
}

export class RemoteOutputWindow extends EventEmitter {
  constructor(options, { role, onStageMessage = () => {}, appPath = app.getAppPath() } = {}) {
    super();
    const executable = hostExecutable(role);
    this.bounds = { x: options.x ?? 0, y: options.y ?? 0, width: options.width ?? 800, height: options.height ?? 600 };
    this.visible = options.show !== false;
    this.destroyed = false;
    this.hostReady = false;
    this.queue = [];
    this.pending = new Map();
    this.sequence = 0;
    this.boundsRevision = 0;
    this.visibilityRevision = 0;
    this.onStageMessage = onStageMessage;
    this.webContents = new EventEmitter();
    this.webContents.send = (channel, ...args) => this._command('send', [channel, ...args]);
    this.webContents.isDestroyed = () => this.destroyed;
    this.ready = new Promise((resolve, reject) => { this.resolveReady = resolve; this.rejectReady = reject; });
    // Existing BrowserWindow consumers need not await this extra readiness API.
    this.ready.catch(() => {});
    const env = { ...process.env };
    delete env.ELECTRON_RUN_AS_NODE;
    delete env.GUGU_OUTPUT_RENDERING;
    const args = app.isPackaged ? [] : [appPath];
    args.push(`--gugu-output-host=${role}`, `--gugu-output-data=${path.join(app.getPath('userData'), 'output-hosts', role)}`);
    this.child = spawn(executable, args, { env, stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true });
    this.hostPid = this.child.pid;
    this.startupTimer = setTimeout(() => this._fail(new Error(`Output host ${role} did not start`)), 20000);
    this.startupTimer.unref();
    this.child.on('message', message => this._receive(message));
    this.child.on('error', error => this._fail(error));
    this.child.on('exit', (code, signal) => this._closed(new Error(`Output host exited (${code ?? signal})`)));
    this.child.on('disconnect', () => this._closed(new Error('Output host disconnected')));
    this._send({ type: 'init', options });
  }

  _send(message) {
    if (!this.child?.connected) return;
    try { this.child.send(message, error => { if (error && !this.destroyed) this._fail(error); }); }
    catch (error) { this._fail(error); }
  }

  _receive(message) {
    if (!message || typeof message !== 'object' || this.destroyed) return;
    if (message.state) {
      // Replies already in transit must not undo a newer local command.
      const revision = message.state.revision ?? 0;
      if (revision >= this.boundsRevision) this.bounds = { ...message.state.bounds };
      if (revision >= this.visibilityRevision) this.visible = Boolean(message.state.visible);
    }
    if (message.type === 'ready') {
      clearTimeout(this.startupTimer);
      this.hostReady = true;
      this.nativeHandle = message.nativeHandle;
      for (const command of this.queue.splice(0)) this._send(command);
      this.resolveReady(this);
    } else if (message.type === 'result') {
      const request = this.pending.get(message.id);
      if (!request) return;
      this.pending.delete(message.id);
      clearTimeout(request.timer);
      if (message.error) request.reject(new Error(message.error));
      else request.resolve(message.result);
    } else if (message.type === 'close-request') {
      let prevented = false;
      this.emit('close', { preventDefault() { prevented = true; } });
      this._send({ type: 'close-decision', id: message.id, allow: !prevented });
    } else if (message.type === 'ipc-message') {
      const args = Array.isArray(message.args) ? message.args : [];
      this.webContents.emit('ipc-message', { sender: this.webContents }, message.channel, ...args);
      this.onStageMessage(message.channel, args[0], this);
    } else if (message.type === 'web-event') {
      this.webContents.emit(message.name);
    } else if (message.type === 'event') {
      if (message.name === 'closed') this._closed();
      else this.emit(message.name, ...(message.name === 'page-title-updated' ? [{ preventDefault() {} }, message.title] : []));
    } else if (message.type === 'host-error') this._fail(new Error(message.error));
  }

  _command(method, args = [], promise = false) {
    if (this.destroyed) return promise ? Promise.reject(new Error('Output window is destroyed')) : undefined;
    const id = ++this.sequence;
    const message = { type: 'command', id, method, args };
    let result;
    if (promise) result = new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`Output host ${method} timed out`)); }, 30000);
      timer.unref();
      this.pending.set(id, { resolve, reject, timer });
    });
    if (this.hostReady) this._send(message);
    else this.queue.push(message);
    return result;
  }

  _fail(error) {
    this.emit('host-error', error);
    this._closed(error);
    this.child?.kill();
  }

  _closed(error = new Error('Output window closed')) {
    if (this.destroyed) return;
    clearTimeout(this.startupTimer);
    this.destroyed = true;
    this.visible = false;
    this.queue.length = 0;
    this.rejectReady(error);
    for (const request of this.pending.values()) { clearTimeout(request.timer); request.reject(error); }
    this.pending.clear();
    this.emit('closed');
  }

  loadURL(...args) { return this._command('loadURL', args, true); }
  prepareToShow() { return this._command('prepareToShow', [], true); }
  setStreamActive(active) { return this._command('setStreamActive',[Boolean(active)],true); }
  getSceneStatus() { return this._command('getSceneStatus',[],true); }
  getRenderingStatus() { return this._command('getRenderingStatus', [], true); }
  loadFile(...args) { return this._command('loadFile', args, true); }
  getBounds() { return { ...this.bounds }; }
  setBounds(bounds, animate) { this.bounds = { ...this.bounds, ...bounds }; this.boundsRevision = this.sequence + 1; this._command('setBounds', animate === undefined ? [bounds] : [bounds, animate]); }
  isDestroyed() { return this.destroyed; }
  isVisible() { return this.visible && !this.destroyed; }
  showInactive() { this.visible = true; this.visibilityRevision = this.sequence + 1; this._command('showInactive'); }
  hide() { this.visible = false; this.visibilityRevision = this.sequence + 1; this._command('hide'); }
  close() { this._command('close'); }
  setTitle(...args) { this._command('setTitle', args); }
  setMenuBarVisibility(...args) { this._command('setMenuBarVisibility', args); }
  setAlwaysOnTop(...args) { this._command('setAlwaysOnTop', args); }
  setIgnoreMouseEvents(...args) { this._command('setIgnoreMouseEvents', args); }
  moveTop() { this._command('moveTop'); }
}
