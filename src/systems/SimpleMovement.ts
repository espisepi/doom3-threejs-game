import * as THREE from 'three';

/**
 * Simple movement system for first-person controls
 */
export class SimpleMovement {
    private camera: THREE.PerspectiveCamera;
    private velocity: THREE.Vector3 = new THREE.Vector3();
    private direction: THREE.Vector3 = new THREE.Vector3();
    private moveSpeed: number = 5.0;
    private jumpSpeed: number = 8.0;
    private isGrounded: boolean = true;
    private gravity: number = -20.0;

    // Input state
    private keys: { [key: string]: boolean } = {};
    private mouseX: number = 0;
    private mouseY: number = 0;
    private pitch: number = 0;
    private yaw: number = 0;

    constructor(camera: THREE.PerspectiveCamera) {
        this.camera = camera;
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        // Keyboard events
        document.addEventListener('keydown', (event) => {
            this.keys[event.code] = true;
        });

        document.addEventListener('keyup', (event) => {
            this.keys[event.code] = false;
        });

        // Mouse events
        document.addEventListener('mousemove', (event) => {
            if (document.pointerLockElement) {
                this.mouseX = event.movementX * 0.002;
                this.mouseY = event.movementY * 0.002;

                this.yaw -= this.mouseX;
                this.pitch -= this.mouseY;

                // Clamp pitch
                this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));

                this.camera.rotation.order = 'YXZ';
                this.camera.rotation.y = this.yaw;
                this.camera.rotation.x = this.pitch;
            }
        });

        // Click to lock pointer
        document.addEventListener('click', () => {
            if (!document.pointerLockElement) {
                document.body.requestPointerLock();
            }
        });
    }

    public update(deltaTime: number): void {
        // Handle movement input
        this.direction.set(0, 0, 0);

        if (this.keys['KeyW']) this.direction.z -= 1;
        if (this.keys['KeyS']) this.direction.z += 1;
        if (this.keys['KeyA']) this.direction.x -= 1;
        if (this.keys['KeyD']) this.direction.x += 1;

        // Normalize direction
        if (this.direction.length() > 0) {
            this.direction.normalize();
        }

        // Apply camera rotation to movement direction
        const cameraDirection = new THREE.Vector3();
        this.camera.getWorldDirection(cameraDirection);
        cameraDirection.y = 0; // Remove vertical component
        cameraDirection.normalize();

        const right = new THREE.Vector3();
        right.crossVectors(cameraDirection, new THREE.Vector3(0, 1, 0));

        const moveDirection = new THREE.Vector3();
        moveDirection.addScaledVector(cameraDirection, -this.direction.z);
        moveDirection.addScaledVector(right, this.direction.x);

        // Apply movement
        this.velocity.x = moveDirection.x * this.moveSpeed;
        this.velocity.z = moveDirection.z * this.moveSpeed;

        // Handle jumping
        if (this.keys['Space'] && this.isGrounded) {
            this.velocity.y = this.jumpSpeed;
            this.isGrounded = false;
        }

        // Apply gravity
        this.velocity.y += this.gravity * deltaTime;

        // Update camera position
        this.camera.position.addScaledVector(this.velocity, deltaTime);

        // Simple ground collision (y = 0)
        if (this.camera.position.y <= 1.8) {
            this.camera.position.y = 1.8;
            this.velocity.y = 0;
            this.isGrounded = true;
        }

        // Simple wall collision (keep player in bounds)
        const bounds = 9;
        if (this.camera.position.x > bounds) this.camera.position.x = bounds;
        if (this.camera.position.x < -bounds) this.camera.position.x = -bounds;
        if (this.camera.position.z > bounds) this.camera.position.z = bounds;
        if (this.camera.position.z < -bounds) this.camera.position.z = -bounds;
    }

    public getPosition(): THREE.Vector3 {
        return this.camera.position.clone();
    }

    public getRotation(): THREE.Euler {
        return this.camera.rotation.clone();
    }
}
