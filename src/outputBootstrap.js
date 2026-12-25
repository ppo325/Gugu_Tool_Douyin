// Pin paths before module evaluation: electron-store can ask Electron for
// userData while being imported, creating a version-named default directory.
import {app} from 'electron';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
const storageRoot=join(process.env.APPDATA || app.getPath('appData'),'gugu-live-toolbox');
const hostData=process.argv.find(argument=>argument.startsWith('--gugu-output-data='))?.slice('--gugu-output-data='.length);
const userData=hostData || storageRoot;
const sessionData=hostData || join(storageRoot,'capture-runtime','electron-session');
mkdirSync(userData,{recursive:true});mkdirSync(sessionData,{recursive:true});
app.setPath('userData',userData);app.setPath('sessionData',sessionData);
// Output hosts must branch before importing the controller (single-instance
// lock, account storage and live capture belong only to the controller).
const hostArgument = process.argv.find(argument => argument.startsWith('--gugu-output-host='));
const hostIndex = process.argv.indexOf('--gugu-output-host');
const role = hostArgument?.slice('--gugu-output-host='.length) || (hostIndex >= 0 ? process.argv[hostIndex + 1] : null);
if (role) {
  const { startOutputHost } = await import('./modules/outputStage/outputHost.js');
  startOutputHost(role);
} else {
  await import('./main.js');
}
