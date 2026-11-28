# Unidad 1: Ejercicio 2 - Sprite Animation (Java Swing + MVP)

Esta práctica recorta hojas de sprites, guarda sus fotogramas en un pool compartido y mueve diez entidades por la pantalla: un jugador, varias que caminan al azar y varias que no se mueven. Cada animación tiene su propio hilo, cada entidad que se mueve también, y el programa se organiza con la arquitectura MVP y se dibuja con AWT y Swing.

En este documento se explica lo necesario para entender el ejercicio y después se construye el programa paso a paso:
- Requisitos
- Arquitectura MVP
- Sprite Animation UML
- Del spritesheet al fotograma
- La caja girada
- Hilos aplicados
- Funcionamiento
- Recorrido por clases
- Versión mejorada
![[Pasted image 20261111221020.png]]

## Requisitos

- Cada **spritesheet** contiene **una sola animación**, aunque tenga varias filas.
- Las hojas se cargan **una vez**, en la **vista**, y se guardan en un **pool**.
- Hay **4 animaciones** distintas y **10 entidades** en pantalla, que comparten esas 4 hojas.
- Tres tipos de entidad: **player** (se mueve con las flechas), **random** (camina hacia puntos al azar) y **static** (no se mueve).
- **Cada animación tiene su hilo**, y **cada entidad que se mueve tiene otro**.
- El **modelo** guarda la posición, la rotación y la escala; nunca imágenes.
- **Ninguna entidad sale de la pantalla**, aunque esté girada o ampliada.
- Botones **Play**, **Pause** y **Stop**.
- Una **tabla editable** con los datos de cada entidad y un control de la **velocidad de render**.

## Arquitectura MVP

**MVP (Model-View-Presenter)** separa el programa en tres partes:

- **Model**: los datos y la lógica (las entidades, cómo se mueven y los límites del mundo).
- **View**: la pantalla (las imágenes, las animaciones, la ventana, el lienzo y la tabla).
- **Presenter**: el intermediario; pasa a la vista lo que tiene que dibujar y al modelo lo que ha pedido el usuario.

**Regla principal:** la vista y el modelo nunca se hablan directamente; todo pasa por el presenter.

Se comunican mediante interfaces (`IModel`, `IView`, `IPresenter`). Cada parte solo conoce lo que la otra *promete hacer*, no cómo lo hace.

```mermaid
flowchart LR
    View -- "IPresenter" --> Presenter
    Presenter -- "IModel" --> Model
    Presenter -- "IView" --> View
```

Las interfaces y los datos que viajan entre capas van en su propio paquete, `contract`. Así ni la vista ni el modelo dependen el uno del otro:

```
03-SpriteAnimation/
├── run.sh
└── src/main/
    ├── java/
    │   ├── main/        → Scene: qué hay en la escena; Main: crea, conecta y arranca
    │   ├── contract/    → IModel, IView, IPresenter, EntityStateDTO, EntityType y Arrow
    │   ├── model/       → Model, Entity, MovementController y sus tres movimientos
    │   ├── presenter/   → Presenter
    │   └── view/        → View, SpritePool, SpriteSheet, SpriteAnimation, EntityRenderable,
    │                      Canvas, Keyboard, EntityTableModel, ControlPanel y SpriteAsset
    └── resources/
        └── sprites/     → gold.png, npc1.png, npc5.png, npc6.png
```

### Dos identificadores

| Id | De quién es | Qué indica |
|---|---|---|
| **`assetId`** (`"gold"`) | De la vista | Qué hoja se dibuja. Varias entidades pueden compartirlo. |
| **`entityId`** (`0`, `1`...) | Del modelo | Qué entidad es. Es único. |

El modelo guarda el `assetId` solo como dato: al arrancar, el presenter se lo pasa a la vista **una vez** por entidad. Después, en cada fotograma, solo viaja el `entityId` con la posición, la rotación y la escala.

## Sprite Animation UML

```mermaid
---
config:
  class:
    hideEmptyMembersBox: true
---
classDiagram
    direction TB
    class Main
    class Scene
    class IModel { <<interface>> }
    class IPresenter { <<interface>> }
    class IView { <<interface>> }
    class EntityStateDTO { <<record>> }
    class EntityType { <<enum>> }
    class Arrow { <<enum>> }

    namespace model {
        class Model
        class Entity
        class MovementController { <<interface>> }
        class StaticMovement
        class RandomMovement
        class PlayerMovement
    }
    namespace presenter {
        class Presenter
    }
    namespace view {
        class View
        class SpriteAsset { <<record>> }
        class SpritePool
        class SpriteSheet
        class SpriteAnimation
        class EntityRenderable
        class Canvas
        class Keyboard
        class ControlPanel
        class EntityTableModel
    }

    Main ..> Scene
    Main ..> Model
    Main ..> View
    Main ..> Presenter

    IModel <|.. Model
    IPresenter <|.. Presenter
    IView <|.. View
    Presenter --> IModel
    Presenter --> IView
    View --> IPresenter

    Model *-- Entity
    Entity --> MovementController
    MovementController <|.. StaticMovement
    MovementController <|.. RandomMovement
    MovementController <|.. PlayerMovement
    Entity ..> EntityStateDTO
    MovementController ..> EntityType
    PlayerMovement ..> Arrow

    View *-- SpritePool
    View *-- EntityRenderable
    SpritePool ..> SpriteAsset
    SpritePool ..> SpriteSheet
    EntityRenderable *-- SpriteAnimation
    EntityRenderable --> EntityStateDTO
    View ..> Canvas
    View ..> Keyboard
    View ..> ControlPanel
    ControlPanel --> EntityTableModel
    Canvas --> EntityRenderable
    EntityTableModel --> EntityRenderable
    Keyboard ..> Arrow
```

## Del spritesheet al fotograma

Un spritesheet es una imagen con todos los fotogramas de una animación colocados en rejilla, de izquierda a derecha y de arriba abajo. Todos los fotogramas miden lo mismo:

```
ancho del fotograma = ancho de la hoja / columnas
alto del fotograma  = alto de la hoja / filas
```

Los fotogramas se numeran con un único índice `n`, empezando en 0. Para saber en qué celda está cada uno:

```
fila    = n / columnas     (división entera: cuántas filas completas hay antes)
columna = n % columnas     (resto: posición dentro de su fila)
```

Y la esquina de esa celda, en píxeles:

```
x = columna * ancho del fotograma
y = fila    * alto del fotograma
```

Ejemplo con una hoja de 3 columnas, 2 filas y 4 fotogramas (la última fila queda incompleta):

```
      col 0   col 1   col 2
fila 0 [ 0 ]   [ 1 ]   [ 2 ]
fila 1 [ 3 ]   [   ]   [   ]
```

| n | fila = n / 3 | columna = n % 3 |
|---|---|---|
| 0 | 0 | 0 |
| 2 | 0 | 2 |
| 3 | 1 | 0 |

Por eso, además de columnas y filas, hace falta saber **cuántos fotogramas hay de verdad**: así el recorte se detiene antes de las celdas vacías.

## La caja girada

El modelo guarda el **centro** de cada entidad. Su tamaño real es el de un fotograma por la escala:

```
w = ancho del fotograma * escala
h = alto del fotograma  * escala
```

Al girar un rectángulo un ángulo θ, la caja que lo envuelve crece:

```
ancho de la caja = |w · cos θ| + |h · sin θ|
alto de la caja  = |w · sin θ| + |h · cos θ|
```

Con θ = 0 la caja mide `w × h`; con θ = 90° se intercambian; con 45° es más grande que el sprite. Para que la caja no salga del mundo, el centro tiene que quedar a media caja de cada borde:

```
mitad del ancho ≤ x ≤ ancho del mundo - mitad del ancho
mitad del alto  ≤ y ≤ alto del mundo  - mitad del alto
```

Si la caja es más grande que el mundo, no cabe de ninguna forma y se coloca en el centro. Este recorte se aplica **después de cada cambio** de posición, rotación o escala, venga del movimiento o de la tabla.

## Hilos aplicados

| Hilo | Qué hace |
|---|---|
| **main** | Construye las piezas, las conecta y llama a `presenter.start()`. |
| **EDT** (hilo de Swing) | Crea la ventana, pinta el lienzo, recibe teclas y clics y ejecuta el `Timer` que refresca la tabla. |
| **Render** (`View.render`) | En cada vuelta pide al presenter el estado de cada entidad, pide repintar y espera al siguiente fotograma. |
| **Animation** (×10, `SpriteAnimation.run`) | Cada uno espera lo que dura un fotograma de su animación y avanza al siguiente. |
| **Movement** (×6, `Model.move`) | Uno por entidad que se mueve: calcula cuánto tiempo ha pasado y la mueve en consecuencia. Las estáticas no tienen. |

