// modules/ipcHandlers.js

const { registerWindowManagerHandlers } = require('./windowManager');
const { registerFileManagerHandlers } = require('./fileManager');
const { registerModManagerHandlers } = require('./modManager');
const { registerGameLauncherHandlers } = require('./gameLauncher');
const { registerConfigManagerHandlers } = require('./configManager');
const { registerMultiplayerHandlers } = require('./multiplayerManager');

function registerIpcHandlers() {
  registerWindowManagerHandlers();
  registerFileManagerHandlers();
  registerModManagerHandlers();
  registerGameLauncherHandlers();
  registerConfigManagerHandlers();
  registerMultiplayerHandlers();
}

module.exports = { registerIpcHandlers };