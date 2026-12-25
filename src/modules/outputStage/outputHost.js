import { app, BrowserWindow } from 'electron';
import fs from 'node:fs';
import { configureWindowsGpuSandboxCompatibility } from '../../runtime/windowsGpuSandboxCompatibility.js';
import { outputRenderingPolicy } from './renderingPolicy.js';

const ROLES = new Set(['foreground', 'background']);
const METHODS = new Set(['loadURL', 'loadFile', 'setBounds', 'showInactive', 'hide', 'close', 'setTitle', 'setMenuBarVisibility', 'setAlwaysOnTop', 'setIgnoreMouseEvents', 'moveTop']);
const CHANNELS = new Set(['output-stage:content-ready', 'output-stage:drag-start', 'output-stage:drag-end', 'output-stage:toggle-danmaku-move-mode', 'output-stage:danmaku-position', 'output-stage:danmaku-rect', 'output-stage:danmaku-move-mode', 'output-stage:target']);

export function configureOutputRendering(role) {
  const policy = outputRenderingPolicy(role, process.platform);
  if (policy.disableHardwareAcceleration) app.disableHardwareAcceleration();
  for (const name of policy.switches) app.commandLine.appendSwitch(name);
  return policy.mode;
}

export function startOutputHost(role) {
  if (!ROLES.has(role) || !process.send || !process.connected) { app.exit(1); return; }
  const dataPath = process.argv.find(argument => argument.startsWith('--gugu-output-data='))?.slice('--gugu-output-data='.length);
  if (!dataPath) { app.exit(1); return; }
  fs.mkdirSync(dataPath, { recursive: true });
  app.setPath('userData', dataPath);
  app.setPath('sessionData', dataPath);
  app.setName(role === 'foreground' ? '前景输出' : '后景输出');
  const renderingMode = configureOutputRendering(role);
  configureWindowsGpuSandboxCompatibility({ appendSwitch: name => app.commandLine.appendSwitch(name) });
  let window;
  let initialized = false;
  let allowClose = false;
  let closeRequest = 0;
  let pendingClose = 0;
  let revision = 0;
  let streamActive=false,sceneUrl='',suspended=false;
  const sleepScene=async()=>{if(streamActive&&!window.isVisible()&&!suspended&&sceneUrl){suspended=true;await window.loadURL('about:blank');}};
  const state = () => window && !window.isDestroyed() ? { bounds: window.getBounds(), visible: window.isVisible(), revision } : undefined;
  const send = message => {
    if (!process.connected) return;
    try { process.send(message, error => { if (error) app.exit(1); }); }
    catch { app.exit(1); }
  };
  process.once('disconnect', () => app.exit(0));
  app.on('window-all-closed', () => app.quit());
  let commandChain=Promise.resolve();
  process.on('message', message => { commandChain=commandChain.then(async()=>{
    if (!message || typeof message !== 'object') return;
    try {
      if (message.type === 'init' && !initialized) {
        initialized = true;
        await app.whenReady();
        window = new BrowserWindow(message.options);
        // Windows clamps a newly created window to the monitor. Restore the
        // output canvas before reporting readiness, including portrait sizes.
        window.setBounds({ ...window.getBounds(), ...Object.fromEntries(['x', 'y', 'width', 'height'].filter(key => Number.isFinite(message.options[key])).map(key => [key, message.options[key]])) }, false);
        for (const name of ['show', 'hide', 'move', 'resize']) window.on(name, () => send({ type: 'event', name, state: state() }));
        window.on('closed', () => { send({ type: 'event', name: 'closed' }); app.quit(); });
        window.on('close', event => {
          if (allowClose) return;
          event.preventDefault();
          if (pendingClose) return;
          pendingClose = ++closeRequest;
          send({ type: 'close-request', id: pendingClose, state: state() });
        });
        window.on('page-title-updated', (event, title) => {
          event.preventDefault();
          send({ type: 'event', name: 'page-title-updated', title });
        });
        window.webContents.on('did-finish-load', () => {if(!suspended)send({ type: 'web-event', name: 'did-finish-load' });});
        window.webContents.on('ipc-message', (_event, channel, ...args) => {
          if (CHANNELS.has(channel)) send({ type: 'ipc-message', channel, args });
        });
        window.webContents.on('render-process-gone', (_event, details) => {
          send({ type: 'host-error', error: `Output renderer exited: ${details.reason}` });
          app.exit(1);
        });
        send({ type: 'ready', nativeHandle: [...window.getNativeWindowHandle()], state: state() });
      } else if (message.type === 'close-decision' && message.id === pendingClose && window && !window.isDestroyed()) {
        pendingClose = 0;
        if (message.allow) { allowClose = true; window.close(); }
      } else if (message.type === 'command' && window && !window.isDestroyed()) {
        revision = message.id;
        if (!Array.isArray(message.args)) throw new Error('Invalid output command arguments');
        let result;
        if (message.method === 'prepareToShow') {
          if(suspended&&sceneUrl){suspended=false;await window.loadURL(sceneUrl);}
        } else if (message.method === 'getSceneStatus') {
          result={streamActive,suspended,url:window.webContents.getURL()};
        } else if (message.method === 'setStreamActive') {
          streamActive=Boolean(message.args[0]);
          if(streamActive)await sleepScene();
          else if(suspended){suspended=false;await window.loadURL(sceneUrl);}
        } else if (message.method === 'getRenderingStatus') {
          const gpu = await app.getGPUInfo('basic');
          result = { mode: renderingMode, hardwareAccelerationDisabled: renderingMode === 'software', features: app.getGPUFeatureStatus(), gpu };
        } else if (message.method === 'send') {
          if (typeof message.args[0] !== 'string' || !message.args[0].startsWith('output-stage:')) throw new Error('Invalid output channel');
          window.webContents.send(...message.args);
        } else {
          if (!METHODS.has(message.method)) throw new Error('Invalid output method');
          if(message.method==='loadURL')sceneUrl=message.args[0];
          if(message.method==='showInactive'&&suspended){suspended=false;await window.loadURL(sceneUrl);}
          // moveTop can show a hidden Windows window. Layer updates never own visibility.
          if (message.method !== 'moveTop' || window.isVisible()) await window[message.method](...message.args);
          if(message.method==='hide')await sleepScene();
        }
        send({ type: 'result', id: message.id, result, state: state() });
      }
    } catch (error) {
      send({ type: message.type === 'command' ? 'result' : 'host-error', id: message.id, error: error.message });
      if (message.type === 'init') app.exit(1);
    }
  }).catch(error=>send({type:'host-error',error:error.message})); });
}