```mermaid
---
config:
  class:
    hideEmptyMembersBox: true
---
classDiagram
    Runnable <|.. SpriteAnimation
```

`Render` y `Movement` son lambdas (`new Thread(() -> render(canvas))`), así que no necesitan una clase que implemente `Runnable`.

Las animaciones, el movimiento y el render van **separados**: cada animación decide **cuándo cambia de fotograma**, cada movimiento decide **dónde está su entidad** y el render decide **cada cuánto se pinta** la pantalla.

Cuando un hilo escribe un valor y otro lo lee (el fotograma actual, los fps, las flechas, el estado de la simulación), el atributo se marca `volatile`. Cuando varios valores cambian **juntos** (x, y, rotación y escala de una entidad), los métodos que los tocan son `synchronized`: así nadie ve una entidad a medio mover. Las listas que comparten varios hilos son `CopyOnWriteArrayList`.

## Funcionamiento

### El viaje de un fotograma

```
Model.move (hilo Movement) → Entity.update → MovementController.update → Entity.moveBy → keepInside
View.render (hilo Render) → IPresenter.state(id) → IModel.state(id) → EntityStateDTO
  → EntityRenderable.setState → Canvas.repaint()
    → Swing → Canvas.paintComponent() → fotograma de su SpriteAnimation, centrado, girado y escalado → pantalla
```

### El viaje de una tecla

```
Flecha pulsada (EDT) → Keyboard.keyPressed → IPresenter.setArrow(UP, true)
  → IModel.setArrow(UP, true) → PlayerMovement.up = true
    → su hilo Movement la mueve mientras siga pulsada
```

### El viaje de una celda de la tabla

```
fps de animación → EntityTableModel.setValueAt → EntityRenderable.setAnimationFps     (solo vista)
x, y, rotación, escala → EntityTableModel.setValueAt → IPresenter (aplica rangos)
  → IModel → Entity (la mantiene dentro del mundo)
```

### Play, Pause y Stop

| Botón | Modelo | Vista |
|---|---|---|
| **Play** | Estado `RUNNING`: los hilos de movimiento avanzan. | Las animaciones avanzan. |
| **Pause** | Estado `PAUSED`: los hilos siguen vivos, pero no mueven nada. | Las animaciones se congelan. |
| **Stop** | Estado `STOPPED` y cada entidad vuelve a su posición, rotación y escala iniciales. | Las animaciones se congelan en el primer fotograma. |

## Recorrido por clases

El programa se construye **de abajo hacia arriba**: cada clase solo usa las que ya se han visto.

```
Contrato:   EntityType → Arrow → EntityStateDTO → IModel → IPresenter → IView
Modelo:     MovementController → StaticMovement → RandomMovement → PlayerMovement → Entity → Model
Vista:      SpriteAsset → SpriteSheet → SpritePool → SpriteAnimation → EntityRenderable
            → Canvas → Keyboard → EntityTableModel → ControlPanel → View
Presenter:  Presenter
Arranque:   Scene → Main → run.sh
```

---

### EntityType

Los tres tipos de entidad.

```java
package contract;

public enum EntityType { PLAYER, RANDOM, STATIC }
```

- Un **`enum`** es un tipo con un número cerrado de valores. Es más seguro que un `String`: `EntityType.PLAYR` no compila.
- Va en `contract` porque lo decide el modelo y lo muestra la tabla de la vista.

---

### Arrow

Las cuatro flechas del teclado.

```java
package contract;

public enum Arrow { UP, DOWN, LEFT, RIGHT }
```

- La vista traduce los códigos de tecla de Swing (`KeyEvent.VK_UP`) a `Arrow.UP`. Así el modelo no depende de Swing.

---

### EntityStateDTO

Los datos que viajan **hacia la vista** en cada fotograma.

```java
package contract;

public record EntityStateDTO(int entityId, double x, double y, double rotation, double scale) {}
```

- Un **`record`** es una clase que solo guarda datos. Java genera el constructor y los métodos de acceso (`state.x()`, `state.scale()`...).
- Es **inmutable**: quien lo recibe puede leerlo, pero no cambiarlo. Un hilo puede pasárselo a otro sin peligro.
- **DTO** (*Data Transfer Object*): un objeto que solo sirve para transportar datos entre capas.
- `x` e `y` son el **centro** de la entidad y `rotation` va en grados.
- No lleva imágenes ni `assetId`: la vista ya sabe qué dibujar para cada `entityId`.

---

### IModel

El **contrato** del modelo: lo que el presenter puede pedirle.

```java
package contract;

import java.util.List;

public interface IModel {
    void start();
    void play();
    void pause();
    void stop();

    List<Integer> entityIds();
    String assetId(int entityId);
    EntityType entityType(int entityId);
    EntityStateDTO state(int entityId);

    void setPosition(int entityId, double x, double y);
    void setRotation(int entityId, double degrees);
    void setScale(int entityId, double scale);
    void setArrow(Arrow arrow, boolean pressed);
}
```

- **`start()`**: arranca un hilo de movimiento por cada entidad que se mueve.
- **`play()`, `pause()`, `stop()`**: los tres botones.
- **Consultas por `entityId`**: el presenter pregunta por la entidad `id`, pero nunca recibe el objeto `Entity`. Así ninguna pieza del modelo sale de él.
- **`setPosition`, `setRotation`, `setScale`**: los cambios que llegan desde la tabla.
- **`setArrow`**: qué flecha se ha pulsado o soltado.

---

### IPresenter

Lo que la vista y `Main` pueden pedirle al presenter.

```java
package contract;

public interface IPresenter {
    void start();
    void play();
    void pause();
    void stop();

    EntityType entityType(int entityId);
    EntityStateDTO state(int entityId);

    void setPosition(int entityId, double x, double y);
    void setRotation(int entityId, double degrees);
    void setScale(int entityId, double scale);
    void setArrow(Arrow arrow, boolean pressed);
}
```

- **`state(id)`**: la vista lo pide en cada vuelta del render y en cada refresco de la tabla.
- **`entityType(id)`**: la tabla lo pide una vez, para la columna *type*.
- Los fps de animación y de render **no están aquí**: son estado visual y se cambian directamente en la vista.

---

### IView

Lo que el presenter puede pedirle a la vista.

```java
package contract;

public interface IView {
    void setPresenter(IPresenter presenter);
    void addRenderable(int entityId, String assetId);
    void start();
    void playAnimations();
    void pauseAnimations();
    void stopAnimations();
}
```

- **`setPresenter`**: la vista necesita al presenter para pedirle datos, y el presenter necesita a la vista. La interfaz rompe ese círculo.
- **`addRenderable(entityId, assetId)`**: registra una entidad en la vista. Se llama **una vez** por entidad.
- **`start()`**: muestra la ventana y arranca los hilos de render y de animación.
- **`playAnimations`, `pauseAnimations`, `stopAnimations`**: el presenter avisa a la vista cuando se pulsa un botón, porque las animaciones son suyas.

---

### MovementController

Decide **cómo** se mueve una entidad. La entidad no lo sabe: lo delega.

```java
package model;

import contract.EntityType;

public interface MovementController {
    EntityType type();

    void update(Entity entity, double seconds);
}
```

- **Composición**: en vez de tener `PlayerEntity`, `RandomEntity`... con herencia, hay una sola `Entity` que *tiene* un `MovementController`. Para crear otro tipo de movimiento basta con otra clase que implemente la interfaz.
- **`update(entity, seconds)`**: mueve la entidad lo que corresponda a `seconds` segundos.
- **`type()`**: qué tipo de entidad es (lo muestra la tabla).

---

### StaticMovement

```java
package model;

import contract.EntityType;

public final class StaticMovement implements MovementController {

    @Override
    public EntityType type() { return EntityType.STATIC; }

    @Override
    public void update(Entity entity, double seconds) {}
}
```

- `update` no hace nada. En realidad nunca se llama: las entidades estáticas no tienen hilo de movimiento.

---

### RandomMovement

Elige un punto al azar, va hacia él a velocidad constante y, al llegar, elige otro.

