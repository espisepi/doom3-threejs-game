import * as THREE from 'three';
import * as CANNON from 'cannon-es';

/**
 * Physics engine following Doom 3's physics architecture
 * Handles collision detection, rigid body dynamics, and physics simulation
 */
export class PhysicsEngine {
    private world: CANNON.World;
    private bodies: Map<string, CANNON.Body> = new Map();
    private meshes: Map<string, THREE.Object3D> = new Map();
    
    // Physics settings
    private settings = {
        gravity: -9.82,
        timeStep: 1/60,
        iterations: 3,
        tolerance: 0.001,
        broadphase: 'NaiveBroadphase' as const,
        solver: 'GSSolver' as const
    };

    // Collision detection
    private collisionPairs: Set<string> = new Set();
    private contactMaterials: Map<string, CANNON.ContactMaterial> = new Map();

    // Event callbacks
    public onCollision?: (event: CollisionEvent) => void;
    public onTrigger?: (event: TriggerEvent) => void;

    constructor() {
        this.world = new CANNON.World();
        this.setupWorld();
    }

    /**
     * Initialize the physics engine
     */
    public async initialize(): Promise<void> {
        console.log('Initializing physics engine...');
        
        // Setup collision detection
        this.setupCollisionDetection();
        
        // Create default materials
        this.createDefaultMaterials();
        
        console.log('Physics engine initialized');
    }

    /**
     * Setup the physics world
     */
    private setupWorld(): void {
        // Set gravity
        this.world.gravity.set(0, this.settings.gravity, 0);
        
        // Set broadphase
        this.world.broadphase = new CANNON.NaiveBroadphase();
        
        // Set solver
        this.world.solver = new CANNON.GSSolver();
        // Note: iterations and tolerance are not available in cannon-es
        // this.world.solver.iterations = this.settings.iterations;
        // this.world.solver.tolerance = this.settings.tolerance;
        
        // Enable sleeping
        this.world.allowSleep = true;
    }

    /**
     * Setup collision detection
     */
    private setupCollisionDetection(): void {
        this.world.addEventListener('postStep', () => {
            this.handleCollisions();
        });
    }

    /**
     * Create default materials
     */
    private createDefaultMaterials(): void {
        // Default material
        const defaultMaterial = new CANNON.Material('default');
        
        // Ground material
        const groundMaterial = new CANNON.Material('ground');
        
        // Player material
        const playerMaterial = new CANNON.Material('player');
        
        // Create contact materials
        this.createContactMaterial(defaultMaterial, defaultMaterial, 0.4, 0.3);
        this.createContactMaterial(playerMaterial, groundMaterial, 0.8, 0.1);
        this.createContactMaterial(playerMaterial, defaultMaterial, 0.6, 0.2);
    }

    /**
     * Create a contact material
     */
    public createContactMaterial(
        materialA: CANNON.Material,
        materialB: CANNON.Material,
        friction: number,
        restitution: number
    ): CANNON.ContactMaterial {
        const contactMaterial = new CANNON.ContactMaterial(materialA, materialB, {
            friction: friction,
            restitution: restitution
        });
        
        this.world.addContactMaterial(contactMaterial);
        this.contactMaterials.set(`${materialA.id}-${materialB.id}`, contactMaterial);
        
        return contactMaterial;
    }

    /**
     * Add a rigid body
     */
    public addBody(
        id: string,
        body: CANNON.Body,
        mesh?: THREE.Object3D
    ): void {
        this.bodies.set(id, body);
        this.world.addBody(body);
        
        if (mesh) {
            this.meshes.set(id, mesh);
        }
    }

    /**
     * Remove a rigid body
     */
    public removeBody(id: string): void {
        const body = this.bodies.get(id);
        if (body) {
            this.world.removeBody(body);
            this.bodies.delete(id);
            this.meshes.delete(id);
        }
    }

