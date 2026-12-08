# Memoria técnica · Retra

Retra (antes "Estudi Multimèdia") es una app de React Native con Expo SDK 58 y TypeScript con el diseño "Baúl de recuerdos" y el estilo visual "Retro 70s" (colores planos, bordes de tinta, sombras duras y ventanas de estilo antiguo). Cada recuerdo es una foto, un vídeo o una nota de voz. Se añaden desde la biblioteca, desde una pantalla de cámara propia que hace fotos y graba vídeos, desde una grabadora de voz (mantener pulsado para grabar) o pegando el enlace de un vídeo remoto (MP4 o HLS), y se ven en un baúl agrupado por meses con una cuadrícula de Fibonacci. Las fotos se pueden editar sin destruir el original (resize, crop, rotate, flip, cambio de formato), los vídeos y las notas de voz se abren en reproductores con controles propios, y los recuerdos se borran solo desde el baúl, con selección múltiple. Todas las pantallas se manejan con el pulgar de una mano: los controles principales van en un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) en el tercio inferior y el botón Inicio ([`HomeButton`](#homebutton--componentsuihomebuttontsx)) vuelve siempre al baúl. El código de `src/` se organiza por responsabilidad. `app/` contiene las rutas de Expo Router y `screens/` las pantallas, que solo componen. `context/` comparte la lista de recuerdos entre rutas y `components/` agrupa los componentes visuales por zona. `hooks/` guarda el estado y la lógica, `services/` el acceso a disco y `utils/` las funciones de cálculo. Por último, `types/` define los tipos compartidos y `theme/` los tokens de diseño.

Marca "Retra": los recursos están en `assets/images`. `icon.png` (1024 px, fondo crema) es el icono de la app; `adaptive-icon.png` (transparente, icono en el 66 % central) es la capa delantera del icono adaptable de Android, con fondo `#FBF1DC`; `logo.png` (icono y nombre) es la imagen del splash, con `resizeMode: "contain"` y fondo `#FBF1DC` (plugin `expo-splash-screen`), y `wordmark.png` (solo el nombre) se usa en [`AppHeader`](#appheader--componentsuiappheadertsx). El `name` de `app.json` es "Retra"; `slug`, `scheme` y `android.package` no cambian, para que la app instalada siga siendo la misma y conserve los recuerdos guardados.

Términos que se usan en todo el documento: **baúl** es la colección de la app; **recuerdo** es cada elemento del baúl (foto, vídeo o nota de voz); **biblioteca** es la galería de fotos del dispositivo; **vista previa** es la imagen que muestra el editor mientras se edita; **ventana** es una caja con barra de título de color (componente [`Window`](#window--componentsuiwindowtsx)); **sombra dura** es el bloque de tinta desplazado que se dibuja detrás de un elemento (componente [`HardShadow`](#hardshadow--componentsuihardshadowtsx)).

## Índice

- [app](#app)
- [screens](#screens)
- [context](#context)
- [components/ui](#componentsui)
- [components/gallery](#componentsgallery)
- [components/editor](#componentseditor)
- [components/camera](#componentscamera)
- [components/audio](#componentsaudio)
- [components](#components)
- [hooks](#hooks)
- [services](#services)
- [utils](#utils)
- [types](#types)
- [theme](#theme)
- [Relación con los criterios de evaluación](#relación-con-los-criterios-de-evaluación)

---

## app

Rutas de Expo Router. Cada archivo es una pantalla y `_layout.tsx` define el navegador. No contiene lógica: delega en `screens/`.

### RootLayout · app/_layout.tsx

- Resumen: layout raíz de la app. Carga las fuentes y, cuando están listas, envuelve toda la navegación en [`MediaLibraryProvider`](#medialibraryprovider) para que todas las rutas compartan la misma lista de recuerdos, y define un navegador `Stack` sin cabecera.
- Props: ninguna.
- Constante `FONTS`: los cinco `.ttf` de `assets/fonts` con `require`. Las claves (`ArchivoBlack`, `Archivo-Medium`, `Archivo-Bold`, `SpaceMono`, `SpaceMono-Bold`) son los nombres de familia que usa [`fonts`](#tokens--themetokensts). Se cargan con `expo-font` en lugar de los paquetes `@expo-google-fonts` para tener menos dependencias.
- Fuentes y licencia (archivos de licencia junto a las fuentes, en `assets/fonts`):
  - Archivo Black y Archivo (Omnibus-Type): SIL Open Font License 1.1 (`OFL-ArchivoBlack.txt`, `OFL-Archivo.txt`).
  - Space Mono (Colophon Foundry): SIL Open Font License 1.1 (`OFL-SpaceMono.txt`).
- Librerías: `expo-font`, `expo-router`, `expo-status-bar`.

#### RootLayout()

- Firma: `() => JSX`.
- Resumen: espera a las fuentes y monta el Provider y la navegación.
- Pasos:
  1. Llama a `useFonts(FONTS)`, que devuelve `fontsLoaded` y `fontError`.
  2. Mientras no han cargado ni han fallado, devuelve solo un `View` con el color `background`: así el texto no aparece un instante con la fuente del sistema.
  3. Si han cargado o han fallado, sigue (con un error se ve la fuente del sistema, pero la app funciona).
  4. Renderiza `MediaLibraryProvider` como raíz.
  5. Dentro, `StatusBar` con `style="dark"`: iconos oscuros sobre el fondo claro.
  6. Y el `Stack` con `headerShown: false` (cada pantalla dibuja sus propios controles) y `contentStyle` con el color `background`.

### Index · app/index.tsx

- Resumen: ruta de entrada (`/`), el baúl. Hace el papel de `App.tsx` y renderiza [`GalleryScreen`](#galleryscreen--screensgalleryscreentsx).
- Props: ninguna.

### CameraRoute · app/camera.tsx

- Resumen: ruta `/camera`. Renderiza [`CameraScreen`](#camerascreen--screenscamerascreentsx).
- Props: ninguna.

### VideoRoute · app/video/[id].tsx

- Resumen: ruta dinámica `/video/[id]`. Lee el `id` con `useLocalSearchParams` y renderiza [`VideoViewerScreen`](#videoviewerscreen--screensvideoviewerscreentsx) con él.
- Props: ninguna.
- Librerías: `expo-router`.

### AddLinkRoute · app/add-link.tsx

- Resumen: ruta `/add-link`. Renderiza [`AddLinkScreen`](#addlinkscreen--screensaddlinkscreentsx).
- Props: ninguna.

### RecordRoute · app/record.tsx

- Resumen: ruta `/record`. Renderiza [`RecorderScreen`](#recorderscreen--screensrecorderscreentsx).
- Props: ninguna.

### AudioRoute · app/audio/[id].tsx

- Resumen: ruta dinámica `/audio/[id]`. Lee el `id` con `useLocalSearchParams` y renderiza [`AudioPlayerScreen`](#audioplayerscreen--screensaudioplayerscreentsx) con `key={id}`, así al cambiar de nota la pantalla empieza de cero (reproductor nuevo y velocidad 1×).
- Props: ninguna.
- Librerías: `expo-router`.

---

## screens

Pantallas completas. Solo componen hooks y componentes; el estado vive en `hooks/`.

### GalleryScreen · screens/GalleryScreen.tsx

<p align="center">
  <img src="img/01-baul.jpg" alt="Pantalla principal del baúl" width="220">
</p>

- Resumen: pantalla principal, el baúl. Arriba, la cabecera con franjas y el nombre de la app; debajo, los encabezados de mes con sus recuerdos, el botón + para añadir, la barra de selección y el editor cuando hay una foto abierta.
- Props: ninguna.
- Estado (todo viene de hooks):
  - [`useMediaLibrary`](#usemedialibrary): recuerdos, foto abierta y errores de almacenamiento, compartidos con las otras rutas.
  - [`useImagePicker`](#useimagepicker--hooksuseimagepickerts): recibe `library.addItems` como `onItems`.
  - [`useSelection`](#useselection--hooksuseselectionts): ids marcados.
  - `useWindowDimensions` y `useSafeAreaInsets`.
- Valores derivados:
  - `months`: resultado de [`groupByMonth()`](#groupbymonth) memorizado con `useMemo`.
  - `contentWidth`: ancho de pantalla menos el padding.
  - `message`: `picker.message ?? library.storageError`.
- Constantes: `PADDING`, `GAP` (8 px, para que se vea la sombra dura de cada celda) y `FAB_CLEARANCE` (espacio inferior para que el botón + no tape la última fila).
- Qué renderiza:
  - Un contenedor con `paddingTop` igual al inset superior (área segura).
  - [`AppHeader`](#appheader--componentsuiappheadertsx), fija arriba.
  - Mientras se selecciona, [`SelectionBar`](#selectionbar--componentsgalleryselectionbartsx) debajo de la cabecera.
  - Si hay `message`, un recuadro con sombra pequeña, el texto en `danger` y un ✕ (`Surface` + `AppText tone="danger"`). Al tocarla se llama a `picker.clearMessage()` y `library.clearStorageError()`.
  - Si no hay meses, [`EmptyGallery`](#emptygallery--componentsgalleryemptygallerytsx); si los hay, un `ScrollView` con un [`MonthSection`](#monthsection--componentsgallerymonthsectiontsx) por mes. Mientras carga (`library.loading`) también se ve `EmptyGallery`, porque `loading` no se usa en esta pantalla (revisar).
  - [`AddMediaFab`](#addmediafab--componentsaddmediafabtsx) solo si no se está seleccionando. Sus acciones navegan con `router.push`: la de cámara a `/camera`, la de enlace a `/add-link` y la de grabadora a `/record`.
  - [`ImageEditorScreen`](#imageeditorscreen--screensimageeditorscreentsx) si hay `library.selectedImage`, con `key` igual a su id para que cada foto empiece con una edición limpia.
- `handleLongPress(id)` solo llama a `selection.toggle(id)`. Fuera del modo selección, marcar el primer recuerdo es lo que activa el modo. Funciona igual para todos los tipos.
- Librerías: `expo-router` (`router`), `react-native` (`BackHandler`, `Alert`, `ScrollView`), `react-native-safe-area-context`.

#### Efecto del botón atrás (useEffect)

- Firma: `useEffect(fn, [isSelecting, clear])`.
- Resumen: hace que el botón atrás de Android salga del modo selección en lugar de salir de la pantalla.
- Pasos:
  1. Si no se está seleccionando, termina sin suscribirse.
  2. Suscribe un listener a `hardwareBackPress` con `BackHandler.addEventListener`.
  3. El listener llama a `clear()` y devuelve `true` para indicar que el evento ya está gestionado.
  4. La función de limpieza llama a `subscription.remove()` cuando acaba la selección o se desmonta la pantalla.

#### handlePress()

- Firma: `(id: string) => void`.
- Resumen: decide qué significa tocar una celda según el modo y el tipo de recuerdo.
- Pasos:
  1. Si se está seleccionando, marca o desmarca el recuerdo con `selection.toggle(id)` y termina.
  2. Busca el recuerdo en `library.items`; si no existe, termina.
  3. Hace un `switch (item.type)`, así TypeScript avisa si se añade un tipo y no se trata:
     - `"image"`: abre el editor con `library.select(id)`.
     - `"video"`: navega al reproductor con `router.push({ pathname: "/video/[id]", params: { id } })`.
     - `"audio"`: navega al reproductor de notas con `router.push({ pathname: "/audio/[id]", params: { id } })`.

#### confirmDelete()

- Firma: `() => void`.
- Resumen: pide confirmación y borra los recuerdos marcados, sean del tipo que sean.
- Pasos:
  1. Convierte `selection.selectedIds` (un `Set`) en un array `ids`.
  2. Calcula `count` y elige "memory" o "memories" según el número.
  3. Muestra `Alert.alert` con el título "Delete N memories?", el texto "This cannot be undone." y dos botones: Cancel (`style: "cancel"`) y Delete (`style: "destructive"`).
  4. Al pulsar Delete, llama a [`removeItems()`](#removeitems) con `ids`.
  5. Después sale del modo selección con `selection.clear()`.
- Errores: no los gestiona aquí. Los fallos de borrado llegan como `library.storageError` y se muestran en el recuadro de error.

### ImageEditorScreen · screens/ImageEditorScreen.tsx

<p align="center">
  <img src="img/05-editor.jpg" alt="Editor con la foto rotada y recortada" width="220">
  <img src="img/07-editor-guardado.jpg" alt="Editor tras guardar" width="220">
</p>

- Resumen: editor a pantalla completa dentro de un `Modal`. Compone el estado de [`useImageEditor`](#useimageeditor--hooksuseimageeditorts) y el del Format lab ([`useImageProcessor`](#useimageprocessor--hooksuseimageprocessorts)) con los componentes de `components/editor`.
- Props:
  - `image: ImageItem`: foto original que se edita. El editor solo acepta fotos.
  - `onClose: () => void`: cierra el editor.
  - `onSave: (items: MediaItem[]) => MediaItem[]`: añade recuerdos al baúl (`library.addItems`).
- Estado local: `panel: EditorPanel | null`, el panel de herramienta abierto (solo uno a la vez).
- Valores derivados:
  - `busy`: `editor.busy || lab.processing`. Desactiva toda la interfaz mientras se procesa.
  - `message`: el resultado del guardado (`tone` accent) o el error (`tone` danger).
  - `PANEL_TITLES`: el título de cada panel.
- Qué renderiza: un `Modal` con `visible`, `animationType="slide"`, `presentationStyle="fullScreen"`, `statusBarTranslucent`, `navigationBarTranslucent` y `onRequestClose` igual a [`requestClose()`](#requestclose). Dentro, de arriba abajo:
  - Una zona central (`stage`, `flex: 1`) con la vista previa [`EditorPreview`](#editorpreview--componentseditoreditorpreviewtsx), el panel abierto en un [`FloatingPanel`](#floatingpanel--componentsuifloatingpaneltsx) (con el título de `PANEL_TITLES`; tocar fuera lo cierra con `setPanel(null)`) y [`EditorMessage`](#editormessage--componentseditoreditormessagetsx). El panel queda anclado al borde inferior de la zona, justo encima de las dos ventanas del dock.
  - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con dos ventanas apiladas:
    1. [`EditorActions`](#editoractions--componentseditoreditoractionstsx), con la fecha de la foto como título ([`formatCellDate()`](#formatcelldate)). Inicio llama a [`requestClose()`](#requestclose); Undo y Revert pasan por [`edit()`](#edit).
    2. Una [`Window`](#window--componentsuiwindowtsx) aqua "edit" sin padding con [`EditorToolbar`](#editortoolbar--componentseditoreditortoolbartsx). Rotate y Flip llaman a `apply` con `{ type: "rotate", degrees: 90 }` y `{ type: "flip", axis }`.
- Librerías: `react-native` (`Modal`, `Alert`), `react-native-safe-area-context`.

#### edit()

- Firma: `(change: () => void) => void`. La acompaña `apply(op)`, que es `edit(() => editor.apply(op))`.
- Resumen: envuelve cualquier cambio de la edición para que el Format lab no muestre datos de una edición anterior.
- Pasos:
  1. Borra los resultados del Format lab con `lab.clearResults()`.
  2. Ejecuta el cambio recibido (aplicar una operación, deshacer o revertir).

#### togglePanel()

- Firma: `(next: EditorPanel) => void`.
- Resumen: abre un panel o lo cierra si ya estaba abierto.
- Pasos:
  1. Si el panel actual es `next`, pone `panel` a `null`.
  2. Si no, pone `panel` a `next`, lo que cierra el anterior.

#### requestClose()

- Firma: `() => void`.
- Resumen: cierra el editor y pide confirmación si hay cambios sin guardar. Lo usan el botón Inicio de [`EditorActions`](#editoractions--componentseditoreditoractionstsx) y el botón atrás de Android. El editor es un `Modal` encima del baúl, así que cerrarlo ya es volver al baúl.
- Pasos:
  1. Si se está guardando o el Format lab está trabajando, no hace nada.
  2. Si no hay cambios (`hasChanges` es false) o ya se ha guardado, llama a `onClose()` y termina.
  3. Si hay cambios, muestra `Alert.alert("Discard changes?")` con Cancel (`style: "cancel"`) y Discard (`style: "destructive"`, que llama a `onClose`).

#### runLab()

- Firma: `() => void`.
- Resumen: lanza el Format lab sobre la imagen editada.
- Pasos:
  1. Guarda la lista actual en `ops`.
  2. Llama a [`runFormatLab()`](#runformatlab) con un `transform` que aplica `ops` mediante [`applyOperations()`](#applyoperations) y con `width` igual al ancho editado (`editor.size.width`).

#### renderPanel()

- Firma: `(open: EditorPanel) => ReactNode`.
- Resumen: devuelve el contenido del panel abierto.
- Pasos:
  1. `"info"`: [`InfoPanel`](#infopanel--componentseditorinfopaneltsx) con el original, la vista previa, el formato de salida y las operaciones.
  2. `"format"`: [`FormatPanel`](#formatpanel--componentseditorformatpaneltsx) con `editor.setOutput` como `onChange`.
  3. `"resize"`: [`ResizePanel`](#resizepanel--componentseditorresizepaneltsx) con `editor.size` y `apply`.
  4. `"crop"`: [`CropPanel`](#croppanel--componentseditorcroppaneltsx) con `editor.size` y `apply`.
  5. `"lab"`: [`FormatLabPanel`](#formatlabpanel--componentseditorformatlabpaneltsx) con los resultados, el estado y el error del laboratorio, y `runLab` como `onRun`.

### CameraScreen · screens/CameraScreen.tsx

<p align="center">
  <img src="img/03-camara-video.jpg" alt="Cámara en modo vídeo grabando" width="220">
  <img src="img/04-camara-permiso.jpg" alt="Permiso de cámara denegado" width="220">
</p>

- Resumen: pantalla de cámara propia que hace fotos y graba vídeos, dentro de una ventana teal "camara.app". Usa `expo-camera` en lugar de `launchCameraAsync` porque el sistema no deja tener una pantalla propia con nuestros controles ni cambiar entre foto y vídeo en ella.
- Props: ninguna.
- Estado:
  - [`useMediaLibrary`](#usemedialibrary): para añadir lo capturado al baúl.
  - `useCameraPermissions` y `useMicrophonePermissions`: permisos de cámara y micrófono.
  - `cameraRef` (`useRef<CameraView>`): la cámara, para llamar a `takePictureAsync`, `recordAsync` y `stopRecording`.
  - `startedAt` (`useRef`): momento en que empezó la grabación. De ahí salen el contador y la duración.
  - `ready`: la cámara ha avisado con `onCameraReady`. Hasta entonces el disparador está desactivado.
  - `mode: CameraMode` (`"picture"` o `"video"`), `facing: CameraType` (`"back"` o `"front"`) y `flashOn`.
  - `recording`, `seconds` (contador), `saving` y `error`.
- Constantes: `MAX_VIDEO_SEC` (60) y `MODES` (las opciones FOTO y VÍDEO del [`Segmented`](#segmented--componentsuisegmentedtsx)).
- Qué renderiza:
  - Mientras se consulta el permiso de cámara, una pantalla vacía con el color de fondo.
  - Sin permiso de cámara: una explicación y el botón "Permitir" (`requestCameraPermission`). Si `canAskAgain` es false, el sistema ya no preguntará: explica que se activa en Ajustes y ofrece "Abrir Ajustes" (`Linking.openSettings()`). Abajo, un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con [`HomeButton`](#homebutton--componentsuihomebuttontsx).
  - Con permiso, de arriba abajo:
    - Una [`Window`](#window--componentsuiwindowtsx) teal "camara.app" sin ✕ que ocupa el espacio libre (`containerStyle` con `flex: 1` y `fill`). En su barra, mientras graba, el contador "REC mm:ss" ([`formatDuration()`](#formatduration)) en un recuadro rojo con texto de tinta.
    - Dentro, el visor enmarcado (borde de tinta, radio 4): `CameraView` con `mode`, `facing`, `flash`, `enableTorch`, `mute={!micPermission?.granted}`, `onCameraReady` y `onMountError`. Encima, [`ThirdsGrid`](#thirdsgrid--componentscamerathirdsgridtsx).
    - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con:
      - El mensaje de error (`AppText tone="danger"`), si hay.
      - El selector FOTO / VÍDEO como [`Segmented`](#segmented--componentsuisegmentedtsx), desactivado mientras graba.
      - La barra inferior: [`HomeButton`](#homebutton--componentsuihomebuttontsx) grande (`size="lg"`, desactivado mientras guarda) a la izquierda, [`ShutterButton`](#shutterbutton--componentscamerashutterbuttontsx) en el centro y una columna con el botón de flash (en foto controla `flash`; en vídeo, la linterna con `enableTorch`; aqua cuando está encendido) y el de cambiar cámara (desactivado mientras graba o guarda). Los dos son botones cuadrados de 48 px.
- Librerías: `expo-camera`, `expo-symbols`, `react-native` (`Linking`), `react-native-safe-area-context`.

#### Efecto de grabación (useEffect)

- Firma: `useEffect(fn, [recording])`.
- Resumen: mientras se graba, hace avanzar el contador; al terminar o al salir de la pantalla, detiene la grabación.
- Pasos:
  1. Si no se está grabando, termina.
  2. Guarda la cámara actual de `cameraRef` en una variable.
  3. Crea un `setInterval` que cada 250 ms pone en `seconds` los segundos pasados desde `startedAt`.
  4. La función de limpieza para el intervalo con `clearInterval` y llama a `stopRecording()`. Se ejecuta cuando `recording` vuelve a false y también al desmontar la pantalla, así salir mientras se graba detiene la grabación.

#### keep()

- Firma: `(item: MediaItem) => void`.
- Resumen: guarda una captura en el baúl.
- Pasos:
  1. Llama a [`addItems([item])`](#additems), que la copia al almacenamiento de la app.
  2. Si no se ha copiado, lanza el error "Could not copy the file into the chest.".
- Errores: lanza el error para que lo capture quien la llama.

#### takePicture()

- Firma: `() => Promise<void>`.
- Resumen: hace una foto y la añade al baúl.
- Pasos:
  1. Si no hay cámara o ya se está guardando, termina.
  2. Pone `saving` a true y limpia `error`.
  3. Hace la foto con `takePictureAsync({ quality: 0.8 })`.
  4. Crea un `ImageItem` con [`toImageItem()`](#toimageitem): uri, `width` y `height` del resultado, tipo MIME según `format` y bytes de [`getFileBytes()`](#getfilebytes).
  5. Lo guarda con [`keep()`](#keep).
  6. En `finally`, pone `saving` a false.
- Errores: `try/catch`. Muestra "Photo failed: <mensaje>".

#### toggleRecording()

- Firma: `() => Promise<void>`.
- Resumen: empieza o detiene una grabación de vídeo y guarda el resultado.
- Pasos:
  1. Si no hay cámara, termina.
  2. Si ya se está grabando, llama a `stopRecording()` y termina. El `recordAsync` del paso 4 se resolverá entonces.
  3. Limpia `error`, guarda `startedAt` con `Date.now()`, pone `seconds` a 0 y `recording` a true.
  4. Espera a `recordAsync({ maxDuration: 60 })`, que se resuelve al detener o al llegar a 60 segundos.
  5. Pone `recording` a false. Si no hay resultado, termina.
  6. Pone `saving` a true y crea un `VideoItem` con [`toVideoItem()`](#tovideoitem): `source: "local"`, `durationSec` calculado con el mismo reloj que el contador (`recordAsync` no devuelve la duración), `width` y `height` a `null`, tipo MIME de [`videoMimeType()`](#videomimetype) y bytes de [`getFileBytes()`](#getfilebytes).
  7. Lo guarda con [`keep()`](#keep).
  8. En `finally`, pone `recording` y `saving` a false.
- Errores: `try/catch`. Muestra "Video failed: <mensaje>".

#### selectMode()

- Firma: `(next: CameraMode) => Promise<void>`.
- Resumen: cambia entre FOTO y VÍDEO. El micrófono solo se pide aquí, al pasar a vídeo.
- Pasos:
  1. Si `next` es el modo actual o se está grabando, termina.
  2. Limpia `error` y apaga el flash.
  3. Si se pasa a vídeo y no hay permiso de micrófono, lo pide con `requestMicPermission()`.
  4. Si se deniega, muestra "Microphone denied: videos will be recorded without sound.". La grabación sigue funcionando porque `CameraView` recibe `mute`.
  5. Cambia `mode`.
- Errores: el `await requestMicPermission()` no está dentro de un `try/catch`; si fallara, el error no se mostraría y el modo no cambiaría (revisar).

#### toggleFacing()

- Firma: `() => void`.
- Resumen: cambia entre la cámara trasera y la frontal.
- Pasos:
  1. Pone `facing` a `"front"` si era `"back"`, y al revés.

### VideoViewerScreen · screens/VideoViewerScreen.tsx

<p align="center">
  <img src="img/12-video-reproductor.jpg" alt="Reproductor de vídeo con controles propios" width="220">
</p>

- Resumen: reproductor de vídeo con controles propios hechos con `expo-video`. Sirve para vídeos locales, enlaces MP4 y streams HLS. Todo va agrupado abajo, cerca del pulgar: el vídeo, la barra de progreso y la ventana de controles. Muestra el estado del reproductor, gestiona los errores con un botón de reintentar, cuenta las veces que se ha visto el vídeo, enseña su ficha en el panel Info y corrige la duración guardada. No se puede borrar desde aquí: solo desde el baúl. Al salir de la pantalla, `useVideoPlayer` libera el reproductor solo, así que no hay limpieza manual.
- Props:
  - `id: string`: id del recuerdo, que llega de la ruta `video/[id]`.
- Estado:
  - [`useMediaLibrary`](#usemedialibrary): para leer el vídeo y corregir su duración.
  - `player`: `useVideoPlayer(video?.uri ?? null, setup)`. El hook se llama siempre porque los hooks no se pueden saltar; con `null` no tiene fuente. `setup` pone `timeUpdateEventInterval = 0.5`, porque el evento `timeUpdate` está desactivado por defecto.
  - `isPlaying`: `useEvent(player, "playingChange")`.
  - `status` y `error`: `useEvent(player, "statusChange")`. `status` es `"idle"`, `"loading"`, `"readyToPlay"` o `"error"`.
  - `currentTime`, `duration` y `timesWatched` (`useState`).
  - `infoOpen` (`useState`): el panel Info está abierto.
  - `durationChecked` (`useRef`): la corrección de duración ya se ha hecho.
- Constantes:
  - `SEEK_SECONDS` (10): salto de los botones −10 s y +10 s.
  - `END_TOLERANCE_SEC` (0.5): margen para considerar que el vídeo está al final, porque la posición nunca coincide exactamente con la duración.
  - `DEFAULT_ASPECT_RATIO` (16/9): proporción si no se conoce la resolución.
  - `SOURCE_LABELS`: texto de la insignia según [`videoSourceKind()`](#videosourcekind): "LOCAL", "REMOTO" o "HLS".
- Valores derivados:
  - `video`: el recuerdo con ese id si es de tipo `"video"`, o `null`.
  - `ready`: `status === "readyToPlay"`.
  - `totalSec`: `duration` del reproductor, o `video.durationSec` si aún no se conoce.
  - `progress`: `currentTime / totalSec`, como máximo 1.
  - `aspectRatio`: `width / height` del vídeo si se conocen, o `DEFAULT_ASPECT_RATIO`.
  - `sourceLabel`: LOCAL, REMOTO o HLS.
  - `properties`: las filas de la ficha (etiqueta y valor): resolución, formato, tamaño, duración, origen y veces visto. Las que no se conocen (resolución, tamaño) se quitan con `filter`.
- Qué renderiza:
  - Si no hay `video`: "Loading…" mientras el baúl carga, o "This video no longer exists.", centrado, y un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con [`HomeButton`](#homebutton--componentsuihomebuttontsx).
  - Si hay `video`, de arriba abajo:
    - Una zona que ocupa el espacio libre (`flex: 1`) con:
      - El vídeo en un [`FitFrame`](#fitframe--componentsuifitframetsx) que ocupa el espacio libre: el marco de tinta tiene el tamaño exacto del vídeo y queda centrado en los dos ejes, sea horizontal o vertical. `VideoView` con `nativeControls={false}`, `contentFit="contain"` y fondo del color de la app, así que no hay franjas de color. Encima, arriba a la izquierda, un [`Tag`](#tag--componentsuitagtsx) peach sin sombra con `sourceLabel`.
      - [`ProgressBar`](#progressbar--componentsuiprogressbartsx) (solo visual) y el tiempo "m:ss / m:ss" con [`formatDuration()`](#formatduration) y el estado en Space Mono (con un `ActivityIndicator` mientras carga).
      - Si `infoOpen`, un [`FloatingPanel`](#floatingpanel--componentsuifloatingpaneltsx) "info" con `properties` en un [`InfoGrid`](#infogrid--componentsuiinfogridtsx) de dos columnas. Tocar fuera lo cierra.
    - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con una ventana teal titulada con la fecha ([`formatCellDate()`](#formatcelldate)):
      - Fila 1: [`HomeButton`](#homebutton--componentsuihomebuttontsx) a la izquierda y el botón "Info" a la derecha, en `accent` mientras el panel está abierto.
      - Fila 2: −10 (`seekBy(-SEEK_SECONDS)`), Play/Pause en `accent` y más ancho (`flex: 1`, [`togglePlay()`](#toggleplay)) y +10 (`seekBy(SEEK_SECONDS)`). Los tres están desactivados mientras no esté `ready`.
      - Si `status` es `"error"`, la fila 2 se sustituye por `error?.message` en `danger` y el botón "Retry" ([`retry()`](#retry)).
- Librerías: `expo` (`useEvent`, `useEventListener`), `expo-video`, `react-native` (`ActivityIndicator`), `react-native-safe-area-context`.

#### Listener de tiempo (useEventListener)

- Firma: `useEventListener(player, "timeUpdate", fn)`.
- Resumen: mueve la barra de progreso y el texto del tiempo.
- Pasos:
  1. Cada 0,5 s (`timeUpdateEventInterval`) recibe el evento y guarda `event.currentTime` en `currentTime`.

#### Listener de final (useEventListener)

- Firma: `useEventListener(player, "playToEnd", fn)`.
- Resumen: cuenta las veces que se ha visto el vídeo hasta el final en esta sesión.
- Pasos:
  1. Suma 1 a `timesWatched`. El contador no se guarda: vuelve a 0 al abrir otra vez la pantalla.

#### Listener de estado (useEventListener)

- Firma: `useEventListener(player, "statusChange", fn)`.
- Resumen: guarda la duración real y, la primera vez que el vídeo está listo, corrige la duración guardada en el baúl.
- Pasos:
  1. Si el nuevo estado no es `"readyToPlay"`, termina.
  2. Guarda `player.duration` en `duration`.
  3. Si ya se había comprobado (`durationChecked`) o no hay vídeo, termina.
  4. Marca `durationChecked` y redondea `player.duration` a segundos.
  5. Si es mayor que 0 y distinta de `video.durationSec`, llama a [`updateMedia()`](#updatemedia) con la duración nueva. Hace falta porque el contador de la cámara arranca antes de que empiece la grabación real, así que la duración guardada puede ir uno o dos segundos desviada.

#### togglePlay()

- Firma: `() => void`.
- Resumen: reproduce o pausa. Si el vídeo ha terminado, vuelve a empezar.
- Pasos:
  1. Si se está reproduciendo, llama a `player.pause()` y termina.
  2. Si la posición está a menos de `END_TOLERANCE_SEC` del final, pone `player.currentTime = 0`, porque al final `play()` no haría nada. La regla de lint `react-hooks/immutability` se desactiva en esa línea: `player` es un objeto nativo cuya API consiste en asignar propiedades.
  3. Llama a `player.play()`.

#### retry()

- Firma: `() => void`.
- Resumen: vuelve a cargar el vídeo después de un error, por ejemplo cuando vuelve la conexión.
- Pasos:
  1. Si no hay vídeo, termina.
  2. Llama a `player.replaceAsync(video.uri)`. El estado pasa a `"loading"` y después a `"readyToPlay"` o `"error"`.
- Errores: si la promesa falla, se ignora, porque el error ya llega por el evento `statusChange`.

### AddLinkScreen · screens/AddLinkScreen.tsx

<p align="center">
  <img src="img/13-enlace-sin-comprobar.jpg" alt="Añadir enlace sin comprobar" width="220">
  <img src="img/14-enlace-ready.jpg" alt="Enlace comprobado en readyToPlay" width="220">
  <img src="img/15-enlace-error.jpg" alt="Error de una fuente rota" width="220">
</p>

- Resumen: pantalla para añadir un vídeo remoto (MP4 o HLS) pegando su enlace. Valida la URL, detecta el tipo, carga una vista previa para comprobar que funciona y solo entonces deja guardarlo en el baúl.
- Props: ninguna.
- Estado:
  - [`useMediaLibrary`](#usemedialibrary): para añadir el enlace.
  - `text`: contenido del campo.
  - `checkedUrl: string | null`: URL cargada en la vista previa. Solo cambia al pulsar "Check", no con cada letra.
  - `status: VideoPlayerStatus` y `errorMessage`: estado de la vista previa.
  - `player`: `useVideoPlayer(null, setup)`. Empieza sin fuente y `setup` lo silencia (`muted`), porque solo es una vista previa.
- Las URLs de prueba (MP4, HLS y enlace roto) están en el README, sección "F6 · Calidad → Fuentes y licencias"; la pantalla no tiene atajos para rellenarlas.
- Valores derivados:
  - `url`: `text` sin espacios en los extremos.
  - `isValid`: [`isValidVideoUrl(url)`](#isvalidvideourl).
  - `kindLabel`: "HLS" si [`isHlsUrl(url)`](#ishlsurl), o "Remote MP4".
  - `canSave`: la URL es válida, es la misma que `checkedUrl` y `status` es `"readyToPlay"`. Así, si se edita el campo después de comprobarlo, Guardar se desactiva.
- Qué renderiza, de arriba abajo:
  - Una zona que ocupa el espacio libre (`flex: 1`) con la ventana teal "vista_previa" centrada en vertical. Lleva la insignia del tipo ([`Tag`](#tag--componentsuitagtsx) con `kindLabel`) en la barra cuando la URL es válida. Dentro, un `VideoView` enmarcado (16:9, sin controles nativos, en pausa) y el estado en Space Mono ("status: …"), con `ActivityIndicator` mientras carga y el mensaje de error si falla.
  - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con los controles:
    - La ventana peach "añadir_enlace": la etiqueta "Video URL", un `TextInput` de 48 px de alto con borde de tinta y texto en Space Mono (`keyboardType="url"`, `autoCapitalize="none"`, `autoCorrect={false}`, unido a la etiqueta con `accessibilityLabelledBy`), el tipo detectado ("Detected type: …") o, en rojo, "The link must start with http:// or https://", y una fila con "Check" en `secondary` ([`checkLink()`](#checklink), desactivado si la URL no es válida) y "Save to chest" en `accent` ([`saveLink()`](#savelink), desactivado si no se cumple `canSave`), cada uno con la mitad del ancho.
    - [`HomeButton`](#homebutton--componentsuihomebuttontsx).
- Librerías: `expo` (`useEventListener`), `expo-video`, `expo-router`, `react-native` (`TextInput`, `ActivityIndicator`), `react-native-safe-area-context`.

#### Listener de estado de la vista previa (useEventListener)

- Firma: `useEventListener(player, "statusChange", fn)`.
- Resumen: copia el estado del reproductor de la vista previa en la pantalla.
- Pasos:
  1. Guarda `event.status` en `status`.
  2. Guarda `event.error?.message` en `errorMessage`, o `null`.

#### checkLink()

- Firma: `() => void`.
- Resumen: carga la URL del campo en la vista previa para comprobar si se puede reproducir.
- Pasos:
  1. Si la URL no es válida, termina.
  2. Guarda la URL en `checkedUrl`.
  3. Pone `status` a `"loading"` y limpia el error. Se hace a mano para que no se use el estado de la URL anterior mientras llega el evento.
  4. Llama a `player.replaceAsync(url)`. El resultado llega por el listener de estado.
- Errores: si `replaceAsync` falla, pone `status` a `"error"` y el mensaje ("Could not load the link" si no es un `Error`).

#### saveLink()

- Firma: `() => void`.
- Resumen: guarda el enlace comprobado en el baúl y vuelve.
- Pasos:
  1. Si no se cumple `canSave`, termina.
  2. Redondea `player.duration` a segundos. Si es 0 (los directos no tienen duración), usa `null`.
  3. Crea el recuerdo con [`toRemoteVideoItem()`](#toremotevideoitem) y lo añade con [`addItems()`](#additems). `addItems` no copia los vídeos remotos: solo se guarda el enlace.
  4. Vuelve al baúl con `router.back()`.

### RecorderScreen · screens/RecorderScreen.tsx

<p align="center">
  <img src="img/09-grabadora.jpg" alt="Grabadora mientras graba" width="220">
</p>

- Resumen: grabadora de notas de voz con `expo-audio`. Se mantiene pulsado el botón rojo para grabar y se suelta para guardar. Mientras graba muestra el latido ([`RecordingPulse`](#recordingpulse--componentsaudiorecordingpulsetsx)), un contador `mm:ss`, barras de nivel en directo y el nivel en dB. Al guardar se queda en la pantalla para poder grabar otra.
- Props: ninguna.
- Estado:
  - [`useMediaLibrary`](#usemedialibrary): para añadir la nota al baúl.
  - `recorder`: `useAudioRecorder(RECORDING_OPTIONS)`. Se libera solo al salir.
  - `recorderState`: `useAudioRecorderState(recorder, 100)`, que vuelve a renderizar cada 100 ms con `isRecording`, `durationMillis` y `metering` (nivel en dB).
  - `permission: PermissionResponse | null`: permiso de micrófono.
  - `liveLevels: number[]`: las últimas `LIVE_BARS` muestras, para las barras en directo.
  - `saving`, `message` ("Guardada · m:ss" o "Demasiado corta") y `error`.
  - `levelsHeight`: alto medido del recuadro de niveles; las barras crecen hasta llenarlo.
  - Refs (los manejadores los necesitan al momento, sin esperar a un render):
    - `preparing`: se está preparando una grabación.
    - `holding`: el dedo sigue sobre el botón.
    - `leaving`: se está saliendo de la pantalla.
    - `samples`: todas las muestras de la grabación actual.
- Constantes:
  - `RECORDING_OPTIONS`: `RecordingPresets.HIGH_QUALITY` (AAC en `.m4a`) con `isMeteringEnabled: true`. Está fuera del componente porque el hook vuelve a crear el grabador si cambian las opciones.
  - `STATUS_INTERVAL_MS` (100), `MIN_DURATION_MS` (1000), `LIVE_BARS` (30), `WAVEFORM_POINTS` (40), `RECORD_BUTTON_SIZE` (88), `RECORD_SHADOW` (`theme.shadows.xl`, 6 px), `WINDOW_MIN_HEIGHT` (`"30%"`) y `LEVELS_PADDING` (8, padding del recuadro de niveles que se resta al alto medido).
- Qué renderiza:
  - Una zona que ocupa el espacio libre (`flex: 1`) con la [`Window`](#window--componentsuiwindowtsx) orange "grabadora.app" sin ✕ centrada en vertical. La ventana mide como mínimo el 30 % de la zona (`WINDOW_MIN_HEIGHT`, con `fill`): ocupando toda la pantalla quedaba demasiado estirada. Es `minHeight` y no `height`, para que quepa el mensaje de permiso si aparece. Dentro, de arriba abajo:
    - Una fila con [`RecordingPulse`](#recordingpulse--componentsaudiorecordingpulsetsx), "GRABANDO" en `danger` (o "LISTO") y, a la derecha, el contador en Space Mono Bold con [`formatDuration(…, true)`](#formatduration).
    - Las barras en directo con [`Waveform`](#waveform--componentsaudiowaveformtsx) en tinta y rojo en los picos (`peakColor`), dentro de un recuadro claro con borde que crece (`flex: 1`). Su alto se mide con [`onLevelsLayout()`](#onlevelslayout), así las barras ocupan todo el recuadro.
    - El nivel "N dB · nivel en directo" en Space Mono ("— dB" sin datos).
    - Los mensajes: `message` en tono `accent` y `error` en `danger`.
    - Sin permiso: una explicación y "Permitir" (vuelve a pedirlo) o, si el sistema ya no pregunta (`canAskAgain` false), "Abrir Ajustes" (`Linking.openSettings()`).
  - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con:
    - Una fila con [`HomeButton`](#homebutton--componentsuihomebuttontsx) a la izquierda y el botón de grabar centrado, a la misma altura. Las dos columnas laterales tienen el mismo ancho (`flex: 1`), y por eso el botón queda en el centro. El botón es cuadrado, rojo y grande (radio 12, borde de 3 px, sombra dura de 6 px) con el icono de micrófono en tinta: un `Pressable` con `onPressIn` y `onPressOut` que se hunde sobre su sombra mientras se mantiene pulsado ([`pressedShift()`](#pressedshift)). Está desactivado (`recordDisabled`) sin permiso o mientras guarda, y entonces no tiene sombra.
    - Debajo, el texto "Mantén pulsado para grabar · suelta para guardar" en un recuadro con sombra pequeña.
- Librerías: `expo-audio`, `expo-file-system` (`File`), `expo-symbols`, `react-native` (`Pressable`, `Linking`), `react-native-safe-area-context`.

#### Efecto de permiso y modo de audio (useEffect)

- Firma: `useEffect(fn, [recorder])`.
- Resumen: al entrar pide el micrófono y activa la grabación; al salir detiene y descarta la grabación en curso y desactiva la grabación.
- Pasos:
  1. Crea un indicador `active` a true.
  2. Llama a `requestRecordingPermissionsAsync()` y, si el efecto sigue activo, guarda la respuesta en `permission`.
  3. Llama a `setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true })`.
  4. La función de limpieza pone `active` a false y `leaving` a true.
  5. Si el grabador sigue grabando, llama a `recorder.stop()`. Como `leaving` es true, [`stopAndSave()`](#stopandsave) descartará el archivo. Va dentro de un `try/catch` porque el grabador puede estar ya liberado por su hook.
  6. Llama a `setAudioModeAsync({ allowsRecording: false })`. En iOS, mientras la grabación está permitida, el sonido sale por el auricular en lugar del altavoz.
- Errores: si falla la petición de permiso, muestra el mensaje en `error`. Los fallos del modo de audio se ignoran.

#### Efecto de niveles (useEffect)

- Firma: `useEffect(fn, [isRecording, durationMillis, metering])`.
- Resumen: cada actualización del estado del grabador (100 ms) añade una muestra de nivel.
- Pasos:
  1. Si no se está grabando o no hay `metering`, termina.
  2. Convierte los dB en un nivel de 0 a 1 con [`dbToLevel()`](#dbtolevel).
  3. Lo añade a `samples` (todas las muestras de la grabación).
  4. Lo añade a `liveLevels` y se queda con las últimas `LIVE_BARS`. La regla de lint `react-hooks/set-state-in-effect` se desactiva en esa línea: las muestras llegan como estado del hook del grabador y solo se pueden leer en un efecto.

#### askPermission()

- Firma: `() => Promise<void>`.
- Resumen: vuelve a pedir el permiso de micrófono desde el botón "Permitir".
- Pasos:
  1. Llama a `requestRecordingPermissionsAsync()` y guarda la respuesta en `permission`.
- Errores: `try/catch`. Muestra el mensaje en `error`.

#### startRecording()

- Firma: `() => Promise<void>`, en `onPressIn`.
- Resumen: prepara el grabador y empieza a grabar. Responde a la pregunta del enunciado "què passa si tocam Gravar dues vegades seguides?": mientras una grabación se prepara o está en marcha, una segunda pulsación no hace nada.
- Pasos:
  1. Pone `holding` a true.
  2. Si no hay permiso, ya se está preparando (`preparing`), ya se está grabando (`recorder.getStatus().isRecording`) o se está guardando, termina.
  3. Pone `preparing` a true, limpia `error` y `message` y vacía `samples` y `liveLevels`.
  4. Espera a `recorder.prepareToRecordAsync()`.
  5. Si mientras tanto se ha soltado el botón (`holding` es false), era un toque y no una pulsación larga: muestra "Demasiado corta" y termina sin grabar.
  6. Llama a `recorder.record()`.
  7. En `finally`, pone `preparing` a false.
- Errores: `try/catch`. Muestra "No se pudo grabar: <mensaje>".

#### stopAndSave()

- Firma: `() => Promise<void>`, en `onPressOut`.
- Resumen: detiene la grabación y guarda la nota, o la descarta si es demasiado corta o se está saliendo.
- Pasos:
  1. Pone `holding` a false. Si no se está grabando, termina.
  2. Lee `durationMillis` antes de parar, porque después ya no se informa.
  3. Pone `saving` a true y espera a `recorder.stop()`.
  4. Lee el archivo de `recorder.uri`. Si no hay, lanza un error.
  5. Si dura menos de `MIN_DURATION_MS` o se está saliendo, borra el archivo temporal con `File.delete()`, muestra "Demasiado corta" (solo si no se está saliendo) y termina.
  6. Crea la nota con [`toAudioItem()`](#toaudioitem): la uri, `durationSec = durationMillis / 1000`, la forma de onda reducida a `WAVEFORM_POINTS` valores con [`downsample()`](#downsample) y los bytes de [`getFileBytes()`](#getfilebytes).
  7. La guarda con [`addItems()`](#additems), que copia el archivo de la caché a `documents/media` con [`persistMedia()`](#persistmedia). Si no se ha copiado, lanza un error.
  8. Muestra "Guardada · m:ss".
  9. En `finally`, pone `saving` a false si no se está saliendo.
- Errores: `try/catch`. Muestra "No se pudo guardar: <mensaje>" si no se está saliendo.

#### onLevelsLayout()

- Firma: `(event: LayoutChangeEvent) => void`, en `onLayout` del recuadro de niveles.
- Resumen: guarda el alto disponible para las barras. `Waveform` recibe un alto en número, así que hay que medir el recuadro para que las barras crezcan con él.
- Pasos:
  1. Lee `event.nativeEvent.layout.height`.
  2. Le resta el padding de arriba y de abajo (`LEVELS_PADDING * 2`), como mínimo 0, y lo guarda en `levelsHeight`.

### AudioPlayerScreen · screens/AudioPlayerScreen.tsx

<p align="center">
  <img src="img/10-nota-reproduciendo.jpg" alt="Nota de voz a 1,5×" width="220">
  <img src="img/11-nota-info.jpg" alt="Panel Info con Otras notas" width="220">
</p>

- Resumen: reproductor de notas de voz con `expo-audio`. La forma de onda guardada ocupa todo el espacio libre, con la parte reproducida en tinta; debajo, el tiempo y, en el dock, Reproducir/Pausa, los saltos y la velocidad. El panel Info muestra la ficha de la nota y la lista "Otras notas", que es la lista de notas de voz del baúl. No se puede borrar desde aquí: solo desde el baúl. Al salir, `useAudioPlayer` libera el reproductor solo.
- Props:
  - `id: string`: id de la nota, que llega de la ruta `audio/[id]`.
- Estado:
  - [`useMediaLibrary`](#usemedialibrary): para leer las notas.
  - `player`: `useAudioPlayer(note?.uri ?? null)`. El hook se llama siempre porque los hooks no se pueden saltar.
  - `status`: `useAudioPlayerStatus(player)`, con `playing`, `currentTime`, `duration`, `isLoaded`, `isBuffering` y `didJustFinish`.
  - `rate` (1, 1.5 o 2), `error` e `infoOpen` (el panel Info está abierto).
  - `waveHeight`: alto medido del recuadro de la forma de onda.
- Constantes: `RATES` (`[1, 1.5, 2]`), `RATE_OPTIONS` (las opciones "1×", "1,5×" y "2×" del [`Segmented`](#segmented--componentsuisegmentedtsx)), `SKIP_SECONDS` (10, salto de ⏪ y ⏩) y `WAVE_PADDING` (8, padding del recuadro que se resta al alto medido).
- Valores derivados:
  - `note`: el recuerdo con ese id si es de tipo `"audio"`, o `null`.
  - `fileMissing`: el archivo de la nota no existe (por ejemplo, se borró fuera de la app). Se calcula con `useMemo` una vez por nota.
  - `notes`: todas las notas de voz del baúl, de la más reciente a la más antigua (`useMemo`).
  - `totalSec`: `status.duration`, o `note.durationSec` si aún no se conoce.
  - `progress`: `currentTime / totalSec`, como máximo 1.
  - `canPlay`: el audio está cargado y el archivo existe.
  - `details`: la ficha de Info: fecha ([`formatDateTime()`](#formatdatetime)), formato, tamaño en KB y duración.
- Qué renderiza:
  - Si no hay `note`: "Cargando…" mientras el baúl carga, o "Esta nota ya no existe.", centrado, y un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con [`HomeButton`](#homebutton--componentsuihomebuttontsx).
  - Si hay `note`, de arriba abajo:
    - Una [`Window`](#window--componentsuiwindowtsx) orange titulada con la fecha ([`formatCellDate()`](#formatcelldate)) que ocupa todo el espacio libre (`flex: 1` y `fill`). Dentro:
      - Un recuadro con borde que crece (`flex: 1`) con la forma de onda ([`Waveform`](#waveform--componentsaudiowaveformtsx) con `progress`: reproducido en tinta, pendiente en aqua). Su alto se mide con [`onWaveLayout()`](#onwavelayout). Las notas antiguas sin `waveform` muestran el icono de micrófono.
      - [`ProgressBar`](#progressbar--componentsuiprogressbartsx) y, debajo, el tiempo actual y el total en Space Mono.
      - "Cargando…" si `isBuffering`, y los errores en `danger`: "No se encuentra el archivo de esta nota." si `fileMissing`, y `error`.
    - Si `infoOpen`, un [`FloatingPanel`](#floatingpanel--componentsuifloatingpaneltsx) "info" con un `ScrollView` (para listas largas) que contiene `details` en un [`InfoGrid`](#infogrid--componentsuiinfogridtsx) y la lista "Otras notas": una fila por nota (fecha en Archivo Black y duración en Space Mono), separadas por líneas de tinta. La actual va en peach y no se puede pulsar. Tocar otra llama a `router.replace({ pathname: "/audio/[id]", params })`: `replace` y no `push`, para no apilar pantallas. Tocar fuera del panel lo cierra.
    - Un [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con la ventana peach "controles":
      - Fila 1: [`HomeButton`](#homebutton--componentsuihomebuttontsx) e "Info" (en `accent` mientras el panel está abierto).
      - Fila 2, centrada: ⏪ ([`skipBy(-SKIP_SECONDS)`](#skipby)), el botón cuadrado grande Reproducir/Pausa en `accent` ([`togglePlayback()`](#toggleplayback)) y ⏩ ([`skipBy(SKIP_SECONDS)`](#skipby)). Los tres están desactivados si no `canPlay`.
      - Fila 3: la velocidad 1× / 1,5× / 2× con [`Segmented`](#segmented--componentsuisegmentedtsx) centrado ([`changeRate()`](#changerate)).
- Librerías: `expo-audio`, `expo-file-system` (`File`), `expo-router`, `expo-symbols`, `react-native` (`Pressable`, `ScrollView`), `react-native-safe-area-context`.

#### Efecto de modo silencio (useEffect)

- Firma: `useEffect(fn, [])`.
- Resumen: hace que la nota se oiga aunque el iPhone esté en modo silencio.
- Pasos:
  1. Llama a `setAudioModeAsync({ playsInSilentMode: true })`. Si falla, se ignora.

#### togglePlayback()

- Firma: `() => Promise<void>`.
- Resumen: reproduce o pausa la nota. Si ha terminado, vuelve a empezar.
- Pasos:
  1. Si está sonando, llama a `player.pause()` y termina.
  2. Limpia `error`.
  3. Calcula `atEnd`: la duración es mayor que 0 y `currentTime >= duration`. Sin la primera condición, antes de cargar (`0 >= 0`) también saltaría al inicio.
  4. Si `didJustFinish` es true o `atEnd`, espera a `player.seekTo(0)`. El reproductor no vuelve al inicio solo al terminar.
  5. Llama a `player.play()`.
- Errores: `try/catch`. Muestra "No se pudo reproducir: <mensaje>".

#### skipBy()

- Firma: `(seconds: number) => Promise<void>`.
- Resumen: salta hacia atrás (⏪, negativo) o hacia delante (⏩, positivo) sin salirse de la nota.
- Pasos:
  1. Borra el error anterior con `setError(null)`.
  2. Calcula el destino `currentTime + seconds`, como mínimo 0.
  3. Si ya se conoce la duración (`status.duration > 0`), lo limita a la duración; si no, solo al inicio.
  4. Mueve la posición con `await player.seekTo(destino)`.
- Errores: un `try/catch` muestra "No se pudo saltar: …" en `error`.

#### changeRate()

- Firma: `(next: number) => void`.
- Resumen: cambia la velocidad de reproducción.
- Pasos:
  1. Llama a `player.setPlaybackRate(next)`.
  2. Guarda `next` en `rate` para marcar el botón elegido.

#### onWaveLayout()

- Firma: `(event: LayoutChangeEvent) => void`, en `onLayout` del recuadro de la forma de onda.
- Resumen: guarda el alto disponible para la forma de onda, que recibe un alto en número y así crece con la ventana.
- Pasos:
  1. Lee `event.nativeEvent.layout.height`.
  2. Le resta el padding de arriba y de abajo (`WAVE_PADDING * 2`), como mínimo 0, y lo guarda en `waveHeight`. Hasta la primera medida no se dibuja la forma de onda.

---

## context

Estado compartido entre rutas.

### MediaLibraryContext · context/MediaLibraryContext.tsx

- Resumen: comparte una sola lista de recuerdos entre todas las rutas. Varias pantallas (el baúl, la cámara, la grabadora, los reproductores y la de enlace) leen, añaden y modifican recuerdos, y deben ver la misma lista. Por eso el estado de [`useMediaItems`](#usemediaitems--hooksusemediaitemsts) vive en un Context montado en [`RootLayout`](#rootlayout--app_layouttsx) en lugar de llamarse en cada pantalla.
- Tipo `MediaLibrary`: lo que devuelve `useMediaItems`.
- Librerías: `react` (`createContext`, `use`).

#### MediaLibraryProvider()

- Firma: `({ children }: { children: ReactNode }) => JSX`.
- Resumen: crea el estado y lo pone a disposición de los hijos.
- Pasos:
  1. Llama a [`useMediaItems()`](#usemediaitems--hooksusemediaitemsts) una sola vez para toda la app.
  2. Renderiza `<MediaLibraryContext value={library}>` con los hijos dentro (forma de React 19).

#### useMediaLibrary()

- Firma: `() => MediaLibrary`.
- Resumen: lee la lista compartida desde cualquier pantalla.
- Pasos:
  1. Lee el Context con `use(MediaLibraryContext)`.
  2. Si es `null` (no hay Provider por encima), lanza un error que lo explica.
  3. Devuelve el estado.

---

## components/ui

Componentes base del estilo "Retro 70s". Todos leen colores, tamaños, sombras y tipografía de `theme`, así que el resto de la app no usa valores sueltos. No hay `boxShadow`, `shadow*` ni `elevation`: Android los difumina o los recorta, así que la sombra dura se dibuja con un `View`.

### AppHeader · components/ui/AppHeader.tsx

- Resumen: cabecera de la marca "Retra", fija arriba del baúl. Una fila con el icono y el nombre de la app, y debajo siete franjas horizontales de 6 px (tinta, teal, aqua, surface, peach, orange y red).
- Props: ninguna.
- Constantes:
  - `STRIPES`: los colores de las franjas, de arriba abajo.
  - `STRIPE_HEIGHT` (6), `ICON_SIZE` (32) y `WORDMARK_HEIGHT` (28).
  - `WORDMARK_RATIO`: proporción de `wordmark.png` (1155 × 378). El ancho del nombre se calcula con ella para que no quede espacio vacío alrededor.
- Qué renderiza:
  - La fila de marca, con `accessible`, `accessibilityRole="header"` y `accessibilityLabel="Retra"`: el lector de pantalla la lee como un solo elemento.
  - `icon.png` a 32 × 32 con borde de tinta de 2 px y radio 6.
  - `wordmark.png` a 28 de alto con `resizeMode="contain"`.
  - Las franjas.
- El área segura la respeta [`GalleryScreen`](#galleryscreen--screensgalleryscreentsx), que pone el `paddingTop`.
- Tipo: componente sin estado ni efectos. Usa `Image` de `react-native` con `require`.

### AppText · components/ui/AppText.tsx

- Resumen: el `Text` de la app, con variante tipográfica, tono de color y opción monoespaciada.
- Props (además de todas las de `TextProps`):
  - `variant?: TypographyKey`: estilo tipográfico (`title`, `subtitle`, `body`, `caption`, `label`). Por defecto `body`.
  - `tone?: AppTextTone`: color (`primary` tinta, `secondary` `inkSoft`, `accent` teal, `danger`). Por defecto `primary`.
  - `mono?: boolean`: usa Space Mono, para nombres de archivo, tiempos y valores técnicos. Es una opción aparte y no un tono, así un texto monoespaciado puede ser también de error. Por defecto `false`.
- Exporta el tipo `AppTextTone`.
- Combina los estilos en este orden: variante, tono, `mono` y `style` recibido, que manda sobre los anteriores.

### Button · components/ui/Button.tsx

- Resumen: botón retro basado en `Pressable`: borde de tinta, sombra dura y efecto de hundirse al pulsar. Tiene cuatro variantes, tres tamaños y dos formas. El aspecto pulsado sale del callback de estilo de `Pressable`, sin estado extra.
- Props (además de las de `PressableProps`, salvo las que redefine):
  - `label?: string`: texto visible. Si no hay, `accessibilityLabel` es obligatoria (lo exige el tipo).
  - `accessibilityLabel?: string`: etiqueta para el lector de pantalla. Por defecto es `label`.
  - `icon?: ReactNode`: icono antes del texto.
  - `onPress: () => void`: acción al pulsar.
  - `disabled?: boolean`: desactiva el botón, quita la sombra y baja la opacidad a 0.5. Por defecto `false`.
  - `variant?: ButtonVariant`: `default` (fondo claro), `accent` (orange), `secondary` (aqua) o `danger` (fondo claro con texto `danger`). Por defecto `default`.
  - `size?: ButtonSize`: `sm`, `md` o `lg`. Por defecto `md`.
  - `shape?: "rounded" | "square"`: con padding horizontal, o cuadrado (mismo ancho mínimo que alto) para botones de icono. Por defecto `rounded`.
  - `color?: string`: relleno propio que sustituye al de la variante (por ejemplo, los colores de las acciones del menú +).
  - `radius?: RadiusKey`: radio de las esquinas. Por defecto `md` (6 px).
  - `shadow?: ShadowKey`: tamaño de la sombra. Por defecto `sm` en los botones pequeños y `md` en el resto.
  - `thick?: boolean`: borde de 3 px (botón +).
  - `style?: StyleProp<ViewStyle>`: layout del botón completo (márgenes, `flex`, ancho). Se aplica al envoltorio de la sombra.
- Exporta:
  - `buttonSizes` (36, 48 y 60 px), que también sirve para cálculos de layout.
  - `iconSizes` (18, 22 y 28 px).
  - Los tipos `ButtonSize` y `ButtonVariant`.
- Constantes: `labelVariant` (variante tipográfica del texto por tamaño: `label`, `label` y `subtitle`) y `FILLS` (relleno de cada variante).
- Siempre pone `accessibilityRole="button"` y añade `disabled` a `accessibilityState`. El texto va en tinta, salvo en `danger`, en una sola línea.

#### Button()

- Firma: `(props: Props) => JSX`.
- Resumen: compone la sombra dura y la cara pulsable del botón.
- Pasos:
  1. Calcula `offset`: la sombra recibida o, si no hay, `sm` en tamaño `sm` y `md` en los demás.
  2. Calcula `borderRadius` a partir de `radius`.
  3. Renderiza un [`HardShadow`](#hardshadow--componentsuihardshadowtsx) con ese desplazamiento y radio, oculto si `disabled`, y le pasa `style`.
  4. Dentro, el `Pressable` (la cara) con alto mínimo según el tamaño, el radio y el relleno (`color` o `FILLS[variant]`).
  5. Añade el ancho mínimo si es cuadrado o el padding horizontal si no, y el borde grueso si `thick`.
  6. Si está pulsado, aplica [`pressedShift(offset)`](#pressedshift): la cara se mueve sobre la sombra y la tapa.
  7. Si está desactivado, baja la opacidad a 0.5.
  8. Pinta el icono y, si hay `label`, el texto con la variante de su tamaño.

### FitFrame · components/ui/FitFrame.tsx

- Resumen: marco de tinta con el tamaño exacto de una foto o un vídeo. Ocupa todo el espacio libre (`flex: 1`), lo mide con `onLayout` y dibuja el marco con el tamaño "contain": lo más grande posible sin deformar ni recortar. Así no quedan franjas de color alrededor; el espacio sobrante es el fondo de la pantalla. Lo usan [`EditorPreview`](#editorpreview--componentseditoreditorpreviewtsx) y [`VideoViewerScreen`](#videoviewerscreen--screensvideoviewerscreentsx).
- Props:
  - `aspectRatio: number`: ancho / alto del contenido.
  - `children: ReactNode`: el contenido, que debe llenar el marco (`flex: 1`).
- Estado: `box`, el tamaño medido (`null` hasta la primera medida; entonces no se dibuja nada).
- Constante `BORDERS`: el borde de los dos lados (4 px). Se resta antes de calcular y se suma al marco, así el contenido tiene justo la proporción pedida.

#### containSize()

- Firma: `(box: Size, ratio: number) => Size`, exportada y pura.
- Resumen: calcula el tamaño más grande con la proporción `ratio` que cabe en `box`.
- Pasos:
  1. El ancho es el menor entre el ancho de la caja y el ancho que daría ocupar todo su alto (`box.height * ratio`), como mínimo 0.
  2. El alto es ese ancho dividido entre `ratio`.

#### FitFrame()

- Firma: `(props: Props) => JSX`.
- Resumen: mide el espacio libre y pinta el marco ajustado al contenido.
- Pasos:
  1. Renderiza un `View` con `flex: 1`, `alignItems: "center"` y `justifyContent: "center"` (centrado en los dos ejes), con `onLayout` que guarda el ancho y el alto en `box`.
  2. Si ya hay `box`, calcula el tamaño interior con [`containSize()`](#containsize) sobre la caja menos `BORDERS`.
  3. Pinta el marco (borde de tinta de 2 px, radio 4, `overflow: "hidden"`) con ese tamaño más `BORDERS`, y dentro el contenido.

### FloatingPanel · components/ui/FloatingPanel.tsx

- Resumen: ventana flotante anclada al borde inferior de su padre. Cada pantalla la pone en la zona que hay justo encima de su [`ThumbDock`](#thumbdock--componentsuithumbdocktsx), así se abre encima de los controles. Es el contenedor de los paneles del editor y del panel Info de los reproductores.
- Props:
  - `title: string`: título de la barra.
  - `onClose: () => void`: cierra el panel.
  - `children: ReactNode`: contenido.
  - `color?: string`: color de la barra. Por defecto aqua.
- Qué renderiza:
  - Una capa invisible (`Pressable` con `StyleSheet.absoluteFill`) sobre el contenido: tocar fuera del panel llama a `onClose`. Tiene `accessibilityLabel` "Cerrar panel".
  - Encima, una [`Window`](#window--componentsuiwindowtsx) en posición absoluta (`left` y `right` de 16 px, `bottom: 0`) con altura máxima del 75 % de la zona. El cuerpo tiene `flexShrink: 1` para que los contenidos largos (Info, Format lab, Otras notas) se encojan y hagan scroll dentro.
- Los botones del dock quedan fuera de la capa: siguen funcionando con el panel abierto, y el botón que lo abrió lo vuelve a cerrar.

### HardShadow · components/ui/HardShadow.tsx

- Resumen: sombra dura reutilizable. Dibuja un bloque de color sólido detrás de su hijo, desplazado a la derecha y abajo. Lo usan `Button`, `Surface`, `Segmented`, `Tag`, las celdas del baúl, el disparador de la cámara y el botón de grabar.
- Props:
  - `children: ReactNode`: el elemento que lleva la sombra.
  - `offset?: number`: desplazamiento en px. Por defecto `theme.shadows.md` (4).
  - `radius?: number`: radio del bloque, el mismo que el del elemento. Por defecto `theme.radius.md`.
  - `color?: string`: color del bloque. Por defecto tinta (las celdas seleccionadas usan orange).
  - `hidden?: boolean`: oculta el bloque (botones desactivados, insignias sobre imágenes).
  - `style?: StyleProp<ViewStyle>`: layout de la pieza entera (márgenes, `flex`, posición absoluta).
- Tipo: componente sin estado; no tiene efectos.

#### pressedShift()

- Firma: `(offset: number) => ViewStyle`.
- Resumen: estilo del elemento pulsado. Lo mueve sobre su sombra para que la tape y parezca hundido, sin estado extra.
- Pasos:
  1. Devuelve un `transform` con `translateX` y `translateY` iguales a `offset`.

#### HardShadow()

- Firma: `(props: Props) => JSX`.
- Resumen: reserva sitio para la sombra y la dibuja detrás del hijo.
- Pasos:
  1. Renderiza un `View` envoltorio con `paddingRight` y `paddingBottom` iguales a `offset`. Así la sombra queda dentro de sus límites y el padre no la recorta.
  2. Si no está oculta, pinta el bloque en posición absoluta desde `top: offset`, `left: offset` hasta el borde derecho e inferior, con el radio y el color recibidos.
  3. Pinta el hijo encima, en la esquina superior izquierda.

### HomeButton · components/ui/HomeButton.tsx

- Resumen: botón cuadrado con el icono de una casa (`SymbolView`: `house.fill` en iOS, `home` en Android y web) y `accessibilityLabel` "Inicio". Es la única forma de volver en todas las pantallas: sustituye a los antiguos "Cerrar", "Volver" y ✕.
- Props:
  - `onPress?: () => void`: acción. Por defecto [`goHome()`](#gohome). El editor pasa su [`requestClose()`](#requestclose), que pide confirmación si hay cambios.
  - `disabled?: boolean`: por defecto `false`.
  - `size?: ButtonSize`: por defecto `md` (48 px). La cámara usa `lg`.
  - `style?: StyleProp<ViewStyle>`: layout. Dentro de una columna se le pasa `alignSelf: "flex-start"` para que no se estire a todo el ancho.

#### goHome()

- Firma: `() => void`, exportada.
- Resumen: vuelve al baúl desde cualquier pantalla.
- Pasos:
  1. Llama a `router.dismissTo("/")`, que quita de la pila las pantallas que hay encima del baúl. A diferencia de `router.back()`, funciona igual aunque se haya cambiado de nota con `replace`, y nunca apila un segundo baúl.

### InfoGrid · components/ui/InfoGrid.tsx

- Resumen: la ficha de los paneles Info: etiqueta en tono secundario encima y valor en Space Mono debajo, en dos columnas (`flexWrap` y celdas al 50 %).
- Props: `rows: InfoRow[]`, cada fila con `label` y `value`. La etiqueta es también la `key`.
- Exporta el tipo `InfoRow`.

### ProgressBar · components/ui/ProgressBar.tsx

- Resumen: barra de progreso con aspecto de deslizador retro. Es solo visual: muestra el avance pero no se puede arrastrar.
- Props:
  - `progress: number`: de 0 a 1.
  - `style?: StyleProp<ViewStyle>`: layout.
- Constantes: `TRACK_HEIGHT` (12), `HANDLE_WIDTH` (10) y `HANDLE_HEIGHT` (22).
- Qué renderiza:
  - Una pista clara con borde de tinta y la parte recorrida en teal, con el ancho en porcentaje (`progress` limitado entre 0 y 1).
  - Un mango rectangular aqua con borde de tinta, centrado en la posición actual.
- Accesibilidad: `accessibilityRole="progressbar"` y `accessibilityValue` de 0 a 100.

### Segmented · components/ui/Segmented.tsx

- Resumen: grupo de botones unidos con un borde común y separadores de tinta. El activo va en aqua. Se usa para FOTO/VÍDEO en la cámara, la velocidad en el reproductor de notas y el formato y la calidad en el editor.
- Props (genérico en `T extends string | number`):
  - `options: readonly SegmentedOption<T>[]`: cada opción con `value`, `label` y `accessibilityLabel` opcional.
  - `value: T`: opción activa.
  - `onChange: (value: T) => void`: recibe el valor pulsado.
  - `disabled?: boolean`: desactiva todo el grupo y baja su opacidad. Por defecto `false`.
  - `style?: StyleProp<ViewStyle>`: layout del grupo.
- Exporta el tipo `SegmentedOption`.

#### Segmented()

- Firma: `<T>(props: Props<T>) => JSX`.
- Resumen: pinta el grupo con una sola sombra y un segmento por opción.
- Pasos:
  1. Envuelve el grupo en un [`HardShadow`](#hardshadow--componentsuihardshadowtsx) pequeño.
  2. Renderiza la fila con borde de tinta, radio 6 y `overflow: "hidden"` para recortar los segmentos a las esquinas.
  3. Por cada opción, un `Pressable` con `flex: 1`, alto mínimo de 48 px (`buttonSizes.md`, el mismo que un botón normal, fácil de tocar con el pulgar) y `accessibilityState` (`selected` y `disabled`).
  4. A partir del segundo, añade un separador de tinta a la izquierda.
  5. Elige el fondo: aqua si es la opción activa, `surface` mientras se pulsa y `background` en otro caso.
  6. Al pulsar, llama a `onChange(option.value)`.

### Surface · components/ui/Surface.tsx

- Resumen: `View` con borde de tinta, relleno, radio y padding del tema, y sombra dura opcional. Es la base de ventanas, tarjetas y barras.
- Props (además de las de `ViewProps`):
  - `radius?: RadiusKey`: radio de las esquinas. Por defecto `md`.
  - `padding?: SpacingKey`: padding interior. Si no se pasa, no hay padding.
  - `color?: string`: relleno. Por defecto `surface`.
  - `shadow?: ShadowKey`: tamaño de la sombra dura. Sin él, no hay sombra.
  - `containerStyle?: StyleProp<ViewStyle>`: con sombra, el layout exterior (márgenes, `flex`, posición) va aquí, porque `style` solo da estilo a la caja.
  - `fill?: boolean`: con sombra, hace que la caja ocupe todo el envoltorio. Solo sirve si el envoltorio tiene un tamaño fijado (por ejemplo `flex: 1`); si no, Yoga estiraría la caja hasta ocupar todo el espacio libre. Por defecto `false`.

#### Surface()

- Firma: `(props: Props) => JSX`.
- Resumen: pinta la caja y, si se pide, la envuelve en una sombra dura.
- Pasos:
  1. Crea la caja: borde de tinta de 2 px, radio, relleno, padding si lo hay y el `style` recibido.
  2. Si `fill` es true, la caja ocupa todo el envoltorio (`flexGrow: 1`).
  3. Si no hay `shadow`, devuelve la caja.
  4. Si lo hay, la envuelve en un [`HardShadow`](#hardshadow--componentsuihardshadowtsx) con ese desplazamiento, el mismo radio y `containerStyle`.

### Tag · components/ui/Tag.tsx

- Resumen: etiqueta pequeña en mayúsculas con Archivo Black, borde de tinta y sombra pequeña. Se usa en los encabezados de mes y en las insignias de vídeo.
- Props:
  - `label: string`: texto; se muestra en mayúsculas con `textTransform`.
  - `color?: string`: relleno. Por defecto peach; el texto va siempre en tinta.
  - `shadow?: boolean`: muestra la sombra. Por defecto `true`; las insignias sobre una imagen o un vídeo no la llevan.
  - `style?: StyleProp<ViewStyle>`: layout (por ejemplo, posición absoluta).
- Solo ocupa el ancho de su texto (`alignSelf: "flex-start"`).

### ThumbDock · components/ui/ThumbDock.tsx

- Resumen: contenedor inferior de los controles de cada pantalla. El pulgar llega con facilidad al tercio inferior del móvil, así que todas las pantallas ponen ahí sus controles principales.
- Props:
  - `children: ReactNode`: los controles.
  - `style?: StyleProp<ViewStyle>`: estilo extra.
- Qué renderiza: un `View` con padding horizontal de 16 px, separación de 12 px entre bloques y margen inferior igual al área segura inferior (`useSafeAreaInsets().bottom`) más 16 px, para que los controles nunca queden bajo la barra de inicio del sistema.
- Librerías: `react-native-safe-area-context`.

### Window · components/ui/Window.tsx

- Resumen: ventana retro: un [`Surface`](#surface--componentsuisurfacetsx) con sombra y una barra de título de color arriba. Es el marco de todas las pantallas de detalle, de sus controles y de los paneles flotantes. No tiene botón de cerrar: se vuelve con [`HomeButton`](#homebutton--componentsuihomebuttontsx).
- Exporta:
  - `TITLE_BAR_HEIGHT` (36) y `MINI_TITLE_BAR_HEIGHT` (22, celdas del baúl).
  - [`WindowTitleBar`](#windowtitlebar), para que una celda pulsable use la misma barra sin la ventana.
  - `Window` por defecto.
- Props de la barra (`TitleBarProps`):
  - `title: string`: título, en Space Mono como un nombre de archivo.
  - `color: string`: color de la barra.
  - `size?: "normal" | "mini"`: alto 36 o 22. Por defecto `normal`.
  - `right?: ReactNode`: contenido al final de la barra, por ejemplo el contador REC o la insignia del tipo de enlace.
- Props de la ventana (además de las de la barra):
  - `children: ReactNode`: contenido.
  - `shadow?: ShadowKey`: tamaño de la sombra. Por defecto `md`.
  - `style?: StyleProp<ViewStyle>`: estilo del cuerpo (padding, gap…).
  - `containerStyle?: StyleProp<ViewStyle>`: layout exterior (márgenes, `flex`, posición).
  - `fill?: boolean`: la ventana ocupa el espacio que le da `containerStyle`; se pasa a [`Surface`](#surface--componentsuisurfacetsx). La usan la cámara, la grabadora y la nota de voz.

#### WindowTitleBar()

- Firma: `(props: TitleBarProps) => JSX`.
- Resumen: barra de color con una línea de tinta debajo, el título y el contenido de `right`.
- Pasos:
  1. Renderiza una fila con el color y el alto según `size` y un borde inferior de tinta.
  2. Pinta el título en Space Mono en una línea; en tamaño `mini`, con letra de 10 px.
  3. Pinta `right`, si lo hay.

#### Window()

- Firma: `(props: Props) => JSX`.
- Resumen: compone el marco, la barra y el cuerpo.
- Pasos:
  1. Renderiza un [`Surface`](#surface--componentsuisurfacetsx) con `shadow`, `fill` y `containerStyle`, con `overflow: "hidden"` para recortar la barra a las esquinas y `flexShrink: 1` para poder encogerse si el padre fija un alto máximo.
  2. Dentro, [`WindowTitleBar()`](#windowtitlebar) con las props de la barra.
  3. Debajo, el cuerpo con padding y separación de 12 px y el `style` recibido.

---

## components/gallery

Componentes del baúl: el mensaje de baúl vacío, cada mes, la cuadrícula de Fibonacci, cada celda y la barra de selección.

### EmptyGallery · components/gallery/EmptyGallery.tsx

- Resumen: mensaje centrado "Pulsa + para añadir" en Archivo Black, dentro de un recuadro claro con sombra, que se muestra cuando no hay recuerdos.
- Props: ninguna.

### FibonacciBlock · components/gallery/FibonacciBlock.tsx

- Resumen: dibuja los recuerdos de un mes en bloques de Fibonacci. Cada celda es un [`MediaCell`](#mediacell--componentsgallerymediacelltsx) posicionado en absoluto con las coordenadas de [`fibonacciLayout()`](#fibonaccilayout). Las celdas no deciden qué pasa al tocarlas: solo avisan al padre.
- Props:
  - `items: MediaItem[]`: recuerdos del mes.
  - `width: number`: ancho disponible.
  - `gap: number`: separación entre celdas.
  - `onPress: (id: string) => void`: aviso de toque.
  - `onLongPress: (id: string) => void`: aviso de pulsación larga.
  - `isSelected: (id: string) => boolean`: indica si un recuerdo está marcado.

#### FibonacciBlock()

- Firma: `(props: Props) => JSX`.
- Resumen: calcula el layout y pinta un `MediaCell` por recuerdo.
- Pasos:
  1. Calcula el layout con [`fibonacciLayout()`](#fibonaccilayout) dentro de `useMemo`. Solo depende de `items.length`, `width` y `gap`.
  2. Renderiza un `View` con el ancho recibido y la altura del layout.
  3. Por cada recuerdo toma la celda del mismo índice y renderiza un `MediaCell` con su posición, su tamaño, `selected={isSelected(item.id)}` y los dos callbacks.

### MediaCell · components/gallery/MediaCell.tsx

<p align="center">
  <img src="img/16-estilo-baul.jpg" alt="Celdas del baúl con colores por tipo y etiqueta de mes" width="220">
</p>

- Resumen: una celda pulsable del baúl con forma de mini ventana: borde de tinta, radio 6, sombra dura, barra de título de 22 px del color de su tipo con el día de la semana, el día y la hora ("lun 7 · 14:20"; el mes ya está en el encabezado de la sección), y el contenido debajo.
- Props:
  - `item: MediaItem`: recuerdo que se muestra.
  - `x`, `y`, `width`, `height: number`: posición y tamaño calculados por [`fibonacciLayout()`](#fibonaccilayout). Incluyen el sitio de la sombra.
  - `selected: boolean`: muestra el borde y la sombra en orange y el ✓.
  - `onPress`, `onLongPress: (id: string) => void`: avisan al padre con el id.
- Constantes:
  - `CHECK_SIZE` (22 px): lado del cuadrado del ✓.
  - `PLAY_SIZE` (30 px): lado del botón de play de los vídeos.
  - `MINI_WAVE_HEIGHT` (28 px): alto de la forma de onda de las notas.
  - `SHADOW` (`theme.shadows.sm`, 3 px).
  - `LABELS`: etiqueta de accesibilidad por tipo ("Photo", "Video", "Voice note").
- Librerías: `expo-symbols`, `expo-image` (para mostrar la miniatura), `react-native` (`Image`, `Pressable`).

#### CellContent()

- Firma: `({ item }: { item: MediaItem }) => JSX`, interna.
- Resumen: elige el contenido de la celda con un `switch (item.type)`, así TypeScript avisa si falta un tipo.
- Pasos:
  1. `"image"`: la foto con `resizeMode="cover"`.
  2. `"video"`: [`VideoTile()`](#videotile).
  3. `"audio"`: [`AudioTile()`](#audiotile).

#### DurationBox()

- Firma: `({ durationSec }: { durationSec: number | null }) => JSX | null`, interna.
- Resumen: la duración en un recuadro pequeño en Space Mono, abajo a la derecha.
- Pasos:
  1. Si `durationSec` es `null`, no pinta nada.
  2. Si no, pinta un recuadro claro con borde de tinta y la duración `m:ss` de [`formatDuration()`](#formatduration).

#### AudioTile()

- Firma: `({ item }: { item: AudioItem }) => JSX`, interna.
- Resumen: celda de nota de voz con una mini forma de onda en tinta y la duración.
- Pasos:
  1. Pinta un fondo claro a todo el tamaño de la celda.
  2. Si la nota tiene `waveform`, pinta una [`Waveform`](#waveform--componentsaudiowaveformtsx) de `MINI_WAVE_HEIGHT` en tinta.
  3. Si no la tiene (notas antiguas), pinta el icono de micrófono en tinta.
  4. Pone la duración con [`DurationBox()`](#durationbox).

#### VideoTile()

- Firma: `({ item }: { item: VideoItem }) => JSX`, interna.
- Resumen: celda de vídeo con un fotograma de fondo, un botón de play y, en los remotos, una insignia.
- Pasos:
  1. Calcula el tipo de fuente con [`videoSourceKind()`](#videosourcekind).
  2. Pide la miniatura con [`useVideoThumbnail()`](#usevideothumbnail). A los HLS les pasa `null`, porque de una lista `.m3u8` no se pueden sacar fotogramas.
  3. Pinta un fondo `inkSoft` y, si ya hay miniatura, un `Image` de `expo-image` encima con `contentFit="cover"`.
  4. En el centro, un botón de play cuadrado orange de `PLAY_SIZE` con borde e icono en tinta (solo visual: toda la celda es la que se pulsa).
  5. Si el vídeo no es local, pone arriba a la izquierda un [`Tag`](#tag--componentsuitagtsx) sin sombra: "HLS" en los streams y "WEB" en los demás enlaces.
  6. Pone la duración con [`DurationBox()`](#durationbox).

#### MediaCell()

- Firma: `memo((props: Props) => JSX)`.
- Resumen: la celda. Está memorizada con `memo` y recibe `selected` como booleano, así solo se vuelven a dibujar las celdas que cambian.
- Pasos:
  1. Calcula `frameColor`: orange si está seleccionada y tinta si no.
  2. Renderiza un [`HardShadow`](#hardshadow--componentsuihardshadowtsx) de 3 px del color `frameColor`, posicionado en `left: x`, `top: y` con su ancho y alto.
  3. Dentro, un `Pressable` con borde de `frameColor`, radio 6 y `overflow: "hidden"`, que se hunde sobre su sombra al pulsarlo ([`pressedShift()`](#pressedshift)).
  4. `onPress` llama a `onPress(item.id)` y `onLongPress` llama a `onLongPress(item.id)`, para cualquier tipo.
  5. Declara la accesibilidad: rol `imagebutton`, la etiqueta de `LABELS` según el tipo, pista "Long press to select" y `accessibilityState={{ selected }}`.
  6. Pinta la barra con [`WindowTitleBar()`](#windowtitlebar) en tamaño `mini`, con la fecha de [`formatCellDate()`](#formatcelldate) y el color de su tipo (`theme.mediaColors`).
  7. Debajo, el contenido con [`CellContent()`](#cellcontent).
  8. Si `selected` es true, pone en la esquina superior derecha un cuadrado orange con borde de tinta y un ✓.

### MonthSection · components/gallery/MonthSection.tsx

- Resumen: sección de un mes. Muestra el título del mes y su [`FibonacciBlock`](#fibonacciblock--componentsgalleryfibonacciblocktsx).
- Props:
  - `title: string`: nombre del mes (por ejemplo "diciembre de 2026"). Se muestra en un [`Tag`](#tag--componentsuitagtsx) peach, en mayúsculas ("DICIEMBRE DE 2026"), dentro de un `View` con `accessibilityRole="header"`.
  - `items`, `width`, `gap`, `onPress`, `onLongPress`, `isSelected`: se pasan tal cual a `FibonacciBlock`.

### SelectionBar · components/gallery/SelectionBar.tsx

- Resumen: barra que aparece debajo de la cabecera del baúl mientras se seleccionan recuerdos. Es un `Surface` con sombra.
- Props:
  - `count: number`: número de recuerdos marcados.
  - `onCancel: () => void`: salir del modo selección.
  - `onDelete: () => void`: borrar las marcadas.
- Qué renderiza:
  - Un botón cuadrado pequeño "✕" con `accessibilityLabel="Cancel selection"`.
  - El texto "N selected" en Space Mono, que ocupa el espacio libre y tiene `accessibilityLiveRegion="polite"`.
  - Un botón Delete con `variant="accent"` y `accessibilityLabel` "Delete N selected memory/memories".

---

## components/editor

Piezas del editor a pantalla completa: la ventana de acciones, la vista previa, la barra de herramientas, el mensaje y un componente por panel (el contenedor de los paneles es [`FloatingPanel`](#floatingpanel--componentsuifloatingpaneltsx)). No guardan estado de edición: lo reciben por props desde [`ImageEditorScreen`](#imageeditorscreen--screensimageeditorscreentsx).

### CropPanel · components/editor/CropPanel.tsx

- Resumen: panel de recorte con seis proporciones. Cada botón aplica un recorte centrado al momento.
- Props:
  - `size: Size`: tamaño actual de la imagen editada. Se muestra en el texto de ayuda.
  - `onApply: (op: EditOperation) => void`: recibe `{ type: "crop", ratio }`.
  - `disabled: boolean`: desactiva los botones.
- Constante `RATIOS`: 1:1, 4:5, 3:4, 2:3, 16:9 y 9:16, como `AspectRatio`.
- El rectángulo de recorte no se calcula aquí, sino en [`getCropRect()`](#getcroprect).

### EditorActions · components/editor/EditorActions.tsx

- Resumen: ventana orange de acciones del editor, la primera de las dos del dock. Sustituye a la antigua barra superior: los botones están ahora al alcance del pulgar.
- Props:
  - `title: string`: título de la ventana, la fecha de la foto.
  - `onHome`, `onUndo`, `onRevert`, `onSave: () => void`: acciones de cada botón.
  - `canUndo: boolean`: hay operaciones. Si es false, Undo y Revert se desactivan.
  - `canSave: boolean`: se puede guardar. Si es false, Save se desactiva.
  - `disabled: boolean`: desactiva todos los botones, Inicio incluido.
- Qué renderiza: una fila con [`HomeButton`](#homebutton--componentsuihomebuttontsx) (con `onHome`), Undo (`arrow.uturn.backward` / `undo`) y Revert (`arrow.counterclockwise` / `restart_alt`) como botones cuadrados de icono con `accessibilityLabel`, y Save en `accent` ocupando el resto de la fila (`flex: 1`): la acción principal es el blanco más grande.
- Librerías: `expo-symbols`.

### EditorMessage · components/editor/EditorMessage.tsx

- Resumen: línea de estado fijada arriba de la zona de vista previa, para errores y para el resultado del guardado.
- Props:
  - `text: string`: mensaje.
  - `tone: AppTextTone`: color del texto (`danger` o `accent` en la pantalla).
- Es un recuadro claro con sombra pequeña. No recibe toques (`pointerEvents="none"`). Tiene `accessibilityRole="alert"` y `accessibilityLiveRegion="polite"` para que lo anuncie el lector de pantalla.

### EditorPreview · components/editor/EditorPreview.tsx

<p align="center">
  <img src="img/editor-fade.gif" alt="Fade y escala de la vista previa del editor" width="220">
</p>

- Resumen: vista previa grande de la imagen editada. La imagen se ve siempre entera y centrada en horizontal y en vertical, sea horizontal, vertical o cuadrada.
- Props:
  - `preview: EditPreview`: uri y datos de la vista previa actual.
  - `loading: boolean`: muestra un indicador de carga superpuesto.
- La imagen va dentro de un [`FitFrame`](#fitframe--componentsuifitframetsx) con `aspectRatio` igual a `preview.width / preview.height`: el marco de tinta tiene el tamaño real que ocupa la imagen y el espacio sobrante es el fondo de la pantalla, sin franjas de color. La zona tiene 16 px de padding.
- Mientras `loading` es true, superpone un recuadro claro con sombra pequeña y un `ActivityIndicator` teal grande. Esa capa tiene `pointerEvents="none"` para no bloquear toques.
- Animación: tercera animación de la app, la del microejercicio 5. Cada vista previa nueva aparece con un fade y una escala. Usa `Animated` de React Native, igual que el FAB y el latido.
- Estado:
  - `progress` (`useRef(new Animated.Value(1))`): un único valor de 0 a 1 que mueve la opacidad y la escala de la imagen. Empieza en 1 para que el original se vea en cuanto se abre el editor. La regla de lint `react-hooks/refs` se desactiva en esa línea porque es siempre el mismo objeto.
  - `initialUri` (`useRef`): la `uri` con la que se abrió el editor.
  - `hasChanged` (`useRef(false)`): pasa a true en cuanto la vista previa cambia por primera vez.
- Constante `PREVIEW_FADE_MS` (300, exportada): duración del fade + escala.
- Interpolaciones de `progress`:
  - Opacidad de 0 a 1.
  - Escala de 0.96 a 1.
- La imagen va dentro de un `Animated.View` con `flex: 1` que recibe la opacidad y la escala.
- Librerías: `react-native` (`Animated`, `Easing`).

#### Efecto de la vista previa (useEffect)

- Firma: `useEffect(fn, [preview.uri, progress])`.
- Resumen: anima la imagen cada vez que la vista previa recibe una `uri` nueva y para la animación anterior si llega otra antes de acabar.
- Pasos:
  1. Si la vista previa aún no ha cambiado (`hasChanged` es false) y la `uri` es la inicial, termina sin animar. Así se salta la apertura del editor, porque el `Modal` ya entra con `animationType="slide"` y una segunda animación solo retrasaría la primera vista de la foto. Volver al original con Revertir sí se anima, porque para entonces `hasChanged` ya es true. Comparar la `uri`, en vez de saltar solo la primera ejecución, funciona igual aunque el efecto se ejecute dos veces en desarrollo.
  2. Marca `hasChanged` como true.
  3. Pone el valor a 0 con `setValue(0)`.
  4. Crea un `Animated.timing` hasta 1 de `PREVIEW_FADE_MS` con `Easing.out(Easing.cubic)` y `useNativeDriver: true`.
  5. Lo arranca con `start(({ finished }) => …)`, que escribe con `console.log` si la animación ha terminado ("finished") o se ha cortado ("interrupted").
  6. La función de limpieza (cuando cambia `preview.uri` o se desmonta) llama a `stop()`.

### EditorToolbar · components/editor/EditorToolbar.tsx

- Resumen: barra de herramientas con scroll horizontal, dentro de la ventana aqua "edit" del dock. Unas herramientas abren un panel y otras actúan al pulsar.
- Props:
  - `activePanel: EditorPanel | null`: panel abierto, que se marca con `variant="accent"`.
  - `onTogglePanel: (panel: EditorPanel) => void`: abrir o cerrar un panel.
  - `onRotate: () => void`: rotar 90°.
  - `onFlip: (axis: "horizontal" | "vertical") => void`: voltear.
  - `disabled: boolean`: desactiva todos los botones.
- Tipos:
  - `EditorPanel` (exportado): `"info" | "format" | "resize" | "crop" | "lab"`.
  - `Tool` (interno): unión entre una herramienta de panel (`kind: "panel"`) y una de acción (`kind: "action"`, con `run`).
- Constante `TOOLS`: el orden de la barra es Info, Format, Resize, Crop, Rotate 90, Flip H, Flip V y Format lab.

#### EditorToolbar()

- Firma: `(props: Props) => JSX`.
- Resumen: pinta un botón por herramienta y decide qué callback llamar.
- Pasos:
  1. Renderiza un `ScrollView` horizontal con `flexGrow: 0` para que no crezca en vertical. El padding de 12 px va en el contenido y no en la ventana, así la tira se desplaza hasta el borde.
  2. Por cada herramienta calcula `active`: es de panel y coincide con `activePanel`.
  3. Renderiza un `Button` de 48 px en acento si está activa. Las herramientas de panel declaran `accessibilityState.expanded`.
  4. Al pulsar, si es de panel llama a `onTogglePanel(panel)`; si es de acción ejecuta `tool.run(props)`, que llama a `onRotate` u `onFlip`.

### FormatLabPanel · components/editor/FormatLabPanel.tsx

<p align="center">
  <img src="img/08-format-lab.jpg" alt="Panel Format lab" width="220">
</p>

- Resumen: panel informativo que compara tamaños y codificaciones de la imagen editada. No modifica la edición.
- Props:
  - `size: Size`: tamaño de la imagen editada. Se muestra en la cabecera.
  - `results: ProcessedImage[]`: resultados del laboratorio.
  - `running: boolean`: muestra un `ActivityIndicator`.
  - `error: string | null`: error del laboratorio, en tono `danger`.
  - `onRun: () => void`: botón "Run".
  - `disabled: boolean`: desactiva "Run".
- Función interna `Row({ cells, header })`: pinta una fila de tres columnas. Si es la cabecera usa tono secundario, y la columna de KB va alineada a la derecha.
- Qué renderiza:
  - Una cabecera con el texto "Edited image: W × H px", el indicador de carga y el botón Run.
  - El error, si lo hay.
  - Si hay resultados, la fila de títulos (Format, Resolution, KB) y un `ScrollView` con una fila por resultado: `FORMATO calidad`, `W × H` y KB (o "?").

### FormatPanel · components/editor/FormatPanel.tsx

- Resumen: elige el formato y la calidad de salida del guardado. No vuelve a codificar la vista previa.
- Props:
  - `output: OutputFormat`: formato y calidad actuales.
  - `onChange: (output: OutputFormat) => void`: recibe el nuevo valor.
  - `disabled: boolean`: desactiva los botones.
- Constantes: `FORMATS` (`jpeg`, `png`, `webp`), `QUALITIES` (0.4, 0.6, 0.8, 1) y, a partir de ellas, `FORMAT_OPTIONS` y `QUALITY_OPTIONS` para los controles segmentados.
- Qué hace:
  - Un [`Segmented`](#segmented--componentsuisegmentedtsx) JPEG / PNG / WEBP (`FORMAT_OPTIONS`). Al cambiar llama a `onChange({ ...output, format })`.
  - Si el formato no es PNG, la etiqueta "Quality" y otro `Segmented` con las calidades (`QUALITY_OPTIONS`), que llama a `onChange({ ...output, compress })`. PNG no tiene pérdida, así que la calidad no se aplica.
  - Un texto aclara que el formato solo se usa al guardar.

### InfoPanel · components/editor/InfoPanel.tsx

<p align="center">
  <img src="img/06-editor-info.jpg" alt="Panel Info: original frente a actual" width="220">
</p>

- Resumen: panel informativo que compara el original con la edición actual y lista las operaciones aplicadas.
- Props:
  - `original: EditPreview`: datos del original.
  - `originalType: string | null`: tipo MIME del original.
  - `preview: EditPreview`: datos de la última vista previa.
  - `output: OutputFormat`: formato de salida elegido.
  - `operations: EditOperation[]`: operaciones aplicadas.
- Funciones internas:
  - `formatKB(sizeKB)`: devuelve "?" si es `null` y "N KB" si no.
  - `formatOutput(output)`: devuelve "PNG (lossless)" o "FORMATO · quality N".
  - `Row({ label, original, current })`: fila de tres columnas.
- Qué renderiza, dentro de un `ScrollView`:
  - Las filas Resolution, Megapixels ([`toMegapixels()`](#tomegapixels)), Type y Size.
  - El tipo actual es "image/jpeg (preview)" si hay operaciones y el del original si no.
  - El formato de salida y la lista numerada de operaciones con [`describeOperation()`](#describeoperation), o "None yet".
  - La lista usa el índice como `key`.

### ResizePanel · components/editor/ResizePanel.tsx

- Resumen: panel de redimensionado con cuatro anchos fijos. No permite ampliar la imagen.
- Props:
  - `size: Size`: tamaño actual de la imagen editada.
  - `onApply: (op: EditOperation) => void`: recibe `{ type: "resize", width }`.
  - `disabled: boolean`: desactiva todos los botones.
- Constante `WIDTHS`: 1600, 1200, 800 y 400 px.
- Cada botón se desactiva si `disabled` es true o si su ancho es mayor o igual que `size.width`. [`apply()`](#apply) repite esta comprobación.

---

## components/camera

Piezas visuales de la pantalla de cámara.

### ShutterButton · components/camera/ShutterButton.tsx

- Resumen: disparador cuadrado de 76 px (radio 10, borde de 3 px, sombra dura de 5 px). El interior muestra la acción actual: cuadrado peach en foto, cuadrado rojo redondeado en vídeo y cuadrado rojo pequeño (detener) mientras graba.
- Props:
  - `mode: CameraMode`: `"picture"` o `"video"`.
  - `recording: boolean`: si se está grabando.
  - `disabled: boolean`: desactiva el botón, quita la sombra y baja su opacidad.
  - `onPress: () => void`: acción al pulsar.
- La `accessibilityLabel` cambia con el estado: "Take photo", "Start recording" o "Stop recording".
- Constantes: `SIZE` (76), `RADIUS` (10) y `SHADOW` (`theme.shadows.lg`, 5 px).
- Al pulsarlo se hunde sobre su sombra con [`pressedShift()`](#pressedshift).

### ThirdsGrid · components/camera/ThirdsGrid.tsx

- Resumen: cuadrícula de tercios discontinua sobre la vista de la cámara: dos líneas verticales y dos horizontales hechas de trazos claros. Tiene `pointerEvents="none"` para que los toques lleguen a la cámara.
- Props: ninguna.
- Constantes: `DASHES` (24 trazos por línea) y `THICKNESS` (1 px).
- Los trazos son `View` pequeños y no un borde `dashed`, porque un borde discontinuo en un solo lado no funciona bien en Android.

#### DashedLine()

- Firma: `({ vertical, position }) => JSX`, interna.
- Resumen: una línea discontinua en el porcentaje indicado.
- Pasos:
  1. Coloca un `View` absoluto a todo el alto (vertical, con `left: position`) o a todo el ancho (horizontal, con `top: position`).
  2. Dentro pinta `DASHES` trazos claros, cada uno con la mitad de su parte de la longitud, repartidos con `justifyContent: "space-evenly"`, así trazo y hueco miden lo mismo.

---

## components/audio

Piezas visuales de la grabadora y del reproductor de notas de voz.

### RecordingPulse · components/audio/RecordingPulse.tsx

<p align="center">
  <img src="img/grabadora-latido.gif" alt="Latido mientras se graba" width="220">
</p>

- Resumen: segunda animación de la app. Es un cuadrado rojo con borde de tinta (el punto de grabación retro) con un halo que crece y se desvanece en bucle mientras se graba. Usa `Animated` de React Native, igual que el FAB.
- Props:
  - `active: boolean`: si se está grabando.
- Estado: `progress` (`useRef(new Animated.Value(0))`), un único valor de 0 a 1 que mueve la escala y la opacidad del halo. La regla de lint `react-hooks/refs` se desactiva en esa línea porque es siempre el mismo objeto.
- Constantes:
  - `PULSE_DURATION_MS` (600, exportada): duración de cada mitad del latido. Se puede cambiar para acelerarlo o frenarlo.
  - `DOT_SIZE` (14 px).
- Interpolaciones de `progress`:
  - Escala del halo de 1 a 1.6.
  - Opacidad del halo de 0.6 a 0.
- Qué renderiza: un contenedor del tamaño del punto con el halo (`Animated.View` en posición absoluta) detrás del cuadrado rojo (`theme.colors.red`, radio 2, borde de tinta).
- Librerías: `react-native` (`Animated`, `Easing`).

#### Efecto del latido (useEffect)

- Firma: `useEffect(fn, [active, progress])`.
- Resumen: arranca el latido al empezar a grabar y lo para al terminar o al salir de la pantalla.
- Pasos:
  1. Si `active` es false, termina.
  2. Crea `Animated.loop(Animated.sequence([...]))` con dos `Animated.timing` de `PULSE_DURATION_MS`: de 0 a 1 con `Easing.out(Easing.quad)` y de 1 a 0 con `Easing.in(Easing.quad)`, los dos con `useNativeDriver: true`.
  3. Lo arranca con `start()`.
  4. La función de limpieza (cuando `active` pasa a false o se desmonta) llama a `stop()`, pone el valor a 0 con `setValue(0)` y escribe con `console.log` que la animación ha terminado.

### Waveform · components/audio/Waveform.tsx

- Resumen: dibuja una forma de onda como una fila de barras (un `View` por valor), sin librerías de dibujo. Se usa en tres sitios: las barras en directo de la grabadora, la forma de onda del reproductor y la mini forma de onda de las celdas del baúl.
- Props:
  - `levels: readonly number[]`: niveles de 0 a 1.
  - `height: number`: alto de la fila; una barra de nivel 1 lo ocupa entero.
  - `progress?: number`: de 0 a 1, por defecto 1. Las barras anteriores a ese punto usan `playedColor` y el resto `restColor`.
  - `playedColor?` (por defecto tinta) y `restColor?` (por defecto aqua).
  - `peakColor?`: si se pasa, las barras con nivel mayor o igual que `PEAK_LEVEL` usan este color (rojo en la grabadora).
- Constantes: `MIN_BAR_HEIGHT` (2 px), para que el silencio se vea como una línea fina, y `PEAK_LEVEL` (0.8).
- Las barras son rectas, sin esquinas redondeadas.

#### Waveform()

- Firma: `(props: Props) => JSX`.
- Resumen: la fila de barras.
- Pasos:
  1. Renderiza una fila con el alto recibido y las barras centradas en vertical.
  2. Por cada nivel, una barra con `flex: 1` y un alto de `level * height` (como mínimo `MIN_BAR_HEIGHT`).
  3. Elige el color con la función interna `barColor(level, index)`: `peakColor` si existe y la barra es un pico; si no, `playedColor` cuando su posición (`index / levels.length`) es menor que `progress`, y `restColor` en otro caso.

---

## components

Componentes sueltos en la raíz de `components/`. Ahora mismo solo el botón flotante.

### AddMediaFab · components/AddMediaFab.tsx

<p align="center">
  <img src="img/02-menu-abierto.jpg" alt="Menú del botón + desplegado" width="220">
  <img src="img/menu-fab.gif" alt="Menú + abriéndose y cerrándose" width="220">
</p>

- Resumen: botón + flotante que se despliega en cuatro acciones, en este orden de arriba abajo: añadir de la biblioteca, añadir enlace, cámara y grabadora. Al abrirse oscurece la pantalla con una capa de tinta al 60 % y el + gira hasta ser un ✕. Está animado con `Animated` de React Native.
- Props:
  - `onPickLibrary: () => void`: acción de biblioteca.
  - `onOpenCamera: () => void`: acción de cámara.
  - `onAddLink: () => void`: acción de enlace (abre [`AddLinkScreen`](#addlinkscreen--screensaddlinkscreentsx)).
  - `onOpenRecorder: () => void`: acción de grabadora (abre [`RecorderScreen`](#recorderscreen--screensrecorderscreentsx)).
  - `bottomInset?: number`: margen inferior extra, por ejemplo el área segura. Por defecto 0.
- Estado local:
  - `open` (`useState`): si el menú está abierto.
  - `progress` (`useRef(new Animated.Value(0))`): un único valor de 0 a 1 que mueve todas las propiedades animadas.
  - `animation` (`useRef`): la animación en curso, para poder pararla.
- Tipo `Action`: `key`, `label`, `icon`, `color` (relleno de su botón) y `run`.
- Constantes: `DURATION_MS` (250), `FAB_SIZE`, `FAB_SHADOW` (5 px), `ACTION_SIZE` (48 px), `ACTION_SHADOW` (3 px), `ACTION_SPACING`, `EDGE_OFFSET`, `ACTION_COUNT` (4), `ACTION_INSET` (alinea el centro de cada acción con el del +, teniendo en cuenta el sitio de las sombras) y `ACTION_ROW_WIDTH` (260, ancho fijo de cada fila de acción: sin él, una fila en posición absoluta quedaría limitada al ancho del contenedor y su contenido se saldría por la derecha).
- Interpolaciones de `progress`:
  - `backdropOpacity`: opacidad de la capa de 0 a 1.
  - Giro del "+" de 0 a 45 grados, que lo convierte en ✕.
  - Opacidad: 0, 1 y 1 en los puntos 0, 0.6 y 1.
  - Escala de 0.6 a 1.
  - `actionY`: un desplazamiento vertical por acción, `-ACTION_SPACING * (ACTION_COUNT - index)`. La primera sube más y la última queda justo encima del "+".
  - La regla de lint `react-hooks/refs` se desactiva solo en esas líneas.
- Qué renderiza:
  - La capa `overlay` (tinta al 60 %) a pantalla completa, con su opacidad animada. Solo recibe toques si está abierto; tocarla cierra el menú.
  - Un contenedor con `pointerEvents="box-none"` y altura suficiente para las cuatro acciones desplegadas. En Android no llegan toques fuera de los límites del padre.
  - Un `Animated.View` por acción (con `map`), alineado a la derecha (`justifyContent: "flex-end"`): la etiqueta (fondo claro, borde, sombra pequeña, Archivo Black; solo visual) y un botón cuadrado de 48 px con el color de su acción (biblioteca aqua, enlace peach, cámara teal, grabadora orange) e icono en tinta. Su `pointerEvents` es `"box-none"` solo si está abierto.
  - El botón + principal: orange, cuadrado, radio 8, borde de 3 px (`thick`), sombra de 5 px e icono en tinta, con `accessibilityLabel` y `accessibilityState.expanded` según `open`.
- Librerías: `react-native` (`Animated`, `Easing`, `Pressable`), `expo-symbols`.

#### Efecto de limpieza (useEffect)

- Firma: `useEffect(fn, [])`.
- Resumen: para la animación en curso al desmontar el componente.
- Pasos:
  1. No hace nada al montar.
  2. Su función de limpieza llama a `animation.current?.stop()`.

#### animateTo()

- Firma: `(nextOpen: boolean) => void`.
- Resumen: abre o cierra el menú con animación.
- Pasos:
  1. Para la animación en curso, si hay una. Así un doble toque rápido invierte la animación desde el valor actual.
  2. Actualiza `open` con `setOpen(nextOpen)`.
  3. Crea un `Animated.timing` hacia 1 (abrir) o 0 (cerrar). Dura `DURATION_MS`, usa `Easing.out(Easing.back(1.5))` al abrir y `Easing.in(Easing.cubic)` al cerrar, con `useNativeDriver: true`. Lo guarda en `animation.current`.
  4. La arranca con `start`. Su callback escribe con `console.log` si la animación terminó o se interrumpió.

#### runAction()

- Firma: `(action: () => void) => void`.
- Resumen: ejecuta una de las acciones activas.
- Pasos:
  1. Cierra el menú con [`animateTo(false)`](#animateto).
  2. Llama a la acción recibida.

---

## hooks

Estado y lógica de la app. Las pantallas solo los usan y pasan sus valores a los componentes.

### useMediaItems · hooks/useMediaItems.ts

- Resumen: estado del baúl. Guarda la colección de recuerdos, la foto abierta en el editor (por id) y la persistencia en disco. No se usa directamente en las pantallas: lo comparte [`MediaLibraryContext`](#medialibrarycontext--contextmedialibrarycontexttsx).
- Estado:
  - `items: MediaItem[]`: todos los recuerdos.
  - `selectedId: string | null`: recuerdo abierto en el editor. No tiene que ver con la selección múltiple.
  - `loading: boolean`: true hasta que termina la primera carga.
  - `storageError: string | null`: último error de disco.
- Devuelve: `items`, `addItems`, `removeItems`, `updateMedia`, `selectedId`, `select`, `clearSelection`, `selectedImage`, `loading`, `storageError` y `clearStorageError`.
  - `select(id)`, `clearSelection()` y `clearStorageError()` solo actualizan un estado.
  - `selectedImage: ImageItem | null`: busca `selectedId` en `items` con `useMemo` y solo lo devuelve si es una foto, porque el editor solo acepta `ImageItem`.
- Librerías: ninguna directamente. Usa [`mediaStorage`](#mediastorage--servicesmediastoragets).

#### Efecto de carga (useEffect)

- Firma: `useEffect(fn, [])`.
- Resumen: carga el baúl guardado una sola vez al montar.
- Pasos:
  1. Crea un indicador `cancelled` a false.
  2. Llama a [`loadGallery()`](#loadgallery).
  3. Al resolverse, si se ha cancelado termina. Si no, añade los recuerdos cargados detrás de los que ya hubiera, para conservar los añadidos durante la carga.
  4. En `finally`, si no se ha cancelado, pone `loading` a false.
  5. La función de limpieza pone `cancelled` a true.
- Errores: `loadGallery()` devuelve `[]` si falla al leer o interpretar el JSON. Aquí no hay `catch`; si la promesa se rechazara, el error no se trataría (revisar).

#### Efecto de guardado (useEffect)

- Firma: `useEffect(fn, [items, loading])`.
- Resumen: guarda el JSON del baúl cada vez que cambian los recuerdos.
- Pasos:
  1. Si todavía está cargando, termina. Así no se sobrescribe el archivo con una lista vacía.
  2. Llama a [`saveGallery(items)`](#savegallery).
  3. Si falla, pone el mensaje del error en `storageError` ("Could not save the gallery" si no es un `Error`).

#### addItems()

- Firma: `(newItems: MediaItem[]) => MediaItem[]`, memorizada con `useCallback`.
- Resumen: copia los recuerdos al almacenamiento de la app, los añade al principio del baúl y devuelve los que se han copiado. La usan la biblioteca ([`useImagePicker`](#useimagepicker--hooksuseimagepickerts)), la cámara, el editor, la grabadora y la pantalla de enlace.
- Pasos:
  1. Crea un array `persisted` vacío.
  2. Por cada recuerdo, intenta copiarlo con [`persistMedia()`](#persistmedia) y añade el resultado a `persisted`.
  3. Si la copia falla, pone el mensaje en `storageError` ("Could not copy a file" si no es un `Error`) y sigue con el siguiente.
  4. Si se ha copiado al menos uno, limpia `storageError` y añade los copiados delante de los existentes.
  5. Devuelve `persisted`.
- Errores: cada copia tiene su propio `try/catch`. Si en un mismo lote una copia falla y otra funciona, el paso 4 borra el error del paso 3 (revisar).

#### removeItems()

- Firma: `(ids: string[]) => void`, memorizada con `useCallback` y dependiente de `items`.
- Resumen: borra los archivos de los recuerdos indicados (de cualquier tipo) y los quita del baúl. No llama a `saveGallery`: el [efecto de guardado](#efecto-de-guardado-useeffect) se encarga porque cambia `items`.
- Pasos:
  1. Crea un `Set` `removed` y un contador `failed`.
  2. Recorre `items` y se salta los que no están en `ids`.
  3. Para cada uno, intenta borrar el archivo con [`deleteMediaFile()`](#deletemediafile) y, si lo consigue, añade su id a `removed`.
  4. Si el borrado falla, suma 1 a `failed`. Ese recuerdo se queda en el baúl porque su archivo sigue existiendo.
  5. Pone `storageError` a "Could not delete N item(s)" si ha habido fallos, o a `null` si no.
  6. Filtra `items` para quitar los de `removed`.
  7. Si la foto abierta en el editor (`selectedId`) se ha borrado, pone `selectedId` a `null`.
- Errores: `try/catch` por recuerdo. El total de fallos se muestra en pantalla a través de `storageError`.

#### updateMedia()

- Firma: `(id: string, changes: Partial<MediaItem>) => void`, memorizada con `useCallback`.
- Resumen: cambia algunos campos de un recuerdo. La usa el reproductor para corregir la duración. No llama a `saveGallery`: el [efecto de guardado](#efecto-de-guardado-useeffect) se encarga porque cambia `items`.
- Pasos:
  1. Recorre `items` con `map`.
  2. Al recuerdo con ese `id` le mezcla `changes` (`{ ...item, ...changes }`) y deja los demás igual.
  3. Convierte el resultado a `MediaItem` con `as`. Es seguro mientras `changes` sea del mismo tipo de recuerdo (por ejemplo, `durationSec` en un vídeo).

### useImageEditor · hooks/useImageEditor.ts

- Resumen: lógica del editor no destructivo. La edición es una lista de operaciones. La vista previa se renderiza siempre desde la uri original con la lista completa, así que no hay pérdida por recodificar varias veces. El formato de salida solo se usa en [`save()`](#save).
- Opciones (`Options`):
  - `image: ImageItem`: foto original.
  - `onSave: (items: MediaItem[]) => MediaItem[]`: añade la foto guardada al baúl y devuelve los recuerdos que se han copiado.
  - `onDone: () => void`: se llama cuando se ha mostrado el mensaje de guardado.
- Constantes:
  - `SAVED_MESSAGE_MS` (1800): tiempo que se ve el mensaje antes de cerrar.
  - `DEFAULT_COMPRESS` (0.8).
  - `FORMAT_BY_MIME`: tipo MIME → `ImageFormat`.
- Estado:
  - `originalPreview`: se calcula una sola vez con un inicializador de `useState`. Usa la uri y las dimensiones del original, y los KB desde `fileSize` ([`toKB()`](#tokb)) o desde el disco ([`getFileSized()`](#getfilesized)).
  - `operations: EditOperation[]`: la edición.
  - `output: OutputFormat`: formato del original (o `jpeg` si no se reconoce) y calidad 0.8.
  - `preview: EditPreview`: última vista previa renderizada. Empieza siendo el original.
  - `rendering`, `saving`: trabajo en curso.
  - `saved: SavedResult | null`: resultado del guardado.
  - `error: string | null`: último error.
- Refs:
  - `latestOps`: la lista más reciente. Es la fuente de verdad del código asíncrono, donde el estado está desfasado.
  - `renderedOps`: la última lista que se renderizó bien.
  - `renderLoopRunning`: indica si ya hay un render en marcha.
- Devuelve:
  - Datos: `original`, `originalType`, `operations`, `output`, `preview`, `size`, `rendering`, `saving`, `saved` y `error`. `size` es el tamaño calculado con [`getSizeAfter()`](#getsizeafter).
  - `busy`: `rendering || saving || saved != null`.
  - `canUndo`: hay operaciones.
  - `canSave`: hay operaciones o el formato de salida es distinto del original. Si el tipo MIME del original no se reconoce, `originalFormat` es `null` y `canSave` es true aunque no haya cambios (revisar).
  - `hasChanges`: hay operaciones, o el formato o la calidad son distintos de los valores por defecto.
  - Acciones: `setOutput`, `apply`, `undo`, `revert` y `save`.
- Exporta el tipo `SavedResult`: `width`, `height`, `format` y `sizeKB`.
- Librerías: ninguna directamente. Usa [`renderAndSave()`](#renderandsave), que usa `expo-image-manipulator`.

#### Efecto de cierre tras guardar (useEffect)

- Firma: `useEffect(fn, [saved, onDone])`.
- Resumen: cierra el editor poco después de un guardado correcto.
- Pasos:
  1. Si no hay `saved`, termina.
  2. Programa `onDone` con `setTimeout` a los `SAVED_MESSAGE_MS` milisegundos.
  3. La limpieza cancela el temporizador con `clearTimeout`.

#### renderLatest()

- Firma: `() => Promise<void>`.
- Resumen: renderiza la vista previa de la lista más reciente sin hacer nunca dos renders a la vez. Si la lista cambia durante un render, al terminar vuelve a renderizar con la última y se salta las intermedias.
- Pasos:
  1. Si ya hay un bucle de render en marcha, termina: ese bucle recogerá la lista nueva.
  2. Marca `renderLoopRunning` y pone `rendering` a true.
  3. Empieza un bucle y toma la lista actual en `ops`.
  4. Si `ops` está vacía, la vista previa es `originalPreview` y no hay que renderizar nada.
  5. Si no, llama a [`renderAndSave()`](#renderandsave) desde el original con un `transform` que usa [`applyOperations()`](#applyoperations), en JPEG con `compress` 1.
  6. Si `ops` sigue siendo la lista más reciente, la guarda en `renderedOps` y actualiza `preview`.
  7. Si el render falla y `ops` sigue siendo la más reciente, vuelve a la última lista correcta (`renderedOps`) en `latestOps` y en `operations`. Pone el error "<operación> failed: <mensaje>" y sale del bucle.
  8. Si `ops` ya no es la más reciente, repite desde el paso 3. Si lo es, sale del bucle.
  9. En `finally`, desmarca `renderLoopRunning` y pone `rendering` a false.
- Errores: `try/catch` dentro del bucle, con vuelta atrás de la operación que falló. El error de una lista antigua se ignora porque ya hay otra más nueva que renderizar.

#### commit()

- Firma: `(next: EditOperation[]) => void`.
- Resumen: punto único para cambiar la lista de operaciones.
- Pasos:
  1. Guarda `next` en `latestOps`.
  2. Actualiza `operations`.
  3. Limpia `error`.
  4. Lanza [`renderLatest()`](#renderlatest) sin esperar a que termine.

#### apply()

- Firma: `(op: EditOperation) => void`.
- Resumen: añade una operación al final de la edición.
- Pasos:
  1. Si se está guardando o ya se ha guardado, termina.
  2. Si es un resize, calcula el ancho actual con [`getSizeAfter()`](#getsizeafter). Si el nuevo ancho es mayor o igual, pone un error de "upscale" y termina.
  3. Llama a [`commit()`](#commit) con la lista actual más `op`.

#### undo()

- Firma: `() => void`.
- Resumen: quita la última operación.
- Pasos:
  1. Si se está guardando, ya se ha guardado o la lista está vacía, termina.
  2. Llama a [`commit()`](#commit) con la lista sin su último elemento.

#### revert()

- Firma: `() => void`.
- Resumen: vuelve al original.
- Pasos:
  1. Hace la misma comprobación que [`undo()`](#undo).
  2. Llama a [`commit()`](#commit) con una lista vacía, así que la vista previa vuelve a ser el original sin renderizar.

#### save()

- Firma: `() => Promise<void>`.
- Resumen: es la conversión. Renderiza el original con todas las operaciones en el formato y la calidad elegidos, y lo añade al baúl como recuerdo nuevo. El original se conserva.
- Pasos:
  1. Si no se puede guardar o ya se está guardando, renderizando o se ha guardado, termina.
  2. Pone `saving` a true y limpia `error`.
  3. Llama a [`renderAndSave()`](#renderandsave) con [`applyOperations()`](#applyoperations), `output.format` y `output.compress`.
  4. Crea el `ImageItem` nuevo con [`toImageItem()`](#toimageitem). Le pone el tipo MIME de `MIME_TYPES`, el tamaño en bytes de [`getFileBytes()`](#getfilebytes) y el `createdAt` de la foto original (no `Date.now()`): el baúl ordena por fecha, así la edición queda junto a la foto de la que sale y no sube al principio como si se hubiera hecho hoy.
  5. Llama a `onSave([newImage])` ([`addItems()`](#additems)), que lo copia con [`persistMedia()`](#persistmedia) y lo añade al baúl.
  6. Si no se ha copiado, lanza un error "Could not copy the image into the gallery.".
  7. Guarda en `saved` la resolución del render, el formato y los KB del archivo copiado. Eso muestra el mensaje y activa el efecto de cierre.
  8. Si algo falla, pone el error "Save failed: <mensaje>".
  9. En `finally`, pone `saving` a false.
- Errores: un único `try/catch`. El mensaje se muestra en `EditorMessage`.

### useImagePicker · hooks/useImagePicker.ts

- Resumen: el único módulo que depende de `expo-image-picker`. Pide permiso, abre la biblioteca para elegir fotos y vídeos y gestiona los tres casos sin éxito: cancelado, permiso denegado y excepción. La cámara ya no pasa por aquí: tiene su propia pantalla ([`CameraScreen`](#camerascreen--screenscamerascreentsx)).
- Opciones: `onItems: (items: MediaItem[]) => void`, que recibe los recuerdos ya convertidos.
- Estado: `message: string | null`, el aviso que se muestra en el baúl.
- Devuelve: `message`, `clearMessage` y `pickFromLibrary`.
- Función interna `toErrorMessage(error)`: devuelve el `message` de un `Error` o "Unknown error".
- Librerías: `expo-image-picker`, `react-native` (`Alert`).

#### handleResult()

- Firma: `(result: ImagePicker.ImagePickerResult) => void`.
- Resumen: procesa el resultado de la biblioteca.
- Pasos:
  1. Si el usuario ha cancelado, pone el mensaje "Nothing selected" y termina.
  2. Si hay recursos, convierte cada uno con [`fromPickedAsset()`](#frompickedasset) (foto o vídeo según `asset.type`), los envía con `onItems` y limpia el mensaje.

#### pickFromLibrary()

- Firma: `() => Promise<void>`.
- Resumen: elige hasta tres fotos o vídeos de la biblioteca.
- Pasos:
  1. Pide permiso con `requestMediaLibraryPermissionsAsync()`.
  2. Si no se concede, pone un mensaje, muestra `Alert.alert("Permission denied")` y termina.
  3. Abre la biblioteca con `launchImageLibraryAsync`: `mediaTypes: ["images", "videos"]`, selección múltiple, máximo 3 y calidad 1.
  4. Procesa el resultado con [`handleResult()`](#handleresult).
- Errores: `try/catch`. Pone el mensaje "Library error: …" y muestra un `Alert` con el error.

### useImageProcessor · hooks/useImageProcessor.ts

- Resumen: este módulo tiene dos partes:
  - Funciones sin estado para procesar imágenes con `expo-image-manipulator`. Una de ellas, [`renderAndSave()`](#renderandsave), la reutiliza el editor.
  - El hook `useImageProcessor(source: ImageItem | null)` del Format lab, que compara tamaños y codificaciones de la foto de origen.
- Exporta:
  - `MIME_TYPES` (`ImageFormat` → tipo MIME) y `LAB_WIDTHS` (1600, 800 y 400).
  - Los tipos `ProcessOptions` (`transform`, `format`, `compress?`, `label`) y `FormatLabOptions` (`transform?`, `width`).
  - `getErrorMessage()` y `renderAndSave()`.
- Constantes internas:
  - `SAVE_FORMAT`: `ImageFormat` → `SaveFormat`.
  - `LAB_ENCODINGS`: JPEG 0.8, JPEG 0.4 y WebP 0.6.
  - Un contador de módulo con `nextId()`, que genera ids con `Date.now()` y ese contador.
- Estado del hook:
  - `processing: boolean`: el laboratorio está trabajando.
  - `results: ProcessedImage[]`: resultados.
  - `error: string | null`: último error.
- Devuelve: `processing`, `results`, `error`, `runFormatLab` y `clearResults`. `clearResults()` vacía los resultados y el error.
- Librerías: `expo-image-manipulator`.

#### getErrorMessage()

- Firma: `(e: unknown) => string`.
- Resumen: convierte cualquier error en texto.
- Pasos:
  1. Si es un `Error`, devuelve su `message`.
  2. Si no, devuelve "Unknown processing error".

#### renderAndSave()

- Firma: `(image: Pick<ImageItem, "uri">, options: ProcessOptions) => Promise<ProcessedImage>`.
- Resumen: manipula, renderiza, guarda en caché y mide una imagen. No tiene estado, pero sí efectos: escribe un archivo.
- Pasos:
  1. Crea un contexto de manipulación con `ImageManipulator.manipulate(image.uri)`.
  2. Aplica las transformaciones con `transform(context)`.
  3. Espera a `context.renderAsync()`.
  4. Guarda la imagen con `saveAsync` en el formato pedido (`SAVE_FORMAT`) y con `compress`, que por defecto es 1.
  5. Devuelve un `ProcessedImage`: id nuevo, uri, dimensiones reales, formato, calidad, KB ([`getFileSized()`](#getfilesized)) y etiqueta.
- Errores: no los captura. Los recibe quien la llama: [`runFormatLab()`](#runformatlab), [`renderLatest()`](#renderlatest) o [`save()`](#save).

#### runFormatLab()

- Firma: `(options: FormatLabOptions) => Promise<void>`.
- Resumen: genera, una tras otra, todas las combinaciones de ancho y codificación de la imagen ya transformada.
- Pasos:
  1. Si no hay imagen de origen o ya está procesando, termina.
  2. Pone `processing` a true, limpia el error y vacía los resultados.
  3. Se queda con los anchos de `LAB_WIDTHS` menores que el ancho recibido.
  4. Si no queda ninguno, pone el error "Image is only N px wide; nothing to compare." y termina (el `finally` se ejecuta igualmente).
  5. Para cada ancho y cada codificación llama a [`renderAndSave()`](#renderandsave). Su `transform` aplica primero el `transform` recibido y después `resize({ width })`.
  6. Añade cada resultado a `results` en cuanto termina.
  7. Si algo falla, pone el error con [`getErrorMessage()`](#geterrormessage).
  8. En `finally`, pone `processing` a false.
- Errores: un `try/catch` para todo el bucle. Los renders son secuenciales, no en paralelo, para gastar poca memoria con fotos grandes.

### useSelection · hooks/useSelection.ts

- Resumen: selección múltiple del baúl, para recuerdos de cualquier tipo. Es estado de interfaz, así que vive fuera de `useMediaItems`.
- Estado: `selectedIds: Set<string>`, creado con un inicializador de `useState`.
- Devuelve:
  - `selectedIds`.
  - `isSelecting`: se deriva de `selectedIds.size > 0` y no se guarda aparte, así que desmarcar el último recuerdo sale del modo por sí solo.
  - `isSelected(id)`: consulta `selectedIds.has(id)`.
  - `toggle` y `clear`.
- `clear()` pone un `Set` nuevo y vacío. Está memorizada con `useCallback`.

#### toggle()

- Firma: `(id: string) => void`, memorizada con `useCallback`.
- Resumen: marca o desmarca un recuerdo.
- Pasos:
  1. Llama a `setSelectedIds` con una función que recibe el `Set` anterior.
  2. Crea un `Set` nuevo a partir del anterior. React compara el estado por referencia: si se modificara el mismo `Set`, no detectaría el cambio.
  3. Si el id ya estaba, lo quita; si no, lo añade.
  4. Devuelve el `Set` nuevo.

### useVideoThumbnail · hooks/useVideoThumbnail.ts

- Resumen: genera la miniatura de un vídeo (un fotograma) para las celdas del baúl con `generateThumbnailsAsync` de `expo-video`. El resultado es una referencia a una imagen nativa que `expo-image` acepta como `source`.
- Constantes: `THUMB_MAX_WIDTH` (400 px) y `THUMB_TIME_SEC` (0,5 s, el instante del fotograma).
- Caché de módulo: `cache`, un `Map` de uri a la promesa de su miniatura. Lo comparten todas las celdas, así no se vuelve a generar al hacer scroll.
- Librerías: `expo-video` (`createVideoPlayer`), `react-native` (`Platform`).

#### thumbnailSourceUri()

- Firma: `(uri: string) => string`, interna.
- Resumen: evita un fallo de `expo-video` en Android. Para generar miniaturas, la librería quita `file://` de la uri sin decodificar los `%`. En Expo Go la carpeta de la app se llama `%40anonymous%2F…`, que en la uri aparece como `%2540…`, y Android responde que el archivo "does not exist".
- Pasos:
  1. Si no es Android o la uri no empieza por `file://`, la devuelve igual.
  2. Si no, decodifica la ruta con `decodeURIComponent` y le vuelve a poner `file://`.
- Errores: si la ruta no se puede decodificar, devuelve la uri original.

#### generate()

- Firma: `(uri: string) => Promise<VideoThumbnail | null>`, interna.
- Resumen: crea un reproductor temporal, saca un fotograma y lo libera.
- Pasos:
  1. Crea un reproductor sin fuente con `createVideoPlayer(null)`. No está ligado a ningún componente, así que hay que liberarlo a mano.
  2. Carga el vídeo con `replaceAsync`, usando [`thumbnailSourceUri()`](#thumbnailsourceuri).
  3. Genera el fotograma de `THUMB_TIME_SEC` con `generateThumbnailsAsync`, como mucho de `THUMB_MAX_WIDTH` de ancho.
  4. Devuelve la miniatura, o `null` si no hay.
  5. En `finally`, llama a `player.release()`.
- Errores: `try/catch`. Escribe un `console.warn` y devuelve `null`.

#### getThumbnail()

- Firma: `(uri: string) => Promise<VideoThumbnail | null>`, interna.
- Resumen: devuelve la miniatura de la caché o la genera.
- Pasos:
  1. Busca la uri en `cache`.
  2. Si no está, llama a [`generate()`](#generate) y guarda la promesa en `cache`.
  3. Si el resultado es `null`, la quita de la caché para poder reintentarlo más tarde.
  4. Devuelve la promesa.

#### useVideoThumbnail()

- Firma: `(uri: string | null) => VideoThumbnail | null`.
- Resumen: hook que devuelve la miniatura de un vídeo, o `null` mientras se genera, si falla o si `uri` es `null` (no se quiere miniatura).
- Pasos:
  1. Guarda en estado la miniatura junto con la uri a la que pertenece.
  2. En un `useEffect` que depende de `uri`: si es `null`, termina. Si no, llama a [`getThumbnail()`](#getthumbnail) y, si el efecto sigue activo, guarda el resultado.
  3. La función de limpieza marca el efecto como inactivo, para no guardar una miniatura de un vídeo que ya no se muestra.
  4. Devuelve la miniatura solo si pertenece a la `uri` actual.

---

## services

Acceso a disco. Es el único sitio que conoce las rutas donde se guardan los archivos y el JSON del baúl.

### mediaStorage · services/mediaStorage.ts

- Resumen: persistencia del baúl. Copia los archivos locales a `Paths.document/media/<id>.<ext>`, los borra, y lee y escribe `Paths.document/gallery.json`. Al leer, migra el formato antiguo.
- Tipo: tiene efectos sobre el disco, no es puro.
- Constantes:
  - `MEDIA_DIR` y `GALLERY_FILE`. El JSON mantiene el nombre `gallery.json` para que se encuentre el baúl guardado por versiones anteriores.
  - `EXTENSIONS`: tipo MIME → extensión (`jpg`, `png`, `webp`, `mp4`, `mov`, `m4a`).
- Funciones internas:
  - `ensureMediaDir()`: crea la carpeta `media` si no existe.
  - `defaultExtension(type)`: extensión por defecto según el tipo (`jpg`, `mp4`, `m4a`) con un `switch`.
- Librerías: `expo-file-system` (`Directory`, `File`, `Paths`).

#### hasLocalFile()

- Firma: `(item: MediaItem) => boolean`, interna.
- Resumen: indica si el recuerdo tiene un archivo en el dispositivo. Los vídeos remotos son solo un enlace.
- Pasos:
  1. Hace un `switch (item.type)`.
  2. `"image"` y `"audio"`: devuelve `true`.
  3. `"video"`: devuelve `true` solo si `source` es `"local"`.
- La usan [`persistMedia()`](#persistmedia), [`deleteMediaFile()`](#deletemediafile) y [`loadGallery()`](#loadgallery).

#### persistMedia()

- Firma: `(item: MediaItem) => MediaItem`, síncrona.
- Resumen: copia el archivo del recuerdo al almacenamiento de la app y devuelve el recuerdo con la uri nueva. El selector y la cámara escriben en caché, que el sistema puede vaciar.
- Pasos:
  1. Si no tiene archivo local ([`hasLocalFile()`](#haslocalfile)), lo devuelve tal cual: los remotos no se copian.
  2. Se asegura de que existe la carpeta `media`.
  3. Elige la extensión según `mimeType` y, si no se reconoce, la de su tipo.
  4. Crea el destino `<id>.<extensión>` dentro de `MEDIA_DIR`.
  5. Copia el archivo original al destino.
  6. Devuelve una copia del recuerdo con la uri del destino.
- Errores: no los captura. Los gestiona [`addItems()`](#additems).

#### deleteMediaFile()

- Firma: `(item: MediaItem) => void`, síncrona.
- Resumen: borra el archivo de un recuerdo. Si no tiene archivo local o ya no existe, no hace nada.
- Pasos:
  1. Si no tiene archivo local, termina.
  2. Crea un `File` con la uri del recuerdo.
  3. Dentro de `try`, lo borra solo si existe.
  4. En el `catch`, si el archivo ya no existe, termina sin error.
  5. Si sigue existiendo, vuelve a lanzar el error.
- Errores: los fallos reales llegan a [`removeItems()`](#removeitems).

#### migrate()

- Firma: `(stored: StoredItem) => MediaItem`, interna. `StoredItem` es `MediaItem` o un `ImageItem` sin `type`.
- Resumen: migración de los `gallery.json` antiguos. Antes todo eran imágenes y no había campo `type`, y las notas de voz se guardaron un tiempo sin `waveform`.
- Pasos:
  1. Si el elemento no tiene `type`, devuelve una copia con `type: "image"`.
  2. Si es una nota de voz, devuelve una copia con `waveform` a `null` si no lo tenía.
  3. Si no, lo devuelve tal cual.

#### loadGallery()

- Firma: `() => Promise<MediaItem[]>`.
- Resumen: lee el baúl guardado.
- Pasos:
  1. Si no existe `gallery.json`, devuelve un array vacío.
  2. Lee el texto del archivo y lo convierte con `JSON.parse`.
  3. Si el resultado no es un array, devuelve un array vacío.
  4. Pasa cada elemento por [`migrate()`](#migrate).
  5. Devuelve solo los recuerdos remotos y los locales cuyo archivo sigue existiendo.
- Errores: cualquier fallo al leer o interpretar el archivo devuelve un array vacío.

#### saveGallery()

- Firma: `(items: MediaItem[]) => Promise<void>`.
- Resumen: escribe la lista completa en `gallery.json`.
- Pasos:
  1. Convierte `items` a JSON con `JSON.stringify`.
  2. Lo escribe en `GALLERY_FILE` con `write`, que es una llamada síncrona dentro de una función `async`.
- Errores: si falla, la promesa se rechaza y lo recoge el [efecto de guardado](#efecto-de-guardado-useeffect).

---

## utils

Funciones auxiliares. La mayoría son puras: mismas entradas, misma salida y sin efectos.

### audio · utils/audio.ts

- Resumen: cálculos de nivel de sonido para la grabadora y la forma de onda.
- Tipo: funciones puras.
- Constantes: `MIN_DB` (−60). El grabador da el nivel en decibelios: 0 dB es lo más fuerte y el silencio baja hasta unos −160 dB. Por debajo de −60 dB, para una voz, es prácticamente silencio.

#### dbToLevel()

- Firma: `(db: number) => number`.
- Resumen: convierte un nivel en dB en un valor de 0 a 1 para dibujar barras.
- Pasos:
  1. Calcula `(db - MIN_DB) / -MIN_DB`, así −60 dB da 0 y 0 dB da 1, en línea recta entre medias.
  2. Lo limita entre 0 y 1.

#### downsample()

- Firma: `(samples: readonly number[], count: number) => number[]`.
- Resumen: reduce muchas muestras a `count` valores (unos 40), para que una grabación larga quepa en poco JSON y en un número fijo de barras.
- Pasos:
  1. Si hay `count` muestras o menos, devuelve una copia.
  2. Si no, divide las muestras en `count` grupos de tamaño `samples.length / count`.
  3. Por cada grupo calcula la media.
  4. Devuelve las medias.

### editPipeline · utils/editPipeline.ts

- Resumen: la base del editor no destructivo. Calcula tamaños y recortes, y aplica la lista de operaciones sobre un contexto de manipulación.
- Tipo: funciones puras, salvo [`applyOperations()`](#applyoperations), que programa operaciones en el contexto que recibe. No toca el disco.
- Librerías: `expo-image-manipulator`, solo el tipo `ImageManipulatorContext`.

#### scaledHeight()

- Firma: `(size: Size, width: number) => number`, interna.
- Resumen: calcula la altura proporcional a un ancho nuevo.
- Pasos:
  1. Calcula `alto × anchoNuevo / ancho` y lo redondea.
  2. Devuelve como mínimo 1.
- El pipeline pasa este alto exacto al manipulador, así que el tamaño calculado coincide con el real y un recorte posterior no se sale de la imagen.

#### sizeAfterOperation()

- Firma: `(size: Size, op: EditOperation) => Size`, interna.
- Resumen: calcula el tamaño después de una sola operación.
- Pasos:
  1. `resize`: el ancho pedido y la altura de [`scaledHeight()`](#scaledheight).
  2. `crop`: el ancho y el alto de [`getCropRect()`](#getcroprect).
  3. `rotate`: intercambia ancho y alto.
  4. `flip`: el mismo tamaño.

#### getSizeAfter()

- Firma: `(original: Size, ops: EditOperation[]) => Size`.
- Resumen: calcula el tamaño tras aplicar todas las operaciones en orden.
- Pasos:
  1. Parte de una copia del tamaño original.
  2. Aplica [`sizeAfterOperation()`](#sizeafteroperation) a cada operación con `reduce`.

#### getCropRect()

- Firma: `(size: Size, ratio: AspectRatio) => CropRect`.
- Resumen: calcula el mayor rectángulo centrado con esa proporción que cabe en la imagen. Usa enteros y no se sale de los límites.
- Pasos:
  1. Calcula la proporción objetivo `w / h`.
  2. Prueba a usar todo el ancho y calcula el alto con `Math.floor`.
  3. Si ese alto no cabe, usa todo el alto y calcula el ancho con `Math.floor`.
  4. Limita ancho y alto entre 1 y el tamaño de la imagen.
  5. Centra el rectángulo con `originX` y `originY` calculados con `Math.floor`.

#### applyOperations()

- Firma: `(context, original: Size, ops: EditOperation[]) => ImageManipulatorContext`.
- Resumen: programa todas las operaciones, en orden, en un único contexto. Cada recorte se calcula con el tamaño acumulado hasta ese punto, por ejemplo después de una rotación.
- Pasos:
  1. Parte de una copia del tamaño original.
  2. Para cada operación llama al método del contexto:
     - `resize`: con ancho y alto ([`scaledHeight()`](#scaledheight)).
     - `crop`: con [`getCropRect()`](#getcroprect).
     - `rotate` y `flip`: con sus valores.
  3. Actualiza el tamaño acumulado con [`sizeAfterOperation()`](#sizeafteroperation).
  4. Devuelve el contexto.

#### describeOperation()

- Firma: `(op: EditOperation) => string`.
- Resumen: texto legible de una operación, para el panel Info y los mensajes de error.
- Pasos:
  1. Devuelve "Resize to N px wide", "Crop W:H", "Rotate 90°", "Flip horizontal" o "Flip vertical" según el tipo.

### fibonacciLayout · utils/fibonacciLayout.ts

- Resumen: calcula la posición de cada celda del baúl en bloques de hasta 5 recuerdos. Cada bloque completo es un rectángulo áureo de 5×8 formado por cuadrados de 5, 3, 2, 1 y 1.
- Tipo: función pura. El módulo además ejecuta una comprobación al cargarse, solo en desarrollo.
- Exporta:
  - Los tipos `LayoutItem` (`x`, `y`, `width`, `height`) y `FibonacciLayout` (`items`, `height`).
  - `BLOCK_SIZE` (5).
  - `TEMPLATES`: una plantilla por número de recuerdos del bloque, de 1 a 5.
  - `validateTemplate()` y `fibonacciLayout()`.
- Tipos internos: `Cell` (`x`, `y`, `size` en unidades de cuadrícula) y `Template` (`width`, `height`, `cells`).

#### validateTemplate()

- Firma: `(template: Template) => string[]`.
- Resumen: devuelve los problemas de una plantilla. Un array vacío significa que es válida.
- Pasos:
  1. Crea un array `errors`.
  2. Suma el área de los cuadrados (`size²`). Si no coincide con `width × height`, añade un error.
  3. Para cada celda, añade un error si se sale del rectángulo.
  4. Compara cada celda con las siguientes y añade un error si se solapan.
  5. Devuelve `errors`.

#### Comprobación en desarrollo (nivel de módulo)

- Firma: bloque `if` que se ejecuta al importar el módulo.
- Resumen: si alguien edita mal una plantilla, falla enseguida.
- Pasos:
  1. Comprueba si `__DEV__` existe y es true.
  2. Recorre `TEMPLATES` y valida cada plantilla con [`validateTemplate()`](#validatetemplate).
  3. Si el número de celdas no coincide con la clave o hay errores, lanza un `Error`.

#### fibonacciLayout()

- Firma: `(count: number, width: number, gap: number) => FibonacciLayout`.
- Resumen: coloca `count` celdas en bloques apilados, cada uno escalado a `width`.
- Pasos:
  1. Si `count` o `width` no son positivos, devuelve un layout vacío.
  2. Prepara la lista de celdas, un margen interior `inset = gap / 2` y la posición vertical del bloque (`blockTop = 0`).
  3. Recorre los recuerdos de 5 en 5 y elige la plantilla según cuántas quedan (como máximo 5).
  4. Calcula la unidad del bloque: `width / template.width`.
  5. Para cada celda redondea sus bordes (no su tamaño), para que donde acaba una empiece la siguiente.
  6. Encoge cada celda `gap / 2` por cada lado para crear la separación y la añade a la lista.
  7. Suma a `blockTop` la altura del bloque, redondeada igual que los bordes.
  8. Devuelve las celdas y la altura total.

### file · utils/file.ts

- Resumen: consulta el tamaño de un archivo.
- Tipo: lee del disco (solo metadatos). No modifica nada.
- Librerías: `expo-file-system` (`File`).

#### getFileBytes()

- Firma: `(uri: string) => number | null`.
- Resumen: tamaño del archivo en bytes, o `null` si no se puede leer.
- Pasos:
  1. Crea un `File` con la uri.
  2. Si existe, devuelve su `size`; si no, `null`.
- Errores: cualquier excepción devuelve `null`.

#### getFileSized()

- Firma: `(uri: string) => number | null`.
- Resumen: tamaño del archivo en KB enteros (1 KB = 1024 bytes), o `null`.
- Pasos:
  1. Obtiene los bytes con [`getFileBytes()`](#getfilebytes).
  2. Si son `null`, devuelve `null`; si no, los divide entre 1024 y redondea.

### format · utils/format.ts

- Resumen: formatea números, fechas y duraciones para mostrarlos.
- Tipo: funciones puras, salvo [`formatDateTime()`](#formatdatetime) y [`formatCellDate()`](#formatcelldate), que dependen del idioma del dispositivo.

#### toKB()

- Firma: `(bytes: number) => number`.
- Resumen: convierte bytes en KB enteros.
- Pasos:
  1. Divide entre 1024 y redondea con `Math.round`.

#### toMegapixels()

- Firma: `(width: number, height: number) => string`.
- Resumen: convierte una resolución en megapíxeles con un decimal, por ejemplo "12.2".
- Pasos:
  1. Multiplica ancho por alto, divide entre 1 000 000 y formatea con `toFixed(1)`.

#### formatDateTime()

- Firma: `(timestamp: number) => string`.
- Resumen: convierte un momento en ms en una fecha corta con hora, por ejemplo "7 dic, 14:20", en el idioma del dispositivo. Se usa en el panel Info y en la lista "Otras notas" del reproductor de notas.
- Pasos:
  1. Crea un `Date` con el momento recibido.
  2. Lo formatea con `toLocaleString` mostrando el día, el mes abreviado, la hora y los minutos.

#### formatCellDate()

- Firma: `(timestamp: number) => string`.
- Resumen: convierte un momento en ms en el día de la semana abreviado, el número del día y la hora, por ejemplo "lun 7 · 14:20", en el idioma del dispositivo. Es el título de las celdas del baúl (el mes ya está en el encabezado de la sección) y de las ventanas de detalle (vídeo, nota de voz y editor).
- Pasos:
  1. Crea un `Date` con el momento recibido.
  2. Formatea el día con `toLocaleString` y `{ weekday: "short", day: "numeric" }`.
  3. Formatea la hora con `toLocaleString` y `{ hour: "2-digit", minute: "2-digit" }`.
  4. Une las dos partes con " · ".

#### formatDuration()

- Firma: `(totalSeconds: number, padMinutes = false) => string`.
- Resumen: convierte segundos en "m:ss" (por ejemplo 75 → "1:15"), o en "mm:ss" con `padMinutes` para el contador de grabación ("01:15").
- Pasos:
  1. Calcula los minutos con `Math.floor(totalSeconds / 60)` y los segundos con el resto.
  2. Si `padMinutes` es true, rellena los minutos a dos cifras.
  3. Rellena siempre los segundos a dos cifras y los une con ":".

### groupByMonth · utils/groupByMonth.ts

- Resumen: agrupa los recuerdos por el mes en que se añadieron, sea cual sea su tipo.
- Tipo: pura (no modifica la entrada). El título depende del idioma del dispositivo.
- Exporta el tipo `MonthGroup`:
  - `key`: clave estable, por ejemplo "2026-11".
  - `title`: título legible, por ejemplo "noviembre de 2026".
  - `items`: recuerdos del mes.
- Funciones internas:
  - `monthKey(date)`: devuelve "AAAA-MM".
  - `monthTitle(date)`: usa `toLocaleDateString` con mes largo y año.

#### groupByMonth()

- Firma: `(items: readonly MediaItem[]) => MonthGroup[]`.
- Resumen: devuelve los meses, y los recuerdos dentro de cada mes, de más nuevo a más antiguo.
- Pasos:
  1. Copia el array y lo ordena por `createdAt` descendente.
  2. Recorre los recuerdos y calcula la clave de su mes.
  3. Si la clave coincide con la del último grupo, añade el recuerdo a ese grupo.
  4. Si no, crea un grupo nuevo. Como la lista está ordenada, un mes distinto siempre es un grupo nuevo.
  5. Devuelve los grupos.

### media · utils/media.ts

- Resumen: crea recuerdos (`ImageItem`, `VideoItem` y `AudioItem`) a partir de lo que devuelven el selector, la cámara, la grabadora y la pantalla de enlace, para que el resto de la app no dependa de esas librerías. También reconoce los enlaces de vídeo.
- Tipo: no es pura. Usa un contador de módulo, `Math.random()` y, por defecto, `Date.now()`.
- Exporta los tipos:
  - `ImageAsset`: `uri`, `width`, `height`, `mimeType?`, `fileSize?`.
  - `VideoAsset`: `uri`, `width?`, `height?`, `durationSec`, `mimeType?`, `fileSize?`.
  - `PickedAsset`: `ImageAsset` con `type?` y `duration?`. `ImagePickerAsset` encaja con él sin importar el selector.
  - `AudioAsset`: `uri`, `durationSec`, `waveform`, `fileSize?`.
  - `VideoSourceKind`: `"local" | "remote" | "hls"`.
- Constantes: `AUDIO_MIME_TYPE` (`"audio/m4a"`, el preset `HIGH_QUALITY` graba AAC en `.m4a`), `HLS_MIME_TYPE` (`"application/x-mpegURL"`) y `MP4_MIME_TYPE` (`"video/mp4"`).

#### createId()

- Firma: `(createdAt: number) => string`, interna.
- Resumen: genera un id único aunque se creen varios recuerdos en el mismo milisegundo.
- Pasos:
  1. Suma 1 al contador `sequence` del módulo.
  2. Genera 6 caracteres aleatorios en base 36.
  3. Devuelve "fecha-contador-aleatorio", con la fecha y el contador en base 36.

#### toImageItem()

- Firma: `(asset: ImageAsset, createdAt = Date.now()) => ImageItem`.
- Resumen: crea un `ImageItem` a partir de una foto de la biblioteca, la cámara o el editor.
- Pasos:
  1. Pone `type: "image"` y genera el id con [`createId()`](#createid).
  2. Copia `uri`, `width` y `height`.
  3. Pone `mimeType` y `fileSize` a `null` si no vienen.
  4. Guarda `createdAt`.
- Se usa en [`fromPickedAsset()`](#frompickedasset), [`takePicture()`](#takepicture) y [`save()`](#save). `save()` le pasa el `createdAt` de la foto original.

#### toVideoItem()

- Firma: `(asset: VideoAsset, createdAt = Date.now()) => VideoItem`.
- Resumen: crea un `VideoItem` local.
- Pasos:
  1. Pone `type: "video"` y genera el id con [`createId()`](#createid).
  2. Copia `uri` y `durationSec`.
  3. Pone `width`, `height`, `mimeType` y `fileSize` a `null` si no vienen.
  4. Pone `source: "local"` y guarda `createdAt`.
- Se usa en [`fromPickedAsset()`](#frompickedasset) y [`toggleRecording()`](#togglerecording).

#### toAudioItem()

- Firma: `(asset: AudioAsset, createdAt = Date.now()) => AudioItem`.
- Resumen: crea una nota de voz a partir de lo grabado.
- Pasos:
  1. Pone `type: "audio"` y genera el id con [`createId()`](#createid).
  2. Copia `uri`, `durationSec` y `waveform`.
  3. Pone `mimeType: AUDIO_MIME_TYPE` y `fileSize` a `null` si no viene.
  4. Guarda `createdAt`.
- Se usa en [`stopAndSave()`](#stopandsave).

#### fromPickedAsset()

- Firma: `(asset: PickedAsset) => MediaItem`.
- Resumen: convierte un recurso de la biblioteca en foto o vídeo según `asset.type`.
- Pasos:
  1. Si `asset.type` es `"video"`, convierte `asset.duration` de milisegundos a segundos (redondeando), o usa `null` si no viene.
  2. En ese caso devuelve [`toVideoItem()`](#tovideoitem) con esa duración.
  3. Si no, devuelve [`toImageItem()`](#toimageitem).

#### videoMimeType()

- Firma: `(uri: string) => string`.
- Resumen: deduce el tipo MIME de un vídeo grabado por la cámara a partir de su extensión.
- Pasos:
  1. Si la uri acaba en `.mov` (iOS), devuelve "video/quicktime".
  2. Si no, devuelve "video/mp4" (Android).

#### isValidVideoUrl()

- Firma: `(url: string) => boolean`.
- Resumen: comprueba que un enlace se puede intentar reproducir.
- Pasos:
  1. Devuelve true si empieza por `http://` o `https://`.

#### isHlsUrl()

- Firma: `(url: string) => boolean`.
- Resumen: reconoce un stream HLS, que es una lista de reproducción `.m3u8`.
- Pasos:
  1. Quita la parte de la URL desde `?` o `#`.
  2. Devuelve true si lo que queda acaba en `.m3u8`, sin distinguir mayúsculas.

#### videoSourceKind()

- Firma: `(item: VideoItem) => VideoSourceKind`.
- Resumen: dice si un vídeo es local, un enlace normal o un stream HLS. Lo usan la insignia del reproductor y la de [`VideoTile()`](#videotile).
- Pasos:
  1. Si `item.source` es `"local"`, devuelve `"local"`.
  2. Si su `mimeType` es `HLS_MIME_TYPE` o [`isHlsUrl()`](#ishlsurl) es true, devuelve `"hls"`.
  3. Si no, devuelve `"remote"`.

#### toRemoteVideoItem()

- Firma: `(url: string, durationSec: number | null, createdAt = Date.now()) => VideoItem`.
- Resumen: crea un `VideoItem` remoto a partir de un enlace. No hay archivo, así que el tamaño y la resolución quedan desconocidos.
- Pasos:
  1. Pone `type: "video"` y genera el id con [`createId()`](#createid).
  2. Guarda el enlace en `uri` y la duración recibida.
  3. Pone `width`, `height` y `fileSize` a `null` y `source: "remote"`.
  4. Pone `mimeType` a `HLS_MIME_TYPE` si [`isHlsUrl()`](#ishlsurl) es true, o a `MP4_MIME_TYPE` si no.
  5. Guarda `createdAt`.
- Se usa en [`saveLink()`](#savelink).

---

## types

Tipos compartidos. Separan los datos de la app de las librerías: por ejemplo, `MediaItem` no depende de `expo-image-picker` ni de `expo-camera`.

### edit · types/edit.ts

- Resumen: tipos del editor no destructivo.
- `AspectRatio`: proporción de un recorte.
  - `label`: texto del botón, por ejemplo "4:5".
  - `w`: parte de la anchura.
  - `h`: parte de la altura.
- `EditOperation`: unión de las cuatro operaciones posibles.
  - `{ type: "resize"; width }`: redimensiona a ese ancho manteniendo la proporción.
  - `{ type: "crop"; ratio }`: recorte centrado con esa proporción.
  - `{ type: "rotate"; degrees: 90 }`: gira 90° en el sentido de las agujas del reloj.
  - `{ type: "flip"; axis }`: voltea en horizontal o en vertical.
- `OutputFormat`: codificación al guardar.
  - `format`: `ImageFormat` de salida.
  - `compress`: calidad entre 0 y 1.
- `Size`: tamaño en píxeles.
  - `width`: ancho.
  - `height`: alto.
- `CropRect`: rectángulo de recorte.
  - `originX`: borde izquierdo.
  - `originY`: borde superior.
  - `width`: ancho.
  - `height`: alto.
- `EditPreview`: vista previa renderizada (`Size` con dos campos más).
  - `uri`: archivo de la vista previa.
  - `sizeKB`: peso en KB, o `null`.

### media · types/media.ts

- Resumen: tipos de los recuerdos. `MediaItem` es una unión discriminada: según `type`, TypeScript sabe qué campos existen, y un `switch (item.type)` avisa si falta algún caso.
- Campos comunes (`BaseItem`, interno):
  - `id`: identificador único.
  - `uri`: ubicación del archivo (o enlace, en vídeos remotos).
  - `createdAt`: momento en que se añadió, en ms desde 1970.
  - `mimeType`: tipo MIME, o `null`.
  - `fileSize`: tamaño en bytes, o `null`.
- `ImageItem`: `type: "image"`, `width` y `height` en píxeles.
- `VideoItem`: `type: "video"`, `width` y `height` (o `null`, la cámara no los da), `durationSec` (o `null`) y `source: "local" | "remote"`. Los remotos no se copian al dispositivo.
- `AudioItem`: `type: "audio"`, `durationSec` (o `null`) y `waveform: number[] | null`. `waveform` son unos 40 niveles de 0 a 1 medidos al grabar: `expo-audio` no da la forma de onda de un archivo, así que se guarda lo que midió el micrófono. Las notas antiguas sin este campo se leen con `null` ([`migrate()`](#migrate)).
- `MediaItem`: `ImageItem | VideoItem | AudioItem`.
- `MediaType`: `MediaItem["type"]`, es decir `"image" | "video" | "audio"`.
- `ImageFormat`: `"jpeg" | "png" | "webp"`.
- `ProcessedImage`: resultado de [`renderAndSave()`](#renderandsave).
  - `id`: identificador.
  - `uri`: archivo generado en caché.
  - `width`: ancho real.
  - `height`: alto real.
  - `format`: formato.
  - `compress`: calidad usada (PNG la ignora).
  - `sizeKB`: peso en KB, o `null`.
  - `label`: descripción.

---

## theme

Tokens del estilo "Retro 70s". Es el único sitio con colores, tamaños, sombras y nombres de fuente sueltos.

### tokens · theme/tokens.ts

- Resumen: valores básicos del diseño: colores planos, bordes de tinta y sombras duras, sin degradados, desenfoques ni sombras suaves. La única transparencia es `overlay`. Regla de contraste: sobre orange, red, teal, aqua y peach, el texto y los iconos van siempre en tinta.
- `colors`:
  - `ink` (`#0F254E`): texto, bordes y sombras duras.
  - `inkSoft` (`#0C436A`): texto secundario y fondo de los vídeos.
  - `background` (`#FBF1DC`): fondo de las pantallas y de los botones `default`.
  - `surface` (`#F4DBAC`): relleno de ventanas y tarjetas, y color de pulsado de los segmentos.
  - `teal` (`#068CA1`): ventanas de cámara y vídeo, progreso, texto `accent`.
  - `aqua` (`#60B6BB`): botón `secondary`, segmento activo, ventanas secundarias, mango del deslizador.
  - `peach` (`#F3A672`): etiquetas, ventana de enlace, nota actual.
  - `orange` (`#E8763F`): botón `accent`, botón +, ventanas de audio, selección.
  - `red` (`#E53F29`): solo relleno (botones y punto de grabación, picos de nivel), nunca texto.
  - `danger` (`#B8301F`): texto de error y del botón `danger`.
  - `overlay` (`rgba(15, 37, 78, 0.6)`): tinta al 60 %, la capa del menú +.
- `mediaColors`: color de la barra de título de cada recuerdo según su tipo: `image` aqua, `video` teal y `audio` orange.
- `spacing`: `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24.
- `radius`: `xs` 2, `sm` 4 (piezas pequeñas), `md` 6 (ventanas y botones), `lg` 8 (botón +), `xl` 12 (botón de grabar).
- `borders`: `regular` 2 (todo) y `thick` 3 (botón + y disparador).
- `shadows`: desplazamiento de la sombra dura: `sm` 3 (etiquetas, controles segmentados, celdas), `md` 4 (botones y ventanas), `lg` 5 (botón + y disparador), `xl` 6 (botón de grabar).
- `fonts`: un nombre de familia por archivo `.ttf`, porque en Android una fuente propia ignora `fontWeight`:
  - `display`: `ArchivoBlack`, para títulos, etiquetas y botones con texto.
  - `body`: `Archivo-Medium` (500), texto normal.
  - `bodyBold`: `Archivo-Bold` (700), texto destacado.
  - `mono`: `SpaceMono` (400), nombres de archivo, tiempos y valores técnicos.
  - `monoBold`: `SpaceMono-Bold` (700), contadores grandes.
- `typography` (tamaño/altura de línea y familia):
  - `title`: 22/28, `display`.
  - `subtitle`: 16/22, `display`.
  - `body`: 15/21, `body`.
  - `caption`: 13/18, `body`.
  - `label`: 12/16, `display`.
- Fuentes: Archivo Black, Archivo y Space Mono, con licencia SIL Open Font License 1.1. Los `.ttf` y sus licencias están en `assets/fonts` y se cargan en [`RootLayout()`](#rootlayout).

### theme · theme/index.ts

- Resumen: agrupa los tokens en el objeto `theme` (`colors`, `mediaColors`, `spacing`, `radius`, `borders`, `shadows`, `fonts`, `typography`) y exporta tipos derivados.
- Tipos: `Theme`, `SpacingKey`, `RadiusKey`, `ShadowKey` y `TypographyKey`. Los componentes de `ui` los usan para tipar sus props.

---

## Relación con los criterios de evaluación

Los criterios son los del RA3 del módulo 0489, traducidos de la diapositiva 3 de la presentación de clase «UT3 · RA3 Multimedia con React Native y Expo». La comparación con el código de ejemplo de la teoría está en [`retra-teoria-implementada.md`](retra-teoria-implementada.md).

| Criterio | Dónde se cumple |
|---|---|
| a) Se han analizado entornos de desarrollo multimedia. | Elección de Expo y de sus módulos por tarea: `expo-image-picker` en [`useImagePicker`](#useimagepicker--hooksuseimagepickerts), `expo-camera` en [`CameraScreen`](#camerascreen--screenscamerascreentsx) (pantalla propia frente a `launchCameraAsync`), `expo-video` en [`VideoViewerScreen`](#videoviewerscreen--screensvideoviewerscreentsx), [`AddLinkScreen`](#addlinkscreen--screensaddlinkscreentsx) y [`useVideoThumbnail`](#usevideothumbnail--hooksusevideothumbnailts), `expo-audio` en [`RecorderScreen`](#recorderscreen--screensrecorderscreentsx) y [`AudioPlayerScreen`](#audioplayerscreen--screensaudioplayerscreentsx), `expo-image-manipulator` en [`renderAndSave()`](#renderandsave) y `expo-file-system` en [`mediaStorage`](#mediastorage--servicesmediastoragets) y [`file`](#file--utilsfilets). Development build con `expo-dev-client` (scripts `expo run:android` / `expo run:ios`) para usar `expo-camera` con textos de permiso propios en `app.json`; el comentario de [`thumbnailSourceUri()`](#thumbnailsourceuri) recoge un fallo propio de Expo Go en Android. |
| b) Se han reconocido las clases que permiten la captura, el procesamiento y el almacenamiento de datos multimedia. | Captura: [`pickFromLibrary()`](#pickfromlibrary) (fotos y vídeos), [`takePicture()`](#takepicture) y [`toggleRecording()`](#togglerecording) con `CameraView`, enlaces remotos con [`checkLink()`](#checklink) y [`saveLink()`](#savelink), y voz con [`startRecording()`](#startrecording) y [`stopAndSave()`](#stopandsave) (`useAudioRecorder` con medición de nivel). Procesamiento: [`renderAndSave()`](#renderandsave) y [`applyOperations()`](#applyoperations) para imágenes, miniaturas de vídeo en [`generate()`](#generate), y niveles de audio con [`dbToLevel()`](#dbtolevel) y [`downsample()`](#downsample) para la forma de onda. Almacenamiento: [`persistMedia()`](#persistmedia) (con [`hasLocalFile()`](#haslocalfile)), [`deleteMediaFile()`](#deletemediafile), [`loadGallery()`](#loadgallery) (con [`migrate()`](#migrate)) y [`saveGallery()`](#savegallery), además de [`updateMedia()`](#updatemedia) para corregir la duración. |
| c) Se han utilizado clases para la conversión de datos multimedia de un formato a otro. | [`save()`](#save) con el formato y la calidad elegidos en [`FormatPanel`](#formatpanel--componentseditorformatpaneltsx). `SAVE_FORMAT` y `MIME_TYPES` en [`useImageProcessor`](#useimageprocessor--hooksuseimageprocessorts). Comparativa JPEG/WebP en [`runFormatLab()`](#runformatlab). |
| d) Se han utilizado clases para procesar datos multimedia. | El pipeline no destructivo: [`applyOperations()`](#applyoperations), [`getCropRect()`](#getcroprect), [`getSizeAfter()`](#getsizeafter) y [`renderLatest()`](#renderlatest). Las herramientas [`ResizePanel`](#resizepanel--componentseditorresizepaneltsx) y [`CropPanel`](#croppanel--componentseditorcroppaneltsx), y rotate y flip en [`EditorToolbar`](#editortoolbar--componentseditoreditortoolbartsx). |
| e) Se han utilizado clases para el control de eventos, tipos de medios y excepciones, entre otros. | Eventos: [`MediaCell()`](#mediacell) (`onPress` y `onLongPress`), [`handlePress()`](#handlepress), `onCameraReady` y `onMountError` de la cámara, el [efecto de grabación](#efecto-de-grabación-useeffect), el [efecto del botón atrás](#efecto-del-botón-atrás-useeffect), [`requestClose()`](#requestclose) y [`togglePanel()`](#togglepanel). Eventos del reproductor (`playingChange`, `statusChange`, `timeUpdate` y `playToEnd`) en los [listeners de `VideoViewerScreen`](#listener-de-estado-useeventlistener). Pulsación larga con `onPressIn` y `onPressOut` en la grabadora, con protección contra el doble inicio en [`startRecording()`](#startrecording). Tipos de medio: la unión `MediaItem` con `switch (item.type)` en [`CellContent()`](#cellcontent), [`handlePress()`](#handlepress) y `mediaStorage`; `FORMAT_BY_MIME` en `useImageEditor`, `EXTENSIONS` en `mediaStorage`, `MIME_TYPES`, [`videoMimeType()`](#videomimetype), [`isHlsUrl()`](#ishlsurl) y [`videoSourceKind()`](#videosourcekind) (local, MP4 remoto o HLS). Excepciones: `try/catch` en [`pickFromLibrary()`](#pickfromlibrary), [`takePicture()`](#takepicture), [`toggleRecording()`](#togglerecording), [`renderLatest()`](#renderlatest) (con vuelta atrás), [`save()`](#save), [`removeItems()`](#removeitems), [`addItems()`](#additems), [`deleteMediaFile()`](#deletemediafile) y [`generate()`](#generate). Errores de reproducción con mensaje y [`retry()`](#retry) en el reproductor, y validación de URL y enlace roto en [`AddLinkScreen`](#addlinkscreen--screensaddlinkscreentsx). Permisos denegados en [`CameraScreen`](#camerascreen--screenscamerascreentsx), [`selectMode()`](#selectmode) y [`RecorderScreen`](#recorderscreen--screensrecorderscreentsx). Errores de grabación y reproducción de audio en [`startRecording()`](#startrecording), [`stopAndSave()`](#stopandsave) y [`togglePlayback()`](#toggleplayback), y archivo que falta en [`AudioPlayerScreen`](#audioplayerscreen--screensaudioplayerscreentsx). |
| f) Se han utilizado clases para la creación y control de animaciones. | [`AddMediaFab`](#addmediafab--componentsaddmediafabtsx): [`animateTo()`](#animateto) con `Animated.timing`, `Easing` e `interpolate`; parada al interrumpir y al desmontar. Segunda animación: el latido de [`RecordingPulse`](#recordingpulse--componentsaudiorecordingpulsetsx), con `Animated.loop`, `Animated.sequence`, `Easing` e `interpolate` (escala y opacidad del halo), parada con `stop()`, `setValue(0)` y `console.log` en el [efecto del latido](#efecto-del-latido-useeffect). Tercera animación: el fade + escala de 300 ms (`PREVIEW_FADE_MS`) de [`EditorPreview`](#editorpreview--componentseditoreditorpreviewtsx) cada vez que cambia la vista previa, con `Animated.timing`, `Easing.out(Easing.cubic)` e `interpolate` (opacidad y escala), parada con `stop()` en el [efecto de la vista previa](#efecto-de-la-vista-previa-useeffect). También `animationType="slide"` del `Modal` en `ImageEditorScreen`. Respuesta visual al pulsar sin animación ni estado extra: [`pressedShift()`](#pressedshift) hunde botones, celdas, disparador y botón de grabar sobre su sombra dura. |
| g) Se han utilizado clases para reproducir contenidos multimedia. | Reproductor de vídeo en [`VideoViewerScreen`](#videoviewerscreen--screensvideoviewerscreentsx) con `useVideoPlayer` y `VideoView` de `expo-video` y controles propios: [`togglePlay()`](#toggleplay), saltos de ±10 s con `seekBy`, barra de progreso, estados, errores con [`retry()`](#retry) y contador de veces visto. Reproduce vídeos locales, MP4 remotos y streams HLS; la vista previa de [`AddLinkScreen`](#addlinkscreen--screensaddlinkscreentsx) comprueba el enlace antes de guardarlo. Reproductor de notas de voz en [`AudioPlayerScreen`](#audioplayerscreen--screensaudioplayerscreentsx) con `useAudioPlayer` y `useAudioPlayerStatus`: [`togglePlayback()`](#toggleplayback), saltos de ±10 s con [`skipBy()`](#skipby), velocidad con [`changeRate()`](#changerate), forma de onda con progreso y lista de notas. Interfaz común de los reproductores, pensada para una mano: [`ThumbDock`](#thumbdock--componentsuithumbdocktsx) con [`HomeButton`](#homebutton--componentsuihomebuttontsx), panel Info en [`FloatingPanel`](#floatingpanel--componentsuifloatingpaneltsx) con [`InfoGrid`](#infogrid--componentsuiinfogridtsx), [`FitFrame`](#fitframe--componentsuifitframetsx), [`Window`](#window--componentsuiwindowtsx), [`ProgressBar`](#progressbar--componentsuiprogressbartsx) y [`Segmented`](#segmented--componentsuisegmentedtsx). |
| h) Se han depurado y documentado los programas desarrollados. | [`validateTemplate()`](#validatetemplate) y la [comprobación en desarrollo](#comprobación-en-desarrollo-nivel-de-módulo). `console.log` del final de la animación en [`animateTo()`](#animateto) del latido en el [efecto del latido](#efecto-del-latido-useeffect) y del fade en el [efecto de la vista previa](#efecto-de-la-vista-previa-useeffect), y `console.warn` cuando falla una miniatura en [`generate()`](#generate). Comentarios que explican el porqué en el código (por ejemplo, por qué la sombra dura es un `View` en [`HardShadow`](#hardshadow--componentsuihardshadowtsx), por qué la cuadrícula discontinua se dibuja a mano en [`ThirdsGrid`](#thirdsgrid--componentscamerathirdsgridtsx) y por qué las fuentes se cargan sin paquetes extra en [`RootLayout`](#rootlayout--app_layouttsx)). Estilo centralizado en [`tokens`](#tokens--themetokensts) y `components/ui`. Esta memoria. |
