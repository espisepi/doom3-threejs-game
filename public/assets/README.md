# Assets del Juego Doom 3 Three.js

Este directorio contiene todos los recursos del juego Doom 3 Three.js, organizados por categorías.

## Estructura de Directorios

```
assets/
├── config/           # Configuraciones del juego
├── enemies/          # Configuraciones de enemigos
├── levels/           # Datos de niveles
├── models/           # Modelos 3D (JSON)
├── shaders/          # Shaders GLSL
├── sounds/           # Datos de sonidos
├── textures/         # Texturas (SVG)
└── weapons/          # Configuraciones de armas
```

## Tipos de Assets

### 🎨 Texturas (`textures/`)
- **wall_diffuse.svg**: Textura difusa para paredes
- **wall_normal.svg**: Mapa normal para paredes
- **floor_diffuse.svg**: Textura difusa para suelos
- **metal_diffuse.svg**: Textura difusa para metal

### 🎭 Modelos (`models/`)
- **player.json**: Modelo del jugador (cápsula)
- **enemy.json**: Modelo de enemigo (cápsula)
- **barrel.json**: Modelo de barril (cilindro)
- **crate.json**: Modelo de caja (cubo)

### 🎵 Sonidos (`sounds/`)
- **ambient.json**: Sonido ambiental de fondo
- **gunshot.json**: Efecto de sonido de disparo
- **footstep.json**: Efecto de sonido de pasos
- **jump.json**: Efecto de sonido de salto
- **damage.json**: Efecto de sonido de daño
- **heal.json**: Efecto de sonido de curación
- **armor.json**: Efecto de sonido de armadura
- **ammo.json**: Efecto de sonido de munición
- **death.json**: Efecto de sonido de muerte

### 🎮 Shaders (`shaders/`)
- **doom3.vert**: Vertex shader principal
- **doom3.frag**: Fragment shader principal
- **muzzle_flash.vert**: Vertex shader para destello de boca
- **muzzle_flash.frag**: Fragment shader para destello de boca

### ⚙️ Configuraciones (`config/`)
- **game_config.json**: Configuración general del juego

### 🔫 Armas (`weapons/`)
- **weapons_config.json**: Configuración de todas las armas

### 👹 Enemigos (`enemies/`)
- **enemies_config.json**: Configuración de todos los enemigos

### 🗺️ Niveles (`levels/`)
- **test_level.json**: Nivel de prueba

## Formato de Archivos

### Texturas SVG
Las texturas están en formato SVG para facilitar la edición y escalado. Se convierten automáticamente a texturas Three.js.

### Modelos JSON
Los modelos están definidos en formato JSON compatible con Three.js, incluyendo geometría, materiales y propiedades.

### Sonidos JSON
Los sonidos están definidos como datos JSON que describen las propiedades del sonido (frecuencia, duración, envolvente, etc.).

### Shaders GLSL
Los shaders están escritos en GLSL (OpenGL Shading Language) para efectos visuales avanzados.

### Configuraciones JSON
Todas las configuraciones están en formato JSON para fácil edición y modificación.

## Uso en el Juego

Los assets se cargan automáticamente al iniciar el juego usando el `AssetLoader`:

```typescript
import { AssetLoader } from '@utils/AssetLoader';

const assetLoader = new AssetLoader();
await assetLoader.loadAllAssets();

// Usar assets
const wallTexture = assetLoader.createTexture('wall_diffuse');
const gameConfig = assetLoader.getGameConfig();
```

## Personalización

Puedes modificar fácilmente los assets:

1. **Texturas**: Edita los archivos SVG en `textures/`
2. **Modelos**: Modifica los archivos JSON en `models/`
3. **Sonidos**: Ajusta los parámetros en `sounds/`
4. **Configuraciones**: Cambia valores en `config/`, `weapons/`, `enemies/`, `levels/`

## Agregar Nuevos Assets

Para agregar nuevos assets:

1. Coloca el archivo en el directorio apropiado
2. Actualiza `AssetLoader.ts` para incluir el nuevo asset
3. Agrega referencias en los archivos de configuración si es necesario

## Optimización

- Las texturas SVG se convierten a canvas para mejor rendimiento
- Los modelos JSON son ligeros y eficientes
- Los sonidos JSON permiten síntesis procedural
- Los shaders están optimizados para WebGL

## Licencia

Todos los assets están bajo la misma licencia MIT que el proyecto principal.