    /**
     * Create a box body
     */
    public createBoxBody(
        id: string,
        size: THREE.Vector3,
        position: THREE.Vector3,
        mass: number = 0,
        material?: CANNON.Material
    ): CANNON.Body {
        const shape = new CANNON.Box(new CANNON.Vec3(size.x/2, size.y/2, size.z/2));
        const body = new CANNON.Body({ mass, material });
        
        body.addShape(shape);
        body.position.set(position.x, position.y, position.z);
        
        this.addBody(id, body);
        return body;
    }

    /**
     * Create a sphere body
     */
    public createSphereBody(
        id: string,
        radius: number,
        position: THREE.Vector3,
        mass: number = 0,
        material?: CANNON.Material
    ): CANNON.Body {
        const shape = new CANNON.Sphere(radius);
        const body = new CANNON.Body({ mass, material });
        
        body.addShape(shape);
        body.position.set(position.x, position.y, position.z);
        
        this.addBody(id, body);
        return body;
    }

    /**
     * Create a cylinder body
     */
    public createCylinderBody(
        id: string,
        radiusTop: number,
        radiusBottom: number,
        height: number,
        position: THREE.Vector3,
        mass: number = 0,
        material?: CANNON.Material
    ): CANNON.Body {
        const shape = new CANNON.Cylinder(radiusTop, radiusBottom, height, 8);
        const body = new CANNON.Body({ mass, material });
        
        body.addShape(shape);
        body.position.set(position.x, position.y, position.z);
        
        this.addBody(id, body);
        return body;
    }

    /**
     * Create a plane body
     */
    public createPlaneBody(
        id: string,
        position: THREE.Vector3,
        material?: CANNON.Material
    ): CANNON.Body {
        const shape = new CANNON.Plane();
        const body = new CANNON.Body({ mass: 0, material });
        
        body.addShape(shape);
        body.position.set(position.x, position.y, position.z);
        body.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        
        this.addBody(id, body);
        return body;
    }

    /**
     * Update physics simulation
     */
    public update(_deltaTime: number): void {
        // Step the physics world
        this.world.step(this.settings.timeStep);
        
        // Sync physics bodies with Three.js meshes
        this.syncBodiesWithMeshes();
    }

    /**
     * Sync physics bodies with Three.js meshes
     */
    private syncBodiesWithMeshes(): void {
        this.meshes.forEach((mesh, id) => {
            const body = this.bodies.get(id);
            if (body && mesh) {
                // Update mesh position
                mesh.position.set(
                    body.position.x,
                    body.position.y,
                    body.position.z
                );
                
                // Update mesh rotation
                mesh.quaternion.set(
                    body.quaternion.x,
                    body.quaternion.y,
                    body.quaternion.z,
                    body.quaternion.w
                );
            }
        });
    }

    /**
     * Handle collisions
     */
    private handleCollisions(): void {
        // Check for new collisions
        this.world.contacts.forEach(contact => {
            const bodyA = contact.bi;
            const bodyB = contact.bj;
            
            const pairKey = this.getBodyPairKey(bodyA, bodyB);
            
            if (!this.collisionPairs.has(pairKey)) {
                this.collisionPairs.add(pairKey);
                
                // Trigger collision event
                this.onCollision?.({
                    bodyA,
                    bodyB,
                    contact,
                    type: 'collision'
                });
            }
        });
        
        // Remove ended collisions
        const currentPairs = new Set<string>();
        this.world.contacts.forEach(contact => {
            const pairKey = this.getBodyPairKey(contact.bi, contact.bj);
            currentPairs.add(pairKey);
        });
        
        this.collisionPairs.forEach(pairKey => {
            if (!currentPairs.has(pairKey)) {
                this.collisionPairs.delete(pairKey);
                
                // Trigger collision end event
                this.onCollision?.({
                    bodyA: null,
                    bodyB: null,
                    contact: null,
                    type: 'collisionEnd'
                });
            }
        });
    }

