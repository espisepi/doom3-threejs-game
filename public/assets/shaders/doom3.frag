// Doom 3 Style Fragment Shader
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D diffuseMap;
uniform sampler2D normalMap;
uniform vec3 ambientLightColor;
uniform vec3 directionalLightColor;
uniform vec3 directionalLightDirection;

varying vec3 vNormal;
varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vWorldPosition;

void main() {
    // Sample textures
    vec4 diffuseColor = texture2D(diffuseMap, vUv);
    vec3 normalMapSample = texture2D(normalMap, vUv).rgb;
    
    // Calculate lighting
    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(-directionalLightDirection);
    
    // Ambient lighting
    vec3 ambient = ambientLightColor * diffuseColor.rgb;
    
    // Diffuse lighting
    float NdotL = max(dot(normal, lightDir), 0.0);
    vec3 diffuse = directionalLightColor * diffuseColor.rgb * NdotL;
    
    // Combine lighting
    vec3 finalColor = ambient + diffuse;
    
    // Apply fog for atmosphere
    float fogDistance = length(vWorldPosition);
    float fogFactor = exp(-fogDistance * 0.01);
    finalColor = mix(vec3(0.0, 0.0, 0.0), finalColor, fogFactor);
    
    gl_FragColor = vec4(finalColor, diffuseColor.a * opacity);
}
