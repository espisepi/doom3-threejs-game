import * as THREE from 'three';

/**
 * Lighting system following Doom 3's advanced lighting architecture
 * Handles dynamic lighting, shadows, and atmospheric effects
 */
export class LightingSystem {
    private ambientLight: THREE.AmbientLight;
    private directionalLight: THREE.DirectionalLight;
    private pointLights: THREE.PointLight[] = [];
    private spotLights: THREE.SpotLight[] = [];
    
    // Lighting settings
    private settings = {
        ambientIntensity: 0.1,
        directionalIntensity: 0.8,
        shadowMapSize: 2048,
        shadowCameraNear: 0.1,
        shadowCameraFar: 100,
        shadowBias: -0.0001
    };

    // Dynamic lighting effects
    private flickerLights: FlickerLight[] = [];
    private pulseLights: PulseLight[] = [];
    private colorLights: ColorLight[] = [];

    constructor() {
        this.ambientLight = new THREE.AmbientLight(0x404040, this.settings.ambientIntensity);
        this.directionalLight = new THREE.DirectionalLight(0xffffff, this.settings.directionalIntensity);
    }

    /**
     * Initialize the lighting system
     */
    public async initialize(): Promise<void> {
        console.log('Initializing lighting system...');
        
        // Setup ambient light
        this.setupAmbientLight();
        
        // Setup directional light (sun/moon)
        this.setupDirectionalLight();
        
        // Create default scene lights
        this.createDefaultLights();
        
        console.log('Lighting system initialized');
    }

    /**
     * Setup ambient light
     */
    private setupAmbientLight(): void {
        this.ambientLight.color.setHex(0x404040);
        this.ambientLight.intensity = this.settings.ambientIntensity;
    }

    /**
     * Setup directional light (main light source)
     */
    private setupDirectionalLight(): void {
        this.directionalLight.position.set(10, 10, 5);
        this.directionalLight.target.position.set(0, 0, 0);
        
        // Configure shadows
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.mapSize.width = this.settings.shadowMapSize;
        this.directionalLight.shadow.mapSize.height = this.settings.shadowMapSize;
        this.directionalLight.shadow.camera.near = this.settings.shadowCameraNear;
        this.directionalLight.shadow.camera.far = this.settings.shadowCameraFar;
        this.directionalLight.shadow.bias = this.settings.shadowBias;
        
        // Set shadow camera size
        this.directionalLight.shadow.camera.left = -20;
        this.directionalLight.shadow.camera.right = 20;
        this.directionalLight.shadow.camera.top = 20;
        this.directionalLight.shadow.camera.bottom = -20;
    }

    /**
     * Create default scene lights
     */
    private createDefaultLights(): void {
        // Create some atmospheric point lights
        this.createPointLight(new THREE.Vector3(5, 3, 0), 0xff4444, 2, 10);
        this.createPointLight(new THREE.Vector3(-5, 3, 0), 0x4444ff, 2, 10);
        this.createPointLight(new THREE.Vector3(0, 3, 5), 0x44ff44, 2, 10);
        
        // Create a flickering light for atmosphere
        const flickerLight = this.createPointLight(new THREE.Vector3(0, 2, -3), 0xffaa00, 1.5, 8);
        this.addFlickerEffect(flickerLight, 0.1, 0.5);
    }

    /**
     * Create a point light
     */
    public createPointLight(
        position: THREE.Vector3, 
        color: number, 
        intensity: number, 
        distance: number
    ): THREE.PointLight {
        const light = new THREE.PointLight(color, intensity, distance);
        light.position.copy(position);
        light.castShadow = true;
        
        // Configure shadow
        light.shadow.mapSize.width = 1024;
        light.shadow.mapSize.height = 1024;
        light.shadow.camera.near = 0.1;
        light.shadow.camera.far = distance;
        
        this.pointLights.push(light);
        return light;
    }

    /**
     * Create a spot light
     */
    public createSpotLight(
        position: THREE.Vector3,
        target: THREE.Vector3,
        color: number,
        intensity: number,
        distance: number,
        angle: number,
        penumbra: number
    ): THREE.SpotLight {
        const light = new THREE.SpotLight(color, intensity, distance, angle, penumbra);
        light.position.copy(position);
        light.target.position.copy(target);
        light.castShadow = true;
        
        // Configure shadow
        light.shadow.mapSize.width = 1024;
        light.shadow.mapSize.height = 1024;
        light.shadow.camera.near = 0.1;
        light.shadow.camera.far = distance;
        
        this.spotLights.push(light);
        return light;
    }

    /**
     * Add flicker effect to a light
     */
    public addFlickerEffect(
        light: THREE.PointLight | THREE.SpotLight,
        minIntensity: number,
        maxIntensity: number
    ): void {
        const flickerLight = new FlickerLight(light, minIntensity, maxIntensity);
        this.flickerLights.push(flickerLight);
    }

    /**
     * Add pulse effect to a light
     */
    public addPulseEffect(
        light: THREE.PointLight | THREE.SpotLight,
        baseIntensity: number,
        pulseIntensity: number,
        speed: number
    ): void {
        const pulseLight = new PulseLight(light, baseIntensity, pulseIntensity, speed);
        this.pulseLights.push(pulseLight);
    }

    /**
     * Add color change effect to a light
     */
    public addColorEffect(
        light: THREE.PointLight | THREE.SpotLight,
        colors: number[],
        speed: number
    ): void {
        const colorLight = new ColorLight(light, colors, speed);
        this.colorLights.push(colorLight);
    }

