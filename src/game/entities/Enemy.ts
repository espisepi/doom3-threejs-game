import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { BaseEntity } from './BaseEntity';
import { Player } from './Player';

/**
 * Enemy entity following Doom 3's enemy architecture
 * Handles AI behavior, combat, and enemy-specific logic
 */
export class Enemy extends BaseEntity {
    // Enemy stats
    private health: number = 50;
    private maxHealth: number = 50;
    private damage: number = 10;
    // private speed: number = 2.0;
    // private attackRange: number = 3.0;
    private attackCooldown: number = 0;
    private attackDelay: number = 1.0;
    
    // AI state
    private aiState: 'idle' | 'patrol' | 'chase' | 'attack' | 'dead' = 'idle';
    private target: Player | null = null;
    private patrolPoints: THREE.Vector3[] = [];
    private currentPatrolIndex: number = 0;
    private lastKnownPlayerPosition: THREE.Vector3 | null = null;
    
    // Enemy settings
    private settings = {
        detectionRange: 10.0,
        attackRange: 3.0,
        chaseRange: 15.0,
        patrolSpeed: 1.0,
        chaseSpeed: 3.0,
        attackSpeed: 0.0,
        rotationSpeed: 2.0,
        fieldOfView: Math.PI / 3, // 60 degrees
        hearingRange: 8.0
    };

    // Animation
    private animationTime: number = 0;
    private bobOffset: number = 0;

    constructor(id: string, data: any = {}) {
        super(id, data);
        
        // Initialize patrol points if provided
        if (data.patrolPoints) {
            this.patrolPoints = data.patrolPoints.map((p: any) => new THREE.Vector3(p.x, p.y, p.z));
        }
    }

