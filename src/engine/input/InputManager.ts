/**
 * Input manager following Doom 3's input architecture
 * Handles keyboard, mouse, and gamepad input
 */
export class InputManager {
    private keyboardState: Map<string, boolean> = new Map();
    private mouseState = {
        x: 0,
        y: 0,
        deltaX: 0,
        deltaY: 0,
        buttons: new Map<number, boolean>(),
        wheel: 0
    };
    
    private gamepadState: Map<number, GamepadState> = new Map();
    private gamepads: Gamepad[] = [];
    
    // Input settings
    private settings = {
        mouseSensitivity: 0.002,
        invertMouseY: false,
        gamepadDeadzone: 0.1,
        gamepadSensitivity: 1.0
    };

    // Event callbacks
    public onKeyDown?: (key: string) => void;
    public onKeyUp?: (key: string) => void;
    public onMouseMove?: (deltaX: number, deltaY: number) => void;
    public onMouseDown?: (button: number) => void;
    public onMouseUp?: (button: number) => void;
    public onMouseWheel?: (delta: number) => void;
    public onGamepadConnected?: (gamepad: Gamepad) => void;
    public onGamepadDisconnected?: (gamepad: Gamepad) => void;

    constructor() {}

    /**
     * Initialize the input manager
     */
    public async initialize(): Promise<void> {
        console.log('Initializing input manager...');
        
        // Setup event listeners
        this.setupKeyboardListeners();
        this.setupMouseListeners();
        this.setupGamepadListeners();
        
        console.log('Input manager initialized');
    }

    /**
     * Setup keyboard event listeners
     */
    private setupKeyboardListeners(): void {
        document.addEventListener('keydown', (event) => {
            this.handleKeyDown(event);
        });
        
        document.addEventListener('keyup', (event) => {
            this.handleKeyUp(event);
        });
        
        // Prevent default behavior for certain keys
        document.addEventListener('keydown', (event) => {
            if (this.shouldPreventDefault(event.code)) {
                event.preventDefault();
            }
        });
    }

    /**
     * Setup mouse event listeners
     */
    private setupMouseListeners(): void {
        document.addEventListener('mousemove', (event) => {
            this.handleMouseMove(event);
        });
        
        document.addEventListener('mousedown', (event) => {
            this.handleMouseDown(event);
        });
        
        document.addEventListener('mouseup', (event) => {
            this.handleMouseUp(event);
        });
        
        document.addEventListener('wheel', (event) => {
            this.handleMouseWheel(event);
        });
        
        // Context menu prevention
        document.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }

    /**
     * Setup gamepad event listeners
     */
    private setupGamepadListeners(): void {
        window.addEventListener('gamepadconnected', (event) => {
            this.handleGamepadConnected(event);
        });
        
        window.addEventListener('gamepaddisconnected', (event) => {
            this.handleGamepadDisconnected(event);
        });
    }

    /**
     * Handle key down
     */
    private handleKeyDown(event: KeyboardEvent): void {
        this.keyboardState.set(event.code, true);
        this.onKeyDown?.(event.code);
    }

    /**
     * Handle key up
     */
    private handleKeyUp(event: KeyboardEvent): void {
        this.keyboardState.set(event.code, false);
        this.onKeyUp?.(event.code);
    }

    /**
     * Handle mouse move
     */
    private handleMouseMove(event: MouseEvent): void {
        const deltaX = event.movementX || 0;
        const deltaY = event.movementY || 0;
        
        this.mouseState.deltaX = deltaX;
        this.mouseState.deltaY = deltaY;
        this.mouseState.x = event.clientX;
        this.mouseState.y = event.clientY;
        
        this.onMouseMove?.(deltaX, deltaY);
    }

    /**
     * Handle mouse down
     */
    private handleMouseDown(event: MouseEvent): void {
        this.mouseState.buttons.set(event.button, true);
        this.onMouseDown?.(event.button);
    }

    /**
     * Handle mouse up
     */
    private handleMouseUp(event: MouseEvent): void {
        this.mouseState.buttons.set(event.button, false);
        this.onMouseUp?.(event.button);
    }

    /**
     * Handle mouse wheel
     */
    private handleMouseWheel(event: WheelEvent): void {
        this.mouseState.wheel = event.deltaY;
        this.onMouseWheel?.(event.deltaY);
    }

    /**
     * Handle gamepad connected
     */
    private handleGamepadConnected(event: GamepadEvent): void {
        console.log(`Gamepad connected: ${event.gamepad.id}`);
        this.gamepads.push(event.gamepad);
        this.onGamepadConnected?.(event.gamepad);
    }

