/**
 * HUD (Heads-Up Display) following Doom 3's HUD architecture
 * Handles health, armor, ammo, crosshair, and other game information display
 */
export class HUD {
    // private visible: boolean = true;
    // private crosshairVisible: boolean = true;
    // private fpsVisible: boolean = false;
    private debugInfoVisible: boolean = false;
    
    // HUD elements
    private healthBar: HTMLElement | null = null;
    private armorBar: HTMLElement | null = null;
    private ammoDisplay: HTMLElement | null = null;
    private weaponDisplay: HTMLElement | null = null;
    private crosshair: HTMLElement | null = null;
    private fpsCounter: HTMLElement | null = null;
    private debugInfo: HTMLElement | null = null;
    private messageDisplay: HTMLElement | null = null;
    private damageIndicator: HTMLElement | null = null;
    
    // HUD data
    private currentHealth: number = 100;
    private maxHealth: number = 100;
    private currentArmor: number = 0;
    private maxArmor: number = 100;
    private currentAmmo: number = 30;
    private maxAmmo: number = 30;
    private currentWeapon: string = 'Pistol';
    private currentFPS: number = 60;
    private currentLevel: string = 'Unknown';
    private currentTime: number = 0;

    constructor() {}

    /**
     * Initialize the HUD
     */
    public async initialize(): Promise<void> {
        console.log('Initializing HUD...');
        
        // Create HUD elements
        this.createHUDElements();
        
        // Setup event listeners
        this.setupEventListeners();
        
        console.log('HUD initialized');
    }

