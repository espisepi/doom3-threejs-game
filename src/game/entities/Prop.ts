import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { BaseEntity } from './BaseEntity';

/**
 * Prop entity following Doom 3's prop architecture
 * Handles static and dynamic props, decorations, and interactive objects
 */
export class Prop extends BaseEntity {
    // Prop properties
    private propType: string = 'static';
    private mass: number = 0;
    private isInteractive: boolean = false;
    private isDestructible: boolean = false;
    private health: number = 1;
    
    // Prop settings
    private settings = {
        friction: 0.8,
        restitution: 0.3,
        linearDamping: 0.1,
        angularDamping: 0.1
    };

    constructor(id: string, data: any = {}) {
        super(id, data);
        
        // Initialize prop properties from data
        this.propType = data.propType || 'static';
        this.mass = data.mass || 0;
        this.isInteractive = data.isInteractive || false;
        this.isDestructible = data.isDestructible || false;
        this.health = data.health || 1;
    }

    /**
     * Create prop mesh
     */
    protected async createMesh(): Promise<void> {
        // Create different mesh types based on prop type
        let geometry: THREE.BufferGeometry;
        let material: THREE.Material;
        
        switch (this.propType) {
            case 'box':
                geometry = new THREE.BoxGeometry(1, 1, 1);
                material = new THREE.MeshLambertMaterial({ color: 0x8B4513 }); // Brown
                break;
            case 'cylinder':
                geometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
                material = new THREE.MeshLambertMaterial({ color: 0x696969 }); // Gray
                break;
            case 'sphere':
                geometry = new THREE.SphereGeometry(0.5, 8, 6);
                material = new THREE.MeshLambertMaterial({ color: 0x2F4F4F }); // Dark slate gray
                break;
            case 'barrel':
                geometry = new THREE.CylinderGeometry(0.4, 0.4, 1.2, 8);
                material = new THREE.MeshLambertMaterial({ color: 0x8B0000 }); // Dark red
                break;
            case 'crate':
                geometry = new THREE.BoxGeometry(1.2, 1.2, 1.2);
                material = new THREE.MeshLambertMaterial({ color: 0x654321 }); // Dark brown
                break;
            default:
                geometry = new THREE.BoxGeometry(1, 1, 1);
                material = new THREE.MeshLambertMaterial({ color: 0x808080 }); // Gray
        }
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.copy(this.rotation);
        this.mesh.scale.copy(this.scale);
        
        // Set shadow properties
        if (this.mass > 0) {
            this.mesh.castShadow = true;
        }
        this.mesh.receiveShadow = true;
    }

    /**
     * Create prop physics body
     */
    protected async createPhysicsBody(): Promise<void> {
        if (!this.physics) return;
        
        let shape: CANNON.Shape;
        
        // Create physics shape based on prop type
        switch (this.propType) {
            case 'box':
                shape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
                break;
            case 'cylinder':
            case 'barrel':
                shape = new CANNON.Cylinder(0.5, 0.5, 1, 8);
                break;
            case 'sphere':
                shape = new CANNON.Sphere(0.5);
                break;
            case 'crate':
                shape = new CANNON.Box(new CANNON.Vec3(0.6, 0.6, 0.6));
                break;
            default:
                shape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
        }
        
        // Scale the shape
        if (this.scale.x !== 1 || this.scale.y !== 1 || this.scale.z !== 1) {
            // Apply scale to shape (simplified)
            const scaledShape = new CANNON.Box(new CANNON.Vec3(
                0.5 * this.scale.x,
                0.5 * this.scale.y,
                0.5 * this.scale.z
            ));
            shape = scaledShape;
        }
        
        this.physicsBody = new CANNON.Body({ mass: this.mass });
        this.physicsBody.addShape(shape);
        this.physicsBody.position.set(this.position.x, this.position.y, this.position.z);
        
        // Set physics properties
        this.physicsBody.material = new CANNON.Material('prop');
        this.physicsBody.material.friction = this.settings.friction;
        this.physicsBody.material.restitution = this.settings.restitution;
        this.physicsBody.linearDamping = this.settings.linearDamping;
        this.physicsBody.angularDamping = this.settings.angularDamping;
        
        this.physics.addBody(this.id, this.physicsBody, this.mesh!);
    }

    /**
     * Setup prop
     */
    protected setupEntity(): void {
        // Setup collision detection
        this.setOnCollision((other, event) => {
            this.handleCollision(other, event);
        });
    }

    /**
     * Update prop
     */
    protected updateEntity(deltaTime: number): void {
        // Props typically don't need much updating unless they're interactive
        if (this.isInteractive) {
            this.updateInteractive(deltaTime);
        }
    }

    /**
     * Update interactive prop
     */
    private updateInteractive(_deltaTime: number): void {
        // Override in derived classes for interactive behavior
    }

