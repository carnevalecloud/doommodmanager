const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  selectGZDoomPath: () => ipcRenderer.invoke('select-gzdoom-path'),
  selectModDirectory: () => ipcRenderer.invoke('select-mod-directory'),
  scanMods: (directory) => ipcRenderer.invoke('scan-mods', directory),
  scanIwads: (directory) => ipcRenderer.invoke('scan-iwads', directory),
  launchGZDoom: (config) => ipcRenderer.invoke('launch-gzdoom', config),
  saveConfig: (config) => ipcRenderer.invoke('save-config', config),
  loadConfig: () => ipcRenderer.invoke('load-config'),
  saveModMetadata: (modName, metadata) => ipcRenderer.invoke('save-mod-metadata', modName, metadata),
  getModMetadata: (modName) => ipcRenderer.invoke('get-mod-metadata', modName),
  addCustomCategory: (category) => ipcRenderer.invoke('add-custom-category', category),
  setupModWatcher: (directory) => ipcRenderer.invoke('setup-mod-watcher', directory),
  copyModFile: (sourcePath, targetDirectory) => ipcRenderer.invoke('copy-mod-file', sourcePath, targetDirectory),
  copyModFileFromBuffer: (buffer, fileName, targetDirectory) => ipcRenderer.invoke('copy-mod-file-from-buffer', buffer, fileName, targetDirectory),
  
  // Image handling
  saveModImage: (imageBuffer, originalName, modName) => ipcRenderer.invoke('save-mod-image', imageBuffer, originalName, modName),
  removeModImage: (imagePath) => ipcRenderer.invoke('remove-mod-image', imagePath),
  getImagePath: (filename) => ipcRenderer.invoke('get-image-path', filename),
  
  // Multiplayer functionality
  saveServerHistory: (server) => ipcRenderer.invoke('save-server-history', server),
  getServerHistory: () => ipcRenderer.invoke('get-server-history'),
  saveMultiplayerConfig: (config) => ipcRenderer.invoke('save-multiplayer-config', config),
  killAllGZDoom: () => ipcRenderer.invoke('kill-all-gzdoom'),
  getLocalIp: () => ipcRenderer.invoke('get-local-ip'),
  
  // Listen for automatic mod updates
  onModsChanged: (callback) => ipcRenderer.on('mods-changed', callback),
  onModsPeriodicScan: (callback) => ipcRenderer.on('mods-periodic-scan', callback),
  removeModsListeners: () => {
    ipcRenderer.removeAllListeners('mods-changed');
    ipcRenderer.removeAllListeners('mods-periodic-scan');
  },
  
  // Window controls
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
  windowIsMaximized: () => ipcRenderer.invoke('window-is-maximized')
});