    /**
     * Handle gamepad disconnected
     */
    private handleGamepadDisconnected(event: GamepadEvent): void {
        console.log(`Gamepad disconnected: ${event.gamepad.id}`);
        const index = this.gamepads.findIndex(gp => gp.index === event.gamepad.index);
        if (index !== -1) {
            this.gamepads.splice(index, 1);
        }
        this.gamepadState.delete(event.gamepad.index);
        this.onGamepadDisconnected?.(event.gamepad);
    }

    /**
     * Update input manager
     */
    public update(): void {
        // Update gamepads
        this.updateGamepads();
        
        // Reset mouse delta
        this.mouseState.deltaX = 0;
        this.mouseState.deltaY = 0;
        this.mouseState.wheel = 0;
    }

    /**
     * Update gamepad state
     */
    private updateGamepads(): void {
        this.gamepads = navigator.getGamepads().filter(gp => gp !== null) as Gamepad[];
        
        this.gamepads.forEach(gamepad => {
            const state = this.gamepadState.get(gamepad.index) || new GamepadState();
            state.update(gamepad, this.settings);
            this.gamepadState.set(gamepad.index, state);
        });
    }

    /**
     * Check if a key is pressed
     */
    public isKeyPressed(key: string): boolean {
        return this.keyboardState.get(key) || false;
    }

    /**
     * Check if a key was just pressed
     */
    public isKeyJustPressed(key: string): boolean {
        // TODO: Implement key just pressed detection
        return this.isKeyPressed(key);
    }

    /**
     * Check if a mouse button is pressed
     */
    public isMouseButtonPressed(button: number): boolean {
        return this.mouseState.buttons.get(button) || false;
    }

    /**
     * Get mouse position
     */
    public getMousePosition(): { x: number; y: number } {
        return { x: this.mouseState.x, y: this.mouseState.y };
    }

    /**
     * Get mouse delta
     */
    public getMouseDelta(): { deltaX: number; deltaY: number } {
        return { 
            deltaX: this.mouseState.deltaX, 
            deltaY: this.settings.invertMouseY ? -this.mouseState.deltaY : this.mouseState.deltaY 
        };
    }

    /**
     * Get mouse wheel delta
     */
    public getMouseWheel(): number {
        return this.mouseState.wheel;
    }

    /**
     * Get gamepad state
     */
    public getGamepadState(index: number): GamepadState | null {
        return this.gamepadState.get(index) || null;
    }

    /**
     * Get all gamepad states
     */
    public getAllGamepadStates(): Map<number, GamepadState> {
        return new Map(this.gamepadState);
    }

    /**
     * Check if any gamepad is connected
     */
    public hasGamepad(): boolean {
        return this.gamepads.length > 0;
    }

    /**
     * Get input settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set input settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Check if key should prevent default behavior
     */
    private shouldPreventDefault(key: string): boolean {
        const preventKeys = [
            'Space',
            'ArrowUp',
            'ArrowDown',
            'ArrowLeft',
            'ArrowRight',
            'Tab',
            'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'
        ];
        
        return preventKeys.includes(key);
    }

    /**
     * Get input statistics
     */
    public getStats() {
        return {
            keyboardKeys: this.keyboardState.size,
            mouseButtons: this.mouseState.buttons.size,
            gamepads: this.gamepads.length,
            gamepadStates: this.gamepadState.size
        };
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.keyboardState.clear();
        this.mouseState.buttons.clear();
        this.gamepadState.clear();
        this.gamepads = [];
    }
}

/**
 * Gamepad state class
 */
class GamepadState {
    public buttons: Map<number, boolean> = new Map();
    public axes: Map<number, number> = new Map();
    public previousButtons: Map<number, boolean> = new Map();
    
    public update(gamepad: Gamepad, settings: any): void {
        // Store previous button states
        this.previousButtons = new Map(this.buttons);
        
        // Update button states
        this.buttons.clear();
        gamepad.buttons.forEach((button, index) => {
            this.buttons.set(index, button.pressed);
        });
        
        // Update axis states
        this.axes.clear();
        gamepad.axes.forEach((axis, index) => {
            // Apply deadzone
            const value = Math.abs(axis) > settings.gamepadDeadzone ? axis : 0;
            this.axes.set(index, value * settings.gamepadSensitivity);
        });
    }
    
    public isButtonPressed(button: number): boolean {
        return this.buttons.get(button) || false;
    }
    
    public isButtonJustPressed(button: number): boolean {
        const current = this.buttons.get(button) || false;
        const previous = this.previousButtons.get(button) || false;
        return current && !previous;
    }
    
    public getAxis(axis: number): number {
        return this.axes.get(axis) || 0;
    }
}
