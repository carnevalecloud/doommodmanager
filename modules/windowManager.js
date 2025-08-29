// modules/windowManager.js

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '..', 'preload.js'), // Adjusted path
      devTools: !app.isPackaged,
      // Disable autofill to prevent DevTools errors
      partition: 'persist:main',
      additionalArguments: ['--disable-features=VizDisplayCompositor']
    },
    icon: path.join(__dirname, '..', 'assets', 'icon.png') // Adjusted path
  });

  mainWindow.loadFile('index.html');

  // Filter console messages to suppress known warnings
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    // Suppress known DevTools warnings
    if (message && (message.includes('Autofill.enable') || 
        message.includes('Autofill.setAddresses') ||
        message.includes('IBUS-WARNING') ||
        message.includes('Request Autofill'))) {
      return;
    }
    // Only log actual errors and important messages
    if (level >= 2) { // 0=debug, 1=info, 2=warning, 3=error
      console.log(`Console [${level}]: ${message} (${sourceId}:${line})`);
    }
  });

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

function getMainWindow() {
  return mainWindow;
}

function registerWindowManagerHandlers() {
  ipcMain.handle('window-minimize', () => mainWindow?.minimize());
  ipcMain.handle('window-maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.handle('window-close', () => mainWindow?.close());
  ipcMain.handle('window-is-maximized', () => mainWindow?.isMaximized() || false);
}

module.exports = { 
  createWindow, 
  getMainWindow, 
  registerWindowManagerHandlers 
};