```java
package model;

import java.util.Random;

import contract.EntityType;

public final class RandomMovement implements MovementController {

    private final double speed;
    private final Random random = new Random();

    private double targetX;
    private double targetY;
    private boolean hasTarget;

    public RandomMovement(double speed) {
        if (speed <= 0) {
            throw new IllegalArgumentException("speed must be positive: " + speed);
        }
        this.speed = speed;
    }

    @Override
    public EntityType type() { return EntityType.RANDOM; }

    @Override
    public void update(Entity entity, double seconds) {
        if (!this.hasTarget) {
            this.targetX = this.random.nextDouble() * entity.worldWidth();
            this.targetY = this.random.nextDouble() * entity.worldHeight();
            this.hasTarget = true;
        }
        double dx = this.targetX - entity.x();
        double dy = this.targetY - entity.y();
        double distance = Math.hypot(dx, dy);
        double step = this.speed * seconds;
        if (distance <= step) {
            entity.moveBy(dx, dy);
            this.hasTarget = false;
            return;
        }
        entity.moveBy(dx / distance * step, dy / distance * step);
        if (Math.hypot(this.targetX - entity.x(), this.targetY - entity.y()) >= distance) {
            this.hasTarget = false;
        }
    }
}
```

#### Atributos

- **`speed`** en píxeles por segundo.
- **Un `Random` por entidad**: cada una elige sus destinos por su cuenta.
- **`targetX`, `targetY`, `hasTarget`**: no son `volatile` porque solo los usa el hilo de movimiento de su entidad.

#### `update(entity, seconds)`

1. Si no tiene destino, elige uno en cualquier punto del mundo.
2. Calcula el vector hasta el destino (`dx`, `dy`) y su longitud con **`Math.hypot`** (Pitágoras).
3. **`step = speed * seconds`**: lo que puede avanzar en este tiempo.
4. Si el destino está más cerca que `step`, llega y deja de tener destino.
5. Si no, avanza `step` en la dirección del destino: `dx / distance` y `dy / distance` forman un vector de longitud 1.
6. Si después de moverse no está más cerca, es que el borde la ha frenado (la entidad no cabe en ese punto): elige otro destino.

---

### PlayerMovement

Se mueve con las flechas mientras están pulsadas.

```java
package model;

import contract.Arrow;
import contract.EntityType;

public final class PlayerMovement implements MovementController {

    private final double speed;

    private volatile boolean up;
    private volatile boolean down;
    private volatile boolean left;
    private volatile boolean right;

    public PlayerMovement(double speed) {
        if (speed <= 0) {
            throw new IllegalArgumentException("speed must be positive: " + speed);
        }
        this.speed = speed;
    }

    void setArrow(Arrow arrow, boolean pressed) {
        switch (arrow) {
            case UP -> this.up = pressed;
            case DOWN -> this.down = pressed;
            case LEFT -> this.left = pressed;
            case RIGHT -> this.right = pressed;
        }
    }

    @Override
    public EntityType type() { return EntityType.PLAYER; }

    @Override
    public void update(Entity entity, double seconds) {
        int dx = (this.right ? 1 : 0) - (this.left ? 1 : 0);
        int dy = (this.down ? 1 : 0) - (this.up ? 1 : 0);
        if (dx == 0 && dy == 0) {
            return;
        }
        double step = this.speed * seconds / Math.hypot(dx, dy);
        entity.moveBy(dx * step, dy * step);
    }
}
```

- **Cuatro `volatile boolean`**: los escribe el hilo de Swing (teclado) y los lee el hilo de movimiento.
- **`setArrow`** tiene visibilidad de paquete: solo lo llama `Model`.
- **`dx` y `dy`** valen -1, 0 o 1. Si se pulsan izquierda y derecha a la vez, se anulan.
- **`/ Math.hypot(dx, dy)`**: en diagonal, `dx` y `dy` valen 1 y el vector mide √2. Al dividir, la velocidad en diagonal es la misma que en recto.

---

### Entity

**Una entidad del mundo**: dónde está, cuánto ha girado y cuánto mide. No tiene imágenes.

```java
package model;

import contract.EntityStateDTO;
import contract.EntityType;

final class Entity {

    private final int id;
    private final String assetId;
    private final MovementController movement;
    private final int baseWidth;
    private final int baseHeight;
    private final double worldWidth;
    private final double worldHeight;
    private final double startX;
    private final double startY;
    private final double startRotation;
    private final double startScale;

    private double x;
    private double y;
    private double rotation;
    private double scale;

    Entity(int id, String assetId, MovementController movement, int baseWidth, int baseHeight,
            double worldWidth, double worldHeight, double x, double y, double rotation, double scale) {
        this.id = id;
        this.assetId = assetId;
        this.movement = movement;
        this.baseWidth = baseWidth;
        this.baseHeight = baseHeight;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
        this.startX = x;
        this.startY = y;
        this.startRotation = rotation;
        this.startScale = scale;
        reset();
    }

    int id() { return this.id; }
    String assetId() { return this.assetId; }
    EntityType type() { return this.movement.type(); }
    MovementController movement() { return this.movement; }
    double worldWidth() { return this.worldWidth; }
    double worldHeight() { return this.worldHeight; }

    synchronized double x() { return this.x; }
    synchronized double y() { return this.y; }

    synchronized EntityStateDTO state() {
        return new EntityStateDTO(this.id, this.x, this.y, this.rotation, this.scale);
    }

    void update(double seconds) {
        this.movement.update(this, seconds);
    }

    synchronized void moveBy(double dx, double dy) {
        this.x += dx;
        this.y += dy;
        keepInside();
    }

    synchronized void setPosition(double x, double y) {
        this.x = x;
        this.y = y;
        keepInside();
    }

    synchronized void setRotation(double degrees) {
        this.rotation = degrees;
        keepInside();
    }

    synchronized void setScale(double scale) {
        this.scale = scale;
        keepInside();
    }

    synchronized void reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.rotation = this.startRotation;
        this.scale = this.startScale;
        keepInside();
    }

    private void keepInside() {
        double width = this.baseWidth * this.scale;
        double height = this.baseHeight * this.scale;
        double radians = Math.toRadians(this.rotation);
        double cos = Math.abs(Math.cos(radians));
        double sin = Math.abs(Math.sin(radians));
        double halfWidth = (width * cos + height * sin) / 2;
        double halfHeight = (width * sin + height * cos) / 2;
        this.x = limit(this.x, halfWidth, this.worldWidth);
        this.y = limit(this.y, halfHeight, this.worldHeight);
    }

    private static double limit(double center, double half, double size) {
        if (2 * half >= size) {
            return size / 2;
        }
        return Math.clamp(center, half, size - half);
    }
}
```

#### Atributos

- **`final`**: lo que no cambia nunca (id, asset, movimiento, tamaño del fotograma, tamaño del mundo y estado inicial).
- **`x`, `y`, `rotation`, `scale`**: cambian juntos. Los protege `synchronized`.
- **`baseWidth` y `baseHeight`**: el tamaño de un fotograma en píxeles. El modelo no tiene imágenes, así que `Main` se lo pasa al crearla.
- **`startX`... `startScale`**: para volver al estado inicial con Stop.

#### `synchronized`

- Un método `synchronized` solo lo puede ejecutar **un hilo a la vez** sobre el mismo objeto. Mientras el hilo de movimiento está en `moveBy`, el de Swing espera para entrar en `setScale`.
- Así nadie lee una entidad a medias (con la `x` nueva y la `y` vieja), y dos cambios a la vez no se pisan.

#### `moveBy`, `setPosition`, `setRotation`, `setScale` y `reset`

- Todos terminan llamando a **`keepInside()`**: después de cada cambio, la entidad vuelve dentro del mundo.

#### `keepInside()` y `limit(...)`

- Aplican la fórmula de **la caja girada** (ver arriba): calculan la mitad del ancho y del alto de la caja ya girada y escalada.
- **`Math.clamp(valor, mínimo, máximo)`** deja el valor dentro del rango.
- Si la caja no cabe en el mundo, `limit` coloca el centro en la mitad.

#### `state()`

- Crea un `EntityStateDTO` con los valores actuales. Como es `synchronized`, los cuatro valores son del mismo instante.

---

### Model

Guarda las entidades y tiene sus hilos de movimiento. Implementa `IModel`.

