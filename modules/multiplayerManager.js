// modules/multiplayerManager.js

const { ipcMain } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

// Note: Config reading/writing logic is duplicated from configManager.js for simplicity.
// In a larger app, you might create a shared config service to avoid this.
const CONFIG_PATH = path.join(__dirname, '..', 'config.json');

async function readConfig() {
  try {
    const data = await fs.readFile(CONFIG_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) { return {}; }
}

async function writeConfig(config) {
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function registerMultiplayerHandlers() {
  ipcMain.handle('save-server-history', async (event, server) => {
    try {
      const config = await readConfig();
      config.serverHistory = config.serverHistory?.filter(s => s.address !== server.address || s.port !== server.port) || [];
      config.serverHistory.unshift({ ...server, lastConnected: new Date().toISOString() });
      config.serverHistory = config.serverHistory.slice(0, 10);
      await writeConfig(config);
      return { success: true };
    } catch (error) { return { success: false, error: error.message }; }
  });

  ipcMain.handle('get-server-history', async () => (await readConfig()).serverHistory || []);

  ipcMain.handle('save-multiplayer-config', async (event, multiplayerConfig) => {
    try {
      const config = await readConfig();
      config.multiplayerDefaults = multiplayerConfig;
      await writeConfig(config);
      return { success: true };
    } catch (error) { return { success: false, error: error.message }; }
  });

  ipcMain.handle('get-local-ip', async () => {
    try {
      const nets = os.networkInterfaces();
      for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
          if (net.family === 'IPv4' && !net.internal) return { success: true, ip: net.address };
        }
      }
      return { success: true, ip: '127.0.0.1' };
    } catch (error) { return { success: false, error: error.message, ip: '127.0.0.1' }; }
  });
}

module.exports = { registerMultiplayerHandlers };