import * as THREE from 'three';
import { Camera } from './Camera';
import { LightingSystem } from './LightingSystem';
import { PostProcessing } from './PostProcessing';
import { ShadowSystem } from './ShadowSystem';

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
    }

    /**
     * Render the scene
     */
    public render(): void {
        const startTime = performance.now();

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
