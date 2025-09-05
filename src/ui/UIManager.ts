import { HUD } from './hud/HUD';
import { MenuSystem } from './menus/MenuSystem';
import { EventSystem } from '@engine/systems/EventSystem';

/**
 * UI manager following Doom 3's UI architecture
 * Handles HUD, menus, and user interface elements
 */
export class UIManager {
    private hud: HUD;
    private menuSystem: MenuSystem;
    private eventSystem: EventSystem;
    
    // UI state
    private isMenuOpen: boolean = false;
    private currentMenu: string | null = null;
    
    // UI settings
    private settings = {
        showHUD: true,
        showCrosshair: true,
        showFPS: false,
        showDebugInfo: false,
        uiScale: 1.0
    };

    constructor() {
        this.eventSystem = new EventSystem();
        this.hud = new HUD();
        this.menuSystem = new MenuSystem();
    }

    /**
     * Initialize the UI manager
     */
    public async initialize(): Promise<void> {
        console.log('Initializing UI manager...');
        
        // Initialize HUD
        await this.hud.initialize();
        
        // Initialize menu system
        await this.menuSystem.initialize();
        
        // Setup event listeners
        this.setupEventListeners();
        
        console.log('UI manager initialized');
    }

    /**
     * Setup event listeners
     */
    private setupEventListeners(): void {
        // Listen for game events
        this.eventSystem.on('game:pause', () => {
            this.showMenu('pause');
        });
        
        this.eventSystem.on('game:resume', () => {
            this.hideMenu();
        });
        
        this.eventSystem.on('player:health_changed', (data) => {
            this.hud.updateHealth(data.health, data.maxHealth);
        });
        
        this.eventSystem.on('player:armor_changed', (data) => {
            this.hud.updateArmor(data.armor, data.maxArmor);
        });
        
        this.eventSystem.on('weapon:switched', (data) => {
            this.hud.updateWeapon(data.weaponId, data.weapon);
        });
        
        this.eventSystem.on('weapon:ammo_changed', (data) => {
            this.hud.updateAmmo(data.current, data.max);
        });
    }

    /**
     * Update UI manager
     */
    public update(deltaTime: number): void {
        // Update HUD
        if (this.settings.showHUD) {
            this.hud.update(deltaTime);
        }
        
        // Update menu system
        this.menuSystem.update(deltaTime);
    }

    /**
     * Show a menu
     */
    public showMenu(menuId: string): void {
        this.currentMenu = menuId;
        this.isMenuOpen = true;
        this.menuSystem.showMenu(menuId);
        
        // Hide HUD when menu is open
        this.hud.setVisible(false);
    }

    /**
     * Hide current menu
     */
    public hideMenu(): void {
        if (this.currentMenu) {
            this.menuSystem.hideMenu(this.currentMenu);
            this.currentMenu = null;
        }
        
        this.isMenuOpen = false;
        
        // Show HUD when menu is closed
        this.hud.setVisible(true);
    }

    /**
     * Toggle menu
     */
    public toggleMenu(menuId: string): void {
        if (this.isMenuOpen && this.currentMenu === menuId) {
            this.hideMenu();
        } else {
            this.showMenu(menuId);
        }
    }

    /**
     * Check if menu is open
     */
    public isMenuOpen(): boolean {
        return this.isMenuOpen;
    }

    /**
     * Get current menu
     */
    public getCurrentMenu(): string | null {
        return this.currentMenu;
    }

    /**
     * Set HUD visibility
     */
    public setHUDVisible(visible: boolean): void {
        this.settings.showHUD = visible;
        this.hud.setVisible(visible);
    }

    /**
     * Set crosshair visibility
     */
    public setCrosshairVisible(visible: boolean): void {
        this.settings.showCrosshair = visible;
        this.hud.setCrosshairVisible(visible);
    }

    /**
     * Set FPS counter visibility
     */
    public setFPSVisible(visible: boolean): void {
        this.settings.showFPS = visible;
        this.hud.setFPSVisible(visible);
    }

    /**
     * Set debug info visibility
     */
    public setDebugInfoVisible(visible: boolean): void {
        this.settings.showDebugInfo = visible;
        this.hud.setDebugInfoVisible(visible);
    }

    /**
     * Update HUD with player data
     */
    public updatePlayerData(data: {
        health: number;
        maxHealth: number;
        armor: number;
        maxArmor: number;
        ammo: number;
        maxAmmo: number;
        weapon: string;
    }): void {
        this.hud.updateHealth(data.health, data.maxHealth);
        this.hud.updateArmor(data.armor, data.maxArmor);
        this.hud.updateAmmo(data.ammo, data.maxAmmo);
        this.hud.updateWeapon(data.weapon, null);
    }

    /**
     * Update HUD with game data
     */
    public updateGameData(data: {
        fps: number;
        level: string;
        time: number;
    }): void {
        this.hud.updateFPS(data.fps);
        this.hud.updateLevel(data.level);
        this.hud.updateTime(data.time);
    }

    /**
     * Show message
     */
    public showMessage(message: string, duration: number = 3.0): void {
        this.hud.showMessage(message, duration);
    }

    /**
     * Show damage indicator
     */
    public showDamageIndicator(direction: number, intensity: number): void {
        this.hud.showDamageIndicator(direction, intensity);
    }

    /**
     * Get HUD
     */
    public getHUD(): HUD {
        return this.hud;
    }

    /**
     * Get menu system
     */
    public getMenuSystem(): MenuSystem {
        return this.menuSystem;
    }

    /**
     * Get UI settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set UI settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
        
        // Apply settings
        this.hud.setVisible(this.settings.showHUD);
        this.hud.setCrosshairVisible(this.settings.showCrosshair);
        this.hud.setFPSVisible(this.settings.showFPS);
        this.hud.setDebugInfoVisible(this.settings.showDebugInfo);
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.hud.cleanup();
        this.menuSystem.cleanup();
    }
}