    /**
     * Get body pair key for collision tracking
     */
    private getBodyPairKey(bodyA: CANNON.Body, bodyB: CANNON.Body): string {
        const idA = this.getBodyId(bodyA);
        const idB = this.getBodyId(bodyB);
        return idA < idB ? `${idA}-${idB}` : `${idB}-${idA}`;
    }

    /**
     * Get body ID from body
     */
    private getBodyId(body: CANNON.Body): string {
        for (const [id, b] of this.bodies) {
            if (b === body) return id;
        }
        return 'unknown';
    }

    /**
     * Apply force to a body
     */
    public applyForce(id: string, force: THREE.Vector3, point?: THREE.Vector3): void {
        const body = this.bodies.get(id);
        if (body) {
            const cannonForce = new CANNON.Vec3(force.x, force.y, force.z);
            
            if (point) {
                const cannonPoint = new CANNON.Vec3(point.x, point.y, point.z);
                body.applyForce(cannonForce, cannonPoint);
            } else {
                body.applyForce(cannonForce);
            }
        }
    }

    /**
     * Apply impulse to a body
     */
    public applyImpulse(id: string, impulse: THREE.Vector3, point?: THREE.Vector3): void {
        const body = this.bodies.get(id);
        if (body) {
            const cannonImpulse = new CANNON.Vec3(impulse.x, impulse.y, impulse.z);
            
            if (point) {
                const cannonPoint = new CANNON.Vec3(point.x, point.y, point.z);
                body.applyImpulse(cannonImpulse, cannonPoint);
            } else {
                body.applyImpulse(cannonImpulse);
            }
        }
    }

    /**
     * Set body velocity
     */
    public setVelocity(id: string, velocity: THREE.Vector3): void {
        const body = this.bodies.get(id);
        if (body) {
            body.velocity.set(velocity.x, velocity.y, velocity.z);
        }
    }

    /**
     * Get body velocity
     */
    public getVelocity(id: string): THREE.Vector3 | null {
        const body = this.bodies.get(id);
        if (body) {
            return new THREE.Vector3(body.velocity.x, body.velocity.y, body.velocity.z);
        }
        return null;
    }

    /**
     * Set body position
     */
    public setPosition(id: string, position: THREE.Vector3): void {
        const body = this.bodies.get(id);
        if (body) {
            body.position.set(position.x, position.y, position.z);
        }
    }

    /**
     * Get body position
     */
    public getPosition(id: string): THREE.Vector3 | null {
        const body = this.bodies.get(id);
        if (body) {
            return new THREE.Vector3(body.position.x, body.position.y, body.position.z);
        }
        return null;
    }

    /**
     * Set gravity
     */
    public setGravity(gravity: THREE.Vector3): void {
        this.world.gravity.set(gravity.x, gravity.y, gravity.z);
        this.settings.gravity = gravity.y;
    }

    /**
     * Get physics statistics
     */
    public getStats() {
        return {
            bodies: this.bodies.size,
            contacts: this.world.contacts.length,
            constraints: this.world.constraints.length,
            materials: this.contactMaterials.size,
            gravity: this.world.gravity.y
        };
    }

    /**
     * Get physics settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set physics settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
        
        // Update world settings
        this.world.gravity.set(0, this.settings.gravity, 0);
        // this.world.solver.iterations = this.settings.iterations;
        // this.world.solver.tolerance = this.settings.tolerance;
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.bodies.clear();
        this.meshes.clear();
        this.collisionPairs.clear();
        this.contactMaterials.clear();
    }
}

/**
 * Collision event interface
 */
export interface CollisionEvent {
    bodyA: CANNON.Body | null;
    bodyB: CANNON.Body | null;
    contact: any | null; // CANNON.Contact type not available
    type: 'collision' | 'collisionEnd';
}

/**
 * Trigger event interface
 */
export interface TriggerEvent {
    bodyA: CANNON.Body;
    bodyB: CANNON.Body;
    type: 'enter' | 'exit' | 'stay';
}
