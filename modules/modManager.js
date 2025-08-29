// modules/modManager.js

const { ipcMain } = require('electron');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const chokidar = require('chokidar');
const { getMainWindow } = require('./windowManager');
const os = require('os');

let modWatcher = null;
let currentModDirectory = null;
let scanInterval = null;

async function scanModsInDirectory(modDirectory) {
  try {
    const files = await fs.readdir(modDirectory);
    const modPromises = files.map(async (file) => {
      const filePath = path.join(modDirectory, file);
      const stats = await fs.stat(filePath);
      if (stats.isFile() && (file.endsWith('.wad') || file.endsWith('.pk3') || file.endsWith('.zip'))) {
        return { name: file, path: filePath, type: path.extname(file).substring(1), size: stats.size, modified: stats.mtime };
      }
      return null;
    });
    const mods = (await Promise.all(modPromises)).filter(Boolean);
    return mods;
  } catch (error) {
    console.error('Error scanning mods:', error);
    return [];
  }
}

function setupModWatcher(modDirectory) {
  if (modWatcher) modWatcher.close();
  if (scanInterval) clearInterval(scanInterval);
  
  currentModDirectory = modDirectory;
  if (!modDirectory || !fsSync.existsSync(modDirectory)) return;

  const mainWindow = getMainWindow();
  const debouncedScan = debounce(async () => {
    const mods = await scanModsInDirectory(modDirectory);
    mainWindow?.webContents.send('mods-changed', mods);
  }, 500);

  modWatcher = chokidar.watch(modDirectory, { ignored: /(^|[\/\\])\../, persistent: true, ignoreInitial: true, depth: 0 });
  modWatcher.on('add', debouncedScan).on('change', debouncedScan).on('unlink', debouncedScan).on('error', (e) => console.error('Watcher error:', e));

  scanInterval = setInterval(async () => {
    const mods = await scanModsInDirectory(currentModDirectory);
    mainWindow?.webContents.send('mods-periodic-scan', mods);
  }, 30000);
}

const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
};

// Helper function to get images directory
function getImagesDirectory() {
  const userDataPath = path.join(os.homedir(), '.doommodmanager');
  const imagesPath = path.join(userDataPath, 'images');
  
  // Ensure directories exist
  if (!fsSync.existsSync(userDataPath)) {
    fsSync.mkdirSync(userDataPath, { recursive: true });
  }
  if (!fsSync.existsSync(imagesPath)) {
    fsSync.mkdirSync(imagesPath, { recursive: true });
  }
  
  return imagesPath;
}

// Helper function to generate unique filename
function generateImageFilename(originalName, modName) {
  const ext = path.extname(originalName);
  const sanitizedModName = modName.replace(/[^a-zA-Z0-9]/g, '_');
  const timestamp = Date.now();
  return `${sanitizedModName}_${timestamp}${ext}`;
}

function registerModManagerHandlers() {
  ipcMain.handle('scan-mods', async (event, modDirectory) => {
    setupModWatcher(modDirectory);
    return await scanModsInDirectory(modDirectory);
  });
  
  ipcMain.handle('setup-mod-watcher', (event, modDirectory) => {
    setupModWatcher(modDirectory);
    return { success: true };
  });

  ipcMain.handle('save-mod-image', async (event, imageBuffer, originalName, modName) => {
    try {
      const imagesDir = getImagesDirectory();
      const filename = generateImageFilename(originalName, modName);
      const imagePath = path.join(imagesDir, filename);
      
      await fs.writeFile(imagePath, Buffer.from(imageBuffer));
      
      return { 
        success: true, 
        imagePath: imagePath,
        filename: filename
      };
    } catch (error) {
      console.error('Error saving mod image:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('remove-mod-image', async (event, imagePath) => {
    try {
      if (imagePath && fsSync.existsSync(imagePath)) {
        await fs.unlink(imagePath);
      }
      return { success: true };
    } catch (error) {
      console.error('Error removing mod image:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('get-image-path', (event, filename) => {
    const imagesDir = getImagesDirectory();
    const imagePath = path.join(imagesDir, filename);
    return fsSync.existsSync(imagePath) ? imagePath : null;
  });
}

module.exports = { registerModManagerHandlers };