    /**
     * Create HUD elements
     */
    private createHUDElements(): void {
        // Get or create HUD container
        let hudContainer = document.getElementById('hud');
        if (!hudContainer) {
            hudContainer = document.createElement('div');
            hudContainer.id = 'hud';
            hudContainer.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 1000;
                font-family: 'Courier New', monospace;
                color: #ff6b35;
                text-shadow: 2px 2px 4px rgba(0,0,0,0.8);
            `;
            document.body.appendChild(hudContainer);
        }
        
        // Create health bar
        this.createHealthBar(hudContainer);
        
        // Create armor bar
        this.createArmorBar(hudContainer);
        
        // Create ammo display
        this.createAmmoDisplay(hudContainer);
        
        // Create weapon display
        this.createWeaponDisplay(hudContainer);
        
        // Create crosshair
        this.createCrosshair(hudContainer);
        
        // Create FPS counter
        this.createFPSCounter(hudContainer);
        
        // Create debug info
        this.createDebugInfo(hudContainer);
        
        // Create message display
        this.createMessageDisplay(hudContainer);
        
        // Create damage indicator
        this.createDamageIndicator(hudContainer);
    }

    /**
     * Create health bar
     */
    private createHealthBar(container: HTMLElement): void {
        const healthContainer = document.createElement('div');
        healthContainer.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 20px;
            width: 200px;
            height: 20px;
            border: 2px solid #ff6b35;
            background: rgba(0,0,0,0.5);
            border-radius: 10px;
            overflow: hidden;
        `;
        
        this.healthBar = document.createElement('div');
        this.healthBar.style.cssText = `
            height: 100%;
            background: linear-gradient(90deg, #ff4444, #ff6666);
            width: 100%;
            transition: width 0.3s ease;
        `;
        
        const healthLabel = document.createElement('div');
        healthLabel.textContent = 'HEALTH';
        healthLabel.style.cssText = `
            position: absolute;
            top: -25px;
            left: 0;
            font-size: 12px;
            font-weight: bold;
        `;
        
        healthContainer.appendChild(this.healthBar);
        healthContainer.appendChild(healthLabel);
        container.appendChild(healthContainer);
    }

    /**
     * Create armor bar
     */
    private createArmorBar(container: HTMLElement): void {
        const armorContainer = document.createElement('div');
        armorContainer.style.cssText = `
            position: absolute;
            bottom: 50px;
            left: 20px;
            width: 200px;
            height: 20px;
            border: 2px solid #ff6b35;
            background: rgba(0,0,0,0.5);
            border-radius: 10px;
            overflow: hidden;
        `;
        
        this.armorBar = document.createElement('div');
        this.armorBar.style.cssText = `
            height: 100%;
            background: linear-gradient(90deg, #4444ff, #6666ff);
            width: 0%;
            transition: width 0.3s ease;
        `;
        
        const armorLabel = document.createElement('div');
        armorLabel.textContent = 'ARMOR';
        armorLabel.style.cssText = `
            position: absolute;
            top: -25px;
            left: 0;
            font-size: 12px;
            font-weight: bold;
        `;
        
        armorContainer.appendChild(this.armorBar);
        armorContainer.appendChild(armorLabel);
        container.appendChild(armorContainer);
    }

    /**
     * Create ammo display
     */
    private createAmmoDisplay(container: HTMLElement): void {
        this.ammoDisplay = document.createElement('div');
        this.ammoDisplay.style.cssText = `
            position: absolute;
            bottom: 20px;
            right: 20px;
            font-size: 24px;
            font-weight: bold;
            text-align: right;
        `;
        
        const ammoLabel = document.createElement('div');
        ammoLabel.textContent = 'AMMO';
        ammoLabel.style.cssText = `
            font-size: 12px;
            margin-bottom: 5px;
        `;
        
        this.ammoDisplay.appendChild(ammoLabel);
        container.appendChild(this.ammoDisplay);
    }

    /**
     * Create weapon display
     */
    private createWeaponDisplay(container: HTMLElement): void {
        this.weaponDisplay = document.createElement('div');
        this.weaponDisplay.style.cssText = `
            position: absolute;
            bottom: 80px;
            right: 20px;
            font-size: 18px;
            font-weight: bold;
            text-align: right;
        `;
        
        const weaponLabel = document.createElement('div');
        weaponLabel.textContent = 'WEAPON';
        weaponLabel.style.cssText = `
            font-size: 12px;
            margin-bottom: 5px;
        `;
        
        this.weaponDisplay.appendChild(weaponLabel);
        container.appendChild(this.weaponDisplay);
    }

    /**
     * Create crosshair
     */
    private createCrosshair(container: HTMLElement): void {
        this.crosshair = document.createElement('div');
        this.crosshair.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 20px;
            height: 20px;
            pointer-events: none;
        `;
        
        // Create crosshair lines
        const horizontalLine = document.createElement('div');
        horizontalLine.style.cssText = `
            position: absolute;
            top: 50%;
            left: 0;
            right: 0;
            height: 2px;
            background: #ff6b35;
            box-shadow: 0 0 4px rgba(255, 107, 53, 0.8);
            transform: translateY(-50%);
        `;
        
        const verticalLine = document.createElement('div');
        verticalLine.style.cssText = `
            position: absolute;
            left: 50%;
            top: 0;
            bottom: 0;
            width: 2px;
            background: #ff6b35;
            box-shadow: 0 0 4px rgba(255, 107, 53, 0.8);
            transform: translateX(-50%);
        `;
        
        this.crosshair.appendChild(horizontalLine);
        this.crosshair.appendChild(verticalLine);
        container.appendChild(this.crosshair);
    }

    /**
     * Create FPS counter
     */
    private createFPSCounter(container: HTMLElement): void {
        this.fpsCounter = document.createElement('div');
        this.fpsCounter.style.cssText = `
            position: absolute;
            top: 20px;
            right: 20px;
            font-size: 14px;
            font-weight: bold;
            display: none;
        `;
        
        const fpsLabel = document.createElement('div');
        fpsLabel.textContent = 'FPS';
        fpsLabel.style.cssText = `
            font-size: 10px;
            margin-bottom: 2px;
        `;
        
        this.fpsCounter.appendChild(fpsLabel);
        container.appendChild(this.fpsCounter);
    }

    /**
     * Create debug info
     */
    private createDebugInfo(container: HTMLElement): void {
        this.debugInfo = document.createElement('div');
        this.debugInfo.style.cssText = `
            position: absolute;
            top: 20px;
            left: 20px;
            font-size: 12px;
            font-weight: bold;
            display: none;
            background: rgba(0,0,0,0.7);
            padding: 10px;
            border-radius: 5px;
        `;
        
        container.appendChild(this.debugInfo);
    }

    /**
     * Create message display
     */
    private createMessageDisplay(container: HTMLElement): void {
        this.messageDisplay = document.createElement('div');
        this.messageDisplay.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            display: none;
            background: rgba(0,0,0,0.8);
            padding: 20px;
            border-radius: 10px;
            border: 2px solid #ff6b35;
        `;
        
        container.appendChild(this.messageDisplay);
    }

    /**
     * Create damage indicator
     */
    private createDamageIndicator(container: HTMLElement): void {
        this.damageIndicator = document.createElement('div');
        this.damageIndicator.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            display: none;
        `;
        
        container.appendChild(this.damageIndicator);
    }

    /**
     * Setup event listeners
     */
    private setupEventListeners(): void {
        // Listen for keyboard events
        document.addEventListener('keydown', (event) => {
            if (event.code === 'F1') {
                this.toggleDebugInfo();
            }
        });
    }

    /**
     * Update HUD
     */
    public update(_deltaTime: number): void {
        // Update HUD elements
        this.updateHealthBar();
        this.updateArmorBar();
        this.updateAmmoDisplay();
        this.updateWeaponDisplay();
        this.updateFPSCounter();
        this.updateDebugInfo();
    }

    /**
     * Update health bar
     */
    private updateHealthBar(): void {
        if (!this.healthBar) return;
        
        const percentage = (this.currentHealth / this.maxHealth) * 100;
        this.healthBar.style.width = `${percentage}%`;
        
        // Change color based on health level
        if (percentage > 60) {
            this.healthBar.style.background = 'linear-gradient(90deg, #44ff44, #66ff66)';
        } else if (percentage > 30) {
            this.healthBar.style.background = 'linear-gradient(90deg, #ffff44, #ffff66)';
        } else {
            this.healthBar.style.background = 'linear-gradient(90deg, #ff4444, #ff6666)';
        }
    }

    /**
     * Update armor bar
     */
    private updateArmorBar(): void {
        if (!this.armorBar) return;
        
        const percentage = (this.currentArmor / this.maxArmor) * 100;
        this.armorBar.style.width = `${percentage}%`;
    }

    /**
     * Update ammo display
     */
    private updateAmmoDisplay(): void {
        if (!this.ammoDisplay) return;
        
        const ammoText = this.ammoDisplay.querySelector('div:last-child');
        if (ammoText) {
            ammoText.textContent = `${this.currentAmmo} / ${this.maxAmmo}`;
        }
    }

    /**
     * Update weapon display
     */
    private updateWeaponDisplay(): void {
        if (!this.weaponDisplay) return;
        
        const weaponText = this.weaponDisplay.querySelector('div:last-child');
        if (weaponText) {
            weaponText.textContent = this.currentWeapon.toUpperCase();
        }
    }

    /**
     * Update FPS counter
     */
    private updateFPSCounter(): void {
        if (!this.fpsCounter) return;
        
        const fpsText = this.fpsCounter.querySelector('div:last-child');
        if (fpsText) {
            fpsText.textContent = this.currentFPS.toString();
        }
    }

    /**
     * Update debug info
     */
    private updateDebugInfo(): void {
        if (!this.debugInfo) return;
        
        this.debugInfo.innerHTML = `
            <div>Level: ${this.currentLevel}</div>
            <div>Time: ${this.formatTime(this.currentTime)}</div>
            <div>Health: ${this.currentHealth}/${this.maxHealth}</div>
            <div>Armor: ${this.currentArmor}/${this.maxArmor}</div>
            <div>Ammo: ${this.currentAmmo}/${this.maxAmmo}</div>
            <div>Weapon: ${this.currentWeapon}</div>
        `;
    }

    /**
     * Format time as string
     */
    private formatTime(timeInSeconds: number): string {
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Update health
     */
    public updateHealth(health: number, maxHealth: number): void {
        this.currentHealth = health;
        this.maxHealth = maxHealth;
    }

    /**
     * Update armor
     */
    public updateArmor(armor: number, maxArmor: number): void {
        this.currentArmor = armor;
        this.maxArmor = maxArmor;
    }

    /**
     * Update ammo
     */
    public updateAmmo(current: number, max: number): void {
        this.currentAmmo = current;
        this.maxAmmo = max;
    }

    /**
     * Update weapon
     */
    public updateWeapon(weaponId: string, _weapon: any): void {
        this.currentWeapon = weaponId;
    }

    /**
     * Update FPS
     */
    public updateFPS(fps: number): void {
        this.currentFPS = Math.round(fps);
    }

    /**
     * Update level
     */
    public updateLevel(level: string): void {
        this.currentLevel = level;
    }

    /**
     * Update time
     */
    public updateTime(time: number): void {
        this.currentTime = time;
    }

    /**
     * Show message
     */
    public showMessage(message: string, duration: number = 3.0): void {
        if (!this.messageDisplay) return;
        
        this.messageDisplay.textContent = message;
        this.messageDisplay.style.display = 'block';
        
        setTimeout(() => {
            this.messageDisplay!.style.display = 'none';
        }, duration * 1000);
    }

    /**
     * Show damage indicator
     */
    public showDamageIndicator(_direction: number, intensity: number): void {
        if (!this.damageIndicator) return;
        
        // Create red overlay effect
        this.damageIndicator.style.display = 'block';
        this.damageIndicator.style.background = `rgba(255, 0, 0, ${intensity * 0.3})`;
        
        setTimeout(() => {
            this.damageIndicator!.style.display = 'none';
        }, 200);
    }

    /**
     * Toggle debug info
     */
    public toggleDebugInfo(): void {
        this.debugInfoVisible = !this.debugInfoVisible;
        this.setDebugInfoVisible(this.debugInfoVisible);
    }

    /**
     * Set HUD visibility
     */
    public setVisible(_visible: boolean): void {
        // this.visible = visible;
        const hud = document.getElementById('hud');
        if (hud) {
            hud.style.display = _visible ? 'block' : 'none';
        }
    }

    /**
     * Set crosshair visibility
     */
    public setCrosshairVisible(visible: boolean): void {
        // this.crosshairVisible = visible;
        if (this.crosshair) {
            this.crosshair.style.display = visible ? 'block' : 'none';
        }
    }

    /**
     * Set FPS counter visibility
     */
    public setFPSVisible(visible: boolean): void {
        // this.fpsVisible = visible;
        if (this.fpsCounter) {
            this.fpsCounter.style.display = visible ? 'block' : 'none';
        }
    }

    /**
     * Set debug info visibility
     */
    public setDebugInfoVisible(visible: boolean): void {
        this.debugInfoVisible = visible;
        if (this.debugInfo) {
            this.debugInfo.style.display = visible ? 'block' : 'none';
        }
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        const hud = document.getElementById('hud');
        if (hud) {
            hud.remove();
        }
    }
}