    /**
     * Handle collision
     */
    private handleCollision(other: BaseEntity, _event: any): void {
        switch (other.getType()) {
            case 'player':
                this.handlePlayerCollision(other);
                break;
            case 'projectile':
                this.handleProjectileCollision(other);
                break;
            case 'enemy':
                this.handleEnemyCollision(other);
                break;
        }
    }

    /**
     * Handle collision with player
     */
    private handlePlayerCollision(player: BaseEntity): void {
        if (this.isInteractive) {
            this.onPlayerInteract(player);
        }
    }

    /**
     * Handle collision with projectile
     */
    private handleProjectileCollision(_projectile: BaseEntity): void {
        if (this.isDestructible) {
            this.takeDamage(50); // Projectiles deal significant damage to destructible props
        }
    }

    /**
     * Handle collision with enemy
     */
    private handleEnemyCollision(enemy: BaseEntity): void {
        // Props can be pushed around by enemies
        if (this.mass > 0) {
            // Apply some force to the prop
            const direction = this.position.clone().sub(enemy.getPosition()).normalize();
            const force = direction.multiplyScalar(100);
            
            if (this.physicsBody) {
                this.physicsBody.applyForce(new CANNON.Vec3(force.x, force.y, force.z));
            }
        }
    }

    /**
     * Player interaction
     */
    private onPlayerInteract(_player: BaseEntity): void {
        console.log(`Player interacted with prop: ${this.id}`);
        // Override in derived classes for specific interactions
    }

    /**
     * Take damage
     */
    public takeDamage(amount: number): void {
        if (!this.isDestructible) return;
        
        this.health -= amount;
        
        if (this.health <= 0) {
            this.destroy();
        }
    }

    /**
     * Destroy the prop
     */
    private destroy(): void {
        console.log(`Prop ${this.id} destroyed`);
        this.setActive(false);
        
        // TODO: Add destruction effects (particles, sound, etc.)
    }

    /**
     * Apply force to the prop
     */
    public applyForce(force: THREE.Vector3, point?: THREE.Vector3): void {
        if (!this.physicsBody || this.mass === 0) return;
        
        const cannonForce = new CANNON.Vec3(force.x, force.y, force.z);
        
        if (point) {
            const cannonPoint = new CANNON.Vec3(point.x, point.y, point.z);
            this.physicsBody.applyForce(cannonForce, cannonPoint);
        } else {
            this.physicsBody.applyForce(cannonForce);
        }
    }

    /**
     * Apply impulse to the prop
     */
    public applyImpulse(impulse: THREE.Vector3, point?: THREE.Vector3): void {
        if (!this.physicsBody || this.mass === 0) return;
        
        const cannonImpulse = new CANNON.Vec3(impulse.x, impulse.y, impulse.z);
        
        if (point) {
            const cannonPoint = new CANNON.Vec3(point.x, point.y, point.z);
            this.physicsBody.applyImpulse(cannonImpulse, cannonPoint);
        } else {
            this.physicsBody.applyImpulse(cannonImpulse);
        }
    }

    /**
     * Set prop type
     */
    public setPropType(type: string): void {
        this.propType = type;
        // TODO: Recreate mesh and physics body with new type
    }

    /**
     * Set prop mass
     */
    public setMass(mass: number): void {
        this.mass = mass;
        if (this.physicsBody) {
            this.physicsBody.mass = mass;
        }
    }

    /**
     * Set interactive state
     */
    public setInteractive(interactive: boolean): void {
        this.isInteractive = interactive;
    }

    /**
     * Set destructible state
     */
    public setDestructible(destructible: boolean): void {
        this.isDestructible = destructible;
    }

    /**
     * Get prop type
     */
    public getPropType(): string {
        return this.propType;
    }

    /**
     * Get prop mass
     */
    public getMass(): number {
        return this.mass;
    }

    /**
     * Check if prop is interactive
     */
    public isPropInteractive(): boolean {
        return this.isInteractive;
    }

    /**
     * Check if prop is destructible
     */
    public isPropDestructible(): boolean {
        return this.isDestructible;
    }

    /**
     * Get prop health
     */
    public getHealth(): number {
        return this.health;
    }

    /**
     * Get prop settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set prop settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
        
        // Update physics properties
        if (this.physicsBody) {
            if (this.physicsBody.material) {
                this.physicsBody.material.friction = this.settings.friction;
                this.physicsBody.material.restitution = this.settings.restitution;
            }
            this.physicsBody.linearDamping = this.settings.linearDamping;
            this.physicsBody.angularDamping = this.settings.angularDamping;
        }
    }

    /**
     * Get entity type
     */
    protected getEntityType(): string {
        return 'prop';
    }
}
