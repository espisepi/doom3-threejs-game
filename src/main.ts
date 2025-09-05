import { GameEngine } from '@engine/core/GameEngine';
import { AssetLoader } from './utils/AssetLoader';

class Doom3Game {
    private engine: GameEngine;
    private assetLoader: AssetLoader;

    constructor() {
        this.assetLoader = new AssetLoader();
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
            this.assetLoader.loadingManager.onProgress = (progress: number) => {
                loadingProgress.style.width = `${progress * 100}%`;
            };

            this.assetLoader.loadingManager.onComplete = () => {
                loadingText.textContent = 'Initializing game...';
            };
        }
    }

    private async loadAssets(): Promise<void> {
        // Load all game assets
        await this.assetLoader.loadAllAssets();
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

// Initialize the game when DOM is loaded (only once)
let gameInstance: Doom3Game | null = null;

document.addEventListener('DOMContentLoaded', () => {
    if (!gameInstance) {
        gameInstance = new Doom3Game();
    }
});
