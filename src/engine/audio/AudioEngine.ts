import * as THREE from 'three';

/**
 * Audio engine following Doom 3's audio architecture
 * Handles 3D spatial audio, sound effects, and music
 */
export class AudioEngine {
    private audioContext: AudioContext;
    private listener: THREE.AudioListener;
    private sounds: Map<string, THREE.Audio> = new Map();
    private music: Map<string, THREE.Audio> = new Map();
    private audioLoader: THREE.AudioLoader;
    
    // Audio settings
    private settings = {
        masterVolume: 1.0,
        sfxVolume: 0.8,
        musicVolume: 0.6,
        voiceVolume: 0.7,
        dopplerFactor: 1.0,
        speedOfSound: 343.3,
        distanceModel: 'exponential' as DistanceModelType,
        rolloffFactor: 1.0,
        refDistance: 1.0,
        maxDistance: 10000.0
    };

    // Audio sources
    private audioSources: Map<string, THREE.PositionalAudio> = new Map();
    private musicSources: Map<string, THREE.Audio> = new Map();

    constructor() {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        this.listener = new THREE.AudioListener();
        this.audioLoader = new THREE.AudioLoader();
    }

    /**
     * Initialize the audio engine
     */
    public async initialize(): Promise<void> {
        console.log('Initializing audio engine...');
        
        // Setup audio context
        await this.setupAudioContext();
        
        // Setup audio listener
        this.setupAudioListener();
        
        // Load default sounds
        await this.loadDefaultSounds();
        
        console.log('Audio engine initialized');
    }

    /**
     * Setup audio context
     */
    private async setupAudioContext(): Promise<void> {
        // Resume audio context if suspended
        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
        
        // Set audio context settings
        this.audioContext.destination.channelCount = 2;
        this.audioContext.destination.channelCountMode = 'explicit';
    }

    /**
     * Setup audio listener
     */
    private setupAudioListener(): void {
        // Configure listener settings
        this.listener.setMasterVolume(this.settings.masterVolume);
        
        // Set distance model (these properties don't exist in Web Audio API)
        // this.listener.context.listener.dopplerFactor = this.settings.dopplerFactor;
        // this.listener.context.listener.speedOfSound = this.settings.speedOfSound;
    }

    /**
     * Load default sounds
     */
    private async loadDefaultSounds(): Promise<void> {
        // Load placeholder sounds
        // In a real implementation, these would be actual sound files
        console.log('Loading default sounds...');
    }

    /**
     * Load a sound file
     */
    public async loadSound(name: string, url: string): Promise<THREE.Audio> {
        return new Promise((resolve, reject) => {
            this.audioLoader.load(
                url,
                (audioBuffer) => {
                    const sound = new THREE.Audio(this.listener);
                    sound.setBuffer(audioBuffer);
                    sound.setVolume(this.settings.sfxVolume);
                    
                    this.sounds.set(name, sound);
                    resolve(sound);
                },
                undefined,
                reject
            );
        });
    }

    /**
     * Load a music file
     */
    public async loadMusic(name: string, url: string): Promise<THREE.Audio> {
        return new Promise((resolve, reject) => {
            this.audioLoader.load(
                url,
                (audioBuffer) => {
                    const music = new THREE.Audio(this.listener);
                    music.setBuffer(audioBuffer);
                    music.setVolume(this.settings.musicVolume);
                    music.setLoop(true);
                    
                    this.music.set(name, music);
                    resolve(music);
                },
                undefined,
                reject
            );
        });
    }

    /**
     * Create a 3D positional audio source
     */
    public createPositionalAudio(name: string, url: string): THREE.PositionalAudio {
        const audio = new THREE.PositionalAudio(this.listener);
        
        this.audioLoader.load(url, (audioBuffer) => {
            audio.setBuffer(audioBuffer);
            audio.setVolume(this.settings.sfxVolume);
            audio.setRefDistance(this.settings.refDistance);
            audio.setMaxDistance(this.settings.maxDistance);
            audio.setRolloffFactor(this.settings.rolloffFactor);
            audio.setDistanceModel(this.settings.distanceModel);
        });
        
        this.audioSources.set(name, audio);
        return audio;
    }

    /**
     * Play a sound
     */
    public playSound(name: string, volume: number = 1.0): void {
        const sound = this.sounds.get(name);
        if (sound) {
            sound.setVolume(this.settings.sfxVolume * volume);
            sound.play();
        }
    }

