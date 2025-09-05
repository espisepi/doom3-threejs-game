import * as THREE from 'three';
import { EventSystem } from '@engine/systems/EventSystem';
import { PhysicsEngine } from '@engine/physics/PhysicsEngine';
import { Renderer } from '@engine/renderer/Renderer';
import { BaseEntity } from './BaseEntity';
import { Player } from './Player';
import { Enemy } from './Enemy';
import { Prop } from './Prop';

/**
 * Entity manager following Doom 3's entity system architecture
 * Handles all game entities, their lifecycle, and interactions
 */
export class EntityManager {
    private entities: Map<string, BaseEntity> = new Map();
    private entityTypes: Map<string, typeof BaseEntity> = new Map();
    private player: Player | null = null;
    
    // Entity systems
    private eventSystem: EventSystem;
    private physics: PhysicsEngine;
    private renderer: Renderer;
    
    // Entity management
    // private nextEntityId: number = 0;
    private entitiesToRemove: Set<string> = new Set();
    private entitiesToAdd: BaseEntity[] = [];

    // Event callbacks
    public onEntityAdded?: (entity: BaseEntity) => void;
    public onEntityRemoved?: (entity: BaseEntity) => void;

    constructor() {
        this.eventSystem = new EventSystem();
        this.physics = new PhysicsEngine();
        this.renderer = new Renderer();
        this.registerEntityTypes();
    }

    /**
     * Initialize the entity manager
     */
    public async initialize(): Promise<void> {
        console.log('Initializing entity manager...');
        
        // Initialize physics engine
        await this.physics.initialize();
        
        // Initialize renderer
        await this.renderer.initialize();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Create default entities
        await this.createDefaultEntities();
        
        console.log('Entity manager initialized');
    }

    /**
     * Register entity types
     */
    private registerEntityTypes(): void {
        this.entityTypes.set('player', Player);
        this.entityTypes.set('enemy', Enemy);
        this.entityTypes.set('prop', Prop);
    }

    /**
     * Setup event listeners
     */
    private setupEventListeners(): void {
        // Listen for physics collisions
        this.physics.onCollision = (event) => {
            this.handleCollision(event);
        };
    }

    /**
     * Create default entities
     */
    private async createDefaultEntities(): Promise<void> {
        // Create player
        this.player = await this.createEntity('player', 'player', {
            position: new THREE.Vector3(0, 1, 0),
            rotation: new THREE.Euler(0, 0, 0)
        }) as Player;
        
        // Create some test enemies
        await this.createEntity('enemy', 'enemy_1', {
            position: new THREE.Vector3(5, 1, 0),
            rotation: new THREE.Euler(0, 0, 0)
        });
        
        // Create some props
        await this.createEntity('prop', 'prop_1', {
            position: new THREE.Vector3(2, 0.5, 2),
            rotation: new THREE.Euler(0, 0, 0)
        });
    }

    /**
     * Create an entity
     */
    public async createEntity(
        type: string, 
        id: string, 
        data: any = {}
    ): Promise<BaseEntity | null> {
        const EntityClass = this.entityTypes.get(type);
        if (!EntityClass) {
            console.error(`Unknown entity type: ${type}`);
            return null;
        }

        try {
            // Create entity instance - we need to handle this differently since BaseEntity is abstract
            let entity: BaseEntity;
            if (type === 'player') {
                entity = new Player(id, data);
            } else if (type === 'enemy') {
                entity = new Enemy(id, data);
            } else if (type === 'prop') {
                entity = new Prop(id, data);
            } else {
                throw new Error(`Unknown entity type: ${type}`);
            }
            await entity.initialize();
            
            this.entities.set(id, entity);
            this.onEntityAdded?.(entity);
            
            console.log(`Created entity: ${type} (${id})`);
            return entity;
            
        } catch (error) {
            console.error(`Failed to create entity ${type} (${id}):`, error);
            return null;
        }
    }

    /**
     * Remove an entity
     */
    public removeEntity(id: string): void {
        const entity = this.entities.get(id);
        if (entity) {
            entity.cleanup();
            this.entities.delete(id);
            this.onEntityRemoved?.(entity);
            console.log(`Removed entity: ${id}`);
        }
    }

    /**
     * Get an entity by ID
     */
    public getEntity(id: string): BaseEntity | null {
        return this.entities.get(id) || null;
    }

    /**
     * Get all entities
     */
    public getAllEntities(): Map<string, BaseEntity> {
        return new Map(this.entities);
    }

    /**
     * Get entities by type
     */
    public getEntitiesByType(type: string): BaseEntity[] {
        return Array.from(this.entities.values()).filter(entity => entity.getType() === type);
    }

    /**
     * Get player entity
     */
    public getPlayer(): Player | null {
        return this.player;
    }

    /**
     * Update all entities
     */
    public update(deltaTime: number): void {
        // Process entities to add
        this.entitiesToAdd.forEach(entity => {
            this.entities.set(entity.getId(), entity);
            this.onEntityAdded?.(entity);
        });
        this.entitiesToAdd = [];

        // Process entities to remove
        this.entitiesToRemove.forEach(id => {
            this.removeEntity(id);
        });
        this.entitiesToRemove.clear();

        // Update all entities
        this.entities.forEach(entity => {
            if (entity.isActive()) {
                entity.update(deltaTime);
            }
        });

        // Update physics
        this.physics.update(deltaTime);

        // Update renderer
        this.renderer.render();
    }

    /**
     * Handle collision events
     */
    private handleCollision(event: any): void {
        // Find entities involved in collision
        const entityA = this.findEntityByPhysicsBody(event.bodyA);
        const entityB = this.findEntityByPhysicsBody(event.bodyB);
        
        if (entityA && entityB) {
            // Notify entities of collision
            entityA.onCollision(entityB, event);
            entityB.onCollision(entityA, event);
            
            // Emit collision event
            this.eventSystem.emit('entity:collision', {
                entityA,
                entityB,
                event
            });
        }
    }

    /**
     * Find entity by physics body
     */
    private findEntityByPhysicsBody(body: any): BaseEntity | null {
        for (const entity of this.entities.values()) {
            if (entity.getPhysicsBody() === body) {
                return entity;
            }
        }
        return null;
    }

    /**
     * Queue entity for removal
     */
    public queueEntityRemoval(id: string): void {
        this.entitiesToRemove.add(id);
    }

    /**
     * Queue entity for addition
     */
    public queueEntityAddition(entity: BaseEntity): void {
        this.entitiesToAdd.push(entity);
    }

    /**
     * Get entity statistics
     */
    public getStats() {
        const stats = {
            total: this.entities.size,
            byType: {} as Record<string, number>,
            active: 0,
            inactive: 0
        };

        this.entities.forEach(entity => {
            const type = entity.getType();
            stats.byType[type] = (stats.byType[type] || 0) + 1;
            
            if (entity.isActive()) {
                stats.active++;
            } else {
                stats.inactive++;
            }
        });

        return stats;
    }

    /**
     * Get physics engine
     */
    public getPhysicsEngine(): PhysicsEngine {
        return this.physics;
    }

    /**
     * Get renderer
     */
    public getRenderer(): Renderer {
        return this.renderer;
    }

    /**
     * Get event system
     */
    public getEventSystem(): EventSystem {
        return this.eventSystem;
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.entities.forEach(entity => entity.cleanup());
        this.entities.clear();
        this.physics.cleanup();
        this.renderer.cleanup();
    }
}
