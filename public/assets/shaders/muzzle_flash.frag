// Muzzle Flash Fragment Shader
uniform vec3 color;
uniform float intensity;
uniform float time;

varying vec2 vUv;
varying float vTime;

void main() {
    // Create radial gradient
    vec2 center = vec2(0.5, 0.5);
    float dist = distance(vUv, center);
    
    // Create pulsing effect
    float pulse = sin(vTime * 20.0) * 0.5 + 0.5;
    
    // Create flash effect
    float flash = 1.0 - smoothstep(0.0, 0.5, dist);
    flash *= pulse * intensity;
    
    // Add noise for realism
    float noise = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
    flash *= (0.8 + noise * 0.4);
    
    vec3 finalColor = color * flash;
    
    gl_FragColor = vec4(finalColor, flash);
}