    /**
     * Create enemy mesh
     */
    protected async createMesh(): Promise<void> {
        // Create a simple enemy model
        const geometry = new THREE.CapsuleGeometry(0.4, 1.6, 4, 8);
        const material = new THREE.MeshLambertMaterial({ 
            color: 0xff4444,
            transparent: true,
            opacity: 0.9
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.position);
        this.mesh.rotation.copy(this.rotation);
        this.mesh.castShadow = true;
    }

    /**
     * Create enemy physics body
     */
    protected async createPhysicsBody(): Promise<void> {
        if (!this.physics) return;
        
        // Create capsule physics body
        const shape = new CANNON.Cylinder(0.4, 0.4, 1.6, 8);
        this.physicsBody = new CANNON.Body({ mass: 1 });
        this.physicsBody.addShape(shape);
        this.physicsBody.position.set(this.position.x, this.position.y, this.position.z);
        
        // Set physics properties
        this.physicsBody.material = new CANNON.Material('enemy');
        this.physicsBody.fixedRotation = true;
        
        this.physics.addBody(this.id, this.physicsBody, this.mesh!);
    }

    /**
     * Setup enemy
     */
    protected setupEntity(): void {
        // Setup collision detection
        this.setOnCollision((other, event) => {
            this.handleCollision(other, event);
        });
        
        // Start patrolling if we have patrol points
        if (this.patrolPoints.length > 0) {
            this.aiState = 'patrol';
        }
    }

    /**
     * Update enemy
     */
    protected updateEntity(deltaTime: number): void {
        if (this.aiState === 'dead') return;
        
        // Update attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // Update AI
        this.updateAI(deltaTime);
        
        // Update animation
        this.updateAnimation(deltaTime);
    }

    /**
     * Update AI behavior
     */
    private updateAI(deltaTime: number): void {
        switch (this.aiState) {
            case 'idle':
                this.updateIdle(deltaTime);
                break;
            case 'patrol':
                this.updatePatrol(deltaTime);
                break;
            case 'chase':
                this.updateChase(deltaTime);
                break;
            case 'attack':
                this.updateAttack(deltaTime);
                break;
        }
    }

    /**
     * Update idle state
     */
    private updateIdle(_deltaTime: number): void {
        // Look for player
        if (this.canSeePlayer()) {
            this.aiState = 'chase';
            this.target = this.findPlayer();
        }
    }

    /**
     * Update patrol state
     */
    private updatePatrol(deltaTime: number): void {
        if (this.patrolPoints.length === 0) {
            this.aiState = 'idle';
            return;
        }
        
        // Check for player
        if (this.canSeePlayer()) {
            this.aiState = 'chase';
            this.target = this.findPlayer();
            return;
        }
        
        // Move to current patrol point
        const currentTarget = this.patrolPoints[this.currentPatrolIndex];
        const distance = this.position.distanceTo(currentTarget);
        
        if (distance < 0.5) {
            // Reached patrol point, move to next
            this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        } else {
            // Move towards patrol point
            this.moveTowards(currentTarget, this.settings.patrolSpeed, deltaTime);
        }
    }

    /**
     * Update chase state
     */
    private updateChase(deltaTime: number): void {
        if (!this.target) {
            this.aiState = 'idle';
            return;
        }
        
        const targetPos = this.target.getPosition();
        const distance = this.position.distanceTo(targetPos);
        
        // Check if player is still visible
        if (!this.canSeePlayer()) {
            // Check if we're close enough to last known position
            if (this.lastKnownPlayerPosition) {
                const lastKnownDistance = this.position.distanceTo(this.lastKnownPlayerPosition);
                if (lastKnownDistance < 1.0) {
                    // Lost player, go back to patrol/idle
                    this.aiState = this.patrolPoints.length > 0 ? 'patrol' : 'idle';
                    this.target = null;
                    this.lastKnownPlayerPosition = null;
                    return;
                }
            }
        } else {
            // Update last known position
            this.lastKnownPlayerPosition = targetPos.clone();
        }
        
        // Check if we're in attack range
        if (distance <= this.settings.attackRange) {
            this.aiState = 'attack';
            return;
        }
        
        // Check if player is too far away
        if (distance > this.settings.chaseRange) {
            this.aiState = this.patrolPoints.length > 0 ? 'patrol' : 'idle';
            this.target = null;
            this.lastKnownPlayerPosition = null;
            return;
        }
        
        // Move towards player
        this.moveTowards(targetPos, this.settings.chaseSpeed, deltaTime);
    }

    /**
     * Update attack state
     */
    private updateAttack(deltaTime: number): void {
        if (!this.target) {
            this.aiState = 'idle';
            return;
        }
        
        const targetPos = this.target.getPosition();
        const distance = this.position.distanceTo(targetPos);
        
        // Check if player is still in range
        if (distance > this.settings.attackRange) {
            this.aiState = 'chase';
            return;
        }
        
        // Face the player
        this.faceTarget(targetPos, deltaTime);
        
        // Attack if cooldown is ready
        if (this.attackCooldown <= 0) {
            this.attack();
            this.attackCooldown = this.attackDelay;
        }
    }

    /**
     * Move towards a target position
     */
    private moveTowards(target: THREE.Vector3, speed: number, deltaTime: number): void {
        if (!this.physicsBody) return;
        
        const direction = target.clone().sub(this.position).normalize();
        direction.y = 0; // Keep movement on horizontal plane
        
        const movement = direction.multiplyScalar(speed * deltaTime);
        
        this.physicsBody.velocity.x = movement.x;
        this.physicsBody.velocity.z = movement.z;
    }

    /**
     * Face a target position
     */
    private faceTarget(target: THREE.Vector3, deltaTime: number): void {
        const direction = target.clone().sub(this.position).normalize();
        const targetRotation = Math.atan2(direction.x, direction.z);
        
        // Smoothly rotate towards target
        const rotationDiff = targetRotation - this.rotation.y;
        const rotationStep = this.settings.rotationSpeed * deltaTime;
        
        if (Math.abs(rotationDiff) > rotationStep) {
            this.rotation.y += Math.sign(rotationDiff) * rotationStep;
        } else {
            this.rotation.y = targetRotation;
        }
        
        // Update mesh rotation
        if (this.mesh) {
            this.mesh.rotation.copy(this.rotation);
        }
    }

    /**
     * Check if enemy can see the player
     */
    private canSeePlayer(): boolean {
        const player = this.findPlayer();
        if (!player) return false;
        
        const playerPos = player.getPosition();
        const distance = this.position.distanceTo(playerPos);
        
        // Check distance
        if (distance > this.settings.detectionRange) return false;
        
        // Check field of view
        const direction = playerPos.clone().sub(this.position).normalize();
        const forward = new THREE.Vector3(0, 0, -1);
        forward.applyEuler(this.rotation);
        
        const angle = Math.acos(direction.dot(forward));
        if (angle > this.settings.fieldOfView / 2) return false;
        
        // TODO: Add line-of-sight check (raycast)
        
        return true;
    }

    /**
     * Find the player entity
     */
    private findPlayer(): Player | null {
        // This would typically be injected or found through the entity manager
        // For now, we'll return null and assume it's set externally
        return this.target;
    }

    /**
     * Set the player target
     */
    public setTarget(player: Player | null): void {
        this.target = player;
    }

    /**
     * Attack the target
     */
    private attack(): void {
        if (!this.target) return;
        
        // Deal damage to player
        this.target.takeDamage(this.damage);
        
        console.log(`Enemy ${this.id} attacked player for ${this.damage} damage`);
    }

    /**
     * Handle collision
     */
    private handleCollision(other: BaseEntity, _event: any): void {
        switch (other.getType()) {
            case 'player':
                // Handle collision with player
                break;
            case 'projectile':
                this.takeDamage(25); // Projectiles deal more damage
                break;
        }
    }

    /**
     * Take damage
     */
    public takeDamage(amount: number): void {
        this.health -= amount;
        
        if (this.health <= 0) {
            this.die();
        } else {
            // Become aggressive when damaged
            if (this.aiState === 'idle' || this.aiState === 'patrol') {
                this.aiState = 'chase';
            }
        }
    }

    /**
     * Die
     */
    private die(): void {
        this.aiState = 'dead';
        this.health = 0;
        this.setActive(false);
        
        console.log(`Enemy ${this.id} died`);
    }

    /**
     * Update animation
     */
    private updateAnimation(deltaTime: number): void {
        this.animationTime += deltaTime;
        
        // Simple bobbing animation
        this.bobOffset = Math.sin(this.animationTime * 4) * 0.1;
        
        if (this.mesh) {
            this.mesh.position.y = this.position.y + this.bobOffset;
        }
    }

    /**
     * Get enemy health
     */
    public getHealth(): number {
        return this.health;
    }

    /**
     * Get enemy max health
     */
    public getMaxHealth(): number {
        return this.maxHealth;
    }

    /**
     * Get AI state
     */
    public getAIState(): string {
        return this.aiState;
    }

    /**
     * Get enemy settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set enemy settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Get entity type
     */
    protected getEntityType(): string {
        return 'enemy';
    }
}