```java
package model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;

import contract.Arrow;
import contract.EntityStateDTO;
import contract.EntityType;
import contract.IModel;

public class Model implements IModel {

    private static final long MOVE_STEP_MS = 10;

    private enum State { RUNNING, PAUSED, STOPPED }

    private final double worldWidth;
    private final double worldHeight;
    private final List<Entity> entities = new CopyOnWriteArrayList<>();
    private volatile State state = State.STOPPED;

    public Model(double worldWidth, double worldHeight) {
        if (worldWidth <= 0 || worldHeight <= 0) {
            throw new IllegalArgumentException("World size must be positive: " + worldWidth + " x " + worldHeight);
        }
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
    }

    public int addEntity(String assetId, MovementController movement, int baseWidth, int baseHeight,
            double x, double y, double rotation, double scale) {
        Objects.requireNonNull(assetId, "assetId");
        Objects.requireNonNull(movement, "movement");
        if (baseWidth <= 0 || baseHeight <= 0 || scale <= 0) {
            throw new IllegalArgumentException(assetId + ": size and scale must be positive");
        }
        int id = this.entities.size();
        this.entities.add(new Entity(id, assetId, movement, baseWidth, baseHeight,
                this.worldWidth, this.worldHeight, x, y, rotation, scale));
        return id;
    }

    @Override
    public void start() {
        for (Entity entity : this.entities) {
            if (entity.type() != EntityType.STATIC) {
                Thread thread = new Thread(() -> move(entity), "Movement " + entity.id());
                thread.setDaemon(true);
                thread.start();
            }
        }
    }

    @Override
    public void play() {
        this.state = State.RUNNING;
    }

    @Override
    public void pause() {
        if (this.state == State.RUNNING) {
            this.state = State.PAUSED;
        }
    }

    @Override
    public void stop() {
        this.state = State.STOPPED;
        for (Entity entity : this.entities) {
            entity.reset();
        }
    }

    private void move(Entity entity) {
        long last = System.nanoTime();
        while (true) {
            try {
                Thread.sleep(MOVE_STEP_MS);
            } catch (InterruptedException e) {
                return;
            }
            long now = System.nanoTime();
            double seconds = (now - last) / 1e9;
            last = now;
            synchronized (entity) {
                if (this.state == State.RUNNING) {
                    entity.update(seconds);
                }
            }
        }
    }

    @Override
    public List<Integer> entityIds() {
        List<Integer> ids = new ArrayList<>();
        for (Entity entity : this.entities) {
            ids.add(entity.id());
        }
        return ids;
    }

    @Override public String assetId(int id) { return entity(id).assetId(); }
    @Override public EntityType entityType(int id) { return entity(id).type(); }
    @Override public EntityStateDTO state(int id) { return entity(id).state(); }

    @Override public void setPosition(int id, double x, double y) { entity(id).setPosition(x, y); }
    @Override public void setRotation(int id, double degrees) { entity(id).setRotation(degrees); }
    @Override public void setScale(int id, double scale) { entity(id).setScale(scale); }

    @Override
    public void setArrow(Arrow arrow, boolean pressed) {
        for (Entity entity : this.entities) {
            if (entity.movement() instanceof PlayerMovement player) {
                player.setArrow(arrow, pressed);
            }
        }
    }

    private Entity entity(int id) {
        if (id < 0 || id >= this.entities.size()) {
            throw new IllegalArgumentException("Unknown entity: " + id);
        }
        return this.entities.get(id);
    }
}
```

#### Estado de la simulación

- **`enum State`** privado: solo el modelo lo usa.
- **`volatile`**: lo escribe el hilo de Swing (botones) y lo leen todos los hilos de movimiento.

#### Setup: el constructor y `addEntity`

- El modelo recibe **el tamaño del mundo**, que coincide con el del lienzo.
- `addEntity` es `public` pero **no está en `IModel`**: solo lo usa `Main`, antes de arrancar. Comprueba los datos y lanza un error si algo no tiene sentido.
- El `id` de cada entidad es su posición en la lista, así que `entity(id)` la encuentra directamente.

#### `start()`

- Un hilo por entidad que se mueve. La lambda `() -> move(entity)` es el código que ejecutará el hilo.

#### `move(entity)` — el bucle de movimiento

- **`System.nanoTime()`** da un reloj preciso. La diferencia entre dos lecturas es el tiempo que ha pasado **de verdad**, aunque `sleep` haya durado más de lo pedido.
- Con `seconds`, la velocidad es la misma en cualquier ordenador: el avance depende del tiempo, no del número de vueltas.
- **`synchronized (entity)`**: mientras comprueba el estado y mueve, nadie más puede tocar la entidad. Así `stop()` no puede devolverla al inicio a mitad de un paso.
- En pausa, `last` sigue actualizándose en cada vuelta, así que **al reanudar no hay salto**: el tiempo en pausa nunca se cuenta.

#### `play()`, `pause()` y `stop()`

- Solo cambian el estado. `stop()` además devuelve cada entidad a su estado inicial.
- Pausar una simulación parada no hace nada: sigue parada.

#### `setArrow`

- **`instanceof PlayerMovement player`** comprueba el tipo y, si coincide, crea la variable `player` ya convertida.

---

### SpriteAsset

Una entrada del **catálogo** de imágenes.

```java
package view;

public record SpriteAsset(String assetId, String resource, int columns, int rows, int frameCount) {}
```

- Es `public` porque la escribe `Main` (en `Scene`): qué hojas hay, dónde están y cómo se recortan.

---

### SpriteSheet

Carga una hoja y la **recorta** en fotogramas. Es la pieza que aplica la fórmula de la división y el módulo.

```java
package view;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;

import javax.imageio.ImageIO;

final class SpriteSheet {

    private SpriteSheet() {}

    static BufferedImage[] cut(String resource, int columns, int rows, int frameCount) {
        if (frameCount < 1 || frameCount > columns * rows) {
            throw new IllegalArgumentException(resource + ": frameCount must be 1.." + columns * rows);
        }
        BufferedImage sheet = load(resource);
        int frameWidth = sheet.getWidth() / columns;
        int frameHeight = sheet.getHeight() / rows;

        BufferedImage[] frames = new BufferedImage[frameCount];
        for (int n = 0; n < frameCount; n++) {
            int row = n / columns;
            int column = n % columns;
            frames[n] = sheet.getSubimage(column * frameWidth, row * frameHeight, frameWidth, frameHeight);
        }
        return frames;
    }

    private static BufferedImage load(String resource) {
        try (InputStream in = SpriteSheet.class.getResourceAsStream(resource)) {
            if (in == null) {
                throw new IllegalArgumentException("Resource not found: " + resource);
            }
            return ImageIO.read(in);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot read " + resource, e);
        }
    }
}
```

#### `final class` sin `public` y constructor privado

- Solo la usa el paquete `view`: desde fuera ni siquiera se puede nombrar.
- No guarda estado, así que no tiene sentido crear objetos de ella. Se usa como `SpriteSheet.cut(...)`.

#### `cut(...)` — la función clave

1. **Comprueba `frameCount`**: tiene que haber al menos un fotograma y no más que celdas.
2. **Calcula el tamaño de un fotograma** dividiendo la hoja entre columnas y filas.
3. **Un solo bucle sobre `n`**: para cada fotograma calcula su fila (`n / columns`) y su columna (`n % columns`).
4. **`getSubimage(x, y, ancho, alto)`** devuelve ese trozo de la hoja. No copia píxeles: es una "ventana" sobre la imagen original.

Con un solo índice basta con parar en `frameCount` para ignorar las celdas vacías de la última fila.

#### `load(resource)`

- **`getResourceAsStream`** busca el archivo dentro del **classpath**, no en el disco. La ruta empieza por `/` y parte de `src/main/resources`: `/sprites/gold.png`.
- **`try (...)`** (*try-with-resources*) cierra el archivo al terminar, aunque falle.
- Si el archivo no existe, `in` vale `null`: se lanza un error que dice qué ruta falla.

---

### SpritePool

Guarda los fotogramas de cada asset **una sola vez**. Todas las entidades que usan la misma hoja comparten sus imágenes.

```java
package view;

import java.awt.image.BufferedImage;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

final class SpritePool {

    private final Map<String, BufferedImage[]> sheets = new HashMap<>();

    SpritePool(List<SpriteAsset> catalog) {
        for (SpriteAsset asset : catalog) {
            if (this.sheets.containsKey(asset.assetId())) {
                throw new IllegalArgumentException("Duplicate asset: " + asset.assetId());
            }
            this.sheets.put(asset.assetId(),
                    SpriteSheet.cut(asset.resource(), asset.columns(), asset.rows(), asset.frameCount()));
        }
    }

    BufferedImage[] frames(String assetId) {
        BufferedImage[] frames = this.sheets.get(assetId);
        if (frames == null) {
            throw new IllegalArgumentException("Unknown asset: " + assetId);
        }
        return frames;
    }
}
```

- **El constructor** recorre el catálogo y recorta cada hoja. Se llena una vez y después solo se lee.
- **`Map<String, BufferedImage[]>`**: a cada `assetId` (`"gold"`) le corresponde su array de fotogramas.
- **`frames(assetId)`**: si el asset no existe, lanza un error que dice cuál, en vez de devolver `null`.

Con 10 entidades y 4 hojas, en memoria solo hay **4** arrays de fotogramas.

---

### SpriteAnimation

**Una animación**: usa los fotogramas del pool, pero tiene su propio fotograma actual, su velocidad y **su propio hilo**.

