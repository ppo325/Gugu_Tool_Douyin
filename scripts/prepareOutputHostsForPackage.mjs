import {rm} from 'node:fs/promises';
import {join} from 'node:path';

// Development output hosts are created beside electron.exe. A custom
// electronDist copies them too, so discard these aliases from the package.
// RemoteOutputWindow creates fresh hardlinks beside the packaged executable
// on first use (with a file-copy fallback when hardlinks are unavailable).
export default async function prepareOutputHostsForPackage({appOutDir,electronPlatformName}) {
  if(electronPlatformName!=='win32')return;
  for(const name of ['插件展示.exe','礼物媒体.exe','前景输出.exe','后景输出.exe'])await rm(join(appOutDir,name),{force:true});
  // Electron's development welcome application is never used by this app.
  await rm(join(appOutDir,'resources','default_app.asar'),{force:true});
  console.log('Packaging: output hosts will be created at runtime; duplicate Electron binaries excluded');
}
