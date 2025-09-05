import * as THREE from 'three';
import { BaseWeapon } from './BaseWeapon';

/**
 * Shotgun weapon following Doom 3's weapon architecture
 */
export class Shotgun extends BaseWeapon {
    constructor() {
        super('shotgun', 'Shotgun');
        
        // Set weapon properties
        this.damage = 25;
        this.range = 20;
        this.fireRate = 1.0;
        this.ammoPerShot = 1;
        this.maxAmmo = 20;
        this.currentAmmo = 20;
        this.reloadTime = 2.0;
    }

    /**
     * Create shotgun mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple shotgun model
        const geometry = new THREE.BoxGeometry(0.4, 0.15, 1.5);
        const material = new THREE.MeshLambertMaterial({ color: 0x333333 });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(0.6, -0.3, -1.8);
        this.mesh.visible = false;
    }

    /**
     * Perform fire
     */
    protected performFire(): void {
        console.log('Shotgun fired!');
        // TODO: Implement spread shot and muzzle flash
    }

    /**
     * Update weapon
     */
    protected updateWeapon(_deltaTime: number): void {
        // Update weapon-specific logic
    }
}