```java
package view;

import java.awt.image.BufferedImage;

final class SpriteAnimation implements Runnable {

    static final int MIN_FPS = 1;
    static final int MAX_FPS = 30;

    private final BufferedImage[] frames;

    private volatile int frameIndex;
    private volatile int fps;
    private volatile boolean playing;

    SpriteAnimation(BufferedImage[] frames, int fps) {
        this.frames = frames;
        setFps(fps);
    }

    void start(String threadName) {
        Thread thread = new Thread(this, threadName);
        thread.setDaemon(true);
        thread.start();
    }

    @Override
    public void run() {
        while (true) {
            try {
                Thread.sleep(1000 / this.fps);
            } catch (InterruptedException e) {
                return;
            }
            advance();
        }
    }

    private synchronized void advance() {
        if (this.playing) {
            this.frameIndex = (this.frameIndex + 1) % this.frames.length;
        }
    }

    void play() { this.playing = true; }
    void pause() { this.playing = false; }

    synchronized void stop() {
        this.playing = false;
        this.frameIndex = 0;
    }

    BufferedImage frame() { return this.frames[this.frameIndex]; }
    int fps() { return this.fps; }

    void setFps(int fps) { this.fps = Math.clamp(fps, MIN_FPS, MAX_FPS); }
}
```

#### Atributos

- **`frames`** es `final`: siempre la misma hoja, compartida.
- **`volatile`**: `frameIndex` lo escribe el hilo de la animación y lo lee el de Swing al pintar; `fps` y `playing` los escribe el hilo de Swing (tabla y botones) y los lee la animación.

#### `start(threadName)`

- `new Thread(this, "Animation 3")` crea un hilo que ejecutará el `run()` de este objeto. El nombre sirve para reconocerlo al depurar.
- `setDaemon(true)`: hilo de fondo; no impide que el programa se cierre.
- `thread.start()` lanza el hilo. Llamar a `run()` directamente ejecutaría el bucle en el hilo actual y lo bloquearía.

#### `run()` y `advance()` — el bucle de la animación

- **`Thread.sleep(1000 / fps)`**: un fotograma dura `1000 / fps` milisegundos. A 4 fps, 250 ms.
- **`(frameIndex + 1) % frames.length`**: avanza al siguiente fotograma y, al pasar del último, el módulo lo devuelve a 0. Así la animación se repite.
- Si no está en marcha (`playing` es `false`), el hilo sigue esperando, pero no avanza.

#### `play()`, `pause()` y `stop()`

- `stop()` y `advance()` son **`synchronized`**: así el hilo no puede avanzar justo después de volver al fotograma 0.

#### `setFps`

- **`Math.clamp(fps, MIN_FPS, MAX_FPS)`** recorta los valores fuera de rango. Con `fps = 0`, `1000 / fps` dividiría entre cero.

---

### EntityRenderable

Lo que la vista guarda **de cada entidad**: qué asset dibuja, su animación y el último estado que ha recibido.

```java
package view;

import java.awt.image.BufferedImage;

import contract.EntityStateDTO;

final class EntityRenderable {

    private final int entityId;
    private final String assetId;
    private final SpriteAnimation animation;
    private volatile EntityStateDTO state;

    EntityRenderable(int entityId, String assetId, BufferedImage[] frames, int fps) {
        this.entityId = entityId;
        this.assetId = assetId;
        this.animation = new SpriteAnimation(frames, fps);
    }

    void start() {
        this.animation.start("Animation " + this.entityId);
    }

    int entityId() { return this.entityId; }
    String assetId() { return this.assetId; }
    BufferedImage frame() { return this.animation.frame(); }
    int animationFps() { return this.animation.fps(); }
    EntityStateDTO state() { return this.state; }

    void play() { this.animation.play(); }
    void pause() { this.animation.pause(); }
    void stop() { this.animation.stop(); }

    void setAnimationFps(int fps) { this.animation.setFps(fps); }
    void setState(EntityStateDTO state) { this.state = state; }
}
```

- **`entityId`** une este objeto con la entidad del modelo.
- **`animation`**: cada entidad tiene su propia `SpriteAnimation`, aunque varias compartan los fotogramas.
- **`state`** es `volatile`: lo escribe el hilo de render y lo lee el de Swing al pintar.

---

### Canvas

El **lienzo**: dibuja cada entidad con su fotograma actual y su último estado.

```java
package view;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.Toolkit;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.util.List;

import javax.swing.JPanel;

import contract.EntityStateDTO;

final class Canvas extends JPanel {

    private final List<EntityRenderable> renderables;

    private int paintCount;
    private long countStart = System.nanoTime();
    private int measuredFps;

    Canvas(List<EntityRenderable> renderables, int width, int height) {
        this.renderables = renderables;
        setPreferredSize(new Dimension(width, height));
        setBackground(Color.DARK_GRAY);
        setFocusable(true);
        addMouseListener(new MouseAdapter() {
            @Override
            public void mousePressed(MouseEvent e) {
                requestFocusInWindow();
            }
        });
    }

    int measuredFps() {
        return this.measuredFps;
    }

    @Override
    protected void paintComponent(Graphics g) {
        super.paintComponent(g);
        Graphics2D g2 = (Graphics2D) g;
        g2.setRenderingHint(RenderingHints.KEY_INTERPOLATION,
                RenderingHints.VALUE_INTERPOLATION_NEAREST_NEIGHBOR);

        AffineTransform base = g2.getTransform();
        for (int i = 0; i < this.renderables.size(); i++) {
            EntityRenderable renderable = this.renderables.get(i);
            EntityStateDTO state = renderable.state();
            if (state == null) {
                continue;
            }
            BufferedImage frame = renderable.frame();
            int width = (int) Math.round(frame.getWidth() * state.scale());
            int height = (int) Math.round(frame.getHeight() * state.scale());
            g2.translate((int) Math.round(state.x()), (int) Math.round(state.y()));
            g2.rotate(Math.toRadians(state.rotation()));
            g2.drawImage(frame, -width / 2, -height / 2, width, height, null);
            g2.setTransform(base);
        }
        countFrame();
        Toolkit.getDefaultToolkit().sync();
    }

    private void countFrame() {
        this.paintCount++;
        long now = System.nanoTime();
        if (now - this.countStart >= 1_000_000_000L) {
            this.measuredFps = (int) Math.round(this.paintCount * 1e9 / (now - this.countStart));
            this.paintCount = 0;
            this.countStart = now;
        }
    }
}
```

#### Constructor

- **`setFocusable(true)`**: el lienzo puede tener el foco del teclado y recibir las flechas.
- **Al hacer clic**, recupera el foco (`requestFocusInWindow`).

#### `paintComponent(g)`

- Swing lo llama cuando toca dibujar.
- **`super.paintComponent(g)`** rellena el panel con el color de fondo. Sin esta línea, cada fotograma se dibujaría encima del anterior.
- **`VALUE_INTERPOLATION_NEAREST_NEIGHBOR`**: al ampliar o girar sprites pequeños, mantiene los píxeles nítidos en vez de difuminarlos.
- **`AffineTransform`**: la transformación que Swing aplica a todo lo que se dibuja. Para cada entidad:
    1. **`translate(x, y)`** mueve el origen al centro de la entidad.
    2. **`rotate(radianes)`** gira alrededor de ese origen.
    3. **`drawImage(frame, -width / 2, -height / 2, width, height)`** dibuja la imagen centrada en el origen, ya escalada.
    4. **`setTransform(base)`** deshace los cambios para la siguiente entidad.
- **`Math.round(... * scale)`**: el tamaño se redondea **después** de escalar. Si se redondeara antes, una escala de 2.5 se convertiría en 2.
- Las posiciones también se redondean: un píxel no se puede dibujar a medias.
- **`Toolkit.getDefaultToolkit().sync()`**: en Linux obliga a mostrar el fotograma ya, en vez de esperar. Sin esto, la animación puede ir a saltos.

#### `countFrame()` y `measuredFps()`

- Cuenta los fotogramas pintados de verdad. Cada segundo calcula cuántos ha habido: son los **fps reales**, que pueden ser menos que los pedidos si el ordenador no llega.

---

### Keyboard

Lleva la cuenta de las **flechas pulsadas** y se lo dice al presenter.

