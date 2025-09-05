/**
 * Menu system following Doom 3's menu architecture
 * Handles main menu, pause menu, settings, and other UI menus
 */
export class MenuSystem {
    private menus: Map<string, Menu> = new Map();
    private currentMenu: string | null = null;
    private menuStack: string[] = [];
    
    // Menu settings
    private settings = {
        animationDuration: 0.3,
        fadeInDuration: 0.2,
        fadeOutDuration: 0.2
    };

    constructor() {}

    /**
     * Initialize the menu system
     */
    public async initialize(): Promise<void> {
        console.log('Initializing menu system...');
        
        // Create default menus
        this.createDefaultMenus();
        
        console.log('Menu system initialized');
    }

    /**
     * Create default menus
     */
    private createDefaultMenus(): void {
        // Create main menu
        this.createMainMenu();
        
        // Create pause menu
        this.createPauseMenu();
        
        // Create settings menu
        this.createSettingsMenu();
        
        // Create game over menu
        this.createGameOverMenu();
    }

    /**
     * Create main menu
     */
    private createMainMenu(): void {
        const menu = new Menu('main', 'Main Menu');
        
        menu.addButton('New Game', () => {
            console.log('Starting new game...');
            this.hideMenu('main');
        });
        
        menu.addButton('Load Game', () => {
            console.log('Loading game...');
        });
        
        menu.addButton('Settings', () => {
            this.showMenu('settings');
        });
        
        menu.addButton('Quit', () => {
            console.log('Quitting game...');
            window.close();
        });
        
        this.menus.set('main', menu);
    }

    /**
     * Create pause menu
     */
    private createPauseMenu(): void {
        const menu = new Menu('pause', 'Paused');
        
        menu.addButton('Resume', () => {
            this.hideMenu('pause');
        });
        
        menu.addButton('Settings', () => {
            this.showMenu('settings');
        });
        
        menu.addButton('Main Menu', () => {
            this.hideMenu('pause');
            this.showMenu('main');
        });
        
        menu.addButton('Quit', () => {
            window.close();
        });
        
        this.menus.set('pause', menu);
    }

    /**
     * Create settings menu
     */
    private createSettingsMenu(): void {
        const menu = new Menu('settings', 'Settings');
        
        menu.addButton('Graphics', () => {
            console.log('Opening graphics settings...');
        });
        
        menu.addButton('Audio', () => {
            console.log('Opening audio settings...');
        });
        
        menu.addButton('Controls', () => {
            console.log('Opening controls settings...');
        });
        
        menu.addButton('Back', () => {
            this.goBack();
        });
        
        this.menus.set('settings', menu);
    }

    /**
     * Create game over menu
     */
    private createGameOverMenu(): void {
        const menu = new Menu('game_over', 'Game Over');
        
        menu.addButton('Restart', () => {
            console.log('Restarting game...');
            this.hideMenu('game_over');
        });
        
        menu.addButton('Main Menu', () => {
            this.hideMenu('game_over');
            this.showMenu('main');
        });
        
        menu.addButton('Quit', () => {
            window.close();
        });
        
        this.menus.set('game_over', menu);
    }

    /**
     * Show a menu
     */
    public showMenu(menuId: string): void {
        const menu = this.menus.get(menuId);
        if (!menu) {
            console.error(`Menu not found: ${menuId}`);
            return;
        }
        
        // Hide current menu if any
        if (this.currentMenu) {
            this.hideMenu(this.currentMenu);
        }
        
        // Add to menu stack
        this.menuStack.push(menuId);
        this.currentMenu = menuId;
        
        // Show menu
        menu.show();
        
        console.log(`Showing menu: ${menuId}`);
    }

    /**
     * Hide a menu
     */
    public hideMenu(menuId: string): void {
        const menu = this.menus.get(menuId);
        if (!menu) return;
        
        // Remove from menu stack
        const index = this.menuStack.indexOf(menuId);
        if (index !== -1) {
            this.menuStack.splice(index, 1);
        }
        
        // Update current menu
        if (this.currentMenu === menuId) {
            this.currentMenu = this.menuStack.length > 0 ? this.menuStack[this.menuStack.length - 1] : null;
        }
        
        // Hide menu
        menu.hide();
        
        console.log(`Hiding menu: ${menuId}`);
    }

    /**
     * Go back to previous menu
     */
    public goBack(): void {
        if (this.menuStack.length > 1) {
            const currentMenuId = this.menuStack.pop()!;
            this.hideMenu(currentMenuId);
            
            const previousMenuId = this.menuStack[this.menuStack.length - 1];
            this.showMenu(previousMenuId);
        } else {
            this.hideMenu(this.currentMenu!);
        }
    }

    /**
     * Update menu system
     */
    public update(deltaTime: number): void {
        // Update all menus
        this.menus.forEach(menu => {
            menu.update(deltaTime);
        });
    }

