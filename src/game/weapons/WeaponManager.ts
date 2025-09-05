// import * as THREE from 'three';
import { EventSystem } from '@engine/systems/EventSystem';
import { BaseWeapon } from './BaseWeapon';
import { Pistol } from './Pistol';
import { Shotgun } from './Shotgun';
import { Machinegun } from './Machinegun';
import { RocketLauncher } from './RocketLauncher';

/**
 * Weapon manager following Doom 3's weapon architecture
 * Handles weapon switching, firing, and weapon-specific logic
 */
export class WeaponManager {
    private weapons: Map<string, BaseWeapon> = new Map();
    private currentWeapon: string | null = null;
    private weaponOrder: string[] = [];
    private currentWeaponIndex: number = 0;
    
    // Weapon systems
    private eventSystem: EventSystem;
    
    // Weapon settings
    private settings = {
        autoSwitch: true,
        weaponSwitchTime: 0.3,
        reloadTime: 1.0
    };

    constructor() {
        this.eventSystem = new EventSystem();
        this.registerWeapons();
    }

    /**
     * Initialize the weapon manager
     */
    public async initialize(): Promise<void> {
        console.log('Initializing weapon manager...');
        
        // Initialize all weapons
        for (const weapon of this.weapons.values()) {
            await weapon.initialize();
        }
        
        // Set default weapon
        if (this.weaponOrder.length > 0) {
            this.switchToWeapon(this.weaponOrder[0]);
        }
        
        console.log('Weapon manager initialized');
    }

    /**
     * Register weapon types
     */
    private registerWeapons(): void {
        // Create weapon instances
        this.weapons.set('pistol', new Pistol());
        this.weapons.set('shotgun', new Shotgun());
        this.weapons.set('machinegun', new Machinegun());
        this.weapons.set('rocket_launcher', new RocketLauncher());
        
        // Set weapon order
        this.weaponOrder = ['pistol', 'shotgun', 'machinegun', 'rocket_launcher'];
    }

    /**
     * Switch to next weapon
     */
    public switchToNextWeapon(): void {
        if (this.weaponOrder.length === 0) return;
        
        this.currentWeaponIndex = (this.currentWeaponIndex + 1) % this.weaponOrder.length;
        const nextWeapon = this.weaponOrder[this.currentWeaponIndex];
        this.switchToWeapon(nextWeapon);
    }

    /**
     * Switch to previous weapon
     */
    public switchToPreviousWeapon(): void {
        if (this.weaponOrder.length === 0) return;
        
        this.currentWeaponIndex = (this.currentWeaponIndex - 1 + this.weaponOrder.length) % this.weaponOrder.length;
        const prevWeapon = this.weaponOrder[this.currentWeaponIndex];
        this.switchToWeapon(prevWeapon);
    }

    /**
     * Switch to specific weapon
     */
    public switchToWeapon(weaponId: string): void {
        const weapon = this.weapons.get(weaponId);
        if (!weapon) {
            console.error(`Weapon not found: ${weaponId}`);
            return;
        }
        
        // Hide current weapon
        if (this.currentWeapon) {
            const currentWeapon = this.weapons.get(this.currentWeapon);
            currentWeapon?.setVisible(false);
        }
        
        // Show new weapon
        this.currentWeapon = weaponId;
        weapon.setVisible(true);
        
        // Update weapon order index
        const index = this.weaponOrder.indexOf(weaponId);
        if (index !== -1) {
            this.currentWeaponIndex = index;
        }
        
        // Emit weapon switch event
        this.eventSystem.emit('weapon:switched', { weaponId, weapon });
        
        console.log(`Switched to weapon: ${weaponId}`);
    }

    /**
     * Fire current weapon
     */
    public fire(): void {
        if (!this.currentWeapon) return;
        
        const weapon = this.weapons.get(this.currentWeapon);
        if (weapon) {
            weapon.fire();
        }
    }

    /**
     * Reload current weapon
     */
    public reload(): void {
        if (!this.currentWeapon) return;
        
        const weapon = this.weapons.get(this.currentWeapon);
        if (weapon) {
            weapon.reload();
        }
    }

    /**
     * Update weapon manager
     */
    public update(deltaTime: number): void {
        // Update all weapons
        this.weapons.forEach(weapon => {
            weapon.update(deltaTime);
        });
    }

    /**
     * Get current weapon
     */
    public getCurrentWeapon(): BaseWeapon | null {
        if (!this.currentWeapon) return null;
        return this.weapons.get(this.currentWeapon) || null;
    }

    /**
     * Get weapon by ID
     */
    public getWeapon(weaponId: string): BaseWeapon | null {
        return this.weapons.get(weaponId) || null;
    }

    /**
     * Get all weapons
     */
    public getAllWeapons(): Map<string, BaseWeapon> {
        return new Map(this.weapons);
    }

    /**
     * Get weapon order
     */
    public getWeaponOrder(): string[] {
        return [...this.weaponOrder];
    }

    /**
     * Set weapon order
     */
    public setWeaponOrder(order: string[]): void {
        this.weaponOrder = [...order];
        this.currentWeaponIndex = 0;
    }

    /**
     * Get weapon manager settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set weapon manager settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.weapons.forEach(weapon => weapon.cleanup());
        this.weapons.clear();
        this.currentWeapon = null;
        this.weaponOrder = [];
    }
}
