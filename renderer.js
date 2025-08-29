class ModManager extends ModManagerCore {
    constructor() {
        super();
        
        this.initializeElements();
        this.multiplayerUI = new MultiplayerUI(this);
        this.bindEvents();
        this.loadConfiguration();
    }


    bindEvents() {
        document.getElementById('selectGZDoomBtn').addEventListener('click', () => this.selectGZDoomPath());
        document.getElementById('selectIWADBtn').addEventListener('click', () => this.selectIWADPath());
        document.getElementById('selectIWADDirBtn').addEventListener('click', () => this.selectIwadDirectory());
        document.getElementById('iwadSelect').addEventListener('change', () => this.selectIwad());
        document.getElementById('selectModDirBtn').addEventListener('click', () => this.selectModDirectory());
        document.getElementById('selectSaveDirBtn').addEventListener('click', () => this.selectSaveDirectory());
        document.getElementById('selectConfigFileBtn').addEventListener('click', () => this.selectConfigFile());
        
        document.getElementById('scanModsBtn').addEventListener('click', () => this.scanMods(false));
        document.getElementById('launchBtn').addEventListener('click', () => this.launchGZDoom());
        
        document.getElementById('settingsBtn').addEventListener('click', () => this.showSettings());
        document.getElementById('closeModalBtn').addEventListener('click', () => this.hideSettings());
        document.getElementById('saveSettingsBtn').addEventListener('click', () => this.saveSettings());
        
        document.getElementById('saveProfileBtn').addEventListener('click', () => this.saveProfile());
        document.getElementById('loadProfileBtn').addEventListener('click', () => this.loadProfile());
        document.getElementById('deleteProfileBtn').addEventListener('click', () => this.deleteProfile());
        document.getElementById('clearSelectedBtn').addEventListener('click', () => this.clearSelected());
        
        // Category and mod editing events
        document.getElementById('manageCategoriesBtn').addEventListener('click', () => this.showCategoryManager());
        document.getElementById('batchEditBtn').addEventListener('click', () => this.toggleBatchMode());
        
        // Modal events
        this.bindModalEvents();
        
        // Filter events
        this.elements.searchMods.addEventListener('input', () => this.filterMods());
        this.elements.filterType.addEventListener('change', () => this.filterMods());
        this.elements.categoryFilter.addEventListener('change', () => this.filterMods());
        
        // Global click handler for modals
        window.addEventListener('click', (e) => {
            if (e.target === this.elements.settingsModal) this.hideSettings();
            if (e.target === this.elements.modEditModal) this.hideModEdit();
            if (e.target === this.elements.categoryModal) this.hideCategoryManager();
            if (e.target === this.elements.batchEditModal) this.hideBatchEdit();
        });

        // Rating slider
        document.getElementById('modRating').addEventListener('input', (e) => {
            document.getElementById('ratingValue').textContent = e.target.value;
        });

        // Window controls
        document.getElementById('minimizeBtn').addEventListener('click', () => {
            window.electronAPI.windowMinimize();
        });
        
        document.getElementById('maximizeBtn').addEventListener('click', async () => {
            window.electronAPI.windowMaximize();
            // Update maximize button icon if needed
            this.updateMaximizeButton();
        });
        
        document.getElementById('closeBtn').addEventListener('click', () => {
            window.electronAPI.windowClose();
        });

        // Multiplayer tab events
        this.elements.singleplayerTab.addEventListener('click', () => this.switchTab('singleplayer'));
        this.elements.multiplayerTab.addEventListener('click', () => this.switchTab('multiplayer'));
        
        // Multiplayer mode selection events
        this.elements.hostModeBtn.addEventListener('click', () => this.multiplayerUI.selectMultiplayerMode('host'));
        this.elements.joinModeBtn.addEventListener('click', () => this.multiplayerUI.selectMultiplayerMode('join'));
        this.elements.dedicatedModeBtn.addEventListener('click', () => this.multiplayerUI.selectMultiplayerMode('dedicated'));
        
        // Multiplayer functionality events
        document.getElementById('hostGameBtn').addEventListener('click', () => this.multiplayerUI.hostGame());
        document.getElementById('joinGameBtn').addEventListener('click', () => this.multiplayerUI.joinGame());
        document.getElementById('startDedicatedBtn').addEventListener('click', () => this.multiplayerUI.startDedicated());
        document.getElementById('syncModsBtn').addEventListener('click', () => this.multiplayerUI.syncMultiplayerMods());
        document.getElementById('killAllGZDoomBtn').addEventListener('click', () => this.multiplayerUI.killAllGZDoom());
        
        // Server selection event
        this.elements.recentServers.addEventListener('change', () => this.multiplayerUI.selectRecentServer());
        
        // Update IP display when ports change
        this.elements.hostPort.addEventListener('input', () => this.multiplayerUI.updateLocalIpDisplay());
        this.elements.dedicatedPort.addEventListener('input', () => this.multiplayerUI.updateLocalIpDisplay());

        // Drag and drop events
        this.setupDragAndDropZone();
    }

    bindModalEvents() {
        // Mod edit modal
        document.getElementById('closeModEditBtn').addEventListener('click', () => this.hideModEdit());
        document.getElementById('saveModBtn').addEventListener('click', () => this.saveModMetadata());
        document.getElementById('cancelModEditBtn').addEventListener('click', () => this.hideModEdit());
        
        // Image handling
        document.getElementById('selectModImageBtn').addEventListener('click', () => {
            document.getElementById('modImageInput').click();
        });
        
        document.getElementById('modImageInput').addEventListener('change', (e) => {
            this.handleImageSelection(e);
        });
        
        document.getElementById('removeModImageBtn').addEventListener('click', () => {
            this.removeModImage();
        });
        
        // Category modal
        document.getElementById('closeCategoryModalBtn').addEventListener('click', () => this.hideCategoryManager());
        document.getElementById('addCategoryBtn').addEventListener('click', () => this.addCustomCategory());
        
        // Batch edit modal
        document.getElementById('closeBatchEditBtn').addEventListener('click', () => this.hideBatchEdit());
        document.getElementById('applyBatchBtn').addEventListener('click', () => this.applyBatchEdit());
        document.getElementById('cancelBatchBtn').addEventListener('click', () => this.hideBatchEdit());
    }


    async selectGZDoomPath() {
        const path = await window.electronAPI.selectGZDoomPath();
        if (path) {
            this.config.gzdoomPath = path;
            this.elements.gzdoomPath.value = path;
            await this.saveConfig();
        }
    }

    async selectIWADPath() {
        const path = await window.electronAPI.selectGZDoomPath();
        if (path) {
            this.config.iwadPath = path;
            this.elements.iwadPath.value = path;
            await this.saveConfig();
        }
    }

    async selectModDirectory() {
        const path = await window.electronAPI.selectModDirectory();
        if (path) {
            this.config.modDirectory = path;
            this.elements.modDirectory.value = path;
            await this.saveConfig();
            await this.scanMods(false); // Manual directory selection
            // Set up automatic watching for the new directory
            await window.electronAPI.setupModWatcher(path);
        }
    }

    async selectSaveDirectory() {
        const path = await window.electronAPI.selectModDirectory();
        if (path) {
            this.config.saveDir = path;
            this.elements.saveDir.value = path;
        }
    }

    async selectConfigFile() {
        const path = await window.electronAPI.selectGZDoomPath();
        if (path) {
            this.config.configFile = path;
            this.elements.configFile.value = path;
        }
    }

    async scanMods(isStartup = false) {
        if (!this.config.modDirectory) {
            if (!isStartup) {
                alert('Please select a mod directory first.');
            }
            return;
        }

        try {
            console.log(`Scanning mods in: ${this.config.modDirectory}`);
            this.availableMods = await window.electronAPI.scanMods(this.config.modDirectory);
            await this.loadModMetadata();
            this.renderAvailableMods();
            
            if (isStartup && this.availableMods.length > 0) {
                console.log(`Found ${this.availableMods.length} mods on startup`);
            }
        } catch (error) {
            console.error('Error scanning mods:', error);
            if (!isStartup) {
                this.showErrorMessage('Error scanning mods: ' + error.message);
            }
        }
    }

    async renderAvailableMods() {
        const filtered = this.getFilteredMods();
        
        if (filtered.length === 0) {
            this.elements.availableMods.innerHTML = '<div class="text-center text-doom-textdim py-20 italic">No mods found</div>';
            return;
        }

        // Create all mod items asynchronously
        const modItemPromises = filtered.map(mod => this.createModItem(mod, false));
        const modItems = await Promise.all(modItemPromises);

        this.elements.availableMods.innerHTML = `<div class="${this.batchMode ? 'batch-mode' : ''}">${modItems.join('')}</div>`;
        
        this.bindModItemEvents();
    }

    async renderSelectedMods() {
        if (this.selectedMods.length === 0) {
            this.elements.selectedMods.innerHTML = '<div class="text-center text-doom-textdim py-20 italic">No mods selected</div>';
            return;
        }

        // Create all mod items asynchronously
        const modItemPromises = this.selectedMods.map((mod, index) => this.createModItem(mod, true, index + 1));
        const modItems = await Promise.all(modItemPromises);

        this.elements.selectedMods.innerHTML = modItems.join('');
        
        this.setupDragAndDrop();
        this.bindSelectedModEvents();
    }

    bindModItemEvents() {
        this.elements.availableMods.querySelectorAll('.mod-item').forEach(item => {
            const modName = item.dataset.modName;
            
            if (this.batchMode) {
                item.addEventListener('click', (e) => {
                    if (!e.target.closest('button')) {
                        this.toggleBatchSelection(modName, item);
                    }
                });
            } else {
                item.addEventListener('click', (e) => {
                    if (!e.target.closest('button')) {
                        this.addModToSelected(modName);
                    }
                });
            }
            
            const editBtn = item.querySelector('.mod-edit-btn');
            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.editMod(modName);
                });
            }
        });
    }

    bindSelectedModEvents() {
        this.elements.selectedMods.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.removeModFromSelected(btn.dataset.modName);
            });
        });
        
        this.elements.selectedMods.querySelectorAll('.mod-edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.editMod(btn.dataset.modName);
            });
        });
    }

    async createModItem(mod, isSelected, order = null, isMultiplayer = false) {
        const sizeKB = Math.round(mod.size / 1024);
        const date = new Date(mod.modified).toLocaleDateString();
        const metadata = this.modMetadata[mod.name] || {};
        const hasMetadata = Object.keys(metadata).length > 0 && (metadata.description || metadata.categories?.length || metadata.rating || metadata.title);
        
        // Use custom title if available, otherwise use filename
        const displayName = metadata.title || mod.name;
        
        const categoriesHtml = metadata.categories?.map(catId => {
            const category = this.categories.find(c => c.id === catId);
            return category ? `<span class="inline-block px-2 py-0.5 text-xs font-bold text-white rounded-full mr-1 mb-1" style="background-color: ${category.color}">${category.name}</span>` : '';
        }).join('') || '';
        
        const ratingHtml = metadata.rating > 0 ? `<div class="text-doom-yellow text-xs mt-1">${'★'.repeat(Math.floor(metadata.rating))} ${metadata.rating}</div>` : '';
        
        // Check for preview image
        let imageHtml = '';
        if (metadata.image) {
            try {
                const imagePath = await window.electronAPI.getImagePath(metadata.image);
                if (imagePath) {
                    imageHtml = `<div class="w-16 h-16 flex-shrink-0 mr-3 rounded overflow-hidden border border-doom-border">
                        <img src="file://${imagePath}" alt="Mod preview" class="w-full h-full object-cover">
                    </div>`;
                }
            } catch (error) {
                console.error('Error loading mod image:', error);
            }
        }
        
        const baseClasses = `mod-item bg-doom-mediumgray border border-doom-border rounded p-3 mb-2 cursor-pointer transition-all duration-200 flex justify-between items-start relative ${
            isSelected ? 'bg-green-900 border-green-600' : 'hover:bg-doom-lightgray hover:border-doom-red'
        } ${hasMetadata ? 'border-l-4 border-l-doom-green' : ''}`;
        
        return `
            <div class="${baseClasses}" 
                 data-mod-name="${mod.name}" 
                 draggable="${isSelected}">
                ${order ? `<div class="absolute -left-1 top-2 bg-doom-red text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">${order}</div>` : ''}
                <div class="flex flex-1 ${order ? 'ml-6' : ''}">
                    ${imageHtml}
                    <div class="flex-1">
                        <div class="font-semibold text-doom-text mb-1">${displayName}${metadata.title ? `<span class="text-xs text-doom-textdim ml-2">(${mod.name})</span>` : ''}</div>
                        <div class="text-xs text-doom-textdim mb-1">
                            <span class="font-medium">${mod.type.toUpperCase()}</span> • ${sizeKB} KB • ${date}
                            ${metadata.author ? ` • by <span class="text-doom-text">${metadata.author}</span>` : ''}
                            ${metadata.version ? ` • v${metadata.version}` : ''}
                        </div>
                        ${categoriesHtml ? `<div class="mb-1">${categoriesHtml}</div>` : ''}
                        ${ratingHtml}
                        ${metadata.description ? `<div class="text-xs text-doom-textdim mt-1 leading-relaxed">${metadata.description.substring(0, 100)}${metadata.description.length > 100 ? '...' : ''}</div>` : ''}
                    </div>
                </div>
                <div class="flex gap-1 flex-shrink-0">
                    ${!isMultiplayer ? `<button class="px-2 py-1 text-xs bg-doom-border hover:bg-gray-600 text-white rounded transition-colors mod-edit-btn" data-mod-name="${mod.name}">Edit</button>` : ''}
                    ${isSelected 
                        ? `<button class="px-2 py-1 text-xs bg-danger hover:bg-dangerhover text-white rounded transition-colors ${isMultiplayer ? 'remove-mod-btn' : 'remove-btn'}" data-mod-name="${mod.name}">Remove</button>`
                        : `<button class="px-2 py-1 text-xs bg-doom-blue hover:bg-doom-bluelight text-white rounded transition-colors add-btn" data-mod-name="${mod.name}">Add</button>`
                    }
                </div>
            </div>
        `;
    }

    getFilteredMods() {
        let filtered = [...this.availableMods];
        
        // Filter out already selected mods
        filtered = filtered.filter(mod => !this.selectedMods.find(selected => selected.name === mod.name));
        
        const searchTerm = this.elements.searchMods.value.toLowerCase();
        const typeFilter = this.elements.filterType.value;
        const categoryFilter = this.elements.categoryFilter.value;
        
        if (searchTerm) {
            filtered = filtered.filter(mod => {
                const metadata = this.modMetadata[mod.name] || {};
                return mod.name.toLowerCase().includes(searchTerm) ||
                       (metadata.title && metadata.title.toLowerCase().includes(searchTerm)) ||
                       (metadata.description && metadata.description.toLowerCase().includes(searchTerm)) ||
                       (metadata.author && metadata.author.toLowerCase().includes(searchTerm)) ||
                       (metadata.tags && metadata.tags.some(tag => tag.toLowerCase().includes(searchTerm)));
            });
        }
        
        if (typeFilter) {
            filtered = filtered.filter(mod => mod.type === typeFilter);
        }
        
        if (categoryFilter) {
            filtered = filtered.filter(mod => {
                const metadata = this.modMetadata[mod.name] || {};
                return metadata.categories && metadata.categories.includes(categoryFilter);
            });
        }
        
        return filtered;
    }

    async filterMods() {
        await this.renderAvailableMods();
    }

    async addModToSelected(modName) {
        const mod = this.availableMods.find(m => m.name === modName);
        if (mod && !this.selectedMods.find(m => m.name === modName)) {
            this.selectedMods.push(mod);
            await this.renderSelectedMods();
            await this.renderAvailableMods(); // Refresh available mods to hide the selected one
        }
    }

    async removeModFromSelected(modName) {
        this.selectedMods = this.selectedMods.filter(m => m.name !== modName);
        await this.renderSelectedMods();
        await this.renderAvailableMods(); // Refresh available mods to show the unselected one
    }

    async clearSelected() {
        this.selectedMods = [];
        await this.renderSelectedMods();
        await this.renderAvailableMods(); // Refresh available mods to show all unselected mods
    }

    setupDragAndDrop() {
        const modItems = this.elements.selectedMods.querySelectorAll('.mod-item');
        
        modItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.dataset.modName);
                item.style.opacity = '0.5';
            });
            
            item.addEventListener('dragend', (e) => {
                item.style.opacity = '1';
            });
            
            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                item.classList.add('drag-over');
            });
            
            item.addEventListener('dragleave', (e) => {
                item.classList.remove('drag-over');
            });
            
            item.addEventListener('drop', (e) => {
                e.preventDefault();
                item.classList.remove('drag-over');
                
                const draggedModName = e.dataTransfer.getData('text/plain');
                const targetModName = item.dataset.modName;
                
                this.reorderMods(draggedModName, targetModName);
            });
        });
    }

    async reorderMods(draggedModName, targetModName) {
        const draggedIndex = this.selectedMods.findIndex(m => m.name === draggedModName);
        const targetIndex = this.selectedMods.findIndex(m => m.name === targetModName);
        
        if (draggedIndex !== -1 && targetIndex !== -1) {
            const draggedMod = this.selectedMods.splice(draggedIndex, 1)[0];
            this.selectedMods.splice(targetIndex, 0, draggedMod);
            await this.renderSelectedMods();
        }
    }

    async editMod(modName) {
        try {
            const metadata = await window.electronAPI.getModMetadata(modName);
            this.showModEdit(modName, metadata);
        } catch (error) {
            console.error('Error loading mod metadata:', error);
        }
    }

    async showModEdit(modName, metadata) {
        document.getElementById('modEditTitle').textContent = `Edit: ${modName}`;
        document.getElementById('modTitle').value = metadata.title || '';
        document.getElementById('modDescription').value = metadata.description || '';
        document.getElementById('modAuthor').value = metadata.author || '';
        document.getElementById('modVersion').value = metadata.version || '';
        document.getElementById('modTags').value = metadata.tags?.join(', ') || '';
        document.getElementById('modRating').value = metadata.rating || 0;
        document.getElementById('ratingValue').textContent = metadata.rating || 0;
        document.getElementById('modNotes').value = metadata.notes || '';
        
        // Reset image state
        this.currentModImage = null;
        document.getElementById('modImagePreview').classList.add('hidden');
        document.getElementById('modImageInput').value = '';
        document.getElementById('modImageStatus').textContent = '';
        
        // Load existing image if available
        if (metadata.image) {
            try {
                const imagePath = await window.electronAPI.getImagePath(metadata.image);
                if (imagePath) {
                    this.showImagePreview(imagePath);
                    this.currentModImage = {
                        path: imagePath,
                        filename: metadata.image
                    };
                }
            } catch (error) {
                console.error('Error loading mod image:', error);
            }
        }
        
        this.populateCategoryCheckboxes('categoryCheckboxes', metadata.categories || []);
        
        UIComponents.showModal('modEditModal');
        this.elements.modEditModal.dataset.modName = modName;
    }

    hideModEdit() {
        UIComponents.hideModal('modEditModal');
        delete this.elements.modEditModal.dataset.modName;
    }

    populateCategoryCheckboxes(containerId, selectedCategories) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        this.categories.forEach(category => {
            const checkboxItem = document.createElement('div');
            checkboxItem.className = 'flex items-center gap-2 p-1 cursor-pointer rounded hover:bg-doom-mediumgray';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.id = `${containerId}_${category.id}`;
            checkbox.value = category.id;
            checkbox.checked = selectedCategories.includes(category.id);
            checkbox.className = 'rounded';
            
            const label = document.createElement('label');
            label.htmlFor = checkbox.id;
            label.textContent = category.name;
            label.className = 'cursor-pointer text-sm';
            label.style.color = category.color;
            
            checkboxItem.appendChild(checkbox);
            checkboxItem.appendChild(label);
            container.appendChild(checkboxItem);
        });
    }

    async handleImageSelection(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
            this.showErrorMessage('Please select a valid image file.');
            return;
        }
        
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            this.showErrorMessage('Image file size must be less than 5MB.');
            return;
        }
        
        try {
            document.getElementById('modImageStatus').textContent = 'Processing image...';
            
            // Convert file to array buffer
            const arrayBuffer = await file.arrayBuffer();
            const modName = this.elements.modEditModal.dataset.modName;
            
            // Save image via IPC
            const result = await window.electronAPI.saveModImage(arrayBuffer, file.name, modName);
            
            if (result.success) {
                // Update UI to show preview
                this.showImagePreview(result.imagePath);
                
                // Store the image path for saving with metadata
                this.currentModImage = {
                    path: result.imagePath,
                    filename: result.filename
                };
                
                document.getElementById('modImageStatus').textContent = 'Image selected';
            } else {
                this.showErrorMessage('Failed to save image: ' + result.error);
                document.getElementById('modImageStatus').textContent = '';
            }
        } catch (error) {
            console.error('Error handling image:', error);
            this.showErrorMessage('Error processing image: ' + error.message);
            document.getElementById('modImageStatus').textContent = '';
        }
    }
    
    showImagePreview(imagePath) {
        const previewContainer = document.getElementById('modImagePreview');
        const previewImg = document.getElementById('modPreviewImg');
        
        previewImg.src = `file://${imagePath}`;
        previewContainer.classList.remove('hidden');
    }
    
    async removeModImage() {
        try {
            if (this.currentModImage && this.currentModImage.path) {
                await window.electronAPI.removeModImage(this.currentModImage.path);
            }
            
            // Hide preview
            document.getElementById('modImagePreview').classList.add('hidden');
            document.getElementById('modImageInput').value = '';
            document.getElementById('modImageStatus').textContent = '';
            
            // Clear current image reference
            this.currentModImage = null;
            
        } catch (error) {
            console.error('Error removing image:', error);
            this.showErrorMessage('Error removing image: ' + error.message);
        }
    }

    async saveModMetadata() {
        const modName = this.elements.modEditModal.dataset.modName;
        if (!modName) return;
        
        const selectedCategories = Array.from(document.querySelectorAll('#categoryCheckboxes input:checked'))
            .map(input => input.value);
        
        const tags = document.getElementById('modTags').value
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);
        
        const metadata = {
            title: document.getElementById('modTitle').value.trim(),
            description: document.getElementById('modDescription').value,
            author: document.getElementById('modAuthor').value,
            version: document.getElementById('modVersion').value,
            categories: selectedCategories,
            tags: tags,
            rating: parseFloat(document.getElementById('modRating').value),
            notes: document.getElementById('modNotes').value,
            image: this.currentModImage ? this.currentModImage.filename : (this.modMetadata[modName]?.image || null)
        };
        
        try {
            await window.electronAPI.saveModMetadata(modName, metadata);
            this.modMetadata[modName] = metadata;
            this.hideModEdit();
            await this.renderAvailableMods();
            await this.renderSelectedMods();
            this.showSuccessMessage('Mod information saved successfully!');
        } catch (error) {
            console.error('Error saving mod metadata:', error);
            this.showErrorMessage('Error saving mod metadata: ' + error.message);
        }
    }

    showCategoryManager() {
        this.renderCategoryList();
        UIComponents.showModal('categoryModal');
    }

    hideCategoryManager() {
        UIComponents.hideModal('categoryModal');
    }

    renderCategoryList() {
        const container = document.getElementById('categoryList');
        container.innerHTML = '';
        
        this.categories.forEach(category => {
            const item = document.createElement('div');
            item.className = 'flex items-center justify-between p-2 bg-doom-darkgray border border-doom-border rounded mb-1';
            
            item.innerHTML = `
                <div class="flex items-center gap-3">
                    <div class="w-4 h-4 rounded-full border border-doom-border" style="background-color: ${category.color}"></div>
                    <span class="text-sm text-doom-text">${category.name}</span>
                </div>
                <button class="px-2 py-1 text-xs bg-danger hover:bg-dangerhover text-white rounded transition-colors" onclick="window.modManager.deleteCategory('${category.id}')">Delete</button>
            `;
            
            container.appendChild(item);
        });
    }

    async addCustomCategory() {
        const name = document.getElementById('newCategoryName').value.trim();
        const color = document.getElementById('newCategoryColor').value;
        
        if (!name) {
            alert('Please enter a category name.');
            return;
        }
        
        const id = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        
        const category = { id, name, color };
        
        try {
            const result = await window.electronAPI.addCustomCategory(category);
            if (result.success) {
                this.categories.push(category);
                this.config.categories = this.categories;
                await this.saveConfig();
                
                document.getElementById('newCategoryName').value = '';
                document.getElementById('newCategoryColor').value = '#ff6b35';
                
                this.renderCategoryList();
                this.updateCategoryFilter();
            } else {
                this.showErrorMessage(result.error);
            }
        } catch (error) {
            console.error('Error adding category:', error);
            this.showErrorMessage('Error adding category: ' + error.message);
        }
    }

    async deleteCategory(categoryId) {
        if (confirm('Delete this category? This will remove it from all mods.')) {
            this.categories = this.categories.filter(c => c.id !== categoryId);
            this.config.categories = this.categories;
            
            // Remove category from all mods
            Object.keys(this.modMetadata).forEach(modName => {
                if (this.modMetadata[modName].categories) {
                    this.modMetadata[modName].categories = this.modMetadata[modName].categories.filter(c => c !== categoryId);
                }
            });
            
            this.config.modMetadata = this.modMetadata;
            await this.saveConfig();
            
            this.renderCategoryList();
            this.updateCategoryFilter();
            await this.renderAvailableMods();
        }
    }

    async toggleBatchMode() {
        this.batchMode = !this.batchMode;
        this.selectedForBatch.clear();
        
        const btn = document.getElementById('batchEditBtn');
        
        if (this.batchMode) {
            btn.textContent = 'Exit Batch';
            btn.classList.remove('bg-doom-blue', 'hover:bg-doom-bluelight');
            btn.classList.add('bg-danger', 'hover:bg-dangerhover');
        } else {
            btn.textContent = 'Batch Edit';
            btn.classList.remove('bg-danger', 'hover:bg-dangerhover');
            btn.classList.add('bg-doom-blue', 'hover:bg-doom-bluelight');
        }
        
        await this.renderAvailableMods();
        
        if (this.batchMode && this.selectedForBatch.size > 0) {
            this.showBatchEdit();
        }
    }

    toggleBatchSelection(modName, element) {
        if (this.selectedForBatch.has(modName)) {
            this.selectedForBatch.delete(modName);
            element.classList.remove('border-2', 'border-doom-red', 'bg-red-900');
            element.classList.add('border', 'border-doom-border');
        } else {
            this.selectedForBatch.add(modName);
            element.classList.remove('border', 'border-doom-border');
            element.classList.add('border-2', 'border-doom-red', 'bg-red-900');
        }
        
        if (this.selectedForBatch.size > 0) {
            this.showBatchEdit();
        } else {
            this.hideBatchEdit();
        }
    }

    showBatchEdit() {
        this.populateCategoryCheckboxes('batchCategoryCheckboxes', []);
        this.renderSelectedModsList();
        UIComponents.showModal('batchEditModal');
    }

    hideBatchEdit() {
        UIComponents.hideModal('batchEditModal');
    }

    renderSelectedModsList() {
        const container = document.getElementById('selectedModsList');
        container.innerHTML = '';
        
        this.selectedForBatch.forEach(modName => {
            const item = document.createElement('div');
            item.className = 'p-1 bg-doom-mediumgray border border-doom-border rounded mb-1 text-xs text-doom-text';
            item.textContent = modName;
            container.appendChild(item);
        });
    }

    async applyBatchEdit() {
        const selectedCategories = Array.from(document.querySelectorAll('#batchCategoryCheckboxes input:checked'))
            .map(input => input.value);
        
        if (selectedCategories.length === 0) {
            alert('Please select at least one category to apply.');
            return;
        }
        
        try {
            for (const modName of this.selectedForBatch) {
                const existingMetadata = await window.electronAPI.getModMetadata(modName);
                const updatedCategories = [...new Set([...existingMetadata.categories || [], ...selectedCategories])];
                
                const metadata = {
                    ...existingMetadata,
                    categories: updatedCategories
                };
                
                await window.electronAPI.saveModMetadata(modName, metadata);
                this.modMetadata[modName] = metadata;
            }
            
            this.hideBatchEdit();
            await this.toggleBatchMode(); // Exit batch mode
            this.showSuccessMessage(`Applied categories to ${this.selectedForBatch.size} mods.`);
        } catch (error) {
            console.error('Error applying batch edit:', error);
            this.showErrorMessage('Error applying batch edit: ' + error.message);
        }
    }

    async launchGZDoom() {
        if (!this.config.gzdoomPath) {
            alert('Please select GZDoom executable path.');
            return;
        }

        const iwadPath = this.getCurrentIwadPath();
        if (!iwadPath) {
            alert('Please select an IWAD file from the directory or set a legacy IWAD path.');
            return;
        }

        const launchConfig = {
            gzdoomPath: this.config.gzdoomPath,
            iwadPath: iwadPath,
            mods: this.selectedMods,
            config: {
                saveDir: this.config.saveDir,
                configFile: this.config.configFile,
                showBuiltinLauncher: this.config.showBuiltinLauncher,
                nostartup: this.config.nostartup
            }
        };

        try {
            // Show launching state
            this.setLaunchButtonState(true);
            
            const result = await window.electronAPI.launchGZDoom(launchConfig);
            
            if (result.success) {
                console.log('GZDoom launched successfully');
                // Keep the launching state for a bit longer to show the skull
                setTimeout(() => {
                    this.setLaunchButtonState(false);
                }, 2000);
            } else {
                this.setLaunchButtonState(false);
                alert('Error launching GZDoom: ' + result.error);
            }
        } catch (error) {
            this.setLaunchButtonState(false);
            console.error('Error launching GZDoom:', error);
            alert('Error launching GZDoom: ' + error.message);
        }
    }

    showSettings() {
        UIComponents.showModal('settingsModal');
    }

    hideSettings() {
        UIComponents.hideModal('settingsModal');
    }

    async saveSettings() {
        this.config.saveDir = this.elements.saveDir.value;
        this.config.configFile = this.elements.configFile.value;
        this.config.showBuiltinLauncher = this.elements.showBuiltinLauncher.checked;
        this.config.nostartup = this.elements.nostartup.checked;
        
        await this.saveConfig();
        this.hideSettings();
        this.showSuccessMessage('Settings saved!');
    }

    async saveProfile() {
        const profileName = this.elements.newProfileName.value.trim();
        if (!profileName) {
            alert('Please enter a profile name.');
            return;
        }

        if (!this.config.modProfiles) {
            this.config.modProfiles = [];
        }

        const existingIndex = this.config.modProfiles.findIndex(p => p.name === profileName);
        const profile = {
            name: profileName,
            mods: [...this.selectedMods],
            multiplayerMods: [...this.multiplayerMods]
        };

        if (existingIndex !== -1) {
            this.config.modProfiles[existingIndex] = profile;
        } else {
            this.config.modProfiles.push(profile);
        }

        await this.saveConfig();
        this.updateProfileSelect();
        this.elements.newProfileName.value = '';
        this.showSuccessMessage('Profile saved!');
    }

    async loadProfile() {
        const selectedIndex = this.elements.profileSelect.value;
        if (selectedIndex === '') {
            alert('Please select a profile to load.');
            return;
        }

        const profile = this.config.modProfiles[selectedIndex];
        this.selectedMods = [...profile.mods];
        this.multiplayerMods = [...(profile.multiplayerMods || profile.mods)]; // Fall back to single-player mods for old profiles
        await this.renderSelectedMods();
        if (this.currentTab === 'multiplayer') {
            await this.renderMultiplayerMods();
        }
        this.showSuccessMessage(`Profile "${profile.name}" loaded!`);
    }

    async deleteProfile() {
        const selectedIndex = this.elements.profileSelect.value;
        if (selectedIndex === '') {
            alert('Please select a profile to delete.');
            return;
        }

        const profile = this.config.modProfiles[selectedIndex];
        if (confirm(`Delete profile "${profile.name}"?`)) {
            this.config.modProfiles.splice(selectedIndex, 1);
            await this.saveConfig();
            this.updateProfileSelect();
            this.showSuccessMessage('Profile deleted!');
        }
    }

    // Utility methods using the component system
    createModActionButton(text, variant, modName, action) {
        return UIComponents.createButton({
            text: text,
            variant: variant,
            size: 'xs',
            onClick: () => action(modName),
            classes: `${action}-btn`,
        });
    }







    // Drag and Drop functionality
    setupDragAndDropZone() {
        const dropZone = document.getElementById('availableMods');
        const dropOverlay = document.getElementById('dropOverlay');
        const dropContainer = dropZone.parentElement; // The container with relative positioning

        let dragCounter = 0; // Track drag enter/leave events

        // Prevent default drag behaviors on window
        window.addEventListener('dragover', this.preventDefaults.bind(this), false);
        window.addEventListener('drop', this.preventDefaults.bind(this), false);

        // Handle drag enter/leave on the entire container
        dropContainer.addEventListener('dragenter', (e) => {
            this.preventDefaults(e);
            dragCounter++;
            this.highlightDropZone(true);
        }, false);

        dropContainer.addEventListener('dragleave', (e) => {
            this.preventDefaults(e);
            dragCounter--;
            if (dragCounter === 0) {
                this.highlightDropZone(false);
            }
        }, false);

        dropContainer.addEventListener('dragover', (e) => {
            this.preventDefaults(e);
            e.dataTransfer.dropEffect = 'copy';
        }, false);

        // Handle dropped files
        dropContainer.addEventListener('drop', (e) => {
            this.preventDefaults(e);
            dragCounter = 0;
            this.highlightDropZone(false);
            this.handleFileDrop(e);
        }, false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlightDropZone(highlight) {
        const dropOverlay = document.getElementById('dropOverlay');
        if (highlight) {
            dropOverlay.classList.remove('hidden');
            dropOverlay.classList.add('flex');
        } else {
            dropOverlay.classList.add('hidden');
            dropOverlay.classList.remove('flex');
        }
    }

    async handleFileDrop(e) {
        this.preventDefaults(e);
        this.highlightDropZone(false);

        if (!this.config.modDirectory) {
            this.showErrorMessage('Please configure a mod directory first in Settings.');
            return;
        }

        const files = Array.from(e.dataTransfer.files);
        const validFiles = files.filter(file => this.isValidModFile(file));

        if (validFiles.length === 0) {
            this.showErrorMessage('Please drop valid mod files (PK3, WAD, or ZIP files).');
            return;
        }

        if (validFiles.length !== files.length) {
            this.showInfoMessage(`${files.length - validFiles.length} file(s) were skipped (not valid mod files).`);
        }

        try {
            this.showInfoMessage(`Copying ${validFiles.length} mod file(s)...`);
            
            const results = [];
            for (const file of validFiles) {
                try {
                    const result = await window.electronAPI.copyModFileFromBuffer(
                        await file.arrayBuffer(), 
                        file.name, 
                        this.config.modDirectory
                    );
                    results.push(result);
                } catch (error) {
                    results.push({ success: false, error: error.message });
                }
            }

            const successful = results.filter(r => r.success).length;
            const failed = results.filter(r => !r.success);

            if (successful > 0) {
                this.showSuccessMessage(`Successfully added ${successful} mod file(s)!`);
                // Refresh the mod list
                await this.scanMods(false);
            }

            if (failed.length > 0) {
                const errors = failed.map(f => f.error).join(', ');
                this.showErrorMessage(`Failed to copy ${failed.length} file(s): ${errors}`);
            }

        } catch (error) {
            console.error('Error handling file drop:', error);
            this.showErrorMessage('Error copying files: ' + error.message);
        }
    }

    isValidModFile(file) {
        const validExtensions = ['.wad', '.pk3', '.zip'];
        const fileName = file.name.toLowerCase();
        return validExtensions.some(ext => fileName.endsWith(ext));
    }
}

// Make ModManager available globally for certain functions
let modManager;

document.addEventListener('DOMContentLoaded', () => {
    modManager = new ModManager();
    window.modManager = modManager; // For category deletion callback
});