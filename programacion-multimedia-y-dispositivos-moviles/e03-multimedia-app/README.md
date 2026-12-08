<p align="center">
  <img src="assets/images/logo.png" alt="Retra" width="220">
</p>

# Retra · Baúl de recuerdos multimedia

Práctica **UT3 · RA3 · Integración de contenidos multimedia** (0489 Programación Multimedia y Dispositivos Móviles, CFGS DAM).

Retra es un "baúl de recuerdos": guarda fotos, vídeos y notas de voz, agrupados por meses en una cuadrícula de Fibonacci. Las fotos se editan sin perder el original, y los vídeos y las notas se reproducen con controles propios.

<p align="center">
  <img src="docs/img/01-baul.jpg" alt="Pantalla principal del baúl" width="240">
</p>

## Índice

1. [Tecnologías](#tecnologías)
2. [Cómo ejecutarlo](#cómo-ejecutarlo)
3. [Funcionalidades](#funcionalidades)
   - [F1 · Imágenes](#f1--imágenes)
   - [F2 · Procesamiento](#f2--procesamiento)
   - [F3 · Audio](#f3--audio)
   - [F4 · Vídeo](#f4--vídeo)
   - [F5 · Animaciones](#f5--animaciones)
   - [F6 · Calidad](#f6--calidad)
4. [Extra](#extra)
5. [Documentación](#documentación)

---

## Tecnologías

|              | Versión                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| Expo SDK     | ~58.1.1                                                                                                      |
| React Native | 0.88.1                                                                                                       |
| TypeScript   | ~6.0.3                                                                                                       |
| Navegación   | expo-router ~58.0.34                                                                                         |
| Multimedia   | expo-image-picker, expo-camera, expo-image-manipulator, expo-file-system, expo-audio, expo-video, expo-image |

## Cómo ejecutarlo

```bash
pnpm install
npx expo run:android    # development build (la primera vez o tras añadir módulos nativos)
npx expo start          # servidor de desarrollo; pulsa "s" para cambiar a Expo Go
```

**APK release para Android** (funciona sin ordenador):

```bash
npx expo prebuild --platform android --clean
cd android && ./gradlew assembleRelease && cd ..
# APK: android/app/build/outputs/apk/release/app-release.apk
```

---

## Funcionalidades

### F1 · Imágenes

**Qué se ha hecho**

- **Biblioteca:** fotos **y vídeos**, hasta 3 a la vez (`useImagePicker`).
- **Cámara propia** con `expo-camera` (`CameraScreen`): foto y vídeo, flash, cambio de cámara y rejilla de tercios. Se ha elegido en lugar de `launchCameraAsync` para tener una pantalla propia.
- **Tres casos sin éxito, tratados por separado:** cancelado, permiso denegado y error. El aviso se queda en pantalla, no solo en un `Alert`. En la cámara (y en la grabadora), si el permiso está denegado para siempre, ofrece "Abrir Ajustes"; en la biblioteca, el aviso ("Library permission denied. Enable it in Settings.") indica que se active en Ajustes, sin botón.
- **Caché → almacenamiento permanente:** todo lo que llega a la caché se copia a `documents/media` (`persistMedia`), y la lista se guarda en `gallery.json`.
- **Ficha:** resolución, megapíxeles, tipo MIME y KB (panel Info del editor, original frente a actual).

<p align="center">
  <img src="docs/img/16-estilo-baul.jpg" alt="Celdas del baúl con colores por tipo y etiqueta de mes" width="240">
  <img src="docs/img/02-menu-abierto.jpg" alt="Menú del botón + desplegado" width="240">
  <img src="docs/img/03-camara-video.jpg" alt="Cámara en modo vídeo grabando" width="240">
  <img src="docs/img/04-camara-permiso.jpg" alt="Permiso de cámara denegado" width="240">
</p>

### F2 · Procesamiento

**Qué se ha hecho**

- **Editor no destructivo** (`useImageEditor`): la edición es una **lista de operaciones**. La vista previa se renderiza siempre desde el original, así que no hay pérdida por volver a guardar en JPEG, y deshacer y revertir salen gratis.
- **Operaciones:**
  - redimensionar a 1600, 1200, 800 o 400 px, sin ampliar nunca;
  - recortar a 1:1, 4:5, 3:4, 2:3, 16:9 o 9:16, con un rectángulo centrado de píxeles enteros y sin salirse de la imagen (`getCropRect`);
  - rotar 90°;
  - voltear en horizontal o en vertical.
- **Conversión:** el formato (JPEG, PNG o WebP) y la calidad se eligen en "Format" y se aplican al guardar. El resultado entra en el baúl como un recuerdo **nuevo**, con la misma fecha que el original (queda junto a él en su mes), y el original se conserva.
- **Format lab:** 1600, 800 y 400 px × JPEG 0.8, JPEG 0.4 y WebP 0.6, con la resolución y los KB de cada combinación. Solo prueba los anchos menores que el de la imagen.

<p align="center">
  <img src="docs/img/07-editor-guardado.jpg" alt="Editor tras guardar" width="240">
  <img src="docs/img/08-format-lab.jpg" alt="Panel Format lab" width="240">
  <img src="docs/img/06-editor-info.jpg" alt="Panel Info: original frente a actual" width="240">
  <img src="docs/img/05-editor.jpg" alt="Editor con la foto rotada y recortada" width="240">
</p>

**Resultados del Format lab** (foto de cámara de 3472 × 4640 px, sin recortar; captura de arriba):

| Ancho                | JPEG 0.8 | JPEG 0.4 | WebP 0.6 |
| -------------------- | -------- | -------- | -------- |
| 1600 px (1600 × 2138) | 404 KB   | 146 KB   | 181 KB   |
| 800 px (800 × 1069)   | 114 KB   | 48 KB    | 51 KB    |
| 400 px (400 × 534)    | 32 KB    | 13 KB    | 17 KB    |

**Conclusiones**

1. **La resolución reduce más que la calidad.** Con JPEG 0.8, pasar de 1600 a 400 px baja de 404 KB a 32 KB: unas 12,6 veces menos. Cada vez que el ancho se reduce a la mitad, el peso cae entre 3,5 y 3,6 veces, cerca del ×4 esperado, porque el número de píxeles crece con el cuadrado del ancho. En cambio, bajar la calidad de 0.8 a 0.4 a 1600 px solo pasa de 404 KB a 146 KB (unas 2,8 veces menos). Por eso lo primero es redimensionar al tamaño en que se va a mostrar la imagen y después ajustar la calidad.
2. **El formato depende del contenido.** Para fotos conviene un formato con pérdida. WebP 0.6 pesa bastante menos que JPEG 0.8 (181 frente a 404 KB a 1600 px, un 55 % menos) y solo algo más que JPEG 0.4 (+24 % a 1600 px, +6 % a 800 px), con una calidad nominal mayor: da más calidad por byte. JPEG queda como opción por compatibilidad. Para imágenes de colores planos, como el *pixel art*, conviene PNG: es sin pérdida, comprime muy bien las zonas de un solo color y no mete artefactos en los bordes nítidos, mientras que JPEG emborrona esos bordes y puede llegar a pesar más.

### F3 · Audio

**Qué se ha hecho**

- **Grabadora** (`RecorderScreen`, `expo-audio`):
  - se **mantiene pulsado** para grabar y se suelta para guardar;
  - preset `HIGH_QUALITY` (AAC en `.m4a`) con `isMeteringEnabled`;
  - mientras graba muestra un contador, barras de nivel en directo y el nivel en dB;
  - guarda una **forma de onda** de 40 valores con la nota;
  - las grabaciones de menos de 1 s se descartan y se borra su archivo;
  - una segunda pulsación mientras se prepara no hace nada. Es la respuesta a "¿qué pasa si tocamos Grabar dos veces seguidas?";
  - sin permiso, el botón se desactiva y se explica el motivo.
- **Reproductor** (`AudioPlayerScreen`):
  - reproducir/pausa con `seekTo(0)` al terminar;
  - saltos de ±10 s;
  - velocidad 1× / 1,5× / 2× (`setPlaybackRate`);
  - forma de onda con el progreso;
  - panel **Info** con fecha, formato, tamaño, duración y la lista **"Otras notas"**;
  - borrar se hace desde el baúl (pulsación larga), no desde el reproductor.
- **Modo de audio:** `playsInSilentMode` y `allowsRecording`, que se desactiva al salir (en iOS, si se deja activo, el sonido sale por el auricular).

<p align="center">
  <img src="docs/img/09-grabadora.jpg" alt="Grabadora mientras graba" width="240">
  <img src="docs/img/10-nota-reproduciendo.jpg" alt="Nota de voz a 1,5×" width="240">
  <img src="docs/img/11-nota-info.jpg" alt="Panel Info con Otras notas" width="240">
</p>

### F4 · Vídeo

**Qué se ha hecho**

- **Reproductor con controles propios** (`VideoViewerScreen`, `expo-video`):
  - `nativeControls={false}`, play/pausa y ±10 s con `seekBy`;
  - barra de progreso, tiempo y duración, y el estado del reproductor;
  - eventos `playingChange`, `statusChange`, `timeUpdate` y `playToEnd`, este último para contar las veces visto;
  - panel **Info** con resolución, formato, tamaño, duración, origen (LOCAL, REMOTO o HLS) y veces visto.
- **Tres fuentes:** **local** (cámara y biblioteca), **MP4 remoto** y **HLS** (`.m3u8`), cada una con su insignia.
- **Añadir enlace** (`AddLinkScreen`): valida la URL, detecta si es HLS, la **comprueba** con una vista previa y solo deja guardarla si llega a `readyToPlay`. Los enlaces no se copian al dispositivo: solo se guarda la URL.
- **Errores:** si la fuente está rota o no hay conexión, aparece el mensaje y el botón **Retry** (reintentar, con `replaceAsync`).
- **Duración corregida:** la primera vez que se abre un vídeo y está listo (`readyToPlay`), se guarda su duración real si no coincide con la guardada (el contador de la cámara empieza antes que la grabación).

**Teoría aplicada**

- **Contenedor ≠ códec:** MP4 es el contenedor, con vídeo H.264 y audio AAC.
- **Descarga progresiva frente a HLS:** el MP4 remoto tiene una sola calidad; HLS se descarga por trozos y adapta la calidad a la red.
- **RTP/RTCP:** para tiempo real. Solo se trata a nivel conceptual.

<p align="center">
  <img src="docs/img/12-video-reproductor.jpg" alt="Reproductor de vídeo con controles propios" width="240">
  <img src="docs/img/13-enlace-sin-comprobar.jpg" alt="Añadir enlace sin comprobar" width="240">
  <img src="docs/img/14-enlace-ready.jpg" alt="Enlace comprobado en readyToPlay" width="240">
  <img src="docs/img/15-enlace-error.jpg" alt="Error de una fuente rota" width="240">
</p>

### F5 · Animaciones

**Qué se ha hecho**

1. **Menú del botón +** (`AddMediaFab`): `Animated.timing` de 250 ms con `Easing` distinto al abrir y al cerrar. Un único valor anima, mediante `interpolate`, el giro del + a ✕, la opacidad, la escala, la posición de cada acción y la capa oscura. Antes de empezar una animación se para la anterior, y también al desmontar.
2. **Latido al grabar** (`RecordingPulse`): `Animated.loop` con `sequence` que anima la escala y la opacidad del halo. Se detiene con `stop()` y `setValue(0)` cuando acaba la grabación o se sale de la pantalla.
3. **Vista previa del editor** (`EditorPreview`): cada vez que cambia la vista previa (una `uri` nueva), la imagen aparece con un fade y una escala de 0,96 a 1 en 300 ms (`Animated.timing` con `Easing.out(Easing.cubic)` y `useNativeDriver`). Un único valor anima, mediante `interpolate`, la opacidad y la escala. Si llega otra vista previa antes de acabar, se para la animación anterior con `stop()`. Al abrir el editor, el original sin cambios no se anima, porque el `Modal` ya entra deslizándose.

Las tres animaciones escriben en la consola cuando terminan. Para hacer cambios en directo, las duraciones están en constantes: `DURATION_MS`, `PULSE_DURATION_MS` y `PREVIEW_FADE_MS`.

<p align="center">
  <img src="docs/img/menu-fab.gif" alt="Menú + abriéndose y cerrándose" width="240">
  <img src="docs/img/grabadora-latido.gif" alt="Latido mientras se graba" width="240">
  <img src="docs/img/editor-fade.gif" alt="Fade y escala de la vista previa del editor" width="240">
</p>

### F6 · Calidad

#### Entornos

| Entorno                              | Uso                                    | Diferencias observadas                                              |
| ------------------------------------ | -------------------------------------- | ------------------------------------------------------------------- |
| Emulador Android (development build) | Desarrollo diario                      | Cámara y micrófono simulados                                        |
| Redmi Note 8 Pro (APK release)       | Pruebas finales en dispositivo y vídeo | Icono, _splash_ y textos de permiso propios; funciona sin ordenador |
| iPhone 14 Pro (Expo Go)              | Pruebas en iOS                         | Icono, _splash_ y textos de permiso **genéricos** de Expo Go        |

#### Pruebas

| Caso | Esperado | Emulador | Redmi | iPhone |
| -------------------------------------- | ------------------------------------------------------- | -------- | ----- | --------- |
| Elegir 3 fotos/vídeos de la biblioteca | Aparecen en el mes actual | ✅ | ✅ | Pendiente |
| Cancelar el selector | Aviso "Nothing selected" | ✅ | ✅ | Pendiente |
| Permiso de cámara denegado | Explicación y "Permitir"/"Abrir Ajustes" | ✅ | ✅ | Pendiente |
| Hacer una foto y grabar un vídeo | Se guardan en el baúl | ✅ | ✅ | Pendiente |
| Micrófono denegado en modo vídeo | Aviso y vídeo sin sonido | ✅ | ✅ | Pendiente |
| Rotar, recortar 4:5 y deshacer | Vista previa correcta; deshacer vuelve atrás | ✅ | ✅ | Pendiente |
| Redimensionar a más que el ancho | Botón desactivado | ✅ | ✅ | Pendiente |
| Guardar en JPEG, PNG y WebP | Imagen nueva con sus KB; el original sigue | ✅ | ✅ | Pendiente |
| Grabar menos de 1 s | "Demasiado corta" | ✅ | ✅ | Pendiente |
| Grabar una nota de voz | Latido, barras y nota con su forma de onda | ✅ | ✅ | Pendiente |
| Velocidad 1,5× y 2× | Cambia la velocidad | ✅ | ✅ | Pendiente |
| Vídeo local: ±10 s y final | Vuelve a empezar al pulsar Play | ✅ | ✅ | Pendiente |
| Añadir MP4 remoto y HLS | Se pueden guardar tras comprobarlos | ✅ | ✅ | Pendiente |
| Enlace roto | Error y "Save to chest" desactivado | ✅ | ✅ | Pendiente |
| Vídeo remoto sin conexión | Error y botón "Retry" | ✅ | ✅ | Pendiente |
| Editar una foto de otro mes y guardar | La copia aparece en su mes, junto a la original | ✅ | ✅ | Pendiente |
| Inicio desde cada pantalla | Vuelve al baúl; el editor pide confirmar si hay cambios | ✅ | ✅ | Pendiente |
| Pulsación larga y borrar | Se borran el recuerdo y su archivo | ✅ | ✅ | Pendiente |
| Cerrar y abrir la app | Los recuerdos siguen | ✅ | ✅ | Pendiente |

#### Permisos

| Permiso    | Para qué                                             |
| ---------- | ---------------------------------------------------- |
| Cámara     | Hacer fotos y grabar vídeos en la pantalla de cámara |
| Micrófono  | Sonido de los vídeos y notas de voz                  |
| Biblioteca | Elegir fotos y vídeos del dispositivo                |

#### Limitaciones conocidas

- **No funciona en web:** `expo-file-system` y la cámara no están disponibles allí.
- **Textos de permiso propios** solo para cámara y micrófono; faltan los de la biblioteca, y el del micrófono solo habla de los vídeos, no de las notas de voz.
- **Formatos de vídeo:** no se detecta el códec, no se avisa de WebM en iOS y los vídeos de iOS se quedan en `.mov`.
- **Barra de progreso solo visual:** no se puede arrastrar.
- **Archivos temporales:** las vistas previas del editor y los resultados del Format lab se quedan en la caché hasta que el sistema la limpia.
- **Redimensionar interpola:** el _pixel art_ se difumina.
- **Vídeos HLS sin miniatura** en el baúl.
- **Contador de veces visto** solo cuenta durante la sesión.
- **Sin pruebas automáticas.**

#### Fuentes y licencias

- **Big Buck Bunny** (MP4 de ejemplo): © Blender Foundation, CC BY 3.0, servido desde test-videos.co.uk: `https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4`
- **bipbop** (HLS de ejemplo): ejemplos de HTTP Live Streaming de Apple (developer.apple.com): `https://devstreaming-cdn.apple.com/videos/streaming/examples/bipbop_16x9/bipbop_16x9_variant.m3u8`
- **Enlace roto:** `example.com`, dominio reservado para documentación (RFC 2606): `https://example.com/this-video-does-not-exist.mp4`
- **Tipografías** Archivo Black, Archivo y Space Mono: SIL Open Font License 1.1. Las licencias están en `assets/fonts`.

---

## Extra

- **Estilo "Retro 70s" y marca Retra:** colores planos, bordes de tinta, sombras duras sin `boxShadow` (funcionan igual en Android) y ventanas con barra de título. Todo está centralizado en `theme` y `components/ui`.
- **Un color por tipo de recuerdo:** fotos en aqua, vídeos en teal y voz en naranja. La barra de cada celda muestra el día y la hora en el idioma del dispositivo ("mar. 8 · 18:30").
- **Manejo con una mano:** en todas las pantallas los controles van abajo, al alcance del pulgar (`ThumbDock`), con botones de al menos 48 px; Inicio vuelve siempre al baúl, Info abre la ficha encima de los controles y fotos y vídeos se muestran enteros y centrados, sin franjas.
- **Baúl por meses** con una cuadrícula de Fibonacci (bloques de hasta 5 recuerdos en 5 × 8, plantillas validadas en desarrollo).
- **Selección múltiple** con pulsación larga y borrado de varios recuerdos, archivos incluidos. Es el único sitio donde se borra.
- **Miniaturas de vídeo** generadas con `expo-video`.
- **Persistencia con migración:** los `gallery.json` antiguos se adaptan al formato nuevo.
- **Arquitectura por capas:** rutas, pantallas, hooks, Context, servicios y utilidades, en TypeScript.

<p align="center">
  <img src="docs/img/17-antes.png" alt="Celdas del baúl con colores por tipo y etiqueta de mes" width="240">
  <img src="docs/img/18-despues.png" alt="Celdas del baúl con colores por tipo y etiqueta de mes" width="240">
  <img src="docs/img/16-estilo-baul.jpg" alt="Celdas del baúl con colores por tipo y etiqueta de mes" width="240">
</p>
