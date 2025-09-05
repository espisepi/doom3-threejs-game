import { Renderer } from '@engine/renderer/Renderer';
import { PhysicsEngine } from '@engine/physics/PhysicsEngine';
import { AudioEngine } from '@engine/audio/AudioEngine';
import { InputManager } from '@engine/input/InputManager';
import { EntityManager } from '@game/entities/EntityManager';
import { LevelManager } from '@game/levels/LevelManager';
import { WeaponManager } from '@game/weapons/WeaponManager';
import { UIManager } from '@ui/UIManager';
import { EventSystem } from '@engine/systems/EventSystem';
import { TimeManager } from '@engine/systems/TimeManager';

/**
 * Main game engine class following Doom 3's architecture
 * Manages all core systems and coordinates between them
 */
export class GameEngine {
    // Core systems (similar to Doom 3's modular architecture)
    public renderer!: Renderer;
    public physics!: PhysicsEngine;
    public audio!: AudioEngine;
    public input!: InputManager;
    public entities!: EntityManager;
    public levels!: LevelManager;
    public weapons!: WeaponManager;
    public ui!: UIManager;
    public events!: EventSystem;
    public time!: TimeManager;

    // Game state
    private isRunning: boolean = false;
    private isPaused: boolean = false;
    private isInitialized: boolean = false;
    private lastFrameTime: number = 0;
    private frameCount: number = 0;
    private fps: number = 0;

    // Performance monitoring
    private performanceStats = {
        frameTime: 0,
        renderTime: 0,
        physicsTime: 0,
        updateTime: 0
    };

    constructor() {
        this.initializeSystems();
    }

    /**
     * Initialize all engine systems
     */
    public async initialize(): Promise<void> {
        if (this.isInitialized) {
            console.warn('Engine is already initialized');
            return;
        }

        console.log('Initializing Doom 3 Engine...');

        try {
            // Initialize core systems in order
            await this.time.initialize();
            await this.events.initialize();
            await this.input.initialize();
            await this.audio.initialize();
            await this.physics.initialize();
            await this.renderer.initialize();

            // Initialize game systems
            await this.entities.initialize();
            await this.levels.initialize();
            await this.weapons.initialize();
            await this.ui.initialize();

            // Set up system interconnections
            this.setupSystemConnections();

            this.isInitialized = true;
            console.log('Engine initialization complete');

        } catch (error) {
            console.error('Engine initialization failed:', error);
            throw error;
        }
    }

    /**
     * Start the main game loop
     */
    public start(): void {
        if (this.isRunning) {
            console.warn('Engine is already running');
            return;
        }

        console.log('Starting game loop...');
        this.isRunning = true;
        this.lastFrameTime = performance.now();

        // Start the main game loop
        this.gameLoop();
    }

    /**
     * Stop the game engine
     */
    public stop(): void {
        console.log('Stopping game engine...');
        this.isRunning = false;

        // Cleanup systems
        this.cleanup();
    }

    /**
     * Pause/unpause the game
     */
    public togglePause(): void {
        this.isPaused = !this.isPaused;
        console.log(`Game ${this.isPaused ? 'paused' : 'resumed'}`);
    }

    /**
     * Main game loop following Doom 3's architecture
     */
    private gameLoop(): void {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastFrameTime) / 1000; // Convert to seconds
        this.lastFrameTime = currentTime;

        // Update performance stats
        this.updatePerformanceStats(deltaTime);

        if (!this.isPaused) {
            // Update systems in order (following Doom 3's update sequence)
            this.update(deltaTime);
        }

        // Always render (even when paused)
        this.render(deltaTime);

        // Continue the loop
        requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * Update all systems
     */
    private update(deltaTime: number): void {
        const updateStart = performance.now();

        // Update time manager
        this.time.update(deltaTime);

        // Update input
        this.input.update();

        // Update physics
        const physicsStart = performance.now();
        this.physics.update(deltaTime);
        this.performanceStats.physicsTime = performance.now() - physicsStart;

        // Update entities
        this.entities.update(deltaTime);

        // Update weapons
        this.weapons.update(deltaTime);

        // Update levels
        this.levels.update(deltaTime);

        // Update audio
        this.audio.update();

        // Update UI
        this.ui.update(deltaTime);

        this.performanceStats.updateTime = performance.now() - updateStart;
    }

    /**
     * Render the current frame
     */
    private render(deltaTime: number): void {
        const renderStart = performance.now();

        // Render the scene
        this.renderer.render(deltaTime);

        this.performanceStats.renderTime = performance.now() - renderStart;
    }

    /**
     * Initialize all engine systems
     */
    private initializeSystems(): void {
        this.time = new TimeManager();
        this.events = new EventSystem();
        this.input = new InputManager();
        this.audio = new AudioEngine();
        this.physics = new PhysicsEngine();
        this.renderer = new Renderer();
        this.entities = new EntityManager();
        this.levels = new LevelManager();
        this.weapons = new WeaponManager();
        this.ui = new UIManager();
    }

    /**
     * Set up connections between systems
     */
    private setupSystemConnections(): void {
        // Connect input to entities
        this.input.onKeyDown = (key: string) => {
            this.events.emit('input:keydown', { key });
        };

        this.input.onKeyUp = (key: string) => {
            this.events.emit('input:keyup', { key });
        };

        // Connect physics to entities
        this.physics.onCollision = (event: any) => {
            this.events.emit('physics:collision', event);
        };

        // Connect entities to renderer
        this.entities.onEntityAdded = (entity: any) => {
            this.renderer.addEntity(entity);
        };

        this.entities.onEntityRemoved = (entity: any) => {
            this.renderer.removeEntity(entity);
        };
    }

    /**
     * Update performance statistics
     */
    private updatePerformanceStats(deltaTime: number): void {
        this.performanceStats.frameTime = deltaTime;
        this.frameCount++;

        // Calculate FPS every second
        if (this.frameCount % 60 === 0) {
            this.fps = Math.round(1 / deltaTime);
        }
    }

    /**
     * Cleanup resources
     */
    private cleanup(): void {
        this.renderer.cleanup();
        this.physics.cleanup();
        this.audio.cleanup();
        this.input.cleanup();
        this.entities.cleanup();
        this.levels.cleanup();
        this.weapons.cleanup();
        this.ui.cleanup();
    }

    /**
     * Get performance statistics
     */
    public getPerformanceStats() {
        return {
            ...this.performanceStats,
            fps: this.fps,
            frameCount: this.frameCount
        };
    }

    /**
     * Get engine state
     */
    public getState() {
        return {
            isRunning: this.isRunning,
            isPaused: this.isPaused,
            uptime: this.time.getUptime()
        };
    }
}
