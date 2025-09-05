import * as THREE from 'three';
import { BaseWeapon } from './BaseWeapon';

/**
 * Machinegun weapon following Doom 3's weapon architecture
 */
export class Machinegun extends BaseWeapon {
    constructor() {
        super('machinegun', 'Machinegun');

        // Set weapon properties
        this.damage = 8;
        this.range = 80;
        this.fireRate = 10.0;
        this.ammoPerShot = 1;
        this.maxAmmo = 200;
        this.currentAmmo = 200;
        this.reloadTime = 3.0;
    }

    /**
     * Create machinegun mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple machinegun model
        const geometry = new THREE.BoxGeometry(0.5, 0.2, 1.8);
        const material = new THREE.MeshLambertMaterial({ color: 0x666666 });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(0.7, -0.3, -2.0);
        this.mesh.visible = false;
    }

    /**
     * Perform fire
     */
    protected performFire(): void {
        console.log('Machinegun fired!');
        // TODO: Implement rapid fire and muzzle flash
    }

    /**
     * Update weapon
     */
    protected updateWeapon(_deltaTime: number): void {
        // Update weapon-specific logic
    }
}
