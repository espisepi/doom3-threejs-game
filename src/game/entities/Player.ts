import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { BaseEntity } from './BaseEntity';
// import { PhysicsEngine } from '@engine/physics/PhysicsEngine';
import { InputManager } from '@engine/input/InputManager';
import { AudioEngine } from '@engine/audio/AudioEngine';

/**
 * Player entity following Doom 3's player architecture
 * Handles player movement, health, weapons, and interactions
 */
export class Player extends BaseEntity {
    // Player stats
    private health: number = 100;
    private maxHealth: number = 100;
    private armor: number = 0;
    private maxArmor: number = 100;
    private ammo: Map<string, number> = new Map();
    
    // Player movement
    // private velocity: THREE.Vector3 = new THREE.Vector3();
    private isGrounded: boolean = true;
    private jumpCooldown: number = 0;
    private sprintMultiplier: number = 1.5;
    private isSprinting: boolean = false;
    
    // Player systems
    private input: InputManager | null = null;
    private audio: AudioEngine | null = null;
    
    // Player settings
    private settings = {
        moveSpeed: 5.0,
        jumpHeight: 5.0,
        gravity: -9.82,
        friction: 0.8,
        airControl: 0.3,
        mouseSensitivity: 0.002,
        maxLookAngle: Math.PI / 2 - 0.1
    };

    // Player state
    private isAlive: boolean = true;
    private isInvulnerable: boolean = false;
    private invulnerabilityTime: number = 0;

    constructor(id: string, data: any = {}) {
        super(id, data);
        
        // Initialize ammo
        this.ammo.set('pistol', 50);
        this.ammo.set('shotgun', 20);
        this.ammo.set('machinegun', 200);
        this.ammo.set('rocket', 10);
    }

    /**
     * Create player mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple capsule for the player
        const geometry = new THREE.CapsuleGeometry(0.5, 1.8, 4, 8);
        const material = new THREE.MeshLambertMaterial({ 
            color: 0x4444ff,
            transparent: true,
            opacity: 0.8
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.copy(this.rotation);
        this.mesh.castShadow = true;
    }

    /**
     * Create player physics body
     */
    protected async createPhysicsBody(): Promise<void> {
        if (!this.physics) return;
        
        // Create capsule physics body
        const shape = new CANNON.Cylinder(0.5, 0.5, 1.8, 8);
        this.physicsBody = new CANNON.Body({ mass: 1 });
        this.physicsBody.addShape(shape);
        this.physicsBody.position.set(this.position.x, this.position.y, this.position.z);
        
        // Set physics properties
        this.physicsBody.material = new CANNON.Material('player');
        this.physicsBody.fixedRotation = true; // Prevent player from tipping over
        
        this.physics.addBody(this.id, this.physicsBody, this.mesh!);
    }

    /**
     * Setup player
     */
    protected setupEntity(): void {
        // Setup collision detection
        this.setOnCollision((other, event) => {
            this.handleCollision(other, event);
        });
    }

    /**
     * Update player
     */
    protected updateEntity(deltaTime: number): void {
        if (!this.isAlive) return;
        
        // Update input
        this.updateInput(deltaTime);
        
        // Update movement
        this.updateMovement(deltaTime);
        
        // Update invulnerability
        this.updateInvulnerability(deltaTime);
        
        // Update jump cooldown
        if (this.jumpCooldown > 0) {
            this.jumpCooldown -= deltaTime;
        }
    }

    /**
     * Update input handling
     */
    private updateInput(_deltaTime: number): void {
        if (!this.input) return;
        
        // Handle movement input
        // const moveInput = this.getMovementInput();
        
        // Handle mouse look
        const mouseDelta = this.input.getMouseDelta();
        this.handleMouseLook(mouseDelta.deltaX, mouseDelta.deltaY);
        
        // Handle jumping
        if (this.input.isKeyPressed('Space') && this.isGrounded && this.jumpCooldown <= 0) {
            this.jump();
        }
        
        // Handle sprinting
        this.isSprinting = this.input.isKeyPressed('ShiftLeft') || this.input.isKeyPressed('ShiftRight');
    }

