/**
 * Time management system
 * Handles game time, delta time, and timing utilities
 */
export class TimeManager {
    private startTime: number = 0;
    // private lastTime: number = 0;
    private deltaTime: number = 0;
    private gameTime: number = 0;
    private timeScale: number = 1.0;
    private isPaused: boolean = false;

    constructor() {
        this.initialize();
    }

    public async initialize(): Promise<void> {
        this.startTime = performance.now();
        // this.lastTime = this.startTime;
        this.gameTime = 0;
        this.deltaTime = 0;
        console.log('TimeManager initialized');
    }

    /**
     * Update time manager
     */
    public update(deltaTime: number): void {
        if (!this.isPaused) {
            this.deltaTime = deltaTime * this.timeScale;
            this.gameTime += this.deltaTime;
        } else {
            this.deltaTime = 0;
        }
        
        // this.lastTime = performance.now();
    }

    /**
     * Get current delta time
     */
    public getDeltaTime(): number {
        return this.deltaTime;
    }

    /**
     * Get game time since start
     */
    public getGameTime(): number {
        return this.gameTime;
    }

    /**
     * Get uptime in seconds
     */
    public getUptime(): number {
        return (performance.now() - this.startTime) / 1000;
    }

    /**
     * Set time scale (1.0 = normal, 0.5 = half speed, 2.0 = double speed)
     */
    public setTimeScale(scale: number): void {
        this.timeScale = Math.max(0, scale);
    }

    /**
     * Get current time scale
     */
    public getTimeScale(): number {
        return this.timeScale;
    }

    /**
     * Pause/unpause time
     */
    public setPaused(paused: boolean): void {
        this.isPaused = paused;
    }

    /**
     * Check if time is paused
     */
    public isTimePaused(): boolean {
        return this.isPaused;
    }

    /**
     * Create a timer
     */
    public createTimer(duration: number): Timer {
        return new Timer(duration, this);
    }

    /**
     * Wait for a specified amount of time
     */
    public wait(duration: number): Promise<void> {
        return new Promise(resolve => {
            setTimeout(resolve, duration * 1000);
        });
    }

    /**
     * Format time as string
     */
    public formatTime(timeInSeconds: number): string {
        const hours = Math.floor(timeInSeconds / 3600);
        const minutes = Math.floor((timeInSeconds % 3600) / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        } else {
            return `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }
}

/**
 * Timer class for managing timed events
 */
export class Timer {
    private duration: number;
    private elapsed: number = 0;
    private isRunning: boolean = false;
    private isComplete: boolean = false;
    private timeManager: TimeManager;

    constructor(duration: number, timeManager: TimeManager) {
        this.duration = duration;
        this.timeManager = timeManager;
    }

    /**
     * Start the timer
     */
    public start(): void {
        this.isRunning = true;
        this.isComplete = false;
        this.elapsed = 0;
    }

    /**
     * Stop the timer
     */
    public stop(): void {
        this.isRunning = false;
    }

    /**
     * Reset the timer
     */
    public reset(): void {
        this.elapsed = 0;
        this.isComplete = false;
    }

    /**
     * Update the timer
     */
    public update(): void {
        if (this.isRunning && !this.isComplete) {
            this.elapsed += this.timeManager.getDeltaTime();
            
            if (this.elapsed >= this.duration) {
                this.isComplete = true;
                this.isRunning = false;
            }
        }
    }

    /**
     * Check if timer is complete
     */
    public isFinished(): boolean {
        return this.isComplete;
    }

    /**
     * Get progress (0.0 to 1.0)
     */
    public getProgress(): number {
        return Math.min(this.elapsed / this.duration, 1.0);
    }

    /**
     * Get remaining time
     */
    public getRemainingTime(): number {
        return Math.max(this.duration - this.elapsed, 0);
    }

    /**
     * Get elapsed time
     */
    public getElapsedTime(): number {
        return this.elapsed;
    }
}