```java
package view;

import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import java.util.EnumSet;
import java.util.Set;

import contract.Arrow;
import contract.IPresenter;

final class Keyboard extends KeyAdapter {

    private final IPresenter presenter;
    private final Set<Arrow> pressed = EnumSet.noneOf(Arrow.class);

    Keyboard(IPresenter presenter) {
        this.presenter = presenter;
    }

    @Override
    public void keyPressed(KeyEvent e) {
        Arrow arrow = arrow(e.getKeyCode());
        if (arrow != null && this.pressed.add(arrow)) {
            this.presenter.setArrow(arrow, true);
        }
    }

    @Override
    public void keyReleased(KeyEvent e) {
        Arrow arrow = arrow(e.getKeyCode());
        if (arrow != null && this.pressed.remove(arrow)) {
            this.presenter.setArrow(arrow, false);
        }
    }

    void releaseAll() {
        for (Arrow arrow : this.pressed) {
            this.presenter.setArrow(arrow, false);
        }
        this.pressed.clear();
    }

    private static Arrow arrow(int keyCode) {
        return switch (keyCode) {
            case KeyEvent.VK_UP -> Arrow.UP;
            case KeyEvent.VK_DOWN -> Arrow.DOWN;
            case KeyEvent.VK_LEFT -> Arrow.LEFT;
            case KeyEvent.VK_RIGHT -> Arrow.RIGHT;
            default -> null;
        };
    }
}
```

- **`EnumSet`**: un conjunto de valores de un `enum`. No necesita `volatile`: solo lo usa el hilo de Swing.
- **Repetición del teclado**: al mantener una tecla, el sistema envía `keyPressed` una y otra vez. `pressed.add(arrow)` devuelve `false` si la flecha ya estaba, así que solo se avisa la primera vez.
- **`releaseAll()`**: si el lienzo pierde el foco con una tecla pulsada, nunca llegará su `keyReleased` y el jugador seguiría andando. Por eso se sueltan todas.
- **`switch` con `->`**: devuelve un valor directamente; `default -> null` para las teclas que no son flechas.

---

### EntityTableModel

Los datos de la **tabla**: una fila por entidad.

```java
package view;

import java.util.List;

import javax.swing.table.AbstractTableModel;

import contract.EntityStateDTO;
import contract.IPresenter;

final class EntityTableModel extends AbstractTableModel {

    private static final String[] COLUMNS = { "id", "type", "asset", "anim fps", "x", "y", "rotation", "scale" };
    private static final int ID = 0;
    private static final int TYPE = 1;
    private static final int ASSET = 2;
    private static final int FPS = 3;
    private static final int X = 4;
    private static final int Y = 5;
    private static final int ROTATION = 6;
    private static final int SCALE = 7;

    private final List<EntityRenderable> renderables;
    private final IPresenter presenter;
    private final String[] types;
    private final EntityStateDTO[] states;

    EntityTableModel(List<EntityRenderable> renderables, IPresenter presenter) {
        this.renderables = renderables;
        this.presenter = presenter;
        this.types = new String[renderables.size()];
        this.states = new EntityStateDTO[renderables.size()];
        for (int row = 0; row < this.types.length; row++) {
            this.types[row] = presenter.entityType(renderables.get(row).entityId()).name().toLowerCase();
        }
        refresh();
    }

    void refresh() {
        for (int row = 0; row < this.states.length; row++) {
            this.states[row] = this.presenter.state(this.renderables.get(row).entityId());
        }
        if (this.states.length > 0) {
            fireTableRowsUpdated(0, this.states.length - 1);
        }
    }

    @Override public int getRowCount() { return this.states.length; }
    @Override public int getColumnCount() { return COLUMNS.length; }
    @Override public String getColumnName(int column) { return COLUMNS[column]; }

    @Override
    public Class<?> getColumnClass(int column) {
        return switch (column) {
            case ID, FPS -> Integer.class;
            case TYPE, ASSET -> String.class;
            default -> Double.class;
        };
    }

    @Override
    public boolean isCellEditable(int row, int column) {
        return column >= FPS;
    }

    @Override
    public Object getValueAt(int row, int column) {
        EntityRenderable renderable = this.renderables.get(row);
        EntityStateDTO state = this.states[row];
        return switch (column) {
            case ID -> renderable.entityId();
            case TYPE -> this.types[row];
            case ASSET -> renderable.assetId();
            case FPS -> renderable.animationFps();
            case X -> oneDecimal(state.x());
            case Y -> oneDecimal(state.y());
            case ROTATION -> oneDecimal(state.rotation());
            case SCALE -> oneDecimal(state.scale());
            default -> throw new IllegalArgumentException("Unknown column: " + column);
        };
    }

    @Override
    public void setValueAt(Object value, int row, int column) {
        if (!(value instanceof Number number)) {
            return;
        }
        EntityRenderable renderable = this.renderables.get(row);
        int entityId = renderable.entityId();
        EntityStateDTO state = this.states[row];
        switch (column) {
            case FPS -> renderable.setAnimationFps(number.intValue());
            case X -> this.presenter.setPosition(entityId, number.doubleValue(), state.y());
            case Y -> this.presenter.setPosition(entityId, state.x(), number.doubleValue());
            case ROTATION -> this.presenter.setRotation(entityId, number.doubleValue());
            case SCALE -> this.presenter.setScale(entityId, number.doubleValue());
            default -> throw new IllegalArgumentException("Column not editable: " + column);
        }
        this.states[row] = this.presenter.state(entityId);
        fireTableRowsUpdated(row, row);
    }

    private static double oneDecimal(double value) {
        return Math.round(value * 10) / 10.0;
    }
}
```

#### `extends AbstractTableModel`

- Un `JTable` no guarda datos: se los pide a su **modelo de tabla** (`getValueAt`, `getRowCount`...). Aquí los datos salen de los `EntityRenderable` y de los últimos `EntityStateDTO`.
- **`getColumnClass`**: con `Integer` o `Double`, la tabla usa un editor numérico que rechaza lo que no es un número (el borde se pone rojo).
- **`isCellEditable`**: solo desde *anim fps* en adelante.

#### `refresh()`

- Pide al presenter el estado de cada entidad y avisa a la tabla (`fireTableRowsUpdated`) para que se redibuje.

#### `setValueAt(...)` — el usuario ha editado una celda

- **`value instanceof Number number`**: si la celda se deja vacía, `value` es `null` y no se cambia nada.
- **fps de animación**: estado visual, va directo al `EntityRenderable` (que lo recorta a 1..30).
- **x, y, rotación y escala**: van al presenter, que aplica los rangos; después el modelo mantiene la entidad dentro del mundo. Para cambiar la `x` se envía la `y` que ya tenía.
- Al final pide el estado nuevo: así la celda muestra el valor que se ha aplicado de verdad (por ejemplo, la `x` recortada).

---

### ControlPanel

El **panel inferior**: arriba los botones y debajo los datos.

```java
package view;

import java.awt.BorderLayout;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.util.function.IntConsumer;

import javax.swing.JButton;
import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JSlider;
import javax.swing.JTable;
import javax.swing.SwingConstants;
import javax.swing.Timer;
import javax.swing.event.CellEditorListener;
import javax.swing.event.ChangeEvent;
import javax.swing.table.DefaultTableCellRenderer;

import contract.IPresenter;

final class ControlPanel extends JPanel {

    private static final int REFRESH_MS = 200;

    ControlPanel(IPresenter presenter, EntityTableModel tableModel, Canvas canvas,
            int renderFps, IntConsumer onRenderFps) {
        super(new BorderLayout());

        JPanel buttons = new JPanel(new FlowLayout(FlowLayout.LEFT));
        buttons.add(button("Play", presenter::play));
        buttons.add(button("Pause", presenter::pause));
        buttons.add(button("Stop", presenter::stop));
        add(buttons, BorderLayout.NORTH);

        JLabel renderLabel = new JLabel("Render fps: " + renderFps);
        JSlider renderSlider = new JSlider(View.MIN_RENDER_FPS, View.MAX_RENDER_FPS, renderFps);
        renderSlider.setFocusable(false);
        renderSlider.addChangeListener(e -> {
            renderLabel.setText("Render fps: " + renderSlider.getValue());
            onRenderFps.accept(renderSlider.getValue());
        });
        JLabel realLabel = new JLabel("Real fps: -");
        JPanel general = new JPanel(new FlowLayout(FlowLayout.LEFT));
        general.add(renderLabel);
        general.add(renderSlider);
        general.add(realLabel);

        JTable table = new JTable(tableModel);
        DefaultTableCellRenderer decimals = new DefaultTableCellRenderer();
        decimals.setHorizontalAlignment(SwingConstants.RIGHT);
        table.setDefaultRenderer(Double.class, decimals);
        table.putClientProperty("terminateEditOnFocusLost", true);
        table.setPreferredScrollableViewportSize(new Dimension(table.getPreferredSize().width,
                table.getRowHeight() * tableModel.getRowCount()));
        CellEditorListener backToCanvas = new CellEditorListener() {
            @Override public void editingStopped(ChangeEvent e) { canvas.requestFocusInWindow(); }
            @Override public void editingCanceled(ChangeEvent e) { canvas.requestFocusInWindow(); }
        };
        table.getDefaultEditor(Integer.class).addCellEditorListener(backToCanvas);
        table.getDefaultEditor(Double.class).addCellEditorListener(backToCanvas);

        JPanel data = new JPanel(new BorderLayout());
        data.add(general, BorderLayout.NORTH);
        data.add(new JScrollPane(table), BorderLayout.CENTER);
        add(data, BorderLayout.CENTER);

        new Timer(REFRESH_MS, e -> {
            if (!table.isEditing()) {
                tableModel.refresh();
            }
            realLabel.setText("Real fps: " + canvas.measuredFps());
        }).start();
    }

    private static JButton button(String label, Runnable onClick) {
        JButton button = new JButton(label);
        button.setFocusable(false);
        button.addActionListener(e -> onClick.run());
        return button;
    }
}
```

