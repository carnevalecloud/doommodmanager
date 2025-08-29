// modules/fileManager.js

const { ipcMain, dialog } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const { getMainWindow } = require('./windowManager');

function registerFileManagerHandlers() {
  ipcMain.handle('select-gzdoom-path', async () => {
    const result = await dialog.showOpenDialog(getMainWindow(), {
      properties: ['openFile'],
      filters: [
        { name: 'Executable', extensions: ['exe'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('select-mod-directory', async () => {
    const result = await dialog.showOpenDialog(getMainWindow(), {
      properties: ['openDirectory']
    });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('copy-mod-file', async (event, sourcePath, targetDirectory) => {
    try {
      const fileName = path.basename(sourcePath);
      const fileExt = path.extname(fileName).toLowerCase();
      if (!['.wad', '.pk3', '.zip'].includes(fileExt)) {
        return { success: false, error: 'Invalid file type.' };
      }
      const targetPath = path.join(targetDirectory, fileName);
      await fs.access(targetPath).then(() => {
        throw new Error(`File "${fileName}" already exists.`);
      }).catch(err => { if(err.code !== 'ENOENT') throw err; });

      await fs.copyFile(sourcePath, targetPath);
      return { success: true, fileName };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('copy-mod-file-from-buffer', async (event, buffer, fileName, targetDirectory) => {
     try {
      const fileExt = path.extname(fileName).toLowerCase();
      if (!['.wad', '.pk3', '.zip'].includes(fileExt)) {
        return { success: false, error: 'Invalid file type.' };
      }
      const targetPath = path.join(targetDirectory, fileName);
      await fs.access(targetPath).then(() => {
        throw new Error(`File "${fileName}" already exists.`);
      }).catch(err => { if(err.code !== 'ENOENT') throw err; });
      
      await fs.writeFile(targetPath, Buffer.from(buffer));
      return { success: true, fileName };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('scan-iwads', async (event, directory) => {
    try {
      const files = await fs.readdir(directory);
      const iwadFiles = [];
      
      // Common IWAD filenames (case insensitive)
      const knownIwads = {
        'doom.wad': 'The Ultimate Doom',
        'doom1.wad': 'Doom Shareware', 
        'doom2.wad': 'Doom II: Hell on Earth',
        'tnt.wad': 'Final Doom: TNT Evilution',
        'plutonia.wad': 'Final Doom: The Plutonia Experiment',
        'heretic.wad': 'Heretic',
        'hexen.wad': 'Hexen: Beyond Heretic',
        'strife1.wad': 'Strife: Quest for the Sigil',
        'chex.wad': 'Chex Quest',
        'hacx.wad': 'HacX',
        'freedm.wad': 'FreeDM',
        'freedoom1.wad': 'Freedoom: Phase 1',
        'freedoom2.wad': 'Freedoom: Phase 2'
      };
      
      for (const file of files) {
        const filePath = path.join(directory, file);
        const ext = path.extname(file).toLowerCase();
        
        if (ext === '.wad') {
          try {
            const stats = await fs.stat(filePath);
            const fileName = path.basename(file).toLowerCase();
            const displayName = knownIwads[fileName] || file;
            
            iwadFiles.push({
              name: file,
              displayName: displayName,
              path: filePath,
              size: stats.size,
              isKnownIwad: !!knownIwads[fileName]
            });
          } catch (statError) {
            console.error(`Error reading IWAD file ${file}:`, statError);
          }
        }
      }
      
      // Sort by known IWADs first, then alphabetically
      iwadFiles.sort((a, b) => {
        if (a.isKnownIwad && !b.isKnownIwad) return -1;
        if (!a.isKnownIwad && b.isKnownIwad) return 1;
        return a.displayName.localeCompare(b.displayName);
      });
      
      return iwadFiles;
    } catch (error) {
      throw new Error(`Error scanning IWAD directory: ${error.message}`);
    }
  });
}

module.exports = { registerFileManagerHandlers };