    /**
     * Get current menu
     */
    public getCurrentMenu(): string | null {
        return this.currentMenu;
    }

    /**
     * Get menu by ID
     */
    public getMenu(menuId: string): Menu | null {
        return this.menus.get(menuId) || null;
    }

    /**
     * Get all menus
     */
    public getAllMenus(): Map<string, Menu> {
        return new Map(this.menus);
    }

    /**
     * Get menu settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set menu settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.menus.forEach(menu => menu.cleanup());
        this.menus.clear();
        this.currentMenu = null;
        this.menuStack = [];
    }
}

/**
 * Menu class
 */
class Menu {
    private id: string;
    private title: string;
    private container: HTMLElement | null = null;
    private buttons: Map<string, HTMLElement> = new Map();
    private visible: boolean = false;
    private animationTime: number = 0;

    constructor(id: string, title: string) {
        this.id = id;
        this.title = title;
        this.createContainer();
    }

    /**
     * Create menu container
     */
    private createContainer(): void {
        this.container = document.createElement('div');
        this.container.id = `menu-${this.id}`;
        this.container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 2000;
            font-family: 'Courier New', monospace;
            color: #ff6b35;
        `;
        
        // Create menu content
        const menuContent = document.createElement('div');
        menuContent.style.cssText = `
            background: linear-gradient(45deg, #1a1a1a, #2d2d2d);
            border: 2px solid #ff6b35;
            border-radius: 10px;
            padding: 40px;
            text-align: center;
            min-width: 300px;
            box-shadow: 0 0 20px rgba(255, 107, 53, 0.5);
        `;
        
        // Create title
        const titleElement = document.createElement('h1');
        titleElement.textContent = this.title;
        titleElement.style.cssText = `
            margin: 0 0 30px 0;
            font-size: 24px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
        `;
        
        // Create button container
        const buttonContainer = document.createElement('div');
        buttonContainer.id = `menu-${this.id}-buttons`;
        buttonContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            gap: 15px;
        `;
        
        menuContent.appendChild(titleElement);
        menuContent.appendChild(buttonContainer);
        this.container.appendChild(menuContent);
        
        document.body.appendChild(this.container);
    }

    /**
     * Add button to menu
     */
    public addButton(text: string, onClick: () => void): void {
        if (!this.container) return;
        
        const buttonContainer = this.container.querySelector(`#menu-${this.id}-buttons`);
        if (!buttonContainer) return;
        
        const button = document.createElement('button');
        button.textContent = text;
        button.style.cssText = `
            padding: 15px 30px;
            font-size: 16px;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            color: #ff6b35;
            background: rgba(0, 0, 0, 0.5);
            border: 2px solid #ff6b35;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
        `;
        
        // Add hover effects
        button.addEventListener('mouseenter', () => {
            button.style.background = 'rgba(255, 107, 53, 0.2)';
            button.style.boxShadow = '0 0 10px rgba(255, 107, 53, 0.5)';
        });
        
        button.addEventListener('mouseleave', () => {
            button.style.background = 'rgba(0, 0, 0, 0.5)';
            button.style.boxShadow = 'none';
        });
        
        // Add click handler
        button.addEventListener('click', onClick);
        
        buttonContainer.appendChild(button);
        this.buttons.set(text, button);
    }

    /**
     * Show menu
     */
    public show(): void {
        if (!this.container) return;
        
        this.visible = true;
        this.container.style.display = 'flex';
        this.animationTime = 0;
        
        // Animate in
        this.animateIn();
    }

    /**
     * Hide menu
     */
    public hide(): void {
        if (!this.container) return;
        
        this.visible = false;
        this.animationTime = 0;
        
        // Animate out
        this.animateOut();
    }

    /**
     * Animate menu in
     */
    private animateIn(): void {
        if (!this.container) return;
        
        this.container.style.opacity = '0';
        this.container.style.transform = 'scale(0.8)';
        
        // Animate to visible state
        setTimeout(() => {
            if (this.container) {
                this.container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                this.container.style.opacity = '1';
                this.container.style.transform = 'scale(1)';
            }
        }, 10);
    }

    /**
     * Animate menu out
     */
    private animateOut(): void {
        if (!this.container) return;
        
        this.container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        this.container.style.opacity = '0';
        this.container.style.transform = 'scale(0.8)';
        
        // Hide after animation
        setTimeout(() => {
            if (this.container) {
                this.container.style.display = 'none';
            }
        }, 300);
    }

    /**
     * Update menu
     */
    public update(deltaTime: number): void {
        this.animationTime += deltaTime;
    }

    /**
     * Get menu ID
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Get menu title
     */
    public getTitle(): string {
        return this.title;
    }

    /**
     * Check if menu is visible
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        if (this.container) {
            this.container.remove();
        }
        this.buttons.clear();
    }
}
