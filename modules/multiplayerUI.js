class MultiplayerUI {
    constructor(modManager) {
        this.modManager = modManager;
    }

    async loadMultiplayerData() {
        this.modManager.elements.playerCount.value = this.modManager.multiplayerDefaults.playerCount || 4;
        this.modManager.elements.networkMode.value = this.modManager.multiplayerDefaults.networkMode || 1;
        this.modManager.elements.hostPort.value = this.modManager.multiplayerDefaults.port || 5029;
        this.modManager.elements.joinPort.value = this.modManager.multiplayerDefaults.port || 5029;
        this.modManager.elements.extraticMode.checked = this.modManager.multiplayerDefaults.extratic || false;
        this.modManager.elements.nolanMode.checked = this.modManager.multiplayerDefaults.nolan || false;
        this.modManager.elements.dupFrames.value = this.modManager.multiplayerDefaults.dup || 1;
        
        this.modManager.elements.dedicatedPlayerCount.value = this.modManager.multiplayerDefaults.playerCount || 4;
        this.modManager.elements.dedicatedPort.value = this.modManager.multiplayerDefaults.port || 5029;
        
        this.loadRecentServers();
        await this.updateLocalIpDisplay();
        this.selectMultiplayerMode('host');
    }

    loadRecentServers() {
        this.modManager.elements.recentServers.innerHTML = '<option value="">Select from history...</option>';
        
        this.modManager.serverHistory.forEach((server, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${server.address}:${server.port}`;
            this.modManager.elements.recentServers.appendChild(option);
        });
    }

    selectRecentServer() {
        const selectedIndex = this.modManager.elements.recentServers.value;
        if (selectedIndex !== '') {
            const server = this.modManager.serverHistory[selectedIndex];
            this.modManager.elements.serverAddress.value = server.address;
            this.modManager.elements.joinPort.value = server.port;
        }
    }

    async hostGame() {
        if (!this.modManager.config.gzdoomPath) {
            UIComponents.createNotification({
                message: 'Please configure GZDoom path first',
                type: 'error'
            });
            return;
        }

        const iwadPath = this.modManager.getCurrentIwadPath();
        if (!iwadPath) {
            UIComponents.createNotification({
                message: 'Please select an IWAD file from the directory or set a legacy IWAD path.',
                type: 'error'
            });
            return;
        }

        const multiplayer = {
            mode: 'host',
            playerCount: parseInt(this.modManager.elements.playerCount.value),
            networkMode: parseInt(this.modManager.elements.networkMode.value),
            port: parseInt(this.modManager.elements.hostPort.value),
            gameMode: this.modManager.elements.gameMode.value || '',
            extratic: this.modManager.elements.extraticMode.checked,
            nolan: this.modManager.elements.nolanMode.checked,
            dup: parseInt(this.modManager.elements.dupFrames.value)
        };

        await this.saveMultiplayerDefaults(multiplayer);

        try {
            this.modManager.setLaunchButtonState(true);
            
            const result = await window.electronAPI.launchGZDoom({
                gzdoomPath: this.modManager.config.gzdoomPath,
                iwadPath: iwadPath,
                mods: this.modManager.multiplayerMods,
                config: this.modManager.config,
                multiplayer: multiplayer
            });

            if (result.success) {
                UIComponents.createNotification({
                    message: `Hosting game for ${multiplayer.playerCount} players on port ${multiplayer.port}`,
                    type: 'success'
                });
                setTimeout(() => {
                    this.modManager.setLaunchButtonState(false);
                }, 2000);
            } else {
                this.modManager.setLaunchButtonState(false);
                UIComponents.createNotification({
                    message: `Failed to host game: ${result.error}`,
                    type: 'error'
                });
            }
        } catch (error) {
            this.modManager.setLaunchButtonState(false);
            UIComponents.createNotification({
                message: `Error hosting game: ${error.message}`,
                type: 'error'
            });
        }
    }

    async joinGame() {
        const serverAddress = this.modManager.elements.serverAddress.value.trim();
        const port = parseInt(this.modManager.elements.joinPort.value);

        if (!serverAddress) {
            UIComponents.createNotification({
                message: 'Please enter server address',
                type: 'error'
            });
            return;
        }

        if (!this.modManager.config.gzdoomPath) {
            UIComponents.createNotification({
                message: 'Please configure GZDoom path first',
                type: 'error'
            });
            return;
        }

        const iwadPath = this.modManager.getCurrentIwadPath();
        if (!iwadPath) {
            UIComponents.createNotification({
                message: 'Please select an IWAD file from the directory or set a legacy IWAD path.',
                type: 'error'
            });
            return;
        }

        const multiplayer = {
            mode: 'join',
            serverAddress: serverAddress,
            port: port,
            networkMode: parseInt(this.modManager.elements.networkMode.value),
            extratic: this.modManager.elements.extraticMode.checked,
            dup: parseInt(this.modManager.elements.dupFrames.value)
        };

        await window.electronAPI.saveServerHistory({
            address: serverAddress,
            port: port
        });

        await this.saveMultiplayerDefaults(multiplayer);

        try {
            this.modManager.setLaunchButtonState(true);
            
            const result = await window.electronAPI.launchGZDoom({
                gzdoomPath: this.modManager.config.gzdoomPath,
                iwadPath: iwadPath,
                mods: this.modManager.multiplayerMods,
                config: this.modManager.config,
                multiplayer: multiplayer
            });

            if (result.success) {
                UIComponents.createNotification({
                    message: `Connecting to ${serverAddress}:${port}`,
                    type: 'success'
                });
                
                this.modManager.serverHistory = await window.electronAPI.getServerHistory();
                this.loadRecentServers();
                setTimeout(() => {
                    this.modManager.setLaunchButtonState(false);
                }, 2000);
            } else {
                this.modManager.setLaunchButtonState(false);
                UIComponents.createNotification({
                    message: `Failed to join game: ${result.error}`,
                    type: 'error'
                });
            }
        } catch (error) {
            this.modManager.setLaunchButtonState(false);
            UIComponents.createNotification({
                message: `Error joining game: ${error.message}`,
                type: 'error'
            });
        }
    }

    async startDedicated() {
        if (!this.modManager.config.gzdoomPath) {
            UIComponents.createNotification({
                message: 'Please configure GZDoom path first',
                type: 'error'
            });
            return;
        }

        const iwadPath = this.modManager.getCurrentIwadPath();
        if (!iwadPath) {
            UIComponents.createNotification({
                message: 'Please select an IWAD file from the directory or set a legacy IWAD path.',
                type: 'error'
            });
            return;
        }

        const multiplayer = {
            mode: 'dedicated',
            playerCount: parseInt(this.modManager.elements.dedicatedPlayerCount.value),
            port: parseInt(this.modManager.elements.dedicatedPort.value),
            gameMode: this.modManager.elements.dedicatedGameMode.value || '',
            networkMode: 1,
            extratic: this.modManager.elements.extraticMode.checked,
            nolan: this.modManager.elements.nolanMode.checked,
            dup: parseInt(this.modManager.elements.dupFrames.value)
        };

        await this.saveMultiplayerDefaults(multiplayer);

        try {
            this.modManager.setLaunchButtonState(true);
            
            const result = await window.electronAPI.launchGZDoom({
                gzdoomPath: this.modManager.config.gzdoomPath,
                iwadPath: iwadPath,
                mods: this.modManager.multiplayerMods,
                config: this.modManager.config,
                multiplayer: multiplayer
            });

            if (result.success) {
                UIComponents.createNotification({
                    message: `Started host-only server for ${multiplayer.playerCount} players on port ${multiplayer.port}`,
                    type: 'success'
                });
                UIComponents.createNotification({
                    message: 'Minimize GZDoom and let it run in the background. Players can connect now.',
                    type: 'info',
                    duration: 7000
                });
                setTimeout(() => {
                    this.modManager.setLaunchButtonState(false);
                }, 2000);
            } else {
                this.modManager.setLaunchButtonState(false);
                UIComponents.createNotification({
                    message: `Failed to start dedicated server: ${result.error}`,
                    type: 'error'
                });
            }
        } catch (error) {
            this.modManager.setLaunchButtonState(false);
            UIComponents.createNotification({
                message: `Error starting dedicated server: ${error.message}`,
                type: 'error'
            });
        }
    }

    async saveMultiplayerDefaults(multiplayer) {
        const defaults = {
            playerCount: multiplayer.playerCount || parseInt(this.modManager.elements.playerCount.value),
            networkMode: multiplayer.networkMode !== undefined ? multiplayer.networkMode : parseInt(this.modManager.elements.networkMode.value),
            port: multiplayer.port || parseInt(this.modManager.elements.hostPort.value),
            extratic: multiplayer.extratic !== undefined ? multiplayer.extratic : this.modManager.elements.extraticMode.checked,
            nolan: multiplayer.nolan !== undefined ? multiplayer.nolan : this.modManager.elements.nolanMode.checked,
            dup: multiplayer.dup || parseInt(this.modManager.elements.dupFrames.value)
        };

        this.modManager.multiplayerDefaults = defaults;
        this.modManager.config.multiplayerDefaults = defaults;
        await window.electronAPI.saveMultiplayerConfig(defaults);
    }

    syncMultiplayerMods() {
        this.modManager.multiplayerMods = [...this.modManager.selectedMods];
        this.modManager.renderMultiplayerMods();
        UIComponents.createNotification({
            message: 'Synchronized mods with single player selection',
            type: 'success'
        });
    }

    async killAllGZDoom() {
        const result = await window.electronAPI.killAllGZDoom();
        
        if (result.success) {
            const message = result.killedCount > 0 
                ? `Killed ${result.killedCount} GZDoom process${result.killedCount > 1 ? 'es' : ''}`
                : 'No running GZDoom processes found';
            
            UIComponents.createNotification({
                message: message,
                type: result.killedCount > 0 ? 'success' : 'info'
            });
        } else {
            UIComponents.createNotification({
                message: `Failed to kill processes: ${result.error}`,
                type: 'error'
            });
        }
    }

    selectMultiplayerMode(mode) {
        this.modManager.currentMultiplayerMode = mode;
        
        const buttons = [this.modManager.elements.hostModeBtn, this.modManager.elements.joinModeBtn, this.modManager.elements.dedicatedModeBtn];
        const panels = [this.modManager.elements.hostGamePanel, this.modManager.elements.joinGamePanel, this.modManager.elements.dedicatedPanel];
        
        buttons.forEach(btn => {
            btn.classList.remove('bg-doom-red', 'border-doom-red', 'text-white');
            btn.classList.add('bg-doom-mediumgray', 'border-doom-border', 'text-doom-text');
        });
        
        panels.forEach(panel => panel.classList.add('hidden'));
        
        if (mode === 'host') {
            this.modManager.elements.hostModeBtn.classList.remove('bg-doom-mediumgray', 'border-doom-border', 'text-doom-text');
            this.modManager.elements.hostModeBtn.classList.add('bg-doom-red', 'border-doom-red', 'text-white');
            this.modManager.elements.hostGamePanel.classList.remove('hidden');
        } else if (mode === 'join') {
            this.modManager.elements.joinModeBtn.classList.remove('bg-doom-mediumgray', 'border-doom-border', 'text-doom-text');
            this.modManager.elements.joinModeBtn.classList.add('bg-doom-red', 'border-doom-red', 'text-white');
            this.modManager.elements.joinGamePanel.classList.remove('hidden');
        } else if (mode === 'dedicated') {
            this.modManager.elements.dedicatedModeBtn.classList.remove('bg-doom-mediumgray', 'border-doom-border', 'text-doom-text');
            this.modManager.elements.dedicatedModeBtn.classList.add('bg-doom-red', 'border-doom-red', 'text-white');
            this.modManager.elements.dedicatedPanel.classList.remove('hidden');
        }
    }

    async updateLocalIpDisplay() {
        try {
            const result = await window.electronAPI.getLocalIp();
            if (result.success && result.ip) {
                this.modManager.elements.hostIpDisplay.textContent = result.ip + ':' + this.modManager.elements.hostPort.value;
                this.modManager.elements.dedicatedIpDisplay.textContent = result.ip + ':' + this.modManager.elements.dedicatedPort.value;
            } else {
                this.modManager.elements.hostIpDisplay.textContent = 'Unable to detect IP';
                this.modManager.elements.dedicatedIpDisplay.textContent = 'Unable to detect IP';
            }
        } catch (error) {
            this.modManager.elements.hostIpDisplay.textContent = 'Unable to detect IP';
            this.modManager.elements.dedicatedIpDisplay.textContent = 'Unable to detect IP';
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MultiplayerUI };
} else {
    window.MultiplayerUI = MultiplayerUI;
}