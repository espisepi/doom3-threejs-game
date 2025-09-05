import * as THREE from 'three';
import { BaseWeapon } from './BaseWeapon';

/**
 * Rocket launcher weapon following Doom 3's weapon architecture
 */
export class RocketLauncher extends BaseWeapon {
    constructor() {
        super('rocket_launcher', 'Rocket Launcher');
        
        // Set weapon properties
        this.damage = 100;
        this.range = 200;
        this.fireRate = 0.5;
        this.ammoPerShot = 1;
        this.maxAmmo = 10;
        this.currentAmmo = 10;
        this.reloadTime = 4.0;
    }

    /**
     * Create rocket launcher mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple rocket launcher model
        const geometry = new THREE.BoxGeometry(0.6, 0.25, 2.0);
        const material = new THREE.MeshLambertMaterial({ color: 0x222222 });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(0.8, -0.3, -2.5);
        this.mesh.visible = false;
    }

    /**
     * Perform fire
     */
    protected performFire(): void {
        console.log('Rocket launcher fired!');
        // TODO: Implement rocket projectile and explosion
    }

    /**
     * Update weapon
     */
    protected updateWeapon(_deltaTime: number): void {
        // Update weapon-specific logic
    }
}
