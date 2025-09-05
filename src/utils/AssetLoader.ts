import * as THREE from 'three';
import { LoadingManager } from '@engine/core/LoadingManager';

/**
 * Utility class for loading game assets
 * Handles loading of textures, models, sounds, and other resources
 */
export class AssetLoader {
    public loadingManager: LoadingManager;
    private loadedAssets: Map<string, any> = new Map();

    constructor() {
        this.loadingManager = new LoadingManager();
    }

    /**
     * Load all game assets
     */
    public async loadAllAssets(): Promise<void> {
        console.log('Loading all game assets...');

        const assets: any = [
            // Textures
            { type: 'texture', path: '/assets/textures/wall_diffuse.svg', name: 'wall_diffuse' },
            { type: 'texture', path: '/assets/textures/wall_normal.svg', name: 'wall_normal' },
            { type: 'texture', path: '/assets/textures/floor_diffuse.svg', name: 'floor_diffuse' },
            { type: 'texture', path: '/assets/textures/metal_diffuse.svg', name: 'metal_diffuse' },

            // Models
            { type: 'json', path: '/assets/models/player.json', name: 'player_model' },
            { type: 'json', path: '/assets/models/enemy.json', name: 'enemy_model' },
            { type: 'json', path: '/assets/models/barrel.json', name: 'barrel_model' },
            { type: 'json', path: '/assets/models/crate.json', name: 'crate_model' },

            // Sounds
            { type: 'json', path: '/assets/sounds/ambient.json', name: 'ambient_sound' },
            { type: 'json', path: '/assets/sounds/gunshot.json', name: 'gunshot_sound' },
            { type: 'json', path: '/assets/sounds/footstep.json', name: 'footstep_sound' },
            { type: 'json', path: '/assets/sounds/jump.json', name: 'jump_sound' },
            { type: 'json', path: '/assets/sounds/damage.json', name: 'damage_sound' },
            { type: 'json', path: '/assets/sounds/heal.json', name: 'heal_sound' },
            { type: 'json', path: '/assets/sounds/armor.json', name: 'armor_sound' },
            { type: 'json', path: '/assets/sounds/ammo.json', name: 'ammo_sound' },
            { type: 'json', path: '/assets/sounds/death.json', name: 'death_sound' },

            // Shaders
            { type: 'shader', path: '/assets/shaders/doom3.vert', name: 'doom3_vertex' },
            { type: 'shader', path: '/assets/shaders/doom3.frag', name: 'doom3_fragment' },
            { type: 'shader', path: '/assets/shaders/muzzle_flash.vert', name: 'muzzle_flash_vertex' },
            { type: 'shader', path: '/assets/shaders/muzzle_flash.frag', name: 'muzzle_flash_fragment' },

            // Configurations
            { type: 'json', path: '/assets/config/game_config.json', name: 'game_config' },
            { type: 'json', path: '/assets/weapons/weapons_config.json', name: 'weapons_config' },
            { type: 'json', path: '/assets/enemies/enemies_config.json', name: 'enemies_config' },
            { type: 'json', path: '/assets/levels/test_level.json', name: 'test_level' }
        ];

        try {
            await this.loadingManager.loadAssets(assets);

            // Store loaded assets
            assets.forEach((asset: any) => {
                const loadedAsset = this.loadingManager.getAsset(asset.path);
                if (loadedAsset) {
                    this.loadedAssets.set(asset.name, loadedAsset);
                }
            });

            console.log('All assets loaded successfully');
        } catch (error) {
            console.error('Failed to load assets:', error);
            throw error;
        }
    }

    /**
     * Get a loaded asset by name
     */
    public getAsset(name: string): any {
        return this.loadedAssets.get(name);
    }

    /**
     * Check if an asset is loaded
     */
    public hasAsset(name: string): boolean {
        return this.loadedAssets.has(name);
    }

    /**
     * Get all loaded assets
     */
    public getAllAssets(): Map<string, any> {
        return new Map(this.loadedAssets);
    }

    /**
     * Create a texture from loaded asset
     */
    public createTexture(assetName: string): THREE.Texture | null {
        const asset = this.getAsset(assetName);
        if (!asset) return null;

        // For SVG textures, we need to create a canvas texture
        if (assetName.includes('svg')) {
            return this.createSVGTexture(asset);
        }

        return asset;
    }

    /**
     * Create SVG texture
     */
    private createSVGTexture(svgContent: string): THREE.Texture {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 256;

        const img = new Image();
        img.onload = () => {
            if (ctx) {
                ctx.drawImage(img, 0, 0, 256, 256);
            }
        };
        img.src = 'data:image/svg+xml;base64,' + btoa(svgContent);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;

        return texture;
    }

    /**
     * Create a material from loaded assets
     */
    public createMaterial(materialName: string): THREE.Material | null {
        switch (materialName) {
            case 'wall':
                return new THREE.MeshLambertMaterial({
                    map: this.createTexture('wall_diffuse'),
                    normalMap: this.createTexture('wall_normal') ?? undefined
                });
            case 'floor':
                return new THREE.MeshLambertMaterial({
                    map: this.createTexture('floor_diffuse')
                });
            case 'metal':
                return new THREE.MeshLambertMaterial({
                    map: this.createTexture('metal_diffuse')
                });
            default:
                return new THREE.MeshLambertMaterial({ color: 0x808080 });
        }
    }

    /**
     * Get game configuration
     */
    public getGameConfig(): any {
        return this.getAsset('game_config');
    }

    /**
     * Get weapons configuration
     */
    public getWeaponsConfig(): any {
        return this.getAsset('weapons_config');
    }

    /**
     * Get enemies configuration
     */
    public getEnemiesConfig(): any {
        return this.getAsset('enemies_config');
    }

    /**
     * Get level data
     */
    public getLevelData(levelName: string): any {
        return this.getAsset(levelName);
    }

    /**
     * Get sound data
     */
    public getSoundData(soundName: string): any {
        return this.getAsset(soundName + '_sound');
    }

    /**
     * Get shader source
     */
    public getShaderSource(shaderName: string): string | null {
        return this.getAsset(shaderName);
    }

    /**
     * Clear all loaded assets
     */
    public clear(): void {
        this.loadedAssets.clear();
        this.loadingManager.clear();
    }
}
