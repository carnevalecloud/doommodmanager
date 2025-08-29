// UI Components Library for Doom Mod Manager
// Reusable components with consistent styling and behavior

class UIComponents {
    static buttonVariants = {
        primary: 'bg-stone-50 hover:bg-stone-100 text-stone-900',
        secondary: 'bg-doom-blue hover:bg-doom-bluelight text-white',
        tertiary: 'bg-doom-border hover:bg-gray-600 text-white',
        danger: 'bg-danger hover:bg-dangerhover text-white',
        ghost: 'bg-transparent hover:bg-doom-lightgray text-doom-text border border-doom-border'
    };

    static sizeVariants = {
        xs: 'px-2 py-1 text-xs',
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-4 py-2 text-sm',
        lg: 'px-6 py-3 text-base'
    };

    /**
     * Create a button element with consistent styling
     * @param {Object} options - Button configuration
     * @param {string} options.text - Button text
     * @param {string} options.variant - Button variant (primary, secondary, tertiary, danger, ghost)
     * @param {string} options.size - Button size (xs, sm, md, lg)
     * @param {string} options.id - Button ID
     * @param {Function} options.onClick - Click handler
     * @param {boolean} options.disabled - Disabled state
     * @param {string} options.classes - Additional CSS classes
     * @param {string} options.icon - Icon HTML (optional)
     * @returns {HTMLElement} Button element
     */
    static createButton(options = {}) {
        const {
            text = '',
            variant = 'primary',
            size = 'md',
            id = '',
            onClick = null,
            disabled = false,
            classes = '',
            icon = '',
            fullWidth = false
        } = options;

        const button = document.createElement('button');
        
        const variantClasses = this.buttonVariants[variant] || this.buttonVariants.primary;
        const sizeClasses = this.sizeVariants[size] || this.sizeVariants.md;
        const widthClass = fullWidth ? 'w-full' : '';
        
        button.className = `
            ${variantClasses} 
            ${sizeClasses} 
            ${widthClass}
            rounded font-medium transition-colors duration-200 
            disabled:opacity-50 disabled:cursor-not-allowed
            flex items-center justify-center gap-2
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        if (id) button.id = id;
        if (disabled) button.disabled = true;
        
        const content = icon ? `${icon}${text ? ` ${text}` : ''}` : text;
        button.innerHTML = content;
        
        if (onClick) {
            button.addEventListener('click', onClick);
        }

        return button;
    }

    /**
     * Create a form input with label and consistent styling
     * @param {Object} options - Input configuration
     * @returns {HTMLElement} Input container element
     */
    static createInput(options = {}) {
        const {
            type = 'text',
            label = '',
            id = '',
            placeholder = '',
            value = '',
            readonly = false,
            required = false,
            classes = '',
            containerClasses = ''
        } = options;

        const container = document.createElement('div');
        container.className = `${containerClasses}`;

        if (label) {
            const labelEl = document.createElement('label');
            labelEl.className = 'block text-sm font-medium text-doom-textdim mb-1';
            labelEl.textContent = label;
            if (id) labelEl.htmlFor = id;
            container.appendChild(labelEl);
        }

        const input = document.createElement('input');
        input.type = type;
        input.className = `
            w-full bg-doom-darkgray border border-doom-border rounded px-2 py-1.5 
            text-sm text-doom-text placeholder-doom-textdim
            focus:outline-none focus:ring-2 focus:ring-doom-red focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            ${readonly ? 'cursor-default' : ''}
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        if (id) input.id = id;
        if (placeholder) input.placeholder = placeholder;
        if (value) input.value = value;
        if (readonly) input.readOnly = true;
        if (required) input.required = true;

        container.appendChild(input);
        return container;
    }

