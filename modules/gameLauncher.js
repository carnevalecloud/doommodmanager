// modules/gameLauncher.js

const { ipcMain } = require('electron');
const { spawn } = require('child_process');

const gzdoomProcesses = new Set();

function cleanupGzdoomProcesses() {
  gzdoomProcesses.forEach(proc => {
    try {
      if (!proc.killed) {
        console.log('Killing GZDoom process:', proc.pid);
        proc.kill('SIGTERM'); // Graceful kill
        setTimeout(() => !proc.killed && proc.kill('SIGKILL'), 3000); // Force kill
      }
    } catch (error) {
      console.error(`Error killing GZDoom process ${proc.pid}:`, error);
    }
  });
  gzdoomProcesses.clear();
}

function registerGameLauncherHandlers() {
  ipcMain.handle('launch-gzdoom', async (event, { gzdoomPath, iwadPath, mods, config, multiplayer }) => {
    try {
      const args = [];
      if (iwadPath) args.push('-iwad', iwadPath);
      mods.forEach(mod => args.push('-file', mod.path));
      if (config.saveDir) args.push('-savedir', config.saveDir);
      if (config.configFile) args.push('-config', config.configFile);
      
      // Hide built-in launcher if setting is disabled
      if (config.showBuiltinLauncher === false) {
        args.push('-norun');
      }

      // Disable intro screens and cutscenes if setting is enabled
      if (config.nostartup === true) {
        args.push('-nostartup');
      }

      console.log('GZDoom launch args:', args);
      console.log('Show builtin launcher setting:', config.showBuiltinLauncher);

      if (multiplayer) {
        if (multiplayer.mode === 'host' || multiplayer.mode === 'dedicated') args.push('-host', `${multiplayer.playerCount}`);
        else if (multiplayer.mode === 'join' && multiplayer.serverAddress) args.push('-join', multiplayer.serverAddress);
        if (multiplayer.port) args.push('-port', `${multiplayer.port}`);
        // Add other multiplayer args...
      }

      const gzdoom = spawn(gzdoomPath, args, { detached: true, stdio: 'ignore' });
      gzdoomProcesses.add(gzdoom);
      gzdoom.on('exit', () => gzdoomProcesses.delete(gzdoom));
      gzdoom.unref();

      return { success: true, processId: gzdoom.pid };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });
  
  ipcMain.handle('kill-all-gzdoom', () => {
    const killedCount = gzdoomProcesses.size;
    cleanupGzdoomProcesses();
    return { success: true, killedCount };
  });
}

module.exports = { registerGameLauncherHandlers, cleanupGzdoomProcesses };