# Arquitectura · Retra

Diagramas de la arquitectura de Retra (React Native 0.88.1 + Expo SDK 58, TypeScript, `expo-router`). Todos están en Mermaid y se ven en GitHub y en VS Code. Los nombres de los nodos son los del código. El detalle de cada función está en [`retra-memoria-tecnica.md`](retra-memoria-tecnica.md).

Términos: **baúl** es la colección de la app; **recuerdo** es cada foto, vídeo o nota de voz del baúl; **biblioteca** es la galería de fotos del dispositivo.

## Índice

1. [Estructura de carpetas](#1-estructura-de-carpetas)
2. [Mapa de rutas](#2-mapa-de-rutas)
3. [Árbol de componentes del baúl](#3-árbol-de-componentes-del-baúl)
4. [Flujo de datos por capas](#4-flujo-de-datos-por-capas)
5. [Librerías Expo por capa](#5-librerías-expo-por-capa)
6. [Ciclo de vida de un recuerdo](#6-ciclo-de-vida-de-un-recuerdo)
7. [Secuencia: grabar un vídeo con la cámara](#7-secuencia-grabar-un-vídeo-con-la-cámara)
8. [Secuencia: grabar una nota de voz](#8-secuencia-grabar-una-nota-de-voz)
9. [Secuencia: editar y guardar una imagen](#9-secuencia-editar-y-guardar-una-imagen)
10. [Secuencia: añadir un enlace HLS](#10-secuencia-añadir-un-enlace-hls)
11. [Leyenda](#11-leyenda)

---

## 1. Estructura de carpetas

Muestra las carpetas de `src/` y la responsabilidad de cada una. Se lee de arriba abajo: `src/` contiene cada carpeta, y las subcarpetas de `components/` cuelgan de ella.

```mermaid
flowchart TD
    src["src/"]
    app["app/<br/>rutas de expo-router"]
    screens["screens/<br/>pantallas completas"]
    context["context/<br/>estado compartido"]
    components["components/<br/>interfaz"]
    hooks["hooks/<br/>lógica y estado"]
    services["services/<br/>efectos en disco"]
    utils["utils/<br/>funciones de cálculo"]
    types["types/<br/>tipos compartidos"]
    theme["theme/<br/>tokens de diseño"]

    ui["ui/<br/>AppText, Button, Surface"]
    gallery["gallery/<br/>baúl y celdas"]
    editor["editor/<br/>barras y paneles del editor"]
    camera["camera/<br/>disparador y rejilla"]
    audio["audio/<br/>latido y forma de onda"]

    src --> app
    src --> screens
    src --> context
    src --> components
    src --> hooks
    src --> services
    src --> utils
    src --> types
    src --> theme

    components --> ui
    components --> gallery
    components --> editor
    components --> camera
    components --> audio
```

- `app/` no tiene lógica: cada ruta renderiza una pantalla de `screens/`.
- `components/` tiene además un archivo en la raíz: `AddMediaFab.tsx`.
- `utils/` es casi todo puro. Las excepciones son `file.ts`, que lee el tamaño de un archivo, y `media.ts`, que genera ids con un contador y `Math.random()`.
- `services/` solo tiene `mediaStorage.ts`, el único archivo que conoce las rutas de `documents/media` y `gallery.json`.

---

## 2. Mapa de rutas

Muestra las rutas de `expo-router` y cómo se llega a cada una. Las flechas continuas son navegaciones con `router.push` o `router.replace`. Las punteadas abren el editor como `Modal` (sin cambiar de ruta) o el selector del sistema. Las gruesas son el botón Inicio, que vuelve siempre al baúl con `router.dismissTo("/")`.

```mermaid
flowchart LR
    layout["_layout.tsx<br/>MediaLibraryProvider + Stack"]
    index(["/ index<br/>GalleryScreen · baúl"])
    camera(["/camera<br/>CameraScreen"])
    record(["/record<br/>RecorderScreen"])
    addlink(["/add-link<br/>AddLinkScreen"])
    video(["/video/[id]<br/>VideoViewerScreen"])
    audio(["/audio/[id]<br/>AudioPlayerScreen"])
    editorModal[["ImageEditorScreen<br/>Modal a pantalla completa"]]
    picker{{"expo-image-picker<br/>biblioteca del sistema"}}

    layout --> index
    index -->|"FAB: Camera"| camera
    index -->|"FAB: Record voice"| record
    index -->|"FAB: Add link"| addlink
    index -->|"tocar vídeo"| video
    index -->|"tocar nota de voz"| audio
    index -.->|"tocar foto"| editorModal
    index -.->|"FAB: Add from gallery"| picker
    audio -->|"Info · Otras notas: replace"| audio
    camera ==>|"Inicio"| index
    record ==>|"Inicio"| index
    addlink ==>|"Inicio"| index
    video ==>|"Inicio"| index
    audio ==>|"Inicio"| index
    editorModal ==>|"Inicio: requestClose"| index
```

- `_layout.tsx` envuelve todas las rutas en `MediaLibraryProvider`, así que todas comparten la misma lista de recuerdos.
- El `Stack` no tiene cabecera (`headerShown: false`) y las ventanas no tienen ✕. Para volver, cada pantalla tiene el botón Inicio (`HomeButton`) en su `ThumbDock`, que llama a `router.dismissTo("/")`: quita de la pila todo lo que hay encima del baúl, aunque se haya cambiado de nota con `replace`. `AddLinkScreen` también vuelve sola al guardar (`router.back()`).
- En el editor, Inicio llama a `requestClose`, que pide confirmación si hay cambios sin guardar; como el editor es un `Modal` sobre el baúl, cerrarlo ya es volver.
- Borrar solo existe en el baúl (pulsación larga para seleccionar y `SelectionBar`). Los reproductores de vídeo y de notas no tienen botón Borrar.
- "Add from gallery" no navega: abre el selector del sistema con `launchImageLibraryAsync` y vuelve al baúl.
- El editor no es una ruta: es un `Modal` que se muestra mientras `library.selectedImage` no es `null`.
- `/audio/[id]` usa `key={id}`: al cambiar de nota desde "Otras notas", la pantalla empieza de cero.

**Capturas de cada ruta** (de izquierda a derecha): `/` con el menú + abierto, `/camera`, el editor (`Modal`), `/record`, `/audio/[id]`, `/video/[id]` y `/add-link`.

<p align="center">
  <img src="img/02-menu-abierto.jpg" alt="Menú del botón + desplegado" width="220">
  <img src="img/03-camara-video.jpg" alt="Cámara en modo vídeo grabando" width="220">
  <img src="img/05-editor.jpg" alt="Editor con la foto rotada y recortada" width="220">
  <img src="img/09-grabadora.jpg" alt="Grabadora mientras graba" width="220">
  <img src="img/10-nota-reproduciendo.jpg" alt="Nota de voz a 1,5×" width="220">
  <img src="img/12-video-reproductor.jpg" alt="Reproductor de vídeo con controles propios" width="220">
  <img src="img/14-enlace-ready.jpg" alt="Enlace comprobado en readyToPlay" width="220">
</p>

---

## 3. Árbol de componentes del baúl

Muestra qué componente contiene a cuál en la pantalla principal y dónde se coloca. Cada flecha va del contenedor al contenido; la posición en pantalla está en la segunda línea de cada nodo.

```mermaid
flowchart TD
    Gallery["GalleryScreen<br/>pantalla completa"]
    Header["AppHeader<br/>arriba · icono, nombre y franjas"]
    SelBar["SelectionBar<br/>bajo la cabecera · solo al seleccionar"]
    Message["Surface + AppText<br/>arriba · aviso de error"]
    Empty["EmptyGallery<br/>centro · baúl vacío"]
    Scroll["ScrollView<br/>centro"]
    Month["MonthSection<br/>un bloque por mes"]
    Fibo["FibonacciBlock<br/>mosaico del mes"]
    Cell["MediaCell<br/>mini ventana · posición absoluta"]
    Content["CellContent<br/>según item.type"]
    VTile["VideoTile<br/>miniatura e insignia"]
    ATile["AudioTile<br/>mini forma de onda"]
    Duration["DurationBox<br/>abajo a la derecha"]
    Wave["Waveform<br/>barras"]
    Fab["AddMediaFab<br/>abajo a la derecha"]

    subgraph Editor["ImageEditorScreen · Modal superpuesto"]
        EdMessage["EditorMessage<br/>arriba de la vista previa"]
        Preview["EditorPreview + FitFrame<br/>centro · imagen entera y centrada"]
        Tool["FloatingPanel<br/>abajo, encima del dock"]
        subgraph Dock["ThumbDock · tercio inferior"]
            Actions["EditorActions<br/>ventana orange · Inicio, Undo, Revert, Save"]
            Toolbar["EditorToolbar<br/>ventana aqua edit · scroll horizontal"]
        end
    end

    Gallery --> Header
    Gallery --> SelBar
    Gallery --> Message
    Gallery --> Empty
    Gallery --> Scroll
    Scroll --> Month
    Month --> Fibo
    Fibo --> Cell
    Cell --> Content
    Content --> VTile
    Content --> ATile
    VTile --> Duration
    ATile --> Duration
    ATile --> Wave
    Gallery --> Fab
    Gallery -.->|"si hay selectedImage"| Editor
```

- `EmptyGallery` y el `ScrollView` se excluyen: si no hay meses se ve el primero, y si los hay, el segundo.
- `AddMediaFab` se oculta mientras se seleccionan recuerdos y se ve `SelectionBar`.
- `MediaCell` dibuja también su barra de título con `WindowTitleBar` (color según el tipo) y su sombra dura con `HardShadow`.
- `CellContent` muestra un `Image` para las fotos. `AudioTile` muestra un icono de micrófono si la nota no tiene `waveform`.
- El menú de `AddMediaFab` pone una capa de tinta al 60 % sobre todo el baúl mientras está abierto.
- `FloatingPanel` contiene uno de estos paneles: `InfoPanel`, `FormatPanel`, `ResizePanel`, `CropPanel` o `FormatLabPanel`. Tocar fuera del panel lo cierra.
- `VideoTile` pide la miniatura con el hook `useVideoThumbnail`, salvo en los HLS.
- La barra de título de cada `MediaCell` muestra el día de la semana, el día y la hora (`formatCellDate`, por ejemplo "lun 7 · 14:20"); el mes ya está en el encabezado de `MonthSection`.

### Pantallas de detalle

Todas las pantallas que se abren desde el baúl siguen el mismo esquema para manejarse con una mano: arriba, el contenido principal ocupa el espacio libre; abajo, en el tercio inferior, los controles dentro de un `ThumbDock`.

```mermaid
flowchart TD
    Screen["Pantalla de detalle<br/>VideoViewer, AudioPlayer, Camera, Recorder, AddLink"]
    Content["Contenido principal<br/>flex: 1 · vídeo, forma de onda, visor, grabadora o vista previa"]
    Info["FloatingPanel info<br/>sobre el contenido, encima del dock · InfoGrid"]
    Dock["ThumbDock<br/>abajo · safe area + 16 px"]
    Controls["Window de controles<br/>título con formatCellDate"]
    Home["HomeButton<br/>Inicio · dismissTo('/')"]
    InfoBtn["Button Info<br/>accent mientras está abierto"]
    Main["Controles principales<br/>play, saltos, velocidad, disparador, grabar"]

    Screen --> Content
    Screen --> Dock
    Content -.->|"si Info está abierto"| Info
    Dock --> Controls
    Controls --> Home
    Controls --> InfoBtn
    Controls --> Main
```

- Info solo existe en el vídeo (ficha: resolución, formato, tamaño, duración, origen y veces visto) y en la nota de voz (fecha, formato, tamaño, duración y la lista "Otras notas").
- En la cámara, la grabadora y añadir enlace no hay ventana de controles: `HomeButton` va directamente en el `ThumbDock`, junto al disparador, junto al botón de grabar o solo.
- `FitFrame` mide el espacio libre con `onLayout` y ajusta el marco al tamaño real de la foto (editor) o del vídeo (reproductor), centrado en los dos ejes y sin franjas de color.
- En la grabadora (ventana de al menos el 30 % del espacio libre) y en añadir enlace (vista previa), el contenido no crece: queda centrado en el espacio libre. En añadir enlace el formulario (URL, Check y Save to chest) va dentro del `ThumbDock`, junto a Inicio.

---

## 4. Flujo de datos por capas

Muestra cómo viajan los recuerdos desde las pantallas hasta el disco. Se lee de izquierda a derecha. Cada caja gris es una capa, y las flechas gruesas son el camino principal de los datos.

```mermaid
flowchart LR
    subgraph Pantallas
        GalleryScreen
        ImageEditorScreen
        CameraScreen
        RecorderScreen
        AddLinkScreen
        VideoViewerScreen
        AudioPlayerScreen
    end

    subgraph Hooks
        useImagePicker
        useImageEditor
        useImageProcessor
    end

    subgraph Context
        useMediaLibrary
        useMediaItems
    end

    subgraph Services
        mediaStorage
    end

    subgraph Disco
        mediaDir[("documents/media")]
        galleryJson[("gallery.json")]
    end

    GalleryScreen --> useImagePicker
    ImageEditorScreen --> useImageEditor
    ImageEditorScreen --> useImageProcessor
    useImageEditor -->|"renderAndSave"| useImageProcessor
    useImagePicker -->|"onItems = addItems"| useMediaLibrary
    useImageEditor -->|"onSave = addItems"| useMediaLibrary
    GalleryScreen --> useMediaLibrary
    CameraScreen --> useMediaLibrary
    RecorderScreen --> useMediaLibrary
    AddLinkScreen --> useMediaLibrary
    VideoViewerScreen --> useMediaLibrary
    AudioPlayerScreen --> useMediaLibrary
    useMediaLibrary ==> useMediaItems
    useMediaItems ==>|"persistMedia, deleteMediaFile"| mediaStorage
    useMediaItems ==>|"loadGallery, saveGallery"| mediaStorage
    mediaStorage ==> mediaDir
    mediaStorage ==> galleryJson
```

- `useMediaItems` solo se llama una vez, en `MediaLibraryProvider`. Las pantallas lo leen con `useMediaLibrary`.
- `ImageEditorScreen` recibe `addItems` por la prop `onSave` desde `GalleryScreen` y se la pasa a `useImageEditor`.
- Lo que usa cada pantalla del Context: `addItems` (añadir), `removeItems` (borrar, solo desde `GalleryScreen`), `updateMedia` (corregir la duración de un vídeo) e `items` (leer).
- `saveGallery` no se llama a mano: lo llama un efecto de `useMediaItems` cada vez que cambia `items`.
- `useSelection` no aparece porque solo guarda los ids marcados y no toca el disco.

---

## 5. Librerías Expo por capa

Muestra qué librería de Expo usa cada pieza. Los hexágonos son librerías y las flechas van de quien la usa a la librería.

```mermaid
flowchart LR
    subgraph Pantallas
        CameraScreen
        RecorderScreen
        AudioPlayerScreen
        VideoViewerScreen
        AddLinkScreen
    end

    subgraph Hooks
        useImagePicker
        useImageProcessor
        useVideoThumbnail
    end

    subgraph ServicesUtils["Services y utils"]
        mediaStorage
        fileUtils["utils/file.ts"]
    end

    picker{{"expo-image-picker"}}
    cam{{"expo-camera"}}
    aud{{"expo-audio"}}
    vid{{"expo-video"}}
    manip{{"expo-image-manipulator"}}
    fs{{"expo-file-system"}}

    useImagePicker --> picker
    CameraScreen --> cam
    RecorderScreen --> aud
    AudioPlayerScreen --> aud
    VideoViewerScreen --> vid
    AddLinkScreen --> vid
    useVideoThumbnail --> vid
    useImageProcessor --> manip
    mediaStorage --> fs
    fileUtils --> fs
    RecorderScreen -.->|"File.delete"| fs
    AudioPlayerScreen -.->|"File.exists"| fs
```

- `expo-image-manipulator` también aparece en `utils/editPipeline.ts`, pero solo como tipo (`ImageManipulatorContext`).
- `useVideoThumbnail` usa `createVideoPlayer` y `generateThumbnailsAsync` de `expo-video`, y `MediaCell` muestra la miniatura con `expo-image`.
- `VideoViewerScreen` y `AddLinkScreen` usan además `useEvent` y `useEventListener` del paquete `expo`.
- Las flechas punteadas son usos directos de `expo-file-system` fuera de `services/`: la grabadora borra las grabaciones descartadas y el reproductor comprueba si el archivo de la nota existe.

---

## 6. Ciclo de vida de un recuerdo

Muestra los estados por los que pasa un recuerdo, desde que se captura hasta que se borra. Cada flecha lleva la función que provoca el cambio.

```mermaid
stateDiagram-v2
    state "En caché" as Cache
    state "Copiado a documents/media" as Copied
    state "Añadido al estado items" as InState
    state "Guardado en gallery.json" as Saved
    state "Mostrado en el baúl" as Shown
    state "Editado o reproducido" as Used
    state "Borrado, archivo y entrada" as Deleted
    state "Descartado" as Discarded

    [*] --> Cache : biblioteca, cámara, grabadora o editor
    [*] --> InState : enlace remoto, persistMedia no copia
    [*] --> InState : loadGallery al abrir la app
    Cache --> Discarded : nota de menos de 1 s, File.delete
    Cache --> Copied : persistMedia
    Copied --> InState : addItems
    InState --> Saved : efecto de guardado, saveGallery
    Saved --> Shown : groupByMonth y MediaCell
    Shown --> Used : editor, VideoViewerScreen o AudioPlayerScreen
    Used --> InState : updateMedia corrige la duración
    Used --> Cache : save del editor crea una imagen nueva
    Used --> Shown : Inicio, router.dismissTo
    Shown --> Deleted : selección en el baúl, removeItems y deleteMediaFile
    Deleted --> Saved : efecto de guardado sin la entrada
    Discarded --> [*]
```

- Los vídeos remotos nunca están en caché ni en `documents/media`: solo se guarda el enlace en `gallery.json`.
- Al abrir la app, `loadGallery` descarta las entradas cuyo archivo local ya no existe.
- Editar una foto no cambia el recuerdo original: el resultado entra al ciclo como un recuerdo nuevo, con la misma fecha (`createdAt`) que el original.
- Solo se borra desde el baúl: los reproductores no tienen botón Borrar.
- Si `persistMedia` falla, el recuerdo no entra en el estado y el error se guarda en `storageError`.
- Si `deleteMediaFile` falla, el recuerdo se queda en el baúl.

---

## 7. Secuencia: grabar un vídeo con la cámara

Muestra los mensajes entre piezas, de arriba abajo en el tiempo, desde que se abre la cámara hasta que el vídeo aparece en el baúl. Las flechas continuas son llamadas y las punteadas, respuestas.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant CS as CameraScreen
    participant CV as CameraView
    participant MI as useMediaItems
    participant MS as mediaStorage
    participant D as Disco

    U->>CS: abre /camera
    CS->>CV: useCameraPermissions
    alt permiso no concedido
        CS-->>U: Permitir o Abrir Ajustes
        U->>CS: Permitir
        CS->>CV: requestCameraPermission
    end
    CV-->>CS: onCameraReady, ready = true
    U->>CS: toca VÍDEO
    CS->>CV: selectMode, requestMicPermission
    opt micrófono denegado
        CS-->>U: aviso, el vídeo se graba con mute
    end
    U->>CS: pulsa el disparador
    CS->>CV: toggleRecording, recordAsync maxDuration 60
    loop cada 250 ms
        CS-->>U: contador mm:ss
    end
    U->>CS: pulsa otra vez
    CS->>CV: stopRecording
    CV-->>CS: recordAsync resuelve con uri en caché
    CS->>CS: toVideoItem con durationSec, videoMimeType y getFileBytes
    CS->>MI: keep, addItems
    MI->>MS: persistMedia
    MS->>D: File.copy a documents/media/id.mp4 o .mov
    MS-->>MI: recuerdo con la uri nueva
    MI->>MI: setItems, el vídeo va delante
    MI->>MS: efecto de guardado, saveGallery
    MS->>D: escribe gallery.json
    U->>CS: Inicio
    CS->>CS: router.dismissTo("/")
    Note over U,CS: GalleryScreen muestra el vídeo con VideoTile
```

- Si se sale de la pantalla mientras graba, la limpieza del efecto de grabación llama a `stopRecording`.
- `recordAsync` no devuelve la duración: se calcula con el mismo reloj que el contador. La primera vez que se abre, `VideoViewerScreen` la corrige con `updateMedia`.
- Los errores de `recordAsync` o de la copia se muestran como "Video failed: …".

---

## 8. Secuencia: grabar una nota de voz

Muestra la grabación con "mantener pulsado". `onPressIn` empieza y `onPressOut` termina.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant RS as RecorderScreen
    participant AR as useAudioRecorder
    participant MI as useMediaItems
    participant MS as mediaStorage
    participant D as Disco

    U->>RS: abre /record
    RS->>AR: requestRecordingPermissionsAsync
    RS->>AR: setAudioModeAsync, allowsRecording true
    alt permiso denegado
        RS-->>U: botón desactivado, Permitir o Abrir Ajustes
    end
    U->>RS: onPressIn
    RS->>RS: startRecording, comprueba preparing e isRecording
    RS->>AR: prepareToRecordAsync
    alt ya se ha soltado
        RS-->>U: Demasiado corta
    else sigue pulsado
        RS->>AR: record
    end
    loop cada 100 ms
        AR-->>RS: useAudioRecorderState, durationMillis y metering
        RS->>RS: dbToLevel, samples y liveLevels
        RS-->>U: contador, barras y RecordingPulse
    end
    U->>RS: onPressOut
    RS->>AR: stopAndSave, lee durationMillis
    RS->>AR: stop
    AR-->>RS: recorder.uri en caché
    alt menos de 1 s
        RS->>D: File.delete del archivo temporal
        RS-->>U: Demasiado corta
    else 1 s o más
        RS->>RS: toAudioItem con downsample a 40 valores
        RS->>MI: addItems
        MI->>MS: persistMedia
        MS->>D: File.copy a documents/media/id.m4a
        MI->>MS: efecto de guardado, saveGallery
        MS->>D: escribe gallery.json
        RS-->>U: Guardada · m:ss
    end
```

- El preset es `RecordingPresets.HIGH_QUALITY` con `isMeteringEnabled: true`, que graba AAC en `.m4a`.
- La ref `preparing` evita que una segunda pulsación empiece otra grabación.
- Al salir de la pantalla, la limpieza para la grabación, que se descarta porque `leaving` es `true`, y pone `allowsRecording: false`.

---

## 9. Secuencia: editar y guardar una imagen

Muestra la edición no destructiva. Cada cambio vuelve a renderizar la vista previa desde el original, y al guardar se crea un recuerdo nuevo.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant GS as GalleryScreen
    participant ES as ImageEditorScreen
    participant IE as useImageEditor
    participant RA as renderAndSave
    participant MI as useMediaItems

    U->>GS: toca una foto
    GS->>MI: select id
    GS->>ES: Modal con selectedImage
    U->>ES: Rotate 90, Crop o Resize
    ES->>IE: apply op
    IE->>IE: comprueba que resize no amplía
    IE->>IE: commit, latestOps y operations
    IE->>RA: renderLatest desde la uri original
    RA->>RA: manipulate, applyOperations, renderAsync
    RA->>RA: saveAsync JPEG compress 1 en caché
    alt render correcto
        RA-->>IE: vista previa
        IE-->>ES: preview
    else error
        IE->>IE: vuelve a renderedOps
        IE-->>ES: mensaje de error
    end
    U->>ES: elige formato y calidad
    ES->>IE: setOutput
    U->>ES: Save
    ES->>IE: save
    IE->>RA: original con todas las operaciones y output
    RA-->>IE: archivo nuevo en caché
    IE->>IE: toImageItem con MIME_TYPES, getFileBytes y el createdAt del original
    IE->>MI: onSave, addItems
    MI->>MI: persistMedia y setItems
    IE-->>ES: saved, mensaje con tamaño y formato
    Note over IE,ES: a los 1800 ms onDone cierra el Modal
```

- Si cambian las operaciones mientras se renderiza, `renderLatest` repite con la lista más reciente y se salta las intermedias.
- La vista previa siempre es JPEG con calidad 1. El formato y la calidad elegidos solo se usan en `save`.
- El original no se modifica: el baúl tiene la foto original y la editada. La editada copia el `createdAt` del original, así queda en la misma fecha del baúl y no al principio.

---

## 10. Secuencia: añadir un enlace HLS

Muestra cómo se valida y se comprueba un enlace antes de guardarlo. Los vídeos remotos no se copian: solo se guarda el enlace.

```mermaid
sequenceDiagram
    actor U as Usuario
    participant AL as AddLinkScreen
    participant VP as useVideoPlayer
    participant MI as useMediaItems
    participant MS as mediaStorage
    participant D as Disco

    U->>AL: escribe o pega la URL
    AL->>AL: isValidVideoUrl, empieza por http o https
    AL->>AL: isHlsUrl, termina en .m3u8
    AL-->>U: Detected type HLS
    U->>AL: Check
    AL->>AL: checkLink, checkedUrl y status loading
    AL->>VP: replaceAsync url
    VP-->>AL: statusChange
    alt readyToPlay
        AL-->>U: Save to chest activo
        U->>AL: Save to chest
        AL->>AL: saveLink, duración 0 pasa a null
        AL->>AL: toRemoteVideoItem, source remote y MIME HLS
        AL->>MI: addItems
        MI->>MS: persistMedia
        MS-->>MI: sin cambios, hasLocalFile es false
        MI->>MS: efecto de guardado, saveGallery
        MS->>D: escribe gallery.json con el enlace
        AL-->>U: router.back al baúl
    else error
        AL-->>U: mensaje de error, guardar desactivado
    end
```

- `canSave` exige que la URL del campo sea la misma que se comprobó. Si se edita después de "Check", guardar se desactiva.
- El reproductor de la vista previa empieza sin fuente (`useVideoPlayer(null)`) y en silencio.
- En el baúl, la celda de un HLS muestra la insignia "HLS" y no tiene miniatura.

---

## 11. Leyenda

| Forma o flecha | Diagrama | Significado |
|---|---|---|
| Rectángulo `[ ]` | flowchart | Carpeta, archivo, pantalla, componente o hook |
| Estadio `([ ])` | Mapa de rutas | Ruta de `expo-router` |
| Rectángulo doble `[[ ]]` | Mapa de rutas | Pantalla que se abre como `Modal`, sin ruta propia |
| Hexágono `{{ }}` | Rutas y librerías | Librería de Expo o selector del sistema |
| Cilindro `[( )]` | Flujo de datos | Almacenamiento en disco |
| Caja `subgraph` | flowchart | Capa o agrupación |
| `-->` continua | flowchart | Contiene, navega o llama |
| `-.->` punteada | flowchart | Sin navegación (Modal o selector del sistema), condicional o uso directo fuera de su capa |
| `==>` gruesa | Flujo de datos | Camino principal de los datos hacia el disco |
| `[*]` | Ciclo de vida | Inicio o fin |
| `->>` | sequenceDiagram | Llamada o acción |
| `-->>` | sequenceDiagram | Respuesta o resultado |
| `alt` / `else` | sequenceDiagram | Caminos alternativos |
| `opt` | sequenceDiagram | Paso que solo ocurre a veces |
| `loop` | sequenceDiagram | Paso que se repite |
