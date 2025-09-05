import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PhysicsEngine } from '@engine/physics/PhysicsEngine';

/**
 * Base entity class following Doom 3's entity architecture
 * All game entities inherit from this class
 */
export abstract class BaseEntity {
    protected id: string;
    protected type: string;
    protected mesh: THREE.Object3D | null = null;
    protected physicsBody: CANNON.Body | null = null;
    protected active: boolean = true;
    protected visible: boolean = true;
    
    // Entity properties
    protected position: THREE.Vector3 = new THREE.Vector3();
    protected rotation: THREE.Euler = new THREE.Euler();
    protected scale: THREE.Vector3 = new THREE.Vector3(1, 1, 1);
    
    // Entity data
    protected data: any = {};
    
    // Entity systems
    protected physics: PhysicsEngine | null = null;
    
    // Event callbacks
    protected onCollisionCallback?: (other: BaseEntity, event: any) => void;
    protected onTriggerCallback?: (other: BaseEntity) => void;

    constructor(id: string, data: any = {}) {
        this.id = id;
        this.data = data;
        this.type = this.getEntityType();
        
        // Initialize properties from data
        this.initializeFromData(data);
    }

    /**
     * Initialize the entity
     */
    public async initialize(): Promise<void> {
        // Create mesh
        await this.createMesh();
        
        // Create physics body
        await this.createPhysicsBody();
        
        // Setup entity
        this.setupEntity();
    }

    /**
     * Initialize entity properties from data
     */
    protected initializeFromData(data: any): void {
        if (data.position) {
            this.position.copy(data.position);
        }
        
        if (data.rotation) {
            this.rotation.copy(data.rotation);
        }
        
        if (data.scale) {
            this.scale.copy(data.scale);
        }
    }

    /**
     * Create the entity's 3D mesh
     */
    protected abstract createMesh(): Promise<void>;

    /**
     * Create the entity's physics body
     */
    protected abstract createPhysicsBody(): Promise<void>;

    /**
     * Setup entity after creation
     */
    protected setupEntity(): void {
        // Override in derived classes
    }

    /**
     * Update the entity
     */
    public update(deltaTime: number): void {
        if (!this.active) return;
        
        // Update entity logic
        this.updateEntity(deltaTime);
        
        // Sync physics with mesh
        this.syncPhysicsWithMesh();
    }

    /**
     * Update entity-specific logic
     */
    protected abstract updateEntity(deltaTime: number): void;

    /**
     * Sync physics body with mesh
     */
    protected syncPhysicsWithMesh(): void {
        if (this.physicsBody && this.mesh) {
            // Update mesh position from physics
            this.mesh.position.set(
                this.physicsBody.position.x,
                this.physicsBody.position.y,
                this.physicsBody.position.z
            );
            
            // Update mesh rotation from physics
            this.mesh.quaternion.set(
                this.physicsBody.quaternion.x,
                this.physicsBody.quaternion.y,
                this.physicsBody.quaternion.z,
                this.physicsBody.quaternion.w
            );
            
            // Update internal position/rotation
            this.position.copy(this.mesh.position);
            this.rotation.setFromQuaternion(this.mesh.quaternion);
        }
    }

    /**
     * Handle collision with another entity
     */
    public onCollision(other: BaseEntity, event: any): void {
        this.onCollisionCallback?.(other, event);
    }

    /**
     * Handle trigger with another entity
     */
    public onTrigger(other: BaseEntity): void {
        this.onTriggerCallback?.(other);
    }

    /**
     * Set entity position
     */
    public setPosition(position: THREE.Vector3): void {
        this.position.copy(position);
        
        if (this.mesh) {
            this.mesh.position.copy(position);
        }
        
        if (this.physicsBody) {
            this.physicsBody.position.set(position.x, position.y, position.z);
        }
    }

    /**
     * Get entity position
     */
    public getPosition(): THREE.Vector3 {
        return this.position.clone();
    }

    /**
     * Set entity rotation
     */
    public setRotation(rotation: THREE.Euler): void {
        this.rotation.copy(rotation);
        
        if (this.mesh) {
            this.mesh.rotation.copy(rotation);
        }
        
        if (this.physicsBody) {
            this.physicsBody.quaternion.setFromEuler(rotation.x, rotation.y, rotation.z);
        }
    }

