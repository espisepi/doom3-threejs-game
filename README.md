# Doom 3 Three.js

Un juego FPS similar a Doom 3 construido con Three.js y TypeScript, siguiendo la arquitectura del código original de Doom 3 BFG Edition.

## Características

- **Arquitectura Modular**: Sigue la estructura del motor original de Doom 3 con sistemas separados para renderizado, física, audio, input, etc.
- **Motor de Renderizado**: Sistema de renderizado avanzado con iluminación dinámica, sombras y efectos post-procesamiento
- **Sistema de Física**: Integración con Cannon.js para física realista y detección de colisiones
- **Audio Espacial**: Sistema de audio 3D con efectos de sonido y música ambiental
- **Sistema de Entidades**: Arquitectura de entidades similar a Doom 3 con Player, Enemy, Prop, etc.
- **Sistema de Armas**: Múltiples armas con diferentes características (Pistol, Shotgun, Machinegun, Rocket Launcher)
- **Sistema de Niveles**: Carga y gestión de niveles con entidades, geometría y luces
- **Interfaz de Usuario**: HUD completo con información de salud, armadura, munición y menús

## Estructura del Proyecto

```
src/
├── engine/                 # Motor del juego (similar a 'neo' en Doom 3)
│   ├── core/              # Sistemas centrales
│   │   ├── GameEngine.ts  # Motor principal del juego
│   │   └── LoadingManager.ts
│   ├── renderer/          # Sistema de renderizado
│   │   ├── Renderer.ts
│   │   ├── Camera.ts
│   │   ├── LightingSystem.ts
│   │   ├── ShadowSystem.ts
│   │   └── PostProcessing.ts
│   ├── physics/           # Sistema de física
│   │   └── PhysicsEngine.ts
│   ├── audio/             # Sistema de audio
│   │   └── AudioEngine.ts
│   ├── input/             # Sistema de entrada
│   │   └── InputManager.ts
│   └── systems/           # Sistemas auxiliares
│       ├── EventSystem.ts
│       └── TimeManager.ts
├── game/                  # Lógica del juego (similar a 'doomclassic')
│   ├── entities/          # Sistema de entidades
│   │   ├── EntityManager.ts
│   │   ├── BaseEntity.ts
│   │   ├── Player.ts
│   │   ├── Enemy.ts
│   │   └── Prop.ts
│   ├── weapons/           # Sistema de armas
│   │   ├── WeaponManager.ts
│   │   ├── BaseWeapon.ts
│   │   ├── Pistol.ts
│   │   ├── Shotgun.ts
│   │   ├── Machinegun.ts
│   │   └── RocketLauncher.ts
│   ├── levels/            # Sistema de niveles
│   │   └── LevelManager.ts
│   └── ai/                # Inteligencia artificial
├── ui/                    # Interfaz de usuario
│   ├── UIManager.ts
│   ├── hud/               # HUD del juego
│   │   └── HUD.ts
│   └── menus/             # Sistema de menús
│       └── MenuSystem.ts
└── assets/                # Recursos del juego
    ├── models/
    ├── textures/
    ├── sounds/
    └── shaders/
```

## Instalación

1. Clona el repositorio:
```bash
git clone <repository-url>
cd doom3-threejs-game
```

2. Instala las dependencias:
```bash
npm install
```

3. Ejecuta el servidor de desarrollo:
```bash
npm run dev
```

4. Abre tu navegador en `http://localhost:3000`

## Controles

- **WASD**: Movimiento
- **Mouse**: Mirar alrededor
- **Espacio**: Saltar
- **Shift**: Correr
- **Click Izquierdo**: Disparar
- **R**: Recargar
- **1-4**: Cambiar armas
- **ESC**: Menú de pausa
- **F1**: Información de debug

## Arquitectura

### Motor Principal (GameEngine)
El `GameEngine` es el núcleo del juego que coordina todos los sistemas:
- Renderer: Maneja la renderización 3D
- PhysicsEngine: Simula física y colisiones
- AudioEngine: Gestiona audio espacial
- InputManager: Maneja entrada del usuario
- EntityManager: Administra entidades del juego
- LevelManager: Carga y gestiona niveles
- WeaponManager: Controla armas del jugador
- UIManager: Maneja interfaz de usuario

### Sistema de Entidades
Sigue el patrón de Doom 3 con entidades base:
- **Player**: Jugador con salud, armadura, munición
- **Enemy**: Enemigos con IA básica (patrullaje, persecución, ataque)
- **Prop**: Objetos interactivos y destructibles

### Sistema de Renderizado
- **Cámara FPS**: Control de cámara en primera persona
- **Iluminación Dinámica**: Luces puntuales, direccionales y efectos
- **Sistema de Sombras**: Sombras dinámicas con diferentes calidades
- **Post-procesamiento**: Efectos visuales avanzados

### Sistema de Física
- Integración con Cannon.js
- Cuerpos rígidos para entidades
- Detección de colisiones
- Materiales de física personalizados

## Desarrollo

### Agregar Nuevas Entidades
1. Extiende `BaseEntity`
2. Implementa `createMesh()` y `createPhysicsBody()`
3. Registra en `EntityManager`

### Agregar Nuevas Armas
1. Extiende `BaseWeapon`
2. Implementa `createMesh()` y `performFire()`
3. Registra en `WeaponManager`

### Agregar Nuevos Niveles
1. Define datos del nivel en `LevelManager`
2. Incluye entidades, geometría y luces
3. Usa `loadLevel()` para cargar

## Tecnologías Utilizadas

- **Three.js**: Motor de renderizado 3D
- **TypeScript**: Lenguaje de programación tipado
- **Cannon.js**: Motor de física
- **Vite**: Herramienta de construcción
- **HTML5/CSS3**: Interfaz de usuario

## Inspiración

Este proyecto está inspirado en la arquitectura del código fuente original de Doom 3 BFG Edition, disponible en: https://github.com/id-Software/DOOM-3-BFG

## Licencia

MIT License - Ver archivo LICENSE para más detalles.

## Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## Roadmap

- [ ] Sistema de partículas
- [ ] Más tipos de enemigos
- [ ] Sistema de inventario
- [ ] Múltiples niveles
- [ ] Sistema de guardado
- [ ] Modo multijugador
- [ ] Optimizaciones de rendimiento
- [ ] Más efectos visuales
