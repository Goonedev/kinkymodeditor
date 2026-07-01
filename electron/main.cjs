const { app, BrowserWindow, ipcMain, shell, dialog, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');

const isDev = !app.isPackaged;
let mainWindow = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getProjectRoot() {
  return isDev ? path.join(__dirname, '..') : path.dirname(app.getPath('exe'));
}

function getIconPath() {
  const candidates = [
    path.join(__dirname, '..', 'imgs', 'logo.png'),
    path.join(__dirname, '..', 'build', 'icon.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function createWindow() {
  const isMac = process.platform === 'darwin';
  const iconPath = getIconPath();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#07050f',
    icon: iconPath ? nativeImage.createFromPath(iconPath) : undefined,
    frame: isMac,
    titleBarStyle: isMac ? 'hiddenInset' : undefined,
    title: 'KinkyEditor',
    ...(isMac ? {} : { frame: false }),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('maximize', () => mainWindow.webContents.send('window-state', { maximized: true }));
  mainWindow.on('unmaximize', () => mainWindow.webContents.send('window-state', { maximized: false }));

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('get-paths', () => ({
  projectRoot: getProjectRoot(),
  platform: process.platform,
  isPackaged: app.isPackaged,
  version: app.getVersion(),
}));

ipcMain.handle('get-window-state', () => ({
  maximized: mainWindow?.isMaximized() ?? false,
}));

ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on('window-close', () => mainWindow?.close());

ipcMain.handle('save-file', async (_event, { defaultPath, buffer, filters }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath,
    filters: filters ?? [{ name: 'ZIP Archive', extensions: ['zip'] }],
  });
  if (result.canceled || !result.filePath) return { success: false };
  fs.writeFileSync(result.filePath, Buffer.from(buffer));
  return { success: true, path: result.filePath };
});

ipcMain.handle('launch-game', async (_event, gamePath) => {
  const root = getProjectRoot();
  const fullPath = path.isAbsolute(gamePath) ? gamePath : path.join(root, gamePath);

  const candidates = [
    path.join(fullPath, 'Kinky Dungeon.exe'),
    path.join(fullPath, 'kinky dungeon.exe'),
    path.join(fullPath, 'KinkyDungeon.exe'),
    path.join(fullPath, 'resources', 'app', 'electron.js'),
  ];

  for (const exe of candidates) {
    if (fs.existsSync(exe)) {
      if (exe.endsWith('.js')) {
        spawn('npx', ['electron', exe], { cwd: path.dirname(exe), detached: true, stdio: 'ignore', shell: true }).unref();
      } else {
        spawn(exe, [], { detached: true, stdio: 'ignore' }).unref();
      }
      return { success: true, path: exe };
    }
  }

  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Kinky Dungeon exe',
    properties: ['openFile'],
    filters: [{ name: 'Executable', extensions: ['exe'] }],
  });

  if (result.canceled || !result.filePaths[0]) {
    return { success: false, error: 'Game not found' };
  }

  spawn(result.filePaths[0], [], { detached: true, stdio: 'ignore' }).unref();
  return { success: true, path: result.filePaths[0] };
});

ipcMain.handle('deploy-mod', async (_event, { modsPath, filename, buffer }) => {
  const root = getProjectRoot();
  const fullModsPath = path.isAbsolute(modsPath) ? modsPath : path.join(root, modsPath);

  if (!fs.existsSync(fullModsPath)) {
    fs.mkdirSync(fullModsPath, { recursive: true });
  }

  const dest = path.join(fullModsPath, filename);
  fs.writeFileSync(dest, Buffer.from(buffer));
  return { success: true, path: dest };
});

ipcMain.handle('open-folder', async (_event, folderPath) => {
  const root = getProjectRoot();
  const full = path.isAbsolute(folderPath) ? folderPath : path.join(root, folderPath);
  if (fs.existsSync(full)) {
    shell.openPath(full);
    return { success: true };
  }
  return { success: false };
});

ipcMain.handle('pick-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});