    /**
     * Get movement input
     */
    private getMovementInput(): THREE.Vector3 {
        if (!this.input) return new THREE.Vector3();
        
        const movement = new THREE.Vector3();
        
        if (this.input.isKeyPressed('KeyW')) movement.z -= 1;
        if (this.input.isKeyPressed('KeyS')) movement.z += 1;
        if (this.input.isKeyPressed('KeyA')) movement.x -= 1;
        if (this.input.isKeyPressed('KeyD')) movement.x += 1;
        
        return movement.normalize();
    }

    /**
     * Handle mouse look
     */
    private handleMouseLook(deltaX: number, deltaY: number): void {
        // Rotate around Y axis (horizontal)
        this.rotation.y -= deltaX * this.settings.mouseSensitivity;
        
        // Rotate around X axis (vertical) with limits
        this.rotation.x -= deltaY * this.settings.mouseSensitivity;
        this.rotation.x = Math.max(-this.settings.maxLookAngle, Math.min(this.settings.maxLookAngle, this.rotation.x));
        
        // Update mesh rotation
        if (this.mesh) {
            this.mesh.rotation.copy(this.rotation);
        }
    }

    /**
     * Update movement
     */
    private updateMovement(_deltaTime: number): void {
        if (!this.physicsBody) return;
        
        const moveInput = this.getMovementInput();
        
        if (moveInput.length() > 0) {
            // Calculate movement direction relative to player rotation
            const forward = new THREE.Vector3(0, 0, -1);
            const right = new THREE.Vector3(1, 0, 0);
            
            forward.applyEuler(this.rotation);
            right.applyEuler(this.rotation);
            
            // Calculate movement vector
            const movement = new THREE.Vector3();
            movement.add(forward.multiplyScalar(-moveInput.z));
            movement.add(right.multiplyScalar(moveInput.x));
            movement.normalize();
            
            // Apply speed
            const speed = this.settings.moveSpeed * (this.isSprinting ? this.sprintMultiplier : 1);
            movement.multiplyScalar(speed);
            
            // Apply air control
            if (!this.isGrounded) {
                movement.multiplyScalar(this.settings.airControl);
            }
            
            // Set velocity
            this.physicsBody.velocity.x = movement.x;
            this.physicsBody.velocity.z = movement.z;
        } else {
            // Apply friction
            this.physicsBody.velocity.x *= this.settings.friction;
            this.physicsBody.velocity.z *= this.settings.friction;
        }
        
        // Update grounded state
        this.updateGroundedState();
    }

    /**
     * Update grounded state
     */
    private updateGroundedState(): void {
        if (!this.physicsBody) return;
        
        // Simple ground detection
        this.isGrounded = this.physicsBody.position.y <= 0.1;
    }

    /**
     * Jump
     */
    private jump(): void {
        if (!this.physicsBody || !this.isGrounded) return;
        
        this.physicsBody.velocity.y = this.settings.jumpHeight;
        this.isGrounded = false;
        this.jumpCooldown = 0.1; // Small cooldown to prevent spam
        
        // Play jump sound
        this.audio?.playSound('jump', 0.5);
    }

    /**
     * Handle collision
     */
    private handleCollision(other: BaseEntity, _event: any): void {
        // Handle different collision types
        switch (other.getType()) {
            case 'enemy':
                this.takeDamage(10);
                break;
            case 'pickup':
                this.handlePickup(other);
                break;
            case 'trigger':
                this.handleTrigger(other);
                break;
        }
    }

    /**
     * Handle pickup
     */
    private handlePickup(pickup: BaseEntity): void {
        // TODO: Implement pickup system
        console.log(`Player picked up: ${pickup.getId()}`);
    }

