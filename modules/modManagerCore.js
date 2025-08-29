class ModManagerCore {
    constructor() {
        this.availableMods = [];
        this.selectedMods = [];
        this.config = {};
        this.profiles = [];
        this.modMetadata = {};
        this.categories = [];
        this.batchMode = false;
        this.selectedForBatch = new Set();
        this.currentTab = 'singleplayer';
        this.multiplayerMods = [];
        this.serverHistory = [];
        this.multiplayerDefaults = {};
        this.currentMultiplayerMode = 'host';
        this.elements = {};
        this.multiplayerUI = null;
    }

    initializeElements() {
        this.elements = {
            gzdoomPath: document.getElementById('gzdoomPath'),
            iwadPath: document.getElementById('iwadPath'),
            iwadDirectory: document.getElementById('iwadDirectory'),
            iwadSelect: document.getElementById('iwadSelect'),
            modDirectory: document.getElementById('modDirectory'),
            saveDir: document.getElementById('saveDir'),
            configFile: document.getElementById('configFile'),
            showBuiltinLauncher: document.getElementById('showBuiltinLauncher'),
            nostartup: document.getElementById('nostartup'),
            availableMods: document.getElementById('availableMods'),
            selectedMods: document.getElementById('selectedMods'),
            profileSelect: document.getElementById('profileSelect'),
            newProfileName: document.getElementById('newProfileName'),
            searchMods: document.getElementById('searchMods'),
            filterType: document.getElementById('filterType'),
            categoryFilter: document.getElementById('categoryFilter'),
            settingsModal: document.getElementById('settingsModal'),
            modEditModal: document.getElementById('modEditModal'),
            categoryModal: document.getElementById('categoryModal'),
            batchEditModal: document.getElementById('batchEditModal'),
            
            singleplayerTab: document.getElementById('singleplayerTab'),
            multiplayerTab: document.getElementById('multiplayerTab'),
            singleplayerContent: document.getElementById('singleplayerContent'),
            multiplayerContent: document.getElementById('multiplayerContent'),
            multiplayerMods: document.getElementById('multiplayerMods'),
            
            hostModeBtn: document.getElementById('hostModeBtn'),
            joinModeBtn: document.getElementById('joinModeBtn'),
            dedicatedModeBtn: document.getElementById('dedicatedModeBtn'),
            
            hostGamePanel: document.getElementById('hostGamePanel'),
            joinGamePanel: document.getElementById('joinGamePanel'),
            dedicatedPanel: document.getElementById('dedicatedPanel'),
            
            playerCount: document.getElementById('playerCount'),
            networkMode: document.getElementById('networkMode'),
            hostPort: document.getElementById('hostPort'),
            gameMode: document.getElementById('gameMode'),
            hostIpDisplay: document.getElementById('hostIpDisplay'),
            
            serverAddress: document.getElementById('serverAddress'),
            joinPort: document.getElementById('joinPort'),
            recentServers: document.getElementById('recentServers'),
            
            dedicatedPlayerCount: document.getElementById('dedicatedPlayerCount'),
            dedicatedPort: document.getElementById('dedicatedPort'),
            dedicatedGameMode: document.getElementById('dedicatedGameMode'),
            dedicatedIpDisplay: document.getElementById('dedicatedIpDisplay'),
            
            extraticMode: document.getElementById('extraticMode'),
            nolanMode: document.getElementById('nolanMode'),
            dupFrames: document.getElementById('dupFrames')
        };
    }

    async loadConfiguration() {
        try {
            this.config = await window.electronAPI.loadConfig();
            this.categories = this.config.categories || [];
            this.serverHistory = this.config.serverHistory || [];
            this.multiplayerDefaults = this.config.multiplayerDefaults || {};
            this.updateUI();
            await this.loadModMetadata();
            if (this.multiplayerUI) {
                await this.multiplayerUI.loadMultiplayerData();
            }
            this.setupAutomaticModDetection();
            
            await this.updateMaximizeButton();
            
            if (this.config.modDirectory) {
                console.log('Auto-scanning mods on startup...');
                await this.scanMods(true);
            }
        } catch (error) {
            console.error('Error loading configuration:', error);
        }
    }

    setupAutomaticModDetection() {
        window.electronAPI.onModsChanged(async (event, mods) => {
            console.log('Mods changed detected, updating list...');
            this.availableMods = mods;
            await this.renderAvailableMods();
            this.showModChangeNotification('Mod list updated - changes detected in directory');
        });

        window.electronAPI.onModsPeriodicScan(async (event, mods) => {
            if (JSON.stringify(mods) !== JSON.stringify(this.availableMods)) {
                console.log('Periodic scan found changes, updating list...');
                this.availableMods = mods;
                await this.renderAvailableMods();
                this.showModChangeNotification('Mod list updated - periodic scan found changes');
            }
        });

        if (this.config.modDirectory) {
            window.electronAPI.setupModWatcher(this.config.modDirectory);
        }
    }

    showModChangeNotification(message) {
        UIComponents.createNotification({
            message: message,
            type: 'success',
            duration: 3000,
            position: 'top-right'
        });
    }

    async loadModMetadata() {
        this.modMetadata = this.config.modMetadata || {};
    }

    updateUI() {
        this.elements.gzdoomPath.value = this.config.gzdoomPath || '';
        this.elements.iwadPath.value = this.config.iwadPath || '';
        this.elements.iwadDirectory.value = this.config.iwadDirectory || '';
        this.elements.modDirectory.value = this.config.modDirectory || '';
        this.elements.saveDir.value = this.config.saveDir || '';
        this.elements.configFile.value = this.config.configFile || '';
        this.elements.showBuiltinLauncher.checked = this.config.showBuiltinLauncher !== false; // Default to true
        this.elements.nostartup.checked = this.config.nostartup === true; // Default to false
        
        this.updateProfileSelect();
        this.updateCategoryFilter();
        
        // Load IWADs if directory is configured
        if (this.config.iwadDirectory) {
            this.scanIwads();
        }
    }

    updateProfileSelect() {
        this.elements.profileSelect.innerHTML = '<option value="">Select Profile...</option>';
        
        if (this.config.modProfiles) {
            this.config.modProfiles.forEach((profile, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = profile.name;
                this.elements.profileSelect.appendChild(option);
            });
        }
    }

    updateCategoryFilter() {
        const filter = this.elements.categoryFilter;
        filter.innerHTML = '<option value="">All Categories</option>';
        
        this.categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            filter.appendChild(option);
        });
    }

    async saveConfig() {
        try {
            await window.electronAPI.saveConfig(this.config);
        } catch (error) {
            console.error('Error saving configuration:', error);
        }
    }

    showSuccessMessage(message) {
        UIComponents.createNotification({
            message: message,
            type: 'success',
            duration: 2000
        });
    }

    showErrorMessage(message) {
        UIComponents.createNotification({
            message: message,
            type: 'error',
            duration: 4000
        });
    }

    showInfoMessage(message) {
        UIComponents.createNotification({
            message: message,
            type: 'info',
            duration: 3000
        });
    }

    async updateMaximizeButton() {
        const maximizeBtn = document.getElementById('maximizeBtn');
        const isMaximized = await window.electronAPI.windowIsMaximized();
        
        if (isMaximized) {
            maximizeBtn.innerHTML = `
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1">
                    <rect x="2" y="2" width="6" height="6"/>
                    <rect x="0" y="0" width="6" height="6"/>
                </svg>
            `;
            maximizeBtn.title = 'Restore';
        } else {
            maximizeBtn.innerHTML = `
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1">
                    <rect x="1" y="1" width="8" height="8"/>
                </svg>
            `;
            maximizeBtn.title = 'Maximize';
        }
    }

    switchTab(tab) {
        this.currentTab = tab;
        
        if (tab === 'singleplayer') {
            this.elements.singleplayerTab.classList.add('bg-doom-lightgray', 'text-doom-red');
            this.elements.singleplayerTab.classList.remove('text-doom-textdim');
            this.elements.multiplayerTab.classList.remove('bg-doom-lightgray', 'text-doom-red');
            this.elements.multiplayerTab.classList.add('text-doom-textdim');
            
            this.elements.singleplayerContent.classList.remove('hidden');
            this.elements.multiplayerContent.classList.add('hidden');
        } else {
            this.elements.multiplayerTab.classList.add('bg-doom-lightgray', 'text-doom-red');
            this.elements.multiplayerTab.classList.remove('text-doom-textdim');
            this.elements.singleplayerTab.classList.remove('bg-doom-lightgray', 'text-doom-red');
            this.elements.singleplayerTab.classList.add('text-doom-textdim');
            
            this.elements.singleplayerContent.classList.add('hidden');
            this.elements.multiplayerContent.classList.remove('hidden');
            
            if (this.multiplayerMods.length === 0) {
                this.multiplayerMods = [...this.selectedMods];
                this.renderMultiplayerMods();
            }
        }
    }

    async renderMultiplayerMods() {
        if (this.multiplayerMods.length === 0) {
            this.elements.multiplayerMods.innerHTML = '<div class="text-center text-doom-textdim py-20 italic">No mods selected for multiplayer</div>';
            return;
        }

        // Create all mod items asynchronously
        const modItemPromises = this.multiplayerMods.map((mod, index) => this.createModItem(mod, true, index + 1, true));
        const modItems = await Promise.all(modItemPromises);

        this.elements.multiplayerMods.innerHTML = modItems.join('');
        
        this.bindMultiplayerModEvents();
    }

    bindMultiplayerModEvents() {
        this.elements.multiplayerMods.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        this.elements.multiplayerMods.addEventListener('drop', (e) => {
            e.preventDefault();
            const draggedId = e.dataTransfer.getData('text/plain');
            const dropTarget = e.target.closest('.mod-item');
            
            if (dropTarget && draggedId) {
                const draggedIndex = this.multiplayerMods.findIndex(mod => mod.name === draggedId);
                const targetIndex = this.multiplayerMods.findIndex(mod => mod.name === dropTarget.dataset.modName);
                
                if (draggedIndex !== -1 && targetIndex !== -1 && draggedIndex !== targetIndex) {
                    const draggedMod = this.multiplayerMods.splice(draggedIndex, 1)[0];
                    this.multiplayerMods.splice(targetIndex, 0, draggedMod);
                    this.renderMultiplayerMods();
                }
            }
        });

        this.elements.multiplayerMods.querySelectorAll('.remove-mod-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modName = e.target.closest('.mod-item').dataset.modName;
                this.multiplayerMods = this.multiplayerMods.filter(mod => mod.name !== modName);
                this.renderMultiplayerMods();
            });
        });
    }

    async scanIwads() {
        if (!this.config.iwadDirectory) return;
        
        try {
            const iwads = await window.electronAPI.scanIwads(this.config.iwadDirectory);
            this.populateIwadSelect(iwads);
        } catch (error) {
            console.error('Error scanning IWADs:', error);
            this.showErrorMessage('Error scanning IWAD directory: ' + error.message);
        }
    }

    populateIwadSelect(iwads) {
        this.elements.iwadSelect.innerHTML = '<option value="">Select an IWAD...</option>';
        
        iwads.forEach(iwad => {
            const option = document.createElement('option');
            option.value = iwad.path;
            option.textContent = iwad.displayName;
            option.dataset.fileName = iwad.name;
            if (iwad.isKnownIwad) {
                option.classList.add('known-iwad');
            }
            this.elements.iwadSelect.appendChild(option);
        });
        
        // Select the previously selected IWAD if it exists
        if (this.config.selectedIwad) {
            this.elements.iwadSelect.value = this.config.selectedIwad;
        }
    }

    async selectIwadDirectory() {
        const path = await window.electronAPI.selectModDirectory();
        if (path) {
            this.config.iwadDirectory = path;
            this.elements.iwadDirectory.value = path;
            await this.saveConfig();
            await this.scanIwads();
        }
    }

    async selectIwad() {
        const selectedPath = this.elements.iwadSelect.value;
        if (selectedPath) {
            this.config.selectedIwad = selectedPath;
            await this.saveConfig();
        }
    }

    getCurrentIwadPath() {
        // Priority: selected IWAD from directory > legacy IWAD path
        return this.config.selectedIwad || this.config.iwadPath || '';
    }

    setLaunchButtonState(launching) {
        const launchBtn = document.getElementById('launchBtn');
        const playIcon = launchBtn.querySelector('.ph-play');
        
        if (launching) {
            launchBtn.disabled = true;
            launchBtn.classList.add('launch-btn-launching');
            launchBtn.innerHTML = `
                <span class="rotating-skull">💀</span>
                Launching GZDoom...
            `;
        } else {
            launchBtn.disabled = false;
            launchBtn.classList.remove('launch-btn-launching');
            launchBtn.innerHTML = `
                <i class="ph-fill ph-play"></i>
                Launch GZDoom
            `;
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ModManagerCore };
} else {
    window.ModManagerCore = ModManagerCore;
}