#### Distribución

- **`BorderLayout`**: los botones en `NORTH` y los datos en `CENTER`. Dentro de los datos, otra vez: el render fps en `NORTH` y la tabla en `CENTER`.
- **`FlowLayout.LEFT`**: los componentes en fila, alineados a la izquierda.
- **`setPreferredScrollableViewportSize`**: la tabla es tan alta como sus filas.

#### El foco del teclado

- Los botones y el slider son **`setFocusable(false)`**: al pulsarlos, el foco se queda en el lienzo y las flechas siguen moviendo al jugador.
- La tabla sí necesita el foco para editar. **`CellEditorListener`** avisa cuando termina (o se cancela) una edición, y entonces el foco vuelve al lienzo.
- **`terminateEditOnFocusLost`**: si se hace clic fuera de la celda, la edición se guarda.
- **`DefaultTableCellRenderer`** muestra los decimales con punto, igual que los espera el editor.

#### `Timer`

- **`javax.swing.Timer`** ejecuta su código **en el hilo de Swing** cada `REFRESH_MS` milisegundos: unas 5 veces por segundo.
- **`if (!table.isEditing())`**: mientras el usuario escribe en una celda, la tabla no se refresca. Si no, el valor que está escribiendo desaparecería.
- También actualiza los fps reales.

---

### View

La **vista**: el pool, un `EntityRenderable` por entidad, la ventana y el **hilo de render**.

```java
package view;

import java.awt.BorderLayout;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import javax.swing.JFrame;
import javax.swing.SwingUtilities;

import contract.IPresenter;
import contract.IView;

public class View implements IView {

    static final int MIN_RENDER_FPS = 1;
    static final int MAX_RENDER_FPS = 120;
    private static final int DEFAULT_ANIMATION_FPS = 8;

    private final SpritePool pool;
    private final int width;
    private final int height;
    private final List<EntityRenderable> renderables = new CopyOnWriteArrayList<>();
    private volatile IPresenter presenter;
    private volatile int renderFps = 60;

    public View(List<SpriteAsset> catalog, int width, int height) {
        this.pool = new SpritePool(catalog);
        this.width = width;
        this.height = height;
    }

    public int frameWidth(String assetId) { return this.pool.frames(assetId)[0].getWidth(); }
    public int frameHeight(String assetId) { return this.pool.frames(assetId)[0].getHeight(); }

    public void setAnimationFps(int entityId, int fps) {
        renderable(entityId).setAnimationFps(fps);
    }

    @Override
    public void setPresenter(IPresenter presenter) {
        this.presenter = presenter;
    }

    @Override
    public void addRenderable(int entityId, String assetId) {
        for (EntityRenderable renderable : this.renderables) {
            if (renderable.entityId() == entityId) {
                throw new IllegalArgumentException("Entity already registered: " + entityId);
            }
        }
        this.renderables.add(new EntityRenderable(entityId, assetId, this.pool.frames(assetId), DEFAULT_ANIMATION_FPS));
    }

    @Override
    public void start() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.start();
        }
        SwingUtilities.invokeLater(this::buildWindow);
    }

    @Override
    public void playAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.play();
        }
    }

    @Override
    public void pauseAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.pause();
        }
    }

    @Override
    public void stopAnimations() {
        for (EntityRenderable renderable : this.renderables) {
            renderable.stop();
        }
    }

    private void buildWindow() {
        Canvas canvas = new Canvas(this.renderables, this.width, this.height);
        Keyboard keyboard = new Keyboard(this.presenter);
        canvas.addKeyListener(keyboard);
        canvas.addFocusListener(new FocusAdapter() {
            @Override
            public void focusLost(FocusEvent e) {
                keyboard.releaseAll();
            }
        });
        EntityTableModel tableModel = new EntityTableModel(this.renderables, this.presenter);
        ControlPanel controls = new ControlPanel(this.presenter, tableModel, canvas, this.renderFps,
                fps -> this.renderFps = Math.clamp(fps, MIN_RENDER_FPS, MAX_RENDER_FPS));

        JFrame frame = new JFrame("Sprite Animation");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.add(canvas, BorderLayout.CENTER);
        frame.add(controls, BorderLayout.SOUTH);
        frame.setResizable(false);
        frame.pack();
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
        canvas.requestFocusInWindow();

        Thread render = new Thread(() -> render(canvas), "Render");
        render.setDaemon(true);
        render.start();
    }

    private void render(Canvas canvas) {
        long nextFrame = System.nanoTime();
        while (true) {
            for (int i = 0; i < this.renderables.size(); i++) {
                EntityRenderable renderable = this.renderables.get(i);
                renderable.setState(this.presenter.state(renderable.entityId()));
            }
            canvas.repaint();

            nextFrame += 1_000_000_000L / this.renderFps;
            long wait = nextFrame - System.nanoTime();
            if (wait <= 0) {
                nextFrame = System.nanoTime();
                continue;
            }
            try {
                Thread.sleep(wait / 1_000_000, (int) (wait % 1_000_000));
            } catch (InterruptedException e) {
                return;
            }
        }
    }

    private EntityRenderable renderable(int entityId) {
        for (EntityRenderable renderable : this.renderables) {
            if (renderable.entityId() == entityId) {
                return renderable;
            }
        }
        throw new IllegalArgumentException("Unknown entity: " + entityId);
    }
}
```

#### Constructor y `frameWidth` / `frameHeight`

- **El constructor llena el pool** a partir del catálogo, una sola vez. No crea nada de Swing: eso se hace en el hilo de Swing.
- `frameWidth` y `frameHeight` son `public` pero no están en `IView`: los usa `Main` para decirle al modelo cuánto mide cada entidad.
- **`setAnimationFps`** también es solo para `Main`.

#### `addRenderable(entityId, assetId)`

- Pide al pool los fotogramas del asset (si no existe, error) y crea el `EntityRenderable` de esa entidad. Si el `entityId` ya estaba registrado, también avisa con un error.
- **`CopyOnWriteArrayList`**: una lista que se puede leer desde varios hilos sin problemas. Se llena antes de arrancar y después solo se lee.

#### `start()`

- Arranca un hilo de animación por entidad.
- **`SwingUtilities.invokeLater(this::buildWindow)`** ejecuta `buildWindow` en el **hilo de Swing**, que es el único que debe crear y tocar componentes.

#### `buildWindow()`

- Crea el lienzo, el teclado, la tabla y el panel, y los coloca: el lienzo en `CENTER` y el panel en `SOUTH`.
- **`setResizable(false)`**: el lienzo tiene que medir siempre lo mismo que el mundo del modelo.
- Al terminar arranca el hilo **Render**, con el lienzo ya creado.

#### `render(canvas)` — el bucle de render con reloj fijo

- En cada vuelta pide al presenter el estado de cada entidad, se lo guarda a su `EntityRenderable` y pide repintar.
- **`nextFrame += 1_000_000_000L / renderFps`**: el momento en que tiene que empezar el siguiente fotograma, en nanosegundos. Se suma al anterior, no al momento actual: así los retrasos pequeños no se acumulan.
- **`Thread.sleep(ms, ns)`**: espera exactamente lo que falta.
- Si va tarde (`wait <= 0`), **se resincroniza** con el reloj en vez de intentar recuperar los fotogramas perdidos de golpe.
- El bucle usa índices (`get(i)`) en vez de `for-each`, para no crear un iterador en cada vuelta.
- La vista **no conoce al modelo**: solo habla con `IPresenter`.

---

### Presenter

El **intermediario**: es la única pieza que conoce al modelo y a la vista.

