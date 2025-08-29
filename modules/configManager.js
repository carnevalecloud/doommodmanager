// modules/configManager.js

const { ipcMain } = require('electron');
const fs = require('fs').promises;
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'config.json');

const defaultConfig = {
  gzdoomPath: '', iwadPath: '', iwadDirectory: '', selectedIwad: '', modDirectory: '', saveDir: '', configFile: '',
  modProfiles: [], modMetadata: {}, serverHistory: [],
  multiplayerDefaults: { playerCount: 4, networkMode: 1, port: 5029, extratic: false, nolan: false, dup: 1 },
  categories: [ { id: 'gameplay', name: 'Gameplay', color: '#ff6b35' }, /* ... other default categories */ ]
};

async function readConfig() {
  try {
    const data = await fs.readFile(CONFIG_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return defaultConfig;
  }
}

async function writeConfig(config) {
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function registerConfigManagerHandlers() {
  ipcMain.handle('load-config', readConfig);
  ipcMain.handle('save-config', async (event, config) => {
    try {
      await writeConfig(config);
      return { success: true };
    } catch (error) { return { success: false, error: error.message }; }
  });

  ipcMain.handle('save-mod-metadata', async (event, modName, metadata) => {
    try {
      const config = await readConfig();
      config.modMetadata = config.modMetadata || {};
      config.modMetadata[modName] = metadata;
      await writeConfig(config);
      return { success: true };
    } catch (error) { return { success: false, error: error.message }; }
  });

  ipcMain.handle('get-mod-metadata', async (event, modName) => {
    const config = await readConfig();
    return config.modMetadata?.[modName] || { description: '', author: '', version: '', categories: [], tags: [], rating: 0, notes: '' };
  });

  ipcMain.handle('add-custom-category', async (event, category) => {
    try {
      const config = await readConfig();
      config.categories = config.categories || [];
      if (config.categories.find(c => c.id === category.id)) {
        return { success: false, error: 'Category already exists' };
      }
      config.categories.push(category);
      await writeConfig(config);
      return { success: true };
    } catch (error) { return { success: false, error: error.message }; }
  });
}

module.exports = { registerConfigManagerHandlers };