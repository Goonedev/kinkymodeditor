const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kinkyAPI', {
  getPaths: () => ipcRenderer.invoke('get-paths'),
  getWindowState: () => ipcRenderer.invoke('get-window-state'),
  onWindowStateChange: (callback) => {
    const handler = (_event, state) => callback(state);
    ipcRenderer.on('window-state', handler);
    return () => ipcRenderer.removeListener('window-state', handler);
  },
  windowMinimize: () => ipcRenderer.send('window-minimize'),
  windowMaximize: () => ipcRenderer.send('window-maximize'),
  windowClose: () => ipcRenderer.send('window-close'),
  saveFile: (data) => ipcRenderer.invoke('save-file', data),
  launchGame: (gamePath) => ipcRenderer.invoke('launch-game', gamePath),
  deployMod: (data) => ipcRenderer.invoke('deploy-mod', data),
  openFolder: (path) => ipcRenderer.invoke('open-folder', path),
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  isElectron: true,
});
