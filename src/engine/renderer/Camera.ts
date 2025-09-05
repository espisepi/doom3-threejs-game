import * as THREE from 'three';

/**
 * Camera system following Doom 3's camera architecture
 * Handles FPS camera movement, mouse look, and camera effects
 */
export class Camera {
    private camera: THREE.PerspectiveCamera;
    private controls: CameraControls;
    
    // Camera settings
    private settings = {
        fov: 75,
        near: 0.1,
        far: 1000,
        mouseSensitivity: 0.002,
        movementSpeed: 5.0,
        sprintMultiplier: 2.0,
        jumpHeight: 5.0,
        gravity: -9.81
    };

    // Camera state
    private position = new THREE.Vector3(0, 1.8, 0); // Eye height
    private rotation = new THREE.Euler(0, 0, 0);
    private velocity = new THREE.Vector3(0, 0, 0);
    private isGrounded = true;
    private isSprinting = false;

    // Camera effects
    private bobOffset = 0;
    private bobSpeed = 0;
    private bobAmount = 0.02;
    private fovTarget = this.settings.fov;
    private fovCurrent = this.settings.fov;

    constructor() {
        this.camera = new THREE.PerspectiveCamera(
            this.settings.fov,
            window.innerWidth / window.innerHeight,
            this.settings.near,
            this.settings.far
        );
        
        this.controls = new CameraControls();
    }

    /**
     * Initialize the camera
     */
    public async initialize(): Promise<void> {
        console.log('Initializing camera...');
        
        // Set initial position
        this.camera.position.copy(this.position);
        this.camera.rotation.copy(this.rotation);
        
        // Initialize controls
        await this.controls.initialize();
        
        // Setup event listeners
        this.setupEventListeners();
        
        console.log('Camera initialized');
    }

    /**
     * Update camera
     */
    public update(): void {
        // Update controls
        this.controls.update();
        
        // Apply movement
        this.updateMovement();
        
        // Apply camera effects
        this.updateCameraEffects();
        
        // Update camera position and rotation
        this.camera.position.copy(this.position);
        this.camera.rotation.copy(this.rotation);
        
        // Update FOV
        this.updateFOV();
    }

    /**
     * Update camera movement
     */
    private updateMovement(): void {
        const deltaTime = 0.016; // Assume 60 FPS for now
        
        // Get input from controls
        const input = this.controls.getInput();
        
        // Calculate movement direction
        const forward = new THREE.Vector3(0, 0, -1);
        const right = new THREE.Vector3(1, 0, 0);
        
        forward.applyEuler(this.rotation);
        right.applyEuler(this.rotation);
        
        // Calculate movement vector
        const movement = new THREE.Vector3();
        
        if (input.moveForward) movement.add(forward);
        if (input.moveBackward) movement.sub(forward);
        if (input.moveRight) movement.add(right);
        if (input.moveLeft) movement.sub(right);
        
        // Normalize and apply speed
        movement.normalize();
        const speed = this.isSprinting ? 
            this.settings.movementSpeed * this.settings.sprintMultiplier : 
            this.settings.movementSpeed;
        
        movement.multiplyScalar(speed * deltaTime);
        
        // Apply movement to velocity (X and Z only for now)
        this.velocity.x = movement.x;
        this.velocity.z = movement.z;
        
        // Handle jumping
        if (input.jump && this.isGrounded) {
            this.velocity.y = this.settings.jumpHeight;
            this.isGrounded = false;
        }
        
        // Apply gravity
        if (!this.isGrounded) {
            this.velocity.y += this.settings.gravity * deltaTime;
        }
        
        // Update position
        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
        
        // Ground collision (simple)
        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocity.y = 0;
            this.isGrounded = true;
        }
        