    /**
     * Create a textarea with label and consistent styling
     * @param {Object} options - Textarea configuration
     * @returns {HTMLElement} Textarea container element
     */
    static createTextarea(options = {}) {
        const {
            label = '',
            id = '',
            placeholder = '',
            value = '',
            rows = 3,
            required = false,
            classes = '',
            containerClasses = ''
        } = options;

        const container = document.createElement('div');
        container.className = `${containerClasses}`;

        if (label) {
            const labelEl = document.createElement('label');
            labelEl.className = 'block text-sm font-medium text-doom-textdim mb-1';
            labelEl.textContent = label;
            if (id) labelEl.htmlFor = id;
            container.appendChild(labelEl);
        }

        const textarea = document.createElement('textarea');
        textarea.className = `
            w-full bg-doom-darkgray border border-doom-border rounded px-2 py-1.5 
            text-sm text-doom-text placeholder-doom-textdim resize-y
            focus:outline-none focus:ring-2 focus:ring-doom-red focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        if (id) textarea.id = id;
        if (placeholder) textarea.placeholder = placeholder;
        if (value) textarea.value = value;
        if (rows) textarea.rows = rows;
        if (required) textarea.required = true;

        container.appendChild(textarea);
        return container;
    }

    /**
     * Create a select dropdown with label and consistent styling
     * @param {Object} options - Select configuration
     * @returns {HTMLElement} Select container element
     */
    static createSelect(options = {}) {
        const {
            label = '',
            id = '',
            options: selectOptions = [],
            value = '',
            required = false,
            classes = '',
            containerClasses = ''
        } = options;

        const container = document.createElement('div');
        container.className = `${containerClasses}`;

        if (label) {
            const labelEl = document.createElement('label');
            labelEl.className = 'block text-sm font-medium text-doom-textdim mb-1';
            labelEl.textContent = label;
            if (id) labelEl.htmlFor = id;
            container.appendChild(labelEl);
        }

        const select = document.createElement('select');
        select.className = `
            w-full bg-doom-darkgray border border-doom-border rounded px-2 py-1.5 
            text-sm text-doom-text
            focus:outline-none focus:ring-2 focus:ring-doom-red focus:border-transparent
            disabled:opacity-50 disabled:cursor-not-allowed
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        if (id) select.id = id;
        if (required) select.required = true;

        selectOptions.forEach(option => {
            const optionEl = document.createElement('option');
            optionEl.value = option.value || option;
            optionEl.textContent = option.text || option;
            if (value === optionEl.value) optionEl.selected = true;
            select.appendChild(optionEl);
        });

        container.appendChild(select);
        return container;
    }

    /**
     * Create a form group with input and browse button
     * @param {Object} options - Path selector configuration
     * @returns {HTMLElement} Path selector container
     */
    static createPathSelector(options = {}) {
        const {
            label = '',
            id = '',
            placeholder = '',
            value = '',
            buttonText = 'Browse',
            onBrowse = null,
            containerClasses = ''
        } = options;

        const container = document.createElement('div');
        container.className = `${containerClasses}`;

        if (label) {
            const labelEl = document.createElement('label');
            labelEl.className = 'block text-sm font-medium text-doom-textdim mb-1';
            labelEl.textContent = label;
            if (id) labelEl.htmlFor = id;
            container.appendChild(labelEl);
        }

        const inputGroup = document.createElement('div');
        inputGroup.className = 'flex gap-1';

        const input = document.createElement('input');
        input.type = 'text';
        input.readOnly = true;
        input.className = 'flex-1 bg-doom-darkgray border border-doom-border rounded px-2 py-1.5 text-sm text-doom-text cursor-default';
        
        if (id) input.id = id;
        if (placeholder) input.placeholder = placeholder;
        if (value) input.value = value;

        const browseBtn = this.createButton({
            text: buttonText,
            variant: 'tertiary',
            size: 'sm',
            onClick: onBrowse
        });

        inputGroup.appendChild(input);
        inputGroup.appendChild(browseBtn);
        container.appendChild(inputGroup);

        return container;
    }

