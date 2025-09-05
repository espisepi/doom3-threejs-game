import { GameEngine } from '@engine/core/GameEngine';
import { LoadingManager } from '@engine/core/LoadingManager';

class Doom3Game {
    private engine: GameEngine;
    private loadingManager: LoadingManager;

    constructor() {
        this.loadingManager = new LoadingManager();
        this.engine = new GameEngine();
        this.init();
    }

    private async init(): Promise<void> {
        try {
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize engine systems
            await this.engine.initialize();
            
            // Load game assets
            await this.loadAssets();
            
            // Start the game
            this.startGame();
            
        } catch (error) {
            console.error('Failed to initialize game:', error);
            this.showError('Failed to initialize game. Please refresh the page.');
        }
    }

    private showLoadingScreen(): void {
        const loadingScreen = document.getElementById('loadingScreen');
        const loadingText = document.getElementById('loadingText');
        const loadingProgress = document.getElementById('loadingProgress');
        
        if (loadingScreen && loadingText && loadingProgress) {
            loadingScreen.classList.remove('hidden');
            
            // Update loading progress
            this.loadingManager.onProgress = (progress: number) => {
                loadingProgress.style.width = `${progress * 100}%`;
            };
            
            this.loadingManager.onComplete = () => {
                loadingText.textContent = 'Initializing game...';
            };
        }
    }

    private async loadAssets(): Promise<void> {
        // Load core assets
        await this.loadingManager.loadAssets([
            { type: 'texture', path: '/assets/textures/wall_diffuse.jpg' },
            { type: 'texture', path: '/assets/textures/wall_normal.jpg' },
            { type: 'model', path: '/assets/models/player.glb' },
            { type: 'sound', path: '/assets/sounds/ambient.mp3' },
            { type: 'shader', path: '/assets/shaders/doom3.vert' },
            { type: 'shader', path: '/assets/shaders/doom3.frag' }
        ]);
    }

    private startGame(): void {
        // Hide loading screen
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('hidden');
        }
        
        // Start game loop
        this.engine.start();
    }

    private showError(message: string): void {
        const loadingScreen = document.getElementById('loadingScreen');
        const loadingText = document.getElementById('loadingText');
        
        if (loadingScreen && loadingText) {
            loadingText.textContent = message;
            loadingText.style.color = '#ff4444';
        }
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Doom3Game();
});