```java
package presenter;

import contract.Arrow;
import contract.EntityStateDTO;
import contract.EntityType;
import contract.IModel;
import contract.IPresenter;
import contract.IView;

public final class Presenter implements IPresenter {

    private static final double MIN_SCALE = 0.5;
    private static final double MAX_SCALE = 10;

    private final IModel model;
    private final IView view;

    public Presenter(IModel model, IView view) {
        this.model = model;
        this.view = view;
        view.setPresenter(this);
        for (int entityId : model.entityIds()) {
            view.addRenderable(entityId, model.assetId(entityId));
        }
    }

    @Override
    public void start() {
        this.model.start();
        this.view.start();
        play();
    }

    @Override
    public void play() {
        this.model.play();
        this.view.playAnimations();
    }

    @Override
    public void pause() {
        this.model.pause();
        this.view.pauseAnimations();
    }

    @Override
    public void stop() {
        this.model.stop();
        this.view.stopAnimations();
    }

    @Override public EntityType entityType(int entityId) { return this.model.entityType(entityId); }
    @Override public EntityStateDTO state(int entityId) { return this.model.state(entityId); }

    @Override
    public void setPosition(int entityId, double x, double y) {
        if (Double.isFinite(x) && Double.isFinite(y)) {
            this.model.setPosition(entityId, x, y);
        }
    }

    @Override
    public void setRotation(int entityId, double degrees) {
        if (Double.isFinite(degrees)) {
            double normalized = degrees % 360;
            this.model.setRotation(entityId, normalized < 0 ? normalized + 360 : normalized);
        }
    }

    @Override
    public void setScale(int entityId, double scale) {
        if (Double.isFinite(scale)) {
            this.model.setScale(entityId, Math.clamp(scale, MIN_SCALE, MAX_SCALE));
        }
    }

    @Override
    public void setArrow(Arrow arrow, boolean pressed) {
        this.model.setArrow(arrow, pressed);
    }
}
```

#### Constructor

- Recibe el modelo y la vista **como interfaces** y los guarda.
- **`view.setPresenter(this)`** conecta la vista con el presenter.
- Registra **cada entidad una vez** en la vista: le dice su `entityId` y su `assetId`.

#### `start()`

- Arranca el modelo (hilos de movimiento) y la vista (ventana, render y animaciones), y pulsa Play.

#### `play()`, `pause()` y `stop()`

- Cada orden va **a los dos lados**: el movimiento es del modelo y las animaciones, de la vista.

#### Los `set...` — los rangos válidos

- **`Double.isFinite`** rechaza `NaN` e infinito (la tabla los acepta como números).
- **Rotación**: se normaliza a `[0, 360)`. `% 360` deja el resto de la división, y si es negativo se suman 360.
- **Escala**: se recorta entre `MIN_SCALE` y `MAX_SCALE`.
- **Posición**: el presenter no conoce el tamaño del mundo; el modelo se encarga de dejarla dentro.

---

### Scene

**Qué hay en la escena**: las imágenes, el tamaño del mundo y las diez entidades.

```java
package main;

import java.util.List;

import model.MovementController;
import model.PlayerMovement;
import model.RandomMovement;
import model.StaticMovement;
import view.SpriteAsset;

final class Scene {

    static final int WIDTH = 820;
    static final int HEIGHT = 460;

    static final List<SpriteAsset> CATALOG = List.of(
            new SpriteAsset("gold", "/sprites/gold.png", 2, 2, 4),
            new SpriteAsset("npc1", "/sprites/npc1.png", 2, 2, 4),
            new SpriteAsset("npc5", "/sprites/npc5.png", 4, 1, 4),
            new SpriteAsset("npc6", "/sprites/npc6.png", 3, 2, 4));

    record EntitySpec(String assetId, MovementController movement, double x, double y,
            double rotation, double scale, int animationFps) {}

    private Scene() {}

    static List<EntitySpec> entities() {
        return List.of(
                new EntitySpec("npc1", new PlayerMovement(160), 410, 230, 0, 4, 8),
                new EntitySpec("npc5", new RandomMovement(60), 120, 100, 0, 4, 6),
                new EntitySpec("npc6", new RandomMovement(80), 700, 100, 0, 3, 8),
                new EntitySpec("npc5", new RandomMovement(100), 120, 360, 10, 3, 10),
                new EntitySpec("npc6", new RandomMovement(70), 700, 360, -10, 4, 7),
                new EntitySpec("npc1", new RandomMovement(90), 300, 380, 0, 3, 9),
                new EntitySpec("gold", new StaticMovement(), 60, 50, 0, 3, 5),
                new EntitySpec("gold", new StaticMovement(), 760, 50, 15, 3, 6),
                new EntitySpec("gold", new StaticMovement(), 60, 410, 30, 4, 7),
                new EntitySpec("gold", new StaticMovement(), 760, 410, 45, 4, 8));
    }
}
```

- **`CATALOG`**: 4 hojas de formas distintas: 2×2, 4×1 y 3×2 con la última fila incompleta. El mismo recorte sirve para todas.
- **`EntitySpec`**: un `record` con todo lo que hace falta para crear una entidad. Está dentro de `Scene` porque solo tiene sentido aquí.
- **`entities()`** crea los movimientos **cada vez que se llama**: cada `RandomMovement` tiene su propio destino y su `Random`, así que no se pueden compartir.
- 1 jugador, 5 aleatorias y 4 estáticas, con sus posiciones, rotaciones, escalas, velocidades (en píxeles por segundo) y fps de animación.

---

### Main

Crea las piezas, las configura, las conecta y arranca.

```java
package main;

import java.util.List;

import main.Scene.EntitySpec;
import model.Model;
import presenter.Presenter;
import view.View;

public class Main {
    public static void main(String[] args) {
        View view = new View(Scene.CATALOG, Scene.WIDTH, Scene.HEIGHT);
        Model model = new Model(Scene.WIDTH, Scene.HEIGHT);

        List<EntitySpec> entities = Scene.entities();
        int[] ids = new int[entities.size()];
        for (int i = 0; i < ids.length; i++) {
            EntitySpec entity = entities.get(i);
            ids[i] = model.addEntity(entity.assetId(), entity.movement(),
                    view.frameWidth(entity.assetId()), view.frameHeight(entity.assetId()),
                    entity.x(), entity.y(), entity.rotation(), entity.scale());
        }

        Presenter presenter = new Presenter(model, view);
        for (int i = 0; i < ids.length; i++) {
            view.setAnimationFps(ids[i], entities.get(i).animationFps());
        }
        presenter.start();
    }
}
```

1. **La vista y el modelo**, los dos con el tamaño del mundo. La vista carga las imágenes.
2. **Las entidades**: el modelo necesita el tamaño de un fotograma, y eso solo lo sabe la vista (`frameWidth`, `frameHeight`).
3. **El presenter** registra las entidades en la vista. Después, `Main` pone los fps de animación de cada una, que son cosa de la vista. Por último, `start()`.

- `model` es de tipo `Model` y `view` de tipo `View`, no `IModel` e `IView`, porque `Main` necesita `addEntity`, `frameWidth` y `setAnimationFps`, que no están en el contrato.

---

### run.sh

Compila y ejecuta desde la raíz del proyecto.

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
rm -rf out
javac -d out $(find src/main/java -name '*.java')
java -cp out:src/main/resources main.Main
```

- **`set -euo pipefail`**: si algo falla (por ejemplo, la compilación), el script se para en vez de ejecutar una versión antigua.
- **`rm -rf out`**: borra las clases compiladas anteriores.
- **`-cp out:src/main/resources`**: el classpath incluye las clases y los recursos. Es lo que permite que `/sprites/gold.png` se encuentre.

```bash
chmod +x run.sh
./run.sh
```

---
---

## Versión mejorada

La versión completa del proyecto está en [GitHub](ENLACE).
Parte de esta misma base y la convierte en una pequeña escena jugable.
![[Pasted image 20261111230357.png]]

### Animaciones

- **Una tira por animación**, cargada por convención de nombres (`sprites/<personaje>/<estado>-<dirección>.png`). El número de fotogramas se deduce del tamaño de la imagen.
- **8 animaciones por personaje**: quieto y caminando, en cuatro direcciones.
- **Avance por tiempo**: el fotograma depende del tiempo transcurrido, no de cuántas veces se espera.

### Escena

- **Mapa por tiles**: una matriz de índices recortada con la misma fórmula de división y módulo, pintada una sola vez como fondo.
- **Colisiones por tile**: cada tile puede ser sólido; las entidades se deslizan por las paredes comprobando X e Y por separado.

### Entidades

- **Jugador** controlado con las flechas: la última tecla pulsada manda.
- **NPC** con su propia animación y velocidad.

### Audio

- **Música de fondo** en bucle y **efecto al chocar**, con `javax.sound.sampled`.
- El choque viaja del modelo al presenter por una interfaz propia (`IModelListener`), sin que el modelo conozca el audio.

### Arquitectura

- **El presenter aplica las reglas**: límites de velocidad de animación, de render y de movimiento.
- **Los datos del modelo nunca salen como objetos**: la vista recibe registros inmutables y copias de las imágenes.
