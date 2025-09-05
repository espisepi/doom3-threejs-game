import * as THREE from 'three';

export interface AssetDefinition {
    type: 'texture' | 'model' | 'sound' | 'shader' | 'json';
    path: string;
    name?: string;
    options?: any;
}

export interface LoadingProgress {
    loaded: number;
    total: number;
    percentage: number;
    currentAsset: string;
}

/**
 * Loading manager for handling asset loading with progress tracking
 * Similar to Doom 3's resource management system
 */
export class LoadingManager {
    private loader: THREE.LoadingManager;
    private assets: Map<string, any> = new Map();
    private loadingQueue: AssetDefinition[] = [];
    private loadedCount: number = 0;
    
    public onProgress?: (progress: number) => void;
    public onComplete?: () => void;
    public onError?: (error: Error) => void;

    constructor() {
        this.loader = new THREE.LoadingManager();
        this.setupLoader();
    }

    /**
     * Load a list of assets
     */
    public async loadAssets(assets: AssetDefinition[]): Promise<void> {
        this.loadingQueue = [...assets];
        this.loadedCount = 0;

        console.log(`Loading ${assets.length} assets...`);

        for (const asset of assets) {
            try {
                await this.loadAsset(asset);
                this.loadedCount++;
                
                const progress = this.loadedCount / this.loadingQueue.length;
                this.onProgress?.(progress);
                
                console.log(`Loaded ${asset.path} (${Math.round(progress * 100)}%)`);
                
            } catch (error) {
                console.error(`Failed to load ${asset.path}:`, error);
                this.onError?.(error as Error);
                throw error;
            }
        }

        this.onComplete?.();
        console.log('All assets loaded successfully');
    }

    /**
     * Load a single asset
     */
    private async loadAsset(asset: AssetDefinition): Promise<any> {
        const assetName = asset.name || asset.path;
        
        switch (asset.type) {
            case 'texture':
                return await this.loadTexture(asset.path, asset.options);
            
            case 'model':
                return await this.loadModel(asset.path, asset.options);
            
            case 'sound':
                return await this.loadSound(asset.path, asset.options);
            
            case 'shader':
                return await this.loadShader(asset.path);
            
            case 'json':
                return await this.loadJSON(asset.path);
            
            default:
                throw new Error(`Unknown asset type: ${asset.type}`);
        }
    }

    /**
     * Load a texture
     */
    private async loadTexture(path: string, options?: any): Promise<THREE.Texture> {
        return new Promise((resolve, reject) => {
            const loader = new THREE.TextureLoader();
            
            loader.load(
                path,
                (texture) => {
                    // Apply options if provided
                    if (options) {
                        if (options.wrapS !== undefined) texture.wrapS = options.wrapS;
                        if (options.wrapT !== undefined) texture.wrapT = options.wrapT;
                        if (options.minFilter !== undefined) texture.minFilter = options.minFilter;
                        if (options.magFilter !== undefined) texture.magFilter = options.magFilter;
                        if (options.generateMipmaps !== undefined) texture.generateMipmaps = options.generateMipmaps;
                    }
                    
                    this.assets.set(path, texture);
                    resolve(texture);
                },
                undefined,
                reject
            );
        });
    }

    /**
     * Load a 3D model
     */
    private async loadModel(path: string, options?: any): Promise<THREE.Group> {
        return new Promise((resolve, reject) => {
            const loader = new THREE.GLTFLoader();
            
            loader.load(
                path,
                (gltf) => {
                    const model = gltf.scene;
                    
                    // Apply options if provided
                    if (options) {
                        if (options.scale !== undefined) {
                            model.scale.setScalar(options.scale);
                        }
                        if (options.position !== undefined) {
                            model.position.set(options.position.x, options.position.y, options.position.z);
                        }
                        if (options.rotation !== undefined) {
                            model.rotation.set(options.rotation.x, options.rotation.y, options.rotation.z);
                        }
                    }
                    
                    this.assets.set(path, model);
                    resolve(model);
                },
                undefined,
                reject
            );
        });
    }

    /**
     * Load a sound file
     */
    private async loadSound(path: string, options?: any): Promise<AudioBuffer> {
        return new Promise((resolve, reject) => {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const request = new XMLHttpRequest();
            
            request.open('GET', path, true);
            request.responseType = 'arraybuffer';
            
            request.onload = () => {
                audioContext.decodeAudioData(request.response)
                    .then((audioBuffer) => {
                        this.assets.set(path, audioBuffer);
                        resolve(audioBuffer);
                    })
                    .catch(reject);
            };
            
            request.onerror = reject;
            request.send();
        });
    }

    /**
     * Load a shader file
     */
    private async loadShader(path: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const request = new XMLHttpRequest();
            
            request.open('GET', path, true);
            request.responseType = 'text';
            
            request.onload = () => {
                this.assets.set(path, request.responseText);
                resolve(request.responseText);
            };
            
            request.onerror = reject;
            request.send();
        });
    }

    /**
     * Load a JSON file
     */
    private async loadJSON(path: string): Promise<any> {
        return new Promise((resolve, reject) => {
            const request = new XMLHttpRequest();
            
            request.open('GET', path, true);
            request.responseType = 'json';
            
            request.onload = () => {
                this.assets.set(path, request.response);
                resolve(request.response);
            };
            
            request.onerror = reject;
            request.send();
        });
    }

    /**
     * Get a loaded asset
     */
    public getAsset(path: string): any {
        return this.assets.get(path);
    }

    /**
     * Check if an asset is loaded
     */
    public hasAsset(path: string): boolean {
        return this.assets.has(path);
    }

    /**
     * Setup the Three.js loading manager
     */
    private setupLoader(): void {
        this.loader.onStart = (url, itemsLoaded, itemsTotal) => {
            console.log(`Started loading: ${url} (${itemsLoaded}/${itemsTotal})`);
        };

        this.loader.onLoad = () => {
            console.log('Loading complete');
        };

        this.loader.onProgress = (url, itemsLoaded, itemsTotal) => {
            const progress = itemsLoaded / itemsTotal;
            console.log(`Loading progress: ${Math.round(progress * 100)}%`);
        };

        this.loader.onError = (url) => {
            console.error(`Error loading: ${url}`);
        };
    }

    /**
     * Clear all loaded assets
     */
    public clear(): void {
        this.assets.clear();
        this.loadingQueue = [];
        this.loadedCount = 0;
    }

    /**
     * Get loading statistics
     */
    public getStats() {
        return {
            loaded: this.loadedCount,
            total: this.loadingQueue.length,
            percentage: this.loadingQueue.length > 0 ? (this.loadedCount / this.loadingQueue.length) * 100 : 0
        };
    }
}