    /**
     * Handle trigger
     */
    private handleTrigger(trigger: BaseEntity): void {
        // TODO: Implement trigger system
        console.log(`Player triggered: ${trigger.getId()}`);
    }

    /**
     * Take damage
     */
    public takeDamage(amount: number): void {
        if (this.isInvulnerable || !this.isAlive) return;
        
        // Reduce armor first, then health
        if (this.armor > 0) {
            const armorDamage = Math.min(amount, this.armor);
            this.armor -= armorDamage;
            amount -= armorDamage;
        }
        
        this.health -= amount;
        
        // Check for death
        if (this.health <= 0) {
            this.die();
        } else {
            // Make invulnerable briefly
            this.isInvulnerable = true;
            this.invulnerabilityTime = 1.0; // 1 second invulnerability
            
            // Play damage sound
            this.audio?.playSound('damage', 0.7);
        }
    }

    /**
     * Heal player
     */
    public heal(amount: number): void {
        this.health = Math.min(this.maxHealth, this.health + amount);
        
        // Play heal sound
        this.audio?.playSound('heal', 0.5);
    }

    /**
     * Add armor
     */
    public addArmor(amount: number): void {
        this.armor = Math.min(this.maxArmor, this.armor + amount);
        
        // Play armor sound
        this.audio?.playSound('armor', 0.5);
    }

    /**
     * Add ammo
     */
    public addAmmo(type: string, amount: number): void {
        const current = this.ammo.get(type) || 0;
        this.ammo.set(type, current + amount);
        
        // Play ammo sound
        this.audio?.playSound('ammo', 0.3);
    }

    /**
     * Use ammo
     */
    public useAmmo(type: string, amount: number): boolean {
        const current = this.ammo.get(type) || 0;
        if (current >= amount) {
            this.ammo.set(type, current - amount);
            return true;
        }
        return false;
    }

    /**
     * Die
     */
    private die(): void {
        this.isAlive = false;
        this.health = 0;
        
        // Play death sound
        this.audio?.playSound('death', 1.0);
        
        // TODO: Trigger death sequence
        console.log('Player died');
    }

    /**
     * Respawn
     */
    public respawn(): void {
        this.isAlive = true;
        this.health = this.maxHealth;
        this.armor = 0;
        this.isInvulnerable = false;
        this.invulnerabilityTime = 0;
        
        // Reset position
        this.setPosition(new THREE.Vector3(0, 1, 0));
        this.setRotation(new THREE.Euler(0, 0, 0));
        
        console.log('Player respawned');
    }

    /**
     * Update invulnerability
     */
    private updateInvulnerability(deltaTime: number): void {
        if (this.isInvulnerable) {
            this.invulnerabilityTime -= deltaTime;
            if (this.invulnerabilityTime <= 0) {
                this.isInvulnerable = false;
            }
        }
    }

    /**
     * Set input manager
     */
    public setInputManager(input: InputManager): void {
        this.input = input;
    }

    /**
     * Set audio engine
     */
    public setAudioEngine(audio: AudioEngine): void {
        this.audio = audio;
    }

    /**
     * Get player health
     */
    public getHealth(): number {
        return this.health;
    }

    /**
     * Get player max health
     */
    public getMaxHealth(): number {
        return this.maxHealth;
    }

    /**
     * Get player armor
     */
    public getArmor(): number {
        return this.armor;
    }

    /**
     * Get player max armor
     */
    public getMaxArmor(): number {
        return this.maxArmor;
    }

    /**
     * Get ammo count
     */
    public getAmmo(type: string): number {
        return this.ammo.get(type) || 0;
    }

    /**
     * Check if player is alive
     */
    public isPlayerAlive(): boolean {
        return this.isAlive;
    }

    /**
     * Check if player is invulnerable
     */
    public isPlayerInvulnerable(): boolean {
        return this.isInvulnerable;
    }

    /**
     * Get player settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set player settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Get entity type
     */
    protected getEntityType(): string {
        return 'player';
    }
}