    /**
     * Get entity rotation
     */
    public getRotation(): THREE.Euler {
        return this.rotation.clone();
    }

    /**
     * Set entity scale
     */
    public setScale(scale: THREE.Vector3): void {
        this.scale.copy(scale);
        
        if (this.mesh) {
            this.mesh.scale.copy(scale);
        }
    }

    /**
     * Get entity scale
     */
    public getScale(): THREE.Vector3 {
        return this.scale.clone();
    }

    /**
     * Set entity active state
     */
    public setActive(active: boolean): void {
        this.active = active;
        
        if (this.mesh) {
            this.mesh.visible = active && this.visible;
        }
    }

    /**
     * Check if entity is active
     */
    public isActive(): boolean {
        return this.active;
    }

    /**
     * Set entity visible state
     */
    public setVisible(visible: boolean): void {
        this.visible = visible;
        
        if (this.mesh) {
            this.mesh.visible = visible && this.active;
        }
    }

    /**
     * Check if entity is visible
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Get entity ID
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Get entity type
     */
    public getType(): string {
        return this.type;
    }

    /**
     * Get entity mesh
     */
    public getMesh(): THREE.Object3D | null {
        return this.mesh;
    }

    /**
     * Get entity physics body
     */
    public getPhysicsBody(): CANNON.Body | null {
        return this.physicsBody;
    }

    /**
     * Set physics engine reference
     */
    public setPhysicsEngine(physics: PhysicsEngine): void {
        this.physics = physics;
    }

    /**
     * Set collision callback
     */
    public setOnCollision(callback: (other: BaseEntity, event: any) => void): void {
        this.onCollisionCallback = callback;
    }

    /**
     * Set trigger callback
     */
    public setOnTrigger(callback: (other: BaseEntity) => void): void {
        this.onTriggerCallback = callback;
    }

    /**
     * Get entity data
     */
    public getData(): any {
        return { ...this.data };
    }

    /**
     * Set entity data
     */
    public setData(data: any): void {
        this.data = { ...this.data, ...data };
    }

    /**
     * Get entity transform matrix
     */
    public getTransformMatrix(): THREE.Matrix4 {
        const matrix = new THREE.Matrix4();
        matrix.compose(this.position, new THREE.Quaternion().setFromEuler(this.rotation), this.scale);
        return matrix;
    }

    /**
     * Set entity transform matrix
     */
    public setTransformMatrix(matrix: THREE.Matrix4): void {
        const position = new THREE.Vector3();
        const quaternion = new THREE.Quaternion();
        const scale = new THREE.Vector3();
        
        matrix.decompose(position, quaternion, scale);
        
        this.setPosition(position);
        this.setRotation(new THREE.Euler().setFromQuaternion(quaternion));
        this.setScale(scale);
    }

    /**
     * Get entity bounds
     */
    public getBounds(): THREE.Box3 {
        if (this.mesh) {
            const box = new THREE.Box3().setFromObject(this.mesh);
            return box;
        }
        
        // Return default bounds if no mesh
        return new THREE.Box3().setFromCenterAndSize(this.position, new THREE.Vector3(1, 1, 1));
    }

    /**
     * Check if entity is in bounds
     */
    public isInBounds(bounds: THREE.Box3): boolean {
        return bounds.containsPoint(this.position);
    }

    /**
     * Get distance to another entity
     */
    public getDistanceTo(other: BaseEntity): number {
        return this.position.distanceTo(other.getPosition());
    }

    /**
     * Get direction to another entity
     */
    public getDirectionTo(other: BaseEntity): THREE.Vector3 {
        return other.getPosition().sub(this.position).normalize();
    }

    /**
     * Get entity type (override in derived classes)
     */
    protected abstract getEntityType(): string;

    /**
     * Cleanup entity resources
     */
    public cleanup(): void {
        if (this.mesh) {
            this.mesh.clear();
        }
        
        if (this.physicsBody && this.physics) {
            this.physics.removeBody(this.id);
        }
    }
}