    /**
     * Create a modal container with consistent styling
     * @param {Object} options - Modal configuration
     * @returns {HTMLElement} Modal element
     */
    static createModal(options = {}) {
        const {
            id = '',
            title = '',
            content = '',
            size = 'md', // sm, md, lg, xl
            onClose = null,
            classes = ''
        } = options;

        const sizeClasses = {
            sm: 'w-[400px]',
            md: 'w-[500px]',
            lg: 'w-[700px]',
            xl: 'w-[900px]'
        };

        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-70 hidden items-center justify-center z-50';
        if (id) modal.id = id;

        const modalContent = document.createElement('div');
        modalContent.className = `
            bg-doom-mediumgray border border-doom-border rounded-lg 
            ${sizeClasses[size] || sizeClasses.md} 
            max-h-[90vh] overflow-y-auto
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        if (title) {
            const header = document.createElement('div');
            header.className = 'bg-doom-lightgray p-4 border-b border-doom-border flex items-center justify-between';
            
            const titleEl = document.createElement('h3');
            titleEl.className = 'text-doom-red font-medium';
            titleEl.textContent = title;
            
            const closeBtn = this.createButton({
                text: '×',
                variant: 'tertiary',
                size: 'xs',
                onClick: onClose || (() => this.hideModal(id))
            });
            
            header.appendChild(titleEl);
            header.appendChild(closeBtn);
            modalContent.appendChild(header);
        }

        if (content) {
            const body = document.createElement('div');
            body.className = 'p-5';
            if (typeof content === 'string') {
                body.innerHTML = content;
            } else {
                body.appendChild(content);
            }
            modalContent.appendChild(body);
        }

        modal.appendChild(modalContent);
        return modal;
    }

    /**
     * Create a card/section container with consistent styling
     * @param {Object} options - Card configuration
     * @returns {HTMLElement} Card element
     */
    static createCard(options = {}) {
        const {
            title = '',
            content = '',
            classes = '',
            headerClasses = '',
            bodyClasses = ''
        } = options;

        const card = document.createElement('div');
        card.className = `bg-doom-lightgray rounded-lg border border-doom-border ${classes}`;

        if (title) {
            const header = document.createElement('div');
            header.className = `bg-doom-mediumgray p-4 border-b border-doom-border rounded-t-lg ${headerClasses}`;
            
            const titleEl = document.createElement('h3');
            titleEl.className = 'text-doom-red text-base font-medium';
            titleEl.textContent = title;
            
            header.appendChild(titleEl);
            card.appendChild(header);
        }

        if (content) {
            const body = document.createElement('div');
            body.className = `p-4 ${bodyClasses}`;
            if (typeof content === 'string') {
                body.innerHTML = content;
            } else {
                body.appendChild(content);
            }
            card.appendChild(body);
        }

        return card;
    }

    /**
     * Show a modal
     * @param {string} modalId - Modal ID to show
     */
    static showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    }

    /**
     * Hide a modal
     * @param {string} modalId - Modal ID to hide
     */
    static hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    }

    /**
     * Create a notification/toast element
     * @param {Object} options - Notification configuration
     * @returns {HTMLElement} Notification element
     */
    static createNotification(options = {}) {
        const {
            message = '',
            type = 'info', // info, success, warning, error
            duration = 3000,
            position = 'top-right' // top-right, top-left, bottom-right, bottom-left
        } = options;

        const typeClasses = {
            info: 'bg-doom-blue',
            success: 'bg-doom-green',
            warning: 'bg-doom-yellow text-black',
            error: 'bg-danger'
        };

        const positionClasses = {
            'top-right': 'top-5 right-5',
            'top-left': 'top-5 left-5',
            'bottom-right': 'bottom-5 right-5',
            'bottom-left': 'bottom-5 left-5'
        };

        const notification = document.createElement('div');
        notification.className = `
            fixed ${positionClasses[position]} 
            ${typeClasses[type]} 
            text-white px-4 py-3 rounded shadow-lg z-50
            transition-opacity duration-300
        `.trim().replace(/\s+/g, ' ');
        
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto-remove after duration
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
        
        return notification;
    }

    /**
     * Create a loading spinner
     * @param {Object} options - Spinner configuration
     * @returns {HTMLElement} Spinner element
     */
    static createSpinner(options = {}) {
        const {
            size = 'md', // sm, md, lg
            classes = ''
        } = options;

        const sizeClasses = {
            sm: 'w-4 h-4',
            md: 'w-6 h-6',
            lg: 'w-8 h-8'
        };

        const spinner = document.createElement('div');
        spinner.className = `
            ${sizeClasses[size]} 
            border-2 border-doom-border border-t-doom-red 
            rounded-full animate-spin
            ${classes}
        `.trim().replace(/\s+/g, ' ');

        return spinner;
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIComponents;
} else {
    window.UIComponents = UIComponents;
}