        // Update camera bob
        this.updateCameraBob(movement.length());
    }

    /**
     * Update camera effects
     */
    private updateCameraEffects(): void {
        // Apply head bob
        this.position.y += Math.sin(this.bobOffset) * this.bobAmount;
        
        // Update bob offset
        this.bobOffset += this.bobSpeed;
    }

    /**
     * Update camera bob based on movement
     */
    private updateCameraBob(movementSpeed: number): void {
        if (movementSpeed > 0) {
            this.bobSpeed = movementSpeed * 10;
        } else {
            this.bobSpeed *= 0.9; // Decay
        }
    }

    /**
     * Update FOV
     */
    private updateFOV(): void {
        // Smooth FOV transition
        this.fovCurrent += (this.fovTarget - this.fovCurrent) * 0.1;
        this.camera.fov = this.fovCurrent;
        this.camera.updateProjectionMatrix();
    }

    /**
     * Setup event listeners
     */
    private setupEventListeners(): void {
        // Mouse movement
        document.addEventListener('mousemove', (event) => {
            if (document.pointerLockElement === this.camera.domElement) {
                this.handleMouseMove(event);
            }
        });
        
        // Mouse click for pointer lock
        document.addEventListener('click', () => {
            if (!document.pointerLockElement) {
                this.camera.domElement.requestPointerLock();
            }
        });
        
        // Keyboard events
        document.addEventListener('keydown', (event) => {
            this.handleKeyDown(event);
        });
        
        document.addEventListener('keyup', (event) => {
            this.handleKeyUp(event);
        });
    }

    /**
     * Handle mouse movement
     */
    private handleMouseMove(event: MouseEvent): void {
        const sensitivity = this.settings.mouseSensitivity;
        
        this.rotation.y -= event.movementX * sensitivity;
        this.rotation.x -= event.movementY * sensitivity;
        
        // Clamp vertical rotation
        this.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotation.x));
    }

    /**
     * Handle key down
     */
    private handleKeyDown(event: KeyboardEvent): void {
        switch (event.code) {
            case 'ShiftLeft':
            case 'ShiftRight':
                this.isSprinting = true;
                this.fovTarget = this.settings.fov + 10; // Zoom effect when sprinting
                break;
        }
    }

    /**
     * Handle key up
     */
    private handleKeyUp(event: KeyboardEvent): void {
        switch (event.code) {
            case 'ShiftLeft':
            case 'ShiftRight':
                this.isSprinting = false;
                this.fovTarget = this.settings.fov;
                break;
        }
    }

    /**
     * Resize camera
     */
    public resize(width: number, height: number): void {
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    /**
     * Get the Three.js camera
     */
    public getCamera(): THREE.PerspectiveCamera {
        return this.camera;
    }

    /**
     * Get camera position
     */
    public getPosition(): THREE.Vector3 {
        return this.position.clone();
    }

    /**
     * Set camera position
     */
    public setPosition(position: THREE.Vector3): void {
        this.position.copy(position);
    }

    /**
     * Get camera rotation
     */
    public getRotation(): THREE.Euler {
        return this.rotation.clone();
    }

    /**
     * Set camera rotation
     */
    public setRotation(rotation: THREE.Euler): void {
        this.rotation.copy(rotation);
    }

    /**
     * Get camera settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set camera settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Add camera shake effect
     */
    public addShake(intensity: number, duration: number): void {
        // TODO: Implement camera shake
    }

    /**
     * Add camera zoom effect
     */
    public addZoom(fov: number, duration: number): void {
        this.fovTarget = fov;
        // TODO: Add duration-based zoom
    }
}

/**
 * Camera controls for handling input
 */
class CameraControls {
    private input = {
        moveForward: false,
        moveBackward: false,
        moveLeft: false,
        moveRight: false,
        jump: false,
        sprint: false
    };

    public async initialize(): Promise<void> {
        // Setup keyboard event listeners
        document.addEventListener('keydown', (event) => {
            this.handleKeyDown(event);
        });
        
        document.addEventListener('keyup', (event) => {
            this.handleKeyUp(event);
        });
    }

    public update(): void {
        // Update input state
    }

    private handleKeyDown(event: KeyboardEvent): void {
        switch (event.code) {
            case 'KeyW':
                this.input.moveForward = true;
                break;
            case 'KeyS':
                this.input.moveBackward = true;
                break;
            case 'KeyA':
                this.input.moveLeft = true;
                break;
            case 'KeyD':
                this.input.moveRight = true;
                break;
            case 'Space':
                this.input.jump = true;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                this.input.sprint = true;
                break;
        }
    }

    private handleKeyUp(event: KeyboardEvent): void {
        switch (event.code) {
            case 'KeyW':
                this.input.moveForward = false;
                break;
            case 'KeyS':
                this.input.moveBackward = false;
                break;
            case 'KeyA':
                this.input.moveLeft = false;
                break;
            case 'KeyD':
                this.input.moveRight = false;
                break;
            case 'Space':
                this.input.jump = false;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                this.input.sprint = false;
                break;
        }
    }

    public getInput() {
        return { ...this.input };
    }
}