    /**
     * Update lighting system
     */
    public update(): void {
        // Update flicker effects
        this.flickerLights.forEach(flicker => flicker.update());
        
        // Update pulse effects
        this.pulseLights.forEach(pulse => pulse.update());
        
        // Update color effects
        this.colorLights.forEach(color => color.update());
    }

    /**
     * Set ambient light intensity
     */
    public setAmbientIntensity(intensity: number): void {
        this.ambientLight.intensity = intensity;
        this.settings.ambientIntensity = intensity;
    }

    /**
     * Set directional light intensity
     */
    public setDirectionalIntensity(intensity: number): void {
        this.directionalLight.intensity = intensity;
        this.settings.directionalIntensity = intensity;
    }

    /**
     * Set directional light color
     */
    public setDirectionalColor(color: number): void {
        this.directionalLight.color.setHex(color);
    }

    /**
     * Set directional light position
     */
    public setDirectionalPosition(position: THREE.Vector3): void {
        this.directionalLight.position.copy(position);
    }

    /**
     * Get ambient light
     */
    public getAmbientLight(): THREE.AmbientLight {
        return this.ambientLight;
    }

    /**
     * Get directional light
     */
    public getDirectionalLight(): THREE.DirectionalLight {
        return this.directionalLight;
    }

    /**
     * Get all point lights
     */
    public getPointLights(): THREE.PointLight[] {
        return [...this.pointLights];
    }

    /**
     * Get all spot lights
     */
    public getSpotLights(): THREE.SpotLight[] {
        return [...this.spotLights];
    }

    /**
     * Remove a light
     */
    public removeLight(light: THREE.Light): void {
        const pointIndex = this.pointLights.indexOf(light as THREE.PointLight);
        if (pointIndex !== -1) {
            this.pointLights.splice(pointIndex, 1);
        }
        
        const spotIndex = this.spotLights.indexOf(light as THREE.SpotLight);
        if (spotIndex !== -1) {
            this.spotLights.splice(spotIndex, 1);
        }
    }

    /**
     * Get lighting settings
     */
    public getSettings() {
        return { ...this.settings };
    }

    /**
     * Set lighting settings
     */
    public setSettings(settings: Partial<typeof this.settings>): void {
        Object.assign(this.settings, settings);
    }

    /**
     * Cleanup resources
     */
    public cleanup(): void {
        this.pointLights.forEach(light => light.dispose());
        this.spotLights.forEach(light => light.dispose());
        this.pointLights = [];
        this.spotLights = [];
        this.flickerLights = [];
        this.pulseLights = [];
        this.colorLights = [];
    }
}

/**
 * Flicker light effect
 */
class FlickerLight {
    private light: THREE.PointLight | THREE.SpotLight;
    private minIntensity: number;
    private maxIntensity: number;
    private baseIntensity: number;
    private time: number = 0;

    constructor(light: THREE.PointLight | THREE.SpotLight, minIntensity: number, maxIntensity: number) {
        this.light = light;
        this.minIntensity = minIntensity;
        this.maxIntensity = maxIntensity;
        this.baseIntensity = light.intensity;
    }

    public update(): void {
        this.time += 0.016; // Assume 60 FPS
        
        // Random flicker pattern
        const flicker = Math.random() * (this.maxIntensity - this.minIntensity) + this.minIntensity;
        this.light.intensity = this.baseIntensity * flicker;
    }
}

/**
 * Pulse light effect
 */
class PulseLight {
    private light: THREE.PointLight | THREE.SpotLight;
    private baseIntensity: number;
    private pulseIntensity: number;
    private speed: number;
    private time: number = 0;

    constructor(light: THREE.PointLight | THREE.SpotLight, baseIntensity: number, pulseIntensity: number, speed: number) {
        this.light = light;
        this.baseIntensity = baseIntensity;
        this.pulseIntensity = pulseIntensity;
        this.speed = speed;
    }

    public update(): void {
        this.time += 0.016 * this.speed;
        
        const pulse = Math.sin(this.time) * 0.5 + 0.5;
        this.light.intensity = this.baseIntensity + (this.pulseIntensity * pulse);
    }
}

/**
 * Color changing light effect
 */
class ColorLight {
    private light: THREE.PointLight | THREE.SpotLight;
    private colors: number[];
    private speed: number;
    private time: number = 0;
    private currentColorIndex: number = 0;

    constructor(light: THREE.PointLight | THREE.SpotLight, colors: number[], speed: number) {
        this.light = light;
        this.colors = colors;
        this.speed = speed;
    }

    public update(): void {
        this.time += 0.016 * this.speed;
        
        if (this.time >= 1) {
            this.time = 0;
            this.currentColorIndex = (this.currentColorIndex + 1) % this.colors.length;
        }
        
        const currentColor = this.colors[this.currentColorIndex];
        const nextColor = this.colors[(this.currentColorIndex + 1) % this.colors.length];
        
        // Interpolate between colors
        const r = this.interpolateColor(currentColor >> 16 & 0xff, nextColor >> 16 & 0xff, this.time);
        const g = this.interpolateColor(currentColor >> 8 & 0xff, nextColor >> 8 & 0xff, this.time);
        const b = this.interpolateColor(currentColor & 0xff, nextColor & 0xff, this.time);
        
        this.light.color.setRGB(r / 255, g / 255, b / 255);
    }

    private interpolateColor(start: number, end: number, t: number): number {
        return Math.round(start + (end - start) * t);
    }
}
