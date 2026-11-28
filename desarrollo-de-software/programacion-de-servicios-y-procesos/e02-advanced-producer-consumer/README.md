# Resource Factory

Juego de gestión en **Java Swing** construido sobre el problema clásico del **productor-consumidor**. Los productores y los consumidores son hilos que comparten recursos sincronizados, y toda la aplicación sigue una arquitectura **MVP** estricta.

Es la versión avanzada del ejercicio *U1 - E02 - Productor-consumidor* (Desarrollo de interfaces, DAM2).

![Resource Factory con el tema SNES](docs/images/theme-snes.png)

## Cómo se juega

1. **Encarga** un producto: pagas su coste y entra un pedido en la lista de producción.
2. Un **productor** libre coge el pedido, lo fabrica y deja la unidad en el stock.
3. Los **clientes** llegan, hacen cola, se sientan, consumen una unidad y pagan su precio de venta.
4. Con lo que ganas puedes abrir productores (hasta 8), mejorarlos para que produzcan más rápido, desbloquear productos y lanzar promociones que suben los precios y atraen más clientes.

La demanda crece con el número de productores y con los días que pasan.

## Ejecutar

Requiere **OpenJDK 17** o superior.

```bash
./run.sh
```

El script compila en `out/` y añade `src/main/resources` al classpath para cargar la fuente pixelada.

## Arquitectura

```
src/main/
├── java/
│   ├── main/Main.java     → crea modelo, vista y presenter
│   ├── contract/          → IModel, IView, IPresenter
│   ├── model/             → recursos compartidos, hilos y reglas del juego
│   ├── presenter/         → Timer y traducción modelo → ViewModel
│   └── view/
│       ├── dto/           → GameSnapshot y los ViewModels (records)
│       ├── theme/         → temas, tramas, iconos y fuente
│       └── components/    → ventanas retro, paneles y componentes pintados a mano
└── resources/fonts/       → PixelifySans-Regular.ttf
```

- **La vista y el modelo nunca se hablan.** Todo pasa por el presenter, y cada parte conoce a las demás solo por su interfaz, en el paquete `contract`.
- **Un fotograma, un snapshot.** Cada 16 ms (~60 FPS), un `javax.swing.Timer` del presenter lee el modelo y construye un `GameSnapshot`: un record inmutable, con copias defensivas, que la vista reparte entre sus paneles.
- **Los componentes no conocen al presenter.** Exponen callbacks (`Runnable`, `IntConsumer`, `Consumer<Theme>`) y `View` los conecta.

## Hilos

| Hilo | Cuántos | Qué hace |
|---|---|---|
| **EDT** | 1 | Atiende los clics y ejecuta el `Timer` que pinta cada fotograma |
| **World** | 1 | Llegada de clientes, asientos, días, promoción y tasas por segundo |
| **Producer** | 1 a 8 | Coge un pedido, lo fabrica y lo deja en el stock |
| **Consumer** | 0 a 32 | Un cliente: coge una unidad, come, paga y termina |

Cada unidad pasa por **dos recursos compartidos en cadena**, los dos con `synchronized` y `wait`/`notifyAll`:

| Recurso | Añade | Retira |
|---|---|---|
| `OrderList` (pedidos) | El jugador | Los productores |
| `Resource` (stock) | Los productores | Los consumidores |

Además:

- **`Clock`** usa el mismo patrón para pausar y acelerar a todos los hilos a la vez.
- **`Wallet`** guarda el dinero de forma sincronizada.
- **Tiempo simulado:** los hilos avanzan en pasos cortos y publican su progreso para las barras de la vista.

## Interfaz

- **Escritorio retro:** ventanas propias con barra de título rayada y bordes con sombra dura, colocadas con `GridBagLayout`.
- **Componentes pintados a mano:** iconos de píxeles (`Icon`), barras segmentadas, tramas con `TexturePaint` y fuente pixelada con `Font.createFont`.
- **Histograma del stock:** una campana de Gauss en la que cada unidad es un cuadradito del color de su producto, repartida con pesos gaussianos y el método del mayor resto.
- **Cuatro temas:** se cambian en tiempo real desde el menú *Theme*. El cambio se propaga por todo el árbol de componentes mediante la interfaz `Themed`.

| Mac | Game Boy |
|---|---|
| ![Tema Mac](docs/images/theme-mac.png) | ![Tema Game Boy](docs/images/theme-gameboy.png) |
| **SNES** | **8-bit** |
| ![Tema SNES](docs/images/theme-snes.png) | ![Tema 8-bit](docs/images/theme-8bit.png) |