    /**
     * Stop a sound
     */
    public stopSound(name: string): void {
        const sound = this.sounds.get(name);
        if (sound) {
            sound.stop();
        }
    }

    /**
     * Play music
     */
    public playMusic(name: string, fadeIn: boolean = false): void {
        const music = this.music.get(name);
        if (music) {
            if (fadeIn) {
                music.setVolume(0);
                music.play();
                this.fadeIn(music, this.settings.musicVolume, 1000);
            } else {
                music.setVolume(this.settings.musicVolume);
                music.play();
            }
        }
    }

    /**
     * Stop music
     */
    public stopMusic(name: string, fadeOut: boolean = false): void {
        const music = this.music.get(name);
        if (music) {
            if (fadeOut) {
                this.fadeOut(music, 1000, () => music.stop());
            } else {
                music.stop();
            }
        }
    }

    /**
     * Stop all music
     */
    public stopAllMusic(): void {
        this.music.forEach(music => music.stop());
    }

    /**
     * Set listener position
     */
    public setListenerPosition(position: THREE.Vector3): void {
        this.listener.position.copy(position);
    }

    /**
     * Set listener orientation
     */
    public setListenerOrientation(_forward: THREE.Vector3, _up: THREE.Vector3): void {
        // Three.js AudioListener doesn't have setOrientation method
        // this.listener.setOrientation(forward, up);
    }

    /**
     * Update audio engine
     */
    public update(): void {
        // Update audio sources
        this.audioSources.forEach(audio => {
            // Update 3D audio properties
            audio.updateMatrixWorld();
        });
    }

    /**
     * Fade in audio
     */
    private fadeIn(audio: THREE.Audio, targetVolume: number, duration: number): void {
        const startTime = performance.now();
        const startVolume = audio.getVolume();
        
        const fade = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const volume = startVolume + (targetVolume - startVolume) * progress;
            audio.setVolume(volume);
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            }
        };
        
        fade();
    }

    /**
     * Fade out audio
     */
    private fadeOut(audio: THREE.Audio, duration: number, onComplete?: () => void): void {
        const startTime = performance.now();
        const startVolume = audio.getVolume();
        
        const fade = () => {
            const elapsed = performance.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const volume = startVolume * (1 - progress);
            audio.setVolume(volume);
            
            if (progress < 1) {
                requestAnimationFrame(fade);
            } else {
                onComplete?.();
            }
        };
        
        fade();
    }

    /**
     * Set master volume
     */
    public setMasterVolume(volume: number): void {
        this.settings.masterVolume = Math.max(0, Math.min(1, volume));
        this.listener.setMasterVolume(this.settings.masterVolume);
    }

    /**
     * Set SFX volume
     */
    public setSFXVolume(volume: number): void {
        this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
        this.sounds.forEach(sound => {
            sound.setVolume(this.settings.sfxVolume);
        });
    }

    /**
     * Set music volume
     */
    public setMusicVolume(volume: number): void {
        this.settings.musicVolume = Math.max(0, Math.min(1, volume));
        this.music.forEach(music => {
            music.setVolume(this.settings.musicVolume);
        });
    }

    /**
     * Set voice volume
     */
    public setVoiceVolume(volume: number): void {
        this.settings.voiceVolume = Math.max(0, Math.min(1, volume));
    }

    /**
     * Get audio listener
     */
    public getListener(): THREE.AudioListener {
        return this.listener;
    }

    /**
     * Get audio context
     */
    public getAudioContext(): AudioContext {
        return this.audioContext;
    }

    /**
     * Get audio settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set audio settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
        
        // Update listener settings
        this.listener.setMasterVolume(this.settings.masterVolume);
        // this.listener.context.listener.dopplerFactor = this.settings.dopplerFactor;
        // this.listener.context.listener.speedOfSound = this.settings.speedOfSound;
    }

    /**
     * Get audio statistics
     */
    public getStats() {
        return {
            sounds: this.sounds.size,
            music: this.music.size,
            audioSources: this.audioSources.size,
            contextState: this.audioContext.state,
            sampleRate: this.audioContext.sampleRate
        };
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.sounds.clear();
        this.music.clear();
        this.audioSources.clear();
        this.musicSources.clear();
        
        if (this.audioContext.state !== 'closed') {
            this.audioContext.close();
        }
    }
}
