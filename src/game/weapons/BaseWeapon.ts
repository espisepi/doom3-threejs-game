import * as THREE from 'three';
import { EventSystem } from '@engine/systems/EventSystem';

/**
 * Base weapon class following Doom 3's weapon architecture
 * All weapons inherit from this class
 */
export abstract class BaseWeapon {
    protected id: string;
    protected name: string;
    protected mesh: THREE.Object3D | null = null;
    protected visible: boolean = false;
    
    // Weapon properties
    protected damage: number = 10;
    protected range: number = 100;
    protected fireRate: number = 1.0; // Shots per second
    protected ammoPerShot: number = 1;
    protected maxAmmo: number = 30;
    protected currentAmmo: number = 30;
    protected reloadTime: number = 2.0;
    
    // Weapon state
    protected isReloading: boolean = false;
    protected lastFireTime: number = 0;
    protected canFire: boolean = true;
    
    // Weapon systems
    protected eventSystem: EventSystem;
    
    // Weapon settings
    protected settings = {
        muzzleFlash: true,
        recoil: true,
        spread: 0.0,
        penetration: false,
        explosive: false
    };

    constructor(id: string, name: string) {
        this.id = id;
        this.name = name;
        this.eventSystem = new EventSystem();
    }

    /**
     * Initialize the weapon
     */
    public async initialize(): Promise<void> {
        // Create weapon mesh
        await this.createMesh();
        
        // Setup weapon
        this.setupWeapon();
    }

    /**
     * Create weapon mesh
     */
    protected abstract createMesh(): Promise<void>;

    /**
     * Setup weapon after creation
     */
    protected setupWeapon(): void {
        // Override in derived classes
    }

    /**
     * Fire the weapon
     */
    public fire(): void {
        if (!this.canFire || this.isReloading) return;
        
        const currentTime = performance.now() / 1000; // Convert to seconds
        const timeSinceLastFire = currentTime - this.lastFireTime;
        
        if (timeSinceLastFire < 1.0 / this.fireRate) return;
        
        if (this.currentAmmo < this.ammoPerShot) {
            this.reload();
            return;
        }
        
        // Consume ammo
        this.currentAmmo -= this.ammoPerShot;
        
        // Fire weapon
        this.performFire();
        
        // Update last fire time
        this.lastFireTime = currentTime;
        
        // Emit fire event
        this.eventSystem.emit('weapon:fired', {
            weaponId: this.id,
            damage: this.damage,
            ammoRemaining: this.currentAmmo
        });
        
        // Check if empty
        if (this.currentAmmo <= 0) {
            this.reload();
        }
    }

    /**
     * Perform the actual firing logic
     */
    protected abstract performFire(): void;

    /**
     * Reload the weapon
     */
    public reload(): void {
        if (this.isReloading || this.currentAmmo >= this.maxAmmo) return;
        
        this.isReloading = true;
        this.canFire = false;
        
        // Emit reload start event
        this.eventSystem.emit('weapon:reload_start', { weaponId: this.id });
        
        // Perform reload
        setTimeout(() => {
            this.performReload();
        }, this.reloadTime * 1000);
    }

    /**
     * Perform the actual reload logic
     */
    protected performReload(): void {
        this.currentAmmo = this.maxAmmo;
        this.isReloading = false;
        this.canFire = true;
        
        // Emit reload complete event
        this.eventSystem.emit('weapon:reload_complete', { weaponId: this.id });
    }

    /**
     * Update the weapon
     */
    public update(deltaTime: number): void {
        // Update weapon-specific logic
        this.updateWeapon(deltaTime);
    }

    /**
     * Update weapon-specific logic
     */
    protected abstract updateWeapon(deltaTime: number): void;

    /**
     * Set weapon visibility
     */
    public setVisible(visible: boolean): void {
        this.visible = visible;
        
        if (this.mesh) {
            this.mesh.visible = visible;
        }
    }

    /**
     * Check if weapon is visible
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Get weapon mesh
     */
    public getMesh(): THREE.Object3D | null {
        return this.mesh;
    }

    /**
     * Get weapon ID
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Get weapon name
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Get weapon damage
     */
    public getDamage(): number {
        return this.damage;
    }

    /**
     * Get weapon range
     */
    public getRange(): number {
        return this.range;
    }

    /**
     * Get weapon fire rate
     */
    public getFireRate(): number {
        return this.fireRate;
    }

    /**
     * Get current ammo
     */
    public getCurrentAmmo(): number {
        return this.currentAmmo;
    }

    /**
     * Get max ammo
     */
    public getMaxAmmo(): number {
        return this.maxAmmo;
    }

    /**
     * Get ammo per shot
     */
    public getAmmoPerShot(): number {
        return this.ammoPerShot;
    }

    /**
     * Check if weapon is reloading
     */
    public isWeaponReloading(): boolean {
        return this.isReloading;
    }

    /**
     * Check if weapon can fire
     */
    public canWeaponFire(): boolean {
        return this.canFire && !this.isReloading;
    }

    /**
     * Get weapon settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set weapon settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Get weapon statistics
     */
    public getStats() {
        return {
            id: this.id,
            name: this.name,
            damage: this.damage,
            range: this.range,
            fireRate: this.fireRate,
            currentAmmo: this.currentAmmo,
            maxAmmo: this.maxAmmo,
            isReloading: this.isReloading,
            canFire: this.canFire
        };
    }

    /**
     * Cleanup weapon resources
     */
    public cleanup(): void {
        if (this.mesh) {
            this.mesh.clear();
        }
    }
}
