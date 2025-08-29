const { app, BrowserWindow } = require('electron');
const { createWindow } = require('./windowManager');
const { registerIpcHandlers } = require('./ipcHandlers');
const { cleanupGzdoomProcesses } = require('./gameLauncher');

function setupAppLifecycle() {
  app.whenReady().then(() => {
    registerIpcHandlers();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('before-quit', () => {
    cleanupGzdoomProcesses();
  });
}

module.exports = {
  setupAppLifecycle
};