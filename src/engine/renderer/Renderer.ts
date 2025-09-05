import * as THREE from 'three';
import { Camera } from './Camera';
import { LightingSystem } from './LightingSystem';
import { PostProcessing } from './PostProcessing';
import { ShadowSystem } from './ShadowSystem';
import { SimpleMovement } from '../../systems/SimpleMovement';

/**
 * Main renderer class following Doom 3's rendering architecture
 * Handles scene rendering, lighting, shadows, and post-processing
 */
export class Renderer {
    private scene: THREE.Scene;
    private camera: Camera;
    private renderer: THREE.WebGLRenderer;
    private lighting: LightingSystem;
    private shadows: ShadowSystem;
    private postProcessing: PostProcessing;
    private movement: SimpleMovement;

    // Rendering settings
    private renderSettings = {
        antialias: true,
        shadowMapEnabled: true,
        shadowMapType: THREE.PCFSoftShadowMap,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.5,
        outputColorSpace: THREE.SRGBColorSpace
    };

    // Performance tracking
    private renderStats = {
        triangles: 0,
        drawCalls: 0,
        frameTime: 0
    };

    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new Camera();
        this.renderer = new THREE.WebGLRenderer({
            antialias: this.renderSettings.antialias,
            alpha: false,
            powerPreference: 'high-performance'
        });

