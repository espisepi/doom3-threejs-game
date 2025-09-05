import * as THREE from 'three';
import { BaseWeapon } from './BaseWeapon';

/**
 * Pistol weapon following Doom 3's weapon architecture
 */
export class Pistol extends BaseWeapon {
    constructor() {
        super('pistol', 'Pistol');
        
        // Set weapon properties
        this.damage = 15;
        this.range = 50;
        this.fireRate = 2.0;
        this.ammoPerShot = 1;
        this.maxAmmo = 50;
        this.currentAmmo = 50;
        this.reloadTime = 1.5;
    }

    /**
     * Create pistol mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple pistol model
        const geometry = new THREE.BoxGeometry(0.3, 0.1, 1.2);
        const material = new THREE.MeshLambertMaterial({ color: 0x444444 });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(0.5, -0.3, -1.5);
        this.mesh.visible = false;
    }

    /**
     * Perform fire
     */
    protected performFire(): void {
        console.log('Pistol fired!');
        // TODO: Implement projectile creation and muzzle flash
    }

    /**
     * Update weapon
     */
    protected updateWeapon(_deltaTime: number): void {
        // Update weapon-specific logic
    }
}
