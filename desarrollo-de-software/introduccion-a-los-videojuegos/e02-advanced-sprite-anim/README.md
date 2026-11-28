# Sprite Renderer (e02-advanced-sprite-anim)

Escena 2D en Java (AWT/Swing) con arquitectura **MVP**: un mapa de tiles, un jugador controlado con el teclado y varios NPC que se mueven solos en direcciones aleatorias. Cada entidad tiene **un hilo de animación** (en la vista) y **un hilo de movimiento** (en el modelo); un hilo `Render` pide el estado al presenter en cada fotograma.

## Requisitos

- JDK 17 o superior (pensado para Java 21).
- FlatLaf, ya incluido en `lib/` (`flatlaf-3.7.2.jar`, `flatlaf-intellij-themes-3.7.2.jar`). No hace falta nada más.

## Cómo se ejecuta

```bash
./run.sh                 # compila todo en out/ y ejecuta main.Main
./run.sh otra.ClaseMain  # ejecuta otra clase con main
```

`run.sh` compila con `javac -cp "lib/*"` y ejecuta con el classpath `out:src/main/resources:lib/*`. Es la forma recomendada, porque **`src/main/resources` tiene que estar en el classpath**: sprites, tileset y sonidos se cargan con `getResourceAsStream("/sprites/...")`.

### ¿Por qué no basta el botón Play de VS Code?

El proyecto no usa Maven ni Gradle. Sin una herramienta de build, la extensión de Java de VS Code solo pone en el classpath lo que compila a partir de las carpetas de `java.project.sourcePaths`, y no sabe que `src/main/resources` es una carpeta de recursos. Si solo estuviera `src/main/java`, Play arrancaría sin imágenes ni sonidos y fallaría con `Resource not found`. Para evitarlo, `.vscode/settings.json` declara también `src/main/resources` como *source path*: es un apaño que hace que la extensión copie los recursos a `bin/`. `./run.sh` no depende de eso y siempre monta el classpath correcto.

### Música

`src/main/resources/audio/dp-league.wav` tiene copyright y **no está en el repositorio** (ver `ORIGIN.md` y `.gitignore`). Si no existe, el juego funciona igual, sin música, y lo avisa por `stderr`. Si no hay dispositivo de audio, se desactiva el sonido.

## Controles

| Tecla | Acción |
|---|---|
| ← ↑ → ↓ | Mover al jugador (manda la última flecha pulsada que siga apretada) |

Al perder el foco se sueltan todas las teclas. Al chocar el jugador contra un tile sólido suena el efecto de choque (solo el jugador; los NPC chocan en silencio).

## Sliders (panel derecho)

| Slider | Rango | Dónde actúa |
|---|---|---|
| **Render** (fps) | límites de fps del presenter (1–144) | Vista: frecuencia del hilo `Render`. |
| **Player anim** (fps) | límites de fps del presenter (1–144) | Vista: fps de la animación de caminar del jugador. |
| **Player walk** (px/s) | límites de velocidad del presenter (16–160) | Modelo, por vista → presenter → modelo. El presenter recorta el valor a sus límites. |

Los fps de animación y la escala son datos de la vista; la velocidad de movimiento es un dato del modelo.

## Comportamiento de los NPC

Cada NPC usa un `RandomDirectionController` con su propio `Random`:

- Elige una dirección al azar y camina en ella entre 1 y 3 s.
- Con un 30 % de probabilidad, en lugar de caminar se queda quieto (idle) entre 0,5 y 1,5 s.
- Si choca, cambia en ese momento a una dirección distinta.
- Velocidad: 24 px/s (la mitad que el jugador, 48 px/s).

## Estructura de paquetes

```
src/main/java
├── contract/   Interfaces y tipos compartidos (no dependen de nadie)
│   ├── IModel, IView, IPresenter, IModelListener
│   ├── EntityStateDTO   record inmutable que viaja en cada fotograma
│   └── Direction
├── model/      Lógica pura: sin imágenes ni java.awt
│   ├── Model            entidades, ids, mapa lógico y aviso de choque
│   ├── Entity           posición, dirección, estado, velocidad, colisión, hilo de movimiento
│   ├── DirectionController, KeyboardDirectionController, RandomDirectionController
│   ├── TileMap, Walkable  matriz de índices y celdas sólidas
│   └── EntityState
├── view/       Todo lo gráfico y el sonido
│   ├── View             IView: carga el pool, registra renderables, hilo Render
│   ├── EntityRenderable  una entidad pintada: animaciones, fps, escala, hilo de animación
│   ├── SpritePool, SpriteSheet, SpriteAnimation, TileBackground
│   ├── Viewer, ControlPanel, KeyHandler, AudioPlayer
├── presenter/  Presenter: une modelo y vista, guarda los límites
└── main/       Main (crea, configura, conecta y arranca) y Level (descripción del nivel)
```

### Los dos ids

- **`entityId`** (`int`): lo asigna el modelo, es único y dice *de quién* son los datos. Viaja en cada `EntityStateDTO`.
- **`assetId`** (`String`, por ejemplo `"gold"` o `"npc3"`): es de la vista y dice *qué* se dibuja. Varias entidades pueden compartirlo. Se registra una sola vez por entidad, al arrancar, con `IView.addRenderable(entityId, assetId)`. Un `assetId` desconocido lanza un `IllegalArgumentException`.

### Flujo al arrancar

1. `Main` crea `Model` y `View`. El constructor de la vista carga cada animación una sola vez desde `/sprites/<assetId>/<state>-<direction>.png` (número de fotogramas = ancho / alto) y recorta el tileset.
2. `Level.populate` rellena el modelo (mapa, sólidos, jugador, NPC) y da a la vista los fps de animación de cada entidad.
3. `Presenter.start()` recorre las entidades del modelo y llama a `addRenderable`, manda la matriz de tiles una vez (`setTileLayout`, la vista compone el fondo) y arranca el modelo (hilos de movimiento) y la vista (hilos de animación, ventana en el EDT y hilo `Render`).