        this.lighting = new LightingSystem();
        this.shadows = new ShadowSystem();
        this.postProcessing = new PostProcessing();
        this.movement = new SimpleMovement(this.camera.getCamera());
    }

    /**
     * Initialize the renderer
     */
    public async initialize(): Promise<void> {
        console.log('Initializing renderer...');

        // Setup renderer
        this.setupRenderer();

        // Setup scene
        this.setupScene();

        // Initialize subsystems
        await this.camera.initialize();
        await this.lighting.initialize();
        await this.shadows.initialize();
        await this.postProcessing.initialize();

        // Add subsystems to scene
        this.scene.add(this.lighting.getAmbientLight());
        this.scene.add(this.lighting.getDirectionalLight());

        console.log('Renderer initialized');
    }

    /**
     * Setup the WebGL renderer
     */
    private setupRenderer(): void {
        // Clean up any existing canvas elements
        this.cleanupExistingCanvas();

        // Set renderer properties
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Configure shadow mapping
        this.renderer.shadowMap.enabled = this.renderSettings.shadowMapEnabled;
        this.renderer.shadowMap.type = this.renderSettings.shadowMapType;

        // Configure tone mapping
        this.renderer.toneMapping = this.renderSettings.toneMapping;
        this.renderer.toneMappingExposure = this.renderSettings.toneMappingExposure;
        this.renderer.outputColorSpace = this.renderSettings.outputColorSpace;

        // Set background color (dark like Doom 3)
        this.renderer.setClearColor(0x000000);

        // Add canvas to DOM (only if not already added)
        const container = document.getElementById('gameContainer');
        if (container && !container.contains(this.renderer.domElement)) {
            container.appendChild(this.renderer.domElement);
        }

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    /**
     * Clean up any existing canvas elements
     */
    private cleanupExistingCanvas(): void {
        const container = document.getElementById('gameContainer');
        if (container) {
            // Remove all existing canvas elements
            const existingCanvases = container.querySelectorAll('canvas');
            existingCanvases.forEach(canvas => {
                if (canvas !== this.renderer.domElement) {
                    canvas.remove();
                }
            });
        }
    }

    /**
     * Setup the 3D scene
     */
    private setupScene(): void {
        // Set scene background
        this.scene.background = new THREE.Color(0x000000);

        // Add fog for atmosphere
        this.scene.fog = new THREE.Fog(0x000000, 10, 100);

        // Add default geometry for testing
        this.addDefaultGeometry();
    }

    /**
     * Add default geometry for testing
     */
    private addDefaultGeometry(): void {
        // Create a simple test scene
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const cube = new THREE.Mesh(geometry, material);

        cube.position.set(0, 0.5, -5);
        cube.castShadow = true;
        cube.receiveShadow = true;

        this.scene.add(cube);

        // Add ground plane
        const groundGeometry = new THREE.PlaneGeometry(20, 20);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);

        ground.rotation.x = -Math.PI / 2;
        ground.position.y = 0;
        ground.receiveShadow = true;

        this.scene.add(ground);

        // Load entities from JSON
        this.loadEntitiesFromJSON();
    }

    /**
     * Load entities from the level JSON file
     */
    private async loadEntitiesFromJSON(): Promise<void> {
        try {
            const response = await fetch('/assets/levels/test_level.json');
            const levelData = await response.json();
            
            // Create enemies
            levelData.entities.forEach((entity: any) => {
                if (entity.type === 'enemy') {
                    this.createEnemy(entity);
                } else if (entity.type === 'weapon') {
                    this.createWeaponPickup(entity);
                } else if (entity.type === 'ammo') {
                    this.createAmmoPickup(entity);
                } else if (entity.type === 'health') {
                    this.createHealthPickup(entity);
                } else if (entity.type === 'armor') {
                    this.createArmorPickup(entity);
                }
            });
        } catch (error) {
            console.error('Failed to load entities:', error);
        }
    }

    /**
     * Create an enemy entity
     */
    private createEnemy(entity: any): void {
        const geometry = new THREE.CapsuleGeometry(0.4, 1.6, 4, 8);
        let material: THREE.MeshLambertMaterial;
        
        // Different colors for different enemy types
        switch (entity.data?.enemyType) {
            case 'imp':
                material = new THREE.MeshLambertMaterial({ color: 0xff6600 });
                break;
            case 'demon':
                material = new THREE.MeshLambertMaterial({ color: 0x990000 });
                break;
            case 'zombie':
            default:
                material = new THREE.MeshLambertMaterial({ color: 0xff4444 });
                break;
        }
        
        const enemy = new THREE.Mesh(geometry, material);
        enemy.position.set(entity.position.x, entity.position.y, entity.position.z);
        enemy.castShadow = true;
        enemy.userData = { 
            type: 'enemy', 
            id: entity.id, 
            data: entity.data 
        };
        
        this.scene.add(enemy);
    }

    /**
     * Create a weapon pickup
     */
    private createWeaponPickup(entity: any): void {
        const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.1);
        let material: THREE.MeshLambertMaterial;
        
        // Different colors for different weapons
        switch (entity.data?.weaponType) {
            case 'pistol':
                material = new THREE.MeshLambertMaterial({ color: 0x666666 });
                break;
            case 'shotgun':
                material = new THREE.MeshLambertMaterial({ color: 0x8B4513 });
                break;
            case 'machinegun':
                material = new THREE.MeshLambertMaterial({ color: 0x2F4F4F });
                break;
            default:
                material = new THREE.MeshLambertMaterial({ color: 0x444444 });
                break;
        }
        
        const weapon = new THREE.Mesh(geometry, material);
        weapon.position.set(entity.position.x, entity.position.y, entity.position.z);
        weapon.castShadow = true;
        weapon.userData = { 
            type: 'weapon', 
            id: entity.id, 
            data: entity.data 
        };
        
        this.scene.add(weapon);
    }

    /**
     * Create an ammo pickup
     */
    private createAmmoPickup(entity: any): void {
        const geometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8);
        const material = new THREE.MeshLambertMaterial({ color: 0xffd700 });
        
        const ammo = new THREE.Mesh(geometry, material);
        ammo.position.set(entity.position.x, entity.position.y, entity.position.z);
        ammo.castShadow = true;
        ammo.userData = { 
            type: 'ammo', 
            id: entity.id, 
            data: entity.data 
        };
        
        this.scene.add(ammo);
    }

    /**
     * Create a health pickup
     */
    private createHealthPickup(entity: any): void {
        const geometry = new THREE.SphereGeometry(0.3, 8, 6);
        const material = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
        
        const health = new THREE.Mesh(geometry, material);
        health.position.set(entity.position.x, entity.position.y, entity.position.z);
        health.castShadow = true;
        health.userData = { 
            type: 'health', 
            id: entity.id, 
            data: entity.data 
        };
        
        this.scene.add(health);
    }

    /**
     * Create an armor pickup
     */
    private createArmorPickup(entity: any): void {
        const geometry = new THREE.SphereGeometry(0.3, 8, 6);
        const material = new THREE.MeshLambertMaterial({ color: 0x0080ff });
        
        const armor = new THREE.Mesh(geometry, material);
        armor.position.set(entity.position.x, entity.position.y, entity.position.z);
        armor.castShadow = true;
        armor.userData = { 
            type: 'armor', 
            id: entity.id, 
            data: entity.data 
        };
        
        this.scene.add(armor);
    }

    /**
     * Render the scene
     */
    public render(deltaTime: number = 0.016): void {
        const startTime = performance.now();

        // Update movement
        this.movement.update(deltaTime);

        // Update camera
        this.camera.update();

        // Update lighting
        this.lighting.update();

        // Update shadows
        this.shadows.update();

        // Render the scene
        this.renderer.render(this.scene, this.camera.getCamera());

        // Update post-processing
        this.postProcessing.render();

        // Update render stats
        this.updateRenderStats();

        this.renderStats.frameTime = performance.now() - startTime;
    }

    /**
     * Add an entity to the scene
     */
    public addEntity(entity: THREE.Object3D): void {
        this.scene.add(entity);
    }

    /**
     * Remove an entity from the scene
     */
    public removeEntity(entity: THREE.Object3D): void {
        this.scene.remove(entity);
    }

    /**
     * Get the camera
     */
    public getCamera(): Camera {
        return this.camera;
    }

    /**
     * Get the scene
     */
    public getScene(): THREE.Scene {
        return this.scene;
    }

    /**
     * Get the WebGL renderer
     */
    public getWebGLRenderer(): THREE.WebGLRenderer {
        return this.renderer;
    }

    /**
     * Get lighting system
     */
    public getLightingSystem(): LightingSystem {
        return this.lighting;
    }

    /**
     * Get shadow system
     */
    public getShadowSystem(): ShadowSystem {
        return this.shadows;
    }

    /**
     * Get post-processing system
     */
    public getPostProcessing(): PostProcessing {
        return this.postProcessing;
    }

    /**
     * Handle window resize
     */
    private onWindowResize(): void {
        const width = window.innerWidth;
        const height = window.innerHeight;

        this.camera.resize(width, height);
        this.renderer.setSize(width, height);
    }

    /**
     * Update render statistics
     */
    private updateRenderStats(): void {
        const info = this.renderer.info;
        this.renderStats.triangles = info.render.triangles;
        this.renderStats.drawCalls = info.render.calls;
    }

    /**
     * Get render statistics
     */
    public getRenderStats() {
        return {
            ...this.renderStats,
            memory: this.renderer.info.memory,
            programs: this.renderer.info.programs
        };
    }

    /**
     * Set render quality
     */
    public setQuality(quality: 'low' | 'medium' | 'high' | 'ultra'): void {
        switch (quality) {
            case 'low':
                this.renderer.setPixelRatio(1);
                this.renderSettings.shadowMapEnabled = false;
                break;
            case 'medium':
                this.renderer.setPixelRatio(1.5);
                this.renderSettings.shadowMapEnabled = true;
                this.renderSettings.shadowMapType = THREE.PCFSoftShadowMap; // Use available type
                break;
            case 'high':
                this.renderer.setPixelRatio(2);
                this.renderSettings.shadowMapEnabled = true;
                this.renderSettings.shadowMapType = THREE.PCFSoftShadowMap;
                break;
            case 'ultra':
                this.renderer.setPixelRatio(2);
                this.renderSettings.shadowMapEnabled = true;
                this.renderSettings.shadowMapType = THREE.PCFSoftShadowMap;
                break;
        }

        this.renderer.shadowMap.enabled = this.renderSettings.shadowMapEnabled;
        this.renderer.shadowMap.type = this.renderSettings.shadowMapType;
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.scene.clear();
        this.renderer.dispose();
        this.lighting.cleanup();
        this.shadows.cleanup();
        this.postProcessing.cleanup();
    }
}
