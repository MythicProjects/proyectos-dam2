# Teoría vs implementación · Retra

Este documento compara el código de ejemplo de la teoría de la UT3 · RA3 (las demos de la presentación de clase «UT3 · RA3 Multimedia con React Native y Expo») con el código final de Retra (React Native + Expo SDK 58, TypeScript). En cada tema se ve primero el ejemplo de la teoría, tal cual aparece en la diapositiva, y después el fragmento equivalente de mi app, recortado con `// …` donde hay código que no aporta a la comparación. Debajo, una tabla resume las diferencias y su motivo. Los puntos marcados con ⚠️ no están implementados o lo están solo en parte.

> Diferencia general: la teoría usa JavaScript (`create-expo-app --template blank`). Mi app usa TypeScript, Expo Router (`src/app/`) y separa el código en `screens/`, `hooks/`, `services/` y `utils/`. Por eso las funciones de la teoría están repartidas en varios archivos en mi versión.

## Índice

1. [Entornos de desarrollo](#1-entornos-de-desarrollo)
2. [Imágenes: formatos, galería, cámara y permisos](#2-imágenes-formatos-galería-cámara-y-permisos)
3. [Procesado y conversión de imágenes](#3-procesado-y-conversión-de-imágenes)
4. [Almacenamiento de archivos (caché vs permanente)](#4-almacenamiento-de-archivos-caché-vs-permanente)
5. [Audio: grabar y reproducir](#5-audio-grabar-y-reproducir)
6. [Vídeo: formatos, fuentes y reproductor](#6-vídeo-formatos-fuentes-y-reproductor)
7. [Animaciones](#7-animaciones)
8. [Errores y pruebas](#8-errores-y-pruebas)
9. [Resumen de diferencias](#resumen-de-diferencias)

---

## 1. Entornos de desarrollo

### Crear el proyecto (diapositiva 5)

**Teoría**

```bash
npx create-expo-app@latest estudi-multimedia --template blank
npx expo install expo-image-picker \
  expo-image-manipulator expo-file-system \
  expo-audio expo-asset expo-video
npx expo start
```

**Mi versión final** · `package.json`

```json
"expo": "~58.1.1",
"expo-audio": "~58.0.12",
"expo-camera": "~58.0.14",
"expo-dev-client": "~58.0.22",
"expo-file-system": "~58.0.16",
"expo-image-manipulator": "~58.0.16",
"expo-image-picker": "~58.0.10",
"expo-video": "~58.0.14",
"typescript": "~6.0.3"
```

```json
"scripts": {
  "start": "expo start",
  "android": "expo run:android",
  "ios": "expo run:ios"
}
```

**Qué cambia**
- Añado `expo-camera` (cámara propia) y `expo-dev-client` (development build).
- Los scripts `expo run:android` / `expo run:ios` compilan el código nativo: ya no dependo solo de Expo Go.
- Uso `pnpm` (`pnpm-lock.yaml`) y TypeScript.

### Textos de permiso en `app.json` (diapositiva 10)

**Teoría:** "En una development build, los textos de permiso van a `app.json` (plugin `expo-image-picker`)".

**Mi versión final** · `app.json`

```json
"plugins": [
  "expo-audio",
  "expo-video",
  [
    "expo-camera",
    {
      "cameraPermission": "Retra usa la cámara para hacer fotos y vídeos de tus recuerdos.",
      "microphonePermission": "Retra usa el micrófono para grabar el sonido de tus vídeos.",
      "recordAudioAndroid": true
    }
  ]
]
```

**Qué cambia**
- Los textos propios están en el plugin de `expo-camera`, porque la cámara la hago con `expo-camera`.
- ⚠️ No está el plugin `expo-image-picker`: la galería no tiene texto propio.
- ⚠️ `expo-audio` no tiene texto propio: el único texto de micrófono habla de vídeos, no de notas de voz.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| Expo Go | Para clase y microejercicios. | Se usó al principio: el comentario de `thumbnailSourceUri()` en `src/hooks/useVideoThumbnail.ts` habla de la carpeta de Expo Go en Android. | Igual en la fase inicial. Después pasé a development build. |
| Development build | Para textos de permiso propios y segundo plano. | `expo-dev-client`, scripts `expo run:*` y carpeta `android/` generada. | Igual. Lo necesito por `expo-camera` con textos propios. |
| Textos de permiso | En `app.json`, plugin `expo-image-picker`. | Plugin `expo-camera` con `cameraPermission` y `microphonePermission`. | ⚠️ En parte. Faltan los textos de galería y de notas de voz. |
| Segundo plano | Requiere development build. | `app.json` declara `FOREGROUND_SERVICE` y `FOREGROUND_SERVICE_MEDIA_PLAYBACK`. | ⚠️ Solo declarado. Ningún reproductor lo activa. |
| Dispositivo físico | Recomendado para cámara y micrófono. | `app.json` limita a `ios` y `android`. `CameraView` avisa con `onMountError`. | Igual. Probado en emulador Android, Redmi Note 8 Pro (APK release) e iPhone 14 Pro (Expo Go); están en la tabla de entornos del README. |

**Conclusión.** Empecé en Expo Go y pasé a development build porque uso `expo-camera` con textos propios. Faltan los textos de galería y de notas de voz.

---

## 2. Imágenes: formatos, galería, cámara y permisos

### Elegir de la galería (Demo 1a, diapositiva 11)

**Teoría**

```js
async function triarDeGaleria() {
  const permis = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permis.granted) {
    Alert.alert('Permís denegat', 'Sense accés a la galeria.');
    return;
  }
  const resultat = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 1,
  });
  if (!resultat.canceled) {
    setImatge(resultat.assets[0]);   // { uri, width, height, mimeType }
  }
}
```

**Mi versión final** · `src/hooks/useImagePicker.ts`

```ts
function handleResult(result: ImagePicker.ImagePickerResult) {
	if (result.canceled) {
		setMessage("Nothing selected");
		return;
	}
	if (result.assets.length > 0) {
		onItems(result.assets.map(fromPickedAsset));
		setMessage(null);
	}
}

async function pickFromLibrary() {
	try {
		const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (!permission.granted) {
			setMessage("Library permission denied. Enable it in Settings.");
			Alert.alert("Permission denied", "You do not have access to the library");
			return;
		}
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ["images", "videos"],
			allowsMultipleSelection: true,
			selectionLimit: 3,
			quality: 1,
		});
		handleResult(result);
	} catch (error) {
		const errorMessage = toErrorMessage(error);
		setMessage(`Library error: ${errorMessage}`);
		Alert.alert("Library error", errorMessage);
	}
}
```

**Qué cambia**
- Acepto imágenes **y vídeos**, hasta 3 a la vez (es la ampliación del microejercicio 1).
- Distingo los tres casos: cancelado (`"Nothing selected"`), permiso denegado y error (`catch`).
- El mensaje se queda en pantalla con `setMessage`, no solo en un `Alert`, como pide el microejercicio 1.
- No guardo el asset tal cual: `fromPickedAsset()` lo convierte a mi tipo `MediaItem` y `onItems` lo copia a almacenamiento permanente (tema 4).

### Hacer una foto (Demo 1b, diapositiva 12)

**Teoría**

```js
async function ferFoto() {
  const permis = await ImagePicker.requestCameraPermissionsAsync();
  if (!permis.granted) { Alert.alert('Activa la càmera'); return; }
  try {
    const resultat = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!resultat.canceled) setImatge(resultat.assets[0]);
  } catch (error) {
    Alert.alert('Error de càmera', error.message);
  }
}
```

**Mi versión final** · `src/screens/CameraScreen.tsx`

```tsx
const [cameraPermission, requestCameraPermission] = useCameraPermissions();
// …
async function takePicture() {
	const camera = cameraRef.current;
	if (!camera || saving) return;
	setSaving(true);
	setError(null);
	try {
		const photo = await camera.takePictureAsync({ quality: 0.8 });
		keep(
			toImageItem({
				uri: photo.uri,
				width: photo.width,
				height: photo.height,
				mimeType: photo.format === "png" ? "image/png" : "image/jpeg",
				fileSize: getFileBytes(photo.uri),
			}),
		);
	} catch (e) {
		setError(`Photo failed: ${getErrorMessage(e)}`);
	} finally {
		setSaving(false);
	}
}
```

```tsx
if (!cameraPermission.granted) {
	return (
		// …
		{cameraPermission.canAskAgain ? (
			<Button label="Permitir" variant="accent" onPress={requestCameraPermission} />
		) : (
			<Button label="Abrir Ajustes" variant="accent" onPress={() => Linking.openSettings()} />
		)}
	);
}
```

<p align="center">
  <img src="img/03-camara-video.jpg" alt="Cámara en modo vídeo grabando" width="220">
</p>

**Qué cambia**
- No uso `launchCameraAsync()` (cámara del sistema), sino `CameraView` de `expo-camera`: pantalla propia con rejilla, flash, cambio de cámara y modo vídeo.
- El permiso va con el hook `useCameraPermissions()` en vez de `requestCameraPermissionsAsync()`.
- La calidad `0.8` es la misma que en la teoría.
- Si el permiso está denegado para siempre (`canAskAgain` es `false`), llevo a Ajustes con `Linking.openSettings()`.
- El botón se desactiva mientras guarda (`saving`), así no se hacen dos fotos a la vez.

### Ficha de la imagen (microejercicio 1)

**Teoría:** mostrar ancho, alto, tipo y megapíxeles: `<Text>{imatge.width} × {imatge.height} px · {imatge.mimeType}</Text>`.

**Mi versión final** · `src/components/editor/InfoPanel.tsx`

```tsx
<Row label="" original="Original" current="Current" />
<Row
	label="Resolution"
	original={`${original.width} × ${original.height}`}
	current={`${preview.width} × ${preview.height}`}
/>
<Row
	label="Megapixels"
	original={`${toMegapixels(original.width, original.height)} MP`}
	current={`${toMegapixels(preview.width, preview.height)} MP`}
/>
<Row label="Type" original={originalType ?? "unknown"} current={/* … */} />
<Row label="Size" original={formatKB(original.sizeKB)} current={formatKB(preview.sizeKB)} />
```

<p align="center">
  <img src="img/06-editor-info.jpg" alt="Panel Info: original frente a actual" width="220">
</p>

**Qué cambia**
- La ficha compara el original con la versión editada, y añade el tamaño en KB.
- Así se ven por separado resolución, calidad y tamaño, que es lo que pide la diapositiva 8.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| PNG / JPEG / WebP | PNG sin pérdida, JPEG con pérdida, WebP más ligero. | `ImageFormat` en `src/types/media.ts`. `FormatPanel` oculta la calidad en PNG. | Igual. |
| Resolución, calidad, tamaño | Tres cosas distintas. | `InfoPanel` y `FormatLabPanel` las muestran por separado. | Igual. |
| Galería | `launchImageLibraryAsync({ mediaTypes: ['images'] })`. | `pickFromLibrary()` con imágenes y vídeos, hasta 3. | Mejora: el baúl guarda fotos y vídeos. |
| Cámara | `launchCameraAsync()`. | `CameraView` y `takePictureAsync()` de `expo-camera`. | Diferente por diseño: pantalla propia con fotos y vídeos. |
| Cancelado / denegado / error | Distinguirlos. | `handleResult()` + permiso + `catch`. | Igual. |
| Permiso denegado | Explicar sin bloquear. | Banner en la galería. Pantalla con "Permitir" o "Abrir Ajustes" en la cámara. | Mejora en la cámara. ⚠️ La galería no ofrece ir a Ajustes. |

**Conclusión.** La galería es casi el ejemplo de la teoría, ampliado a vídeos y selección múltiple. La cámara es la gran diferencia: uso `expo-camera` para tener una pantalla propia.

---

## 3. Procesado y conversión de imágenes

### Redimensionar y convertir (Demo 2a, diapositiva 16)

**Teoría**

```js
function midaEnKB(uri) {
  const fitxer = new File(uri);
  return fitxer.exists ? Math.round(fitxer.size / 1024) : null;
}
async function processar(format) {
  try {
    const context = ImageManipulator.manipulate(original.uri);
    context.resize({ width: 800 });
    const imatge = await context.renderAsync();
    const desada = await imatge.saveAsync({ format, compress: 0.6 });
    setResultat({ ...desada, kb: midaEnKB(desada.uri), format });
  } catch (error) { Alert.alert('No s\'ha pogut processar', error.message); }
}
```

**Mi versión final** · `src/utils/file.ts` y `src/hooks/useImageProcessor.ts`

```ts
export function getFileBytes(uri: string): number | null {
	try {
		const file = new File(uri);
		return file.exists ? file.size : null;
	} catch {
		return null;
	}
}

export function getFileSized(uri: string): number | null {
	const bytes = getFileBytes(uri);
	return bytes == null ? null : Math.round(bytes / 1024);
}
```

```ts
export async function renderAndSave(
	image: Pick<ImageItem, "uri">,
	{ transform, format, compress = 1, label }: ProcessOptions,
): Promise<ProcessedImage> {
	const context = ImageManipulator.manipulate(image.uri);
	transform(context);
	const rendered = await context.renderAsync();
	const saved = await rendered.saveAsync({ format: SAVE_FORMAT[format], compress });
	return {
		id: nextId(),
		uri: saved.uri,
		width: saved.width,
		height: saved.height,
		format,
		compress,
		sizeKB: getFileSized(saved.uri),
		label,
	};
}
```

**Qué cambia**
- Misma cadena: `manipulate()` → transformación → `renderAsync()` → `saveAsync()`.
- La transformación no está fija (`resize({ width: 800 })`): es una función `transform` que recibe el contexto. Así la misma función sirve para el editor y para el laboratorio.
- El `try/catch` no está aquí, sino en quien la llama (`save()`, `renderLatest()`, `runFormatLab()`), que es quien sabe qué mensaje mostrar.
- `midaEnKB()` se convierte en `getFileBytes()` + `getFileSized()`, con `try/catch` por si la uri no es válida.

### Recorte cuadrado centrado (Demo 2b, diapositiva 17)

**Teoría**

```js
async function retallarQuadrat() {
  const costat = Math.min(original.width, original.height);
  const context = ImageManipulator.manipulate(original.uri);
  context.crop({
    originX: (original.width - costat) / 2,
    originY: (original.height - costat) / 2,
    width: costat,
    height: costat,
  });
  const imatge = await context.renderAsync();
  const desada = await imatge.saveAsync({ format: SaveFormat.PNG });
  setResultat(desada);
}
```

**Mi versión final** · `src/utils/editPipeline.ts`

```ts
export function getCropRect(size: Size, ratio: AspectRatio): CropRect {
	const target = ratio.w / ratio.h;
	let width = size.width;
	let height = Math.floor(width / target);
	if (height > size.height) {
		height = size.height;
		width = Math.floor(height * target);
	}
	width = Math.max(1, Math.min(width, size.width));
	height = Math.max(1, Math.min(height, size.height));

	return {
		originX: Math.floor((size.width - width) / 2),
		originY: Math.floor((size.height - height) / 2),
		width,
		height,
	};
}
```

**Qué cambia**
- La teoría solo recorta cuadrados. Yo recorto con cualquier proporción: 1:1, 4:5, 3:4, 2:3, 16:9 y 9:16 (`CropPanel`).
- Uso `Math.floor` para que el origen sea un píxel entero, y `Math.min` / `Math.max` para no salirme nunca de la imagen. Es la respuesta a la pregunta de la diapositiva: "¿qué pasa si `originX + width` supera el ancho?".
- El recorte se calcula sobre el tamaño **actual**, después de las ediciones anteriores, no sobre el original.

### Cadena de ediciones (ampliación del microejercicio 2)

**Teoría:** un botón para rotar 90° y otro para voltear, desactivados mientras se procesa.

**Mi versión final** · `src/utils/editPipeline.ts`

```ts
export function applyOperations(context, original, ops) {
	let size: Size = { width: original.width, height: original.height };
	for (const op of ops) {
		switch (op.type) {
			case "resize":
				context.resize({ width: op.width, height: scaledHeight(size, op.width) });
				break;
			case "crop":
				context.crop(getCropRect(size, op.ratio));
				break;
			case "rotate":
				context.rotate(op.degrees);
				break;
			case "flip":
				context.flip(op.axis);
				break;
		}
		size = sizeAfterOperation(size, op);
	}
	return context;
}
```

<p align="center">
  <img src="img/05-editor.jpg" alt="Editor con la foto rotada y recortada" width="220">
  <img src="img/07-editor-guardado.jpg" alt="Editor tras guardar" width="220">
</p>

**Qué cambia**
- No proceso cada botón por separado: guardo una lista de operaciones (`EditOperation[]`) y la vuelvo a aplicar entera sobre el original.
- Eso me da deshacer (`undo()`) y revertir (`revert()`) en `useImageEditor`, y el original nunca se modifica.
- Los botones del editor llevan `disabled={busy}` mientras se procesa, como pide la ampliación.
- `apply()` rechaza ampliar una imagen (`op.width >= width`).

### Laboratorio de formatos (microejercicio 2)

**Teoría:** 1600, 800 y 400 px, cada uno en JPEG 0.8, JPEG 0.4 y WebP 0.6. Lista con formato, resolución y KB.

**Mi versión final** · `src/hooks/useImageProcessor.ts`

```ts
export const LAB_WIDTHS = [1600, 800, 400];
const LAB_ENCODINGS = [
	{ format: "jpeg", compress: 0.8 },
	{ format: "jpeg", compress: 0.4 },
	{ format: "webp", compress: 0.6 },
];
// …
const widths = LAB_WIDTHS.filter((width) => width < sourceWidth);
for (const width of widths) {
	for (const { format, compress } of LAB_ENCODINGS) {
		const result = await renderAndSave(source, {
			transform: (context) => {
				transform?.(context);
				context.resize({ width });
			},
			format,
			compress,
			label: `${width} px · ${format.toUpperCase()} ${compress}`,
		});
		setResults((previous) => [...previous, result]);
	}
}
```

<p align="center">
  <img src="img/08-format-lab.jpg" alt="Panel Format lab" width="220">
</p>

**Qué cambia**
- Mismas medidas y codificaciones que la teoría.
- Salto los anchos mayores que la imagen, para no ampliar.
- Aplico antes las ediciones hechas (`transform?.(context)`), así el laboratorio trabaja sobre la imagen editada.
- Cada resultado se añade a la tabla en cuanto termina, sin esperar a los nueve.
- El README tiene la tabla de resultados (foto de 3472 × 4640 px) y las dos conclusiones que pide el microejercicio.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| API | `manipulate` → `renderAsync` → `saveAsync`. | `renderAndSave()`. | Igual. |
| `manipulateAsync` | Obsoleta, no usarla. | No aparece en el código. | Igual. |
| Tamaño en KB | `new File(uri).size`. | `getFileBytes()` / `getFileSized()`. | Igual, con `try/catch`. |
| Recorte | Cuadrado centrado. | `getCropRect()` con 6 proporciones y límites. | Mejora. |
| Rotar / voltear | Ampliación del microejercicio. | `rotate(90)`, `flip("horizontal" / "vertical")`. | Igual. |
| Edición | Un proceso por botón. | Lista de operaciones con deshacer y revertir. | Mejora: edición no destructiva. |
| Laboratorio | 3 anchos × 3 codificaciones. | `runFormatLab()` + `FormatLabPanel`. | Igual. Tabla y conclusiones en el README. |

**Conclusión.** La cadena de `expo-image-manipulator` es la misma que en la teoría. Lo que cambia es la organización: una única función `renderAndSave()` y una lista de operaciones que permite deshacer.

---

## 4. Almacenamiento de archivos (caché vs permanente)

**Teoría** (diapositiva 9): la uri del picker está en caché y se puede vaciar. Para conservarla, hay que copiarla con `expo-file-system`. Guardar la uri en AsyncStorage no guarda la imagen. No hay demo con código.

**Mi versión final** · `src/services/mediaStorage.ts`

```ts
const MEDIA_DIR = new Directory(Paths.document, "media");
const GALLERY_FILE = new File(Paths.document, "gallery.json");

export function persistMedia(item: MediaItem): MediaItem {
	if (!hasLocalFile(item)) return item;
	ensureMediaDir();
	const extension = EXTENSIONS[item.mimeType ?? ""] ?? defaultExtension(item.type);
	const destination = new File(MEDIA_DIR, `${item.id}.${extension}`);
	// The picker and the camera write to cache, which the system may clear: keep our own copy.
	new File(item.uri).copy(destination);
	return { ...item, uri: destination.uri };
}
```

```ts
export async function loadGallery(): Promise<MediaItem[]> {
	if (!GALLERY_FILE.exists) return [];
	try {
		const parsed: unknown = JSON.parse(await GALLERY_FILE.text());
		if (!Array.isArray(parsed)) return [];
		return (parsed as StoredItem[])
			.map(migrate)
			.filter((item) => !hasLocalFile(item) || new File(item.uri).exists);
	} catch {
		return [];
	}
}

export async function saveGallery(items: MediaItem[]) {
	GALLERY_FILE.write(JSON.stringify(items));
}
```

**Qué cambia**
- Hago lo que dice la teoría: copio cada archivo de caché a `Paths.document/media/`.
- La lista de recuerdos no va en AsyncStorage, sino en un archivo `gallery.json` escrito con `File` de `expo-file-system`. Así no añado otra dependencia.
- Al cargar, descarto las entradas cuyo archivo ya no existe.
- Los vídeos remotos no se copian (`hasLocalFile()` devuelve `false`): solo se guarda el enlace.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| Caché | Se puede vaciar. | Comentario y lógica en `persistMedia()`. | Igual. |
| Copiar | Con `expo-file-system`. | `new File(item.uri).copy(destination)` a `Paths.document/media`. | Igual. Un único punto de copia para todos los tipos. |
| Lista de recuerdos | AsyncStorage solo guarda la uri. | `gallery.json` con `saveGallery()` / `loadGallery()`. | Diferente: uso `File` en lugar de AsyncStorage, sin dependencia extra. |
| Archivos que faltan | — | `loadGallery()` los descarta. `migrate()` adapta índices antiguos. | Mejora. |
| Limpieza | — | `deleteMediaFile()` al borrar. `stopAndSave()` borra grabaciones descartadas. | Mejora. ⚠️ Las vistas previas del editor y los resultados del laboratorio se quedan en caché. |

**Conclusión.** Sigo la regla de la teoría: todo lo que llega de caché se copia a `Paths.document`. La lista de recuerdos la guardo en un JSON propio en lugar de AsyncStorage.

---

## 5. Audio: grabar y reproducir

### Grabar una nota de voz (Demo 3a, diapositiva 21)

**Teoría**

```js
const gravadora = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
const estatGravadora = useAudioRecorderState(gravadora);
useEffect(() => { (async () => {
  const permis = await requestRecordingPermissionsAsync();
  if (!permis.granted) return Alert.alert('Sense micròfon no es pot gravar');
  await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
})(); }, []);
async function iniciar() {
  try { await gravadora.prepareToRecordAsync(); gravadora.record(); }
  catch (error) { Alert.alert('No es pot gravar', error.message); }
}
async function aturar() { await gravadora.stop(); setUriGravacio(gravadora.uri); }
```

**Mi versión final** · `src/screens/RecorderScreen.tsx`

```tsx
const RECORDING_OPTIONS = { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true };
// …
const recorder = useAudioRecorder(RECORDING_OPTIONS);
const recorderState = useAudioRecorderState(recorder, STATUS_INTERVAL_MS);

useEffect(() => {
	let active = true;
	requestRecordingPermissionsAsync()
		.then((response) => active && setPermission(response))
		.catch((e) => active && setError(getErrorMessage(e)));
	setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true }).catch(() => {});

	return () => {
		active = false;
		leaving.current = true;
		try {
			if (recorder.getStatus().isRecording) recorder.stop().catch(() => {});
		} catch {}
		setAudioModeAsync({ allowsRecording: false }).catch(() => {});
	};
}, [recorder]);
```

```tsx
async function startRecording() {
	holding.current = true;
	if (!permission?.granted || preparing.current || recorder.getStatus().isRecording || saving) return;
	preparing.current = true;
	// …
	try {
		await recorder.prepareToRecordAsync();
		if (!holding.current) {
			setMessage("Demasiado corta");
			return;
		}
		recorder.record();
	} catch (e) {
		setError(`No se pudo grabar: ${getErrorMessage(e)}`);
	} finally {
		preparing.current = false;
	}
}

async function stopAndSave() {
	holding.current = false;
	if (!recorder.getStatus().isRecording) return;
	const recordedMs = recorder.getStatus().durationMillis;
	setSaving(true);
	try {
		await recorder.stop();
		const uri = recorder.uri;
		if (!uri) throw new Error("El grabador no ha devuelto ningún archivo.");
		if (recordedMs < MIN_DURATION_MS || leaving.current) {
			new File(uri).delete();
			// …
			return;
		}
		const item = toAudioItem({ uri, durationSec: recordedMs / 1000, waveform: downsample(samples.current, WAVEFORM_POINTS), fileSize: getFileBytes(uri) });
		const [saved] = library.addItems([item]);
		// …
	} catch (e) {
		if (!leaving.current) setError(`No se pudo guardar: ${getErrorMessage(e)}`);
	} finally {
		if (!leaving.current) setSaving(false);
	}
}
```

```tsx
<Pressable onPressIn={startRecording} onPressOut={stopAndSave} disabled={!granted || saving}>
```

<p align="center">
  <img src="img/09-grabadora.jpg" alt="Grabadora mientras graba" width="220">
</p>

**Qué cambia**
- Mismo preset `HIGH_QUALITY`, pero con `isMeteringEnabled: true` para medir el nivel en dB y dibujar la forma de onda.
- Las opciones están fuera del componente: si cambiaran en cada render, el hook crearía otra grabadora.
- El permiso denegado no es un `Alert`: se guarda en estado, se explica en pantalla y el botón queda desactivado.
- La limpieza del `useEffect` para la grabación si salgo de la pantalla y vuelve a poner `allowsRecording: false` (en iOS, mientras está activo, el sonido sale por el auricular).
- Grabo **manteniendo pulsado** (`onPressIn` / `onPressOut`) en lugar de dos botones, como una nota de voz.
- `preparing` evita grabar dos veces si se pulsa rápido. Es la respuesta a "¿qué pasa si tocamos Grabar dos veces seguidas?".
- Menos de 1 s se descarta y se borra el archivo de caché.
- Después de `stop()` no guardo solo la uri: copio el archivo con `addItems()` (tema 4).

### Reproducir y seguir el estado (Demo 3b, diapositiva 22)

**Teoría**

```js
const reproductor = useAudioPlayer(uriGravacio);
const estat = useAudioPlayerStatus(reproductor);
function reproduir() {
  if (estat.didJustFinish || estat.currentTime >= estat.duration) {
    reproductor.seekTo(0);
  }
  reproductor.play();
}
<Text>{estat.currentTime.toFixed(1)} / {estat.duration.toFixed(1)} s</Text>
```

**Mi versión final** · `src/screens/AudioPlayerScreen.tsx`

```tsx
const player = useAudioPlayer(note?.uri ?? null);
const status = useAudioPlayerStatus(player);
// …
async function togglePlayback() {
	if (status.playing) {
		player.pause();
		return;
	}
	try {
		setError(null);
		const atEnd = status.duration > 0 && status.currentTime >= status.duration;
		if (status.didJustFinish || atEnd) await player.seekTo(0);
		player.play();
	} catch (e) {
		setError(`No se pudo reproducir: ${getErrorMessage(e)}`);
	}
}

function changeRate(next: number) {
	player.setPlaybackRate(next);
	setRate(next);
}
```

```tsx
<AppText variant="caption" tone="secondary" style={styles.time}>
	{formatDuration(status.currentTime)} / {formatDuration(totalSec)}
</AppText>
```

<p align="center">
  <img src="img/10-nota-reproduciendo.jpg" alt="Nota de voz a 1,5×" width="220">
  <img src="img/11-nota-info.jpg" alt="Panel Info con Otras notas" width="220">
</p>

**Qué cambia**
- Misma lógica de `seekTo(0)`, pero compruebo `duration > 0`: sin eso, antes de cargar (`0 >= 0`) también saltaría al inicio.
- Espero el `seekTo(0)` con `await` y lo protejo con `try/catch`.
- Un solo botón hace reproducir y pausa.
- El tiempo se muestra como `m:ss` con `formatDuration()` en lugar de segundos con decimales.
- Velocidad 1×, 1,5× y 2× con `setPlaybackRate`, y borrado de notas: es la ampliación del microejercicio 3. Borrar se hace solo desde el baúl (pulsación larga y Delete), igual que con fotos y vídeos; el reproductor no tiene botón Borrar.
- Antes de reproducir llamo a `setAudioModeAsync({ playsInSilentMode: true })` para que suene con el móvil en silencio.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| Permiso | `requestRecordingPermissionsAsync()` + `Alert`. | Estado `permission`, texto en pantalla y "Permitir" / "Abrir Ajustes". | Mejora: no bloquea y explica qué hacer. |
| Modo de audio | `{ playsInSilentMode, allowsRecording }`. | Igual al entrar; `allowsRecording: false` al salir. | Mejora por el auricular de iOS. |
| Preset | `HIGH_QUALITY`. | `HIGH_QUALITY` + `isMeteringEnabled`. | Mejora: forma de onda. |
| AAC .m4a, 44 100 Hz | Lo configura el preset. | `AUDIO_MIME_TYPE = "audio/m4a"`, extensión `.m4a`. | Igual. La frecuencia la pone el preset; no la muestro. |
| Estados | Inactivo → preparado → grabando → parado. | `prepareToRecordAsync()`, `record()`, `stop()`, `recorder.uri`. | Igual en el flujo. ⚠️ En pantalla solo se ven "Listo" y "Grabando". |
| Interacción | Botones iniciar / parar. | Mantener pulsado. Mínimo 1 s. | Diferente por diseño. |
| Volver al inicio | `seekTo(0)`. | `await player.seekTo(0)` con `duration > 0`. | Igual, más robusto. |
| Velocidad y borrar | Ampliación. | `changeRate()` en el reproductor; borrar con `confirmDelete()` del baúl. | Igual en la función. Borrar está en un solo sitio, el baúl, para que no haya botones peligrosos junto a los controles de reproducción. |
| Lista de notas | Cada elemento con Reproducir / Pausa. | Lista "Otras notas" dentro del panel Info, que abre cada nota con `router.replace`. | ⚠️ Diferente: la lista navega a la nota, no reproduce en la misma fila. |

**Conclusión.** Las llamadas de `expo-audio` son las mismas que en la teoría. Las diferencias son de uso: mantener pulsado para grabar, forma de onda y permiso explicado en pantalla en lugar de un `Alert`.

---

## 6. Vídeo: formatos, fuentes y reproductor

### Reproductor con eventos (Demo 4, diapositiva 27)

**Teoría**

```js
const player = useVideoPlayer(require('./assets/video.mp4'), (p) => {
  p.timeUpdateEventInterval = 0.5;
});
const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
const { status, error } = useEvent(player, 'statusChange', { status: player.status });
useEventListener(player, 'timeUpdate', (e) => setTemps(e.currentTime));
useEventListener(player, 'playToEnd', () => setFinals((n) => n + 1));
await player.replaceAsync('https://…/master.m3u8');
<VideoView player={player} nativeControls contentFit="contain"
  style={{ width: '100%', aspectRatio: 16 / 9 }} />
{status === 'error' && <Text>Error: {error?.message}</Text>}
```

**Mi versión final** · `src/screens/VideoViewerScreen.tsx`

```tsx
const player = useVideoPlayer(video?.uri ?? null, (p) => {
	p.timeUpdateEventInterval = 0.5;
});

const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
const { status, error } = useEvent(player, "statusChange", { status: player.status });

useEventListener(player, "timeUpdate", (event) => setCurrentTime(event.currentTime));
useEventListener(player, "playToEnd", () => setTimesWatched((count) => count + 1));
useEventListener(player, "statusChange", (event) => {
	if (event.status !== "readyToPlay") return;
	setDuration(player.duration);
	// Corrige una sola vez la duración guardada de los vídeos de la cámara
	// …
});
```

```tsx
<VideoView
	player={player}
	style={[styles.video, { aspectRatio }]}
	nativeControls={false}
	contentFit="contain"
/>
```

**Qué cambia**
- Los mismos hooks y eventos que la teoría.
- La fuente no es un `require()` fijo, sino la uri del recuerdo (local, remoto o HLS).
- `nativeControls={false}`: los controles son propios (microejercicio 4).
- El `aspectRatio` sale del ancho y alto del vídeo; si no se conocen, uso 16:9.
- Un segundo listener de `statusChange` corrige la duración de los vídeos de la cámara, porque el contador empieza antes que la grabación real.

### Controles propios y fuente rota (microejercicio 4)

**Teoría:** Reproducir / Pausa, −10 s y +10 s con `seekBy`, tiempo / duración, estado, y con la fuente rota un mensaje y un botón Reintentar.

**Mi versión final** · `src/screens/VideoViewerScreen.tsx`

```tsx
function togglePlay() {
	if (isPlaying) {
		player.pause();
		return;
	}
	if (player.duration > 0 && player.currentTime >= player.duration - END_TOLERANCE_SEC) {
		player.currentTime = 0;
	}
	player.play();
}

function retry() {
	if (!video) return;
	player.replaceAsync(video.uri).catch(() => {});
}
```

```tsx
{status === "error" ? (
	<Surface padding="md" radius="lg" style={styles.errorBox}>
		<AppText tone="danger">{error?.message ?? "The video could not be loaded."}</AppText>
		<Button label="Retry" variant="accent" onPress={retry} />
	</Surface>
) : (
	// …
	<Button label={`−${SEEK_SECONDS} s`} disabled={!ready} onPress={() => player.seekBy(-SEEK_SECONDS)} />
	<Button label={isPlaying ? "Pause" : "Play"} variant="accent" disabled={!ready} onPress={togglePlay} />
	<Button label={`+${SEEK_SECONDS} s`} disabled={!ready} onPress={() => player.seekBy(SEEK_SECONDS)} />
)}
```

<p align="center">
  <img src="img/12-video-reproductor.jpg" alt="Reproductor de vídeo con controles propios" width="220">
</p>

**Qué cambia**
- Todo lo pedido está: `seekBy(±10)`, tiempo / duración, "Status: …", mensaje de error y "Retry".
- Reintentar usa `replaceAsync()` con la misma uri, que limpia el error.
- Al final del vídeo vuelvo a 0 con `player.currentTime = 0` (margen de 0,5 s), igual que el `seekTo(0)` del audio.
- Los botones se desactivan si el vídeo no está `readyToPlay`.
- ⚠️ La barra de progreso es solo visual: no se puede arrastrar.

### Cambiar de fuente: remoto y HLS (`replaceAsync`)

**Teoría:** `await player.replaceAsync('https://…/master.m3u8');`

**Mi versión final** · `src/screens/AddLinkScreen.tsx` y `src/utils/media.ts`

```tsx
const player = useVideoPlayer(null, (p) => {
	p.muted = true;
});

function checkLink() {
	if (!isValid) return;
	setCheckedUrl(url);
	setStatus("loading");
	setErrorMessage(null);
	player.replaceAsync(url).catch((e) => {
		setStatus("error");
		setErrorMessage(e instanceof Error ? e.message : "Could not load the link");
	});
}

const canSave = isValid && checkedUrl === url && status === "readyToPlay";
```

```ts
export function isHlsUrl(url: string): boolean {
	const path = url.split(/[?#]/)[0];
	return path.toLowerCase().endsWith(".m3u8");
}
```

<p align="center">
  <img src="img/13-enlace-sin-comprobar.jpg" alt="Añadir enlace sin comprobar" width="220">
  <img src="img/14-enlace-ready.jpg" alt="Enlace comprobado en readyToPlay" width="220">
  <img src="img/15-enlace-error.jpg" alt="Error de una fuente rota" width="220">
</p>

**Qué cambia**
- El reproductor empieza vacío (`null`) y carga la fuente con `replaceAsync()` al pulsar "Check".
- Solo deja guardar el enlace si ha llegado a `readyToPlay`: un enlace roto nunca entra en el baúl.
- Tres fuentes de prueba: MP4 remoto (Big Buck Bunny), HLS (bipbop de Apple) y un enlace roto (`example.com`). Están en el README ("URLs de prueba") y se pegan en el campo; la pantalla no tiene atajos.
- `isHlsUrl()` detecta `.m3u8` ignorando `?` y `#`.
- ⚠️ No está la ampliación del selector de fuente que recuerda la última con AsyncStorage.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| Contenedor ≠ códec | Distinguirlos. | Solo guardo el `mimeType` del contenedor. | ⚠️ No se lee el códec. `expo-video` no lo expone de forma directa. |
| MP4 H.264 + AAC | Formato universal. | MP4 remoto H.264. `videoMimeType()`: la cámara graba `.mov` en iOS y `.mp4` en Android. | Diferencia por la plataforma: no convierto los `.mov`. |
| WebM | No garantizado en iOS. | Sin comprobación. | ⚠️ No implementado: se ve el error genérico. |
| Descarga progresiva | Una calidad. | "Remote MP4" en `AddLinkScreen`. | Igual. |
| HLS | Adaptativo, `.m3u8`. | `isHlsUrl()`, insignia "HLS", sin miniatura. | Igual. |
| RTP / RTCP | Solo conceptual. | Nada. | Igual: la teoría no pide implementarlo. |
| Eventos | `useEvent` / `useEventListener`. | Los cuatro de la demo, más corrección de duración. | Igual. |
| Controles propios | `nativeControls={false}`, `seekBy`, Reintentar. | `togglePlay()`, `seekBy(±10)`, `retry()`, en la ventana de controles del `ThumbDock` (al alcance del pulgar); Reintentar sustituye a la fila de reproducción. Ficha del vídeo en el panel Info. | Igual. ⚠️ Barra no arrastrable. |
| Selector con AsyncStorage | Ampliación. | No existe. | ⚠️ No implementado. |

**Conclusión.** El reproductor es la demo de la teoría con controles propios y fuente variable. Lo que falta es la parte de formatos: no distingo códecs, no detecto WebM y los vídeos de iOS se quedan en `.mov`.

---

## 7. Animaciones

### Entrada animada y bucle con limpieza (Demo 5, diapositiva 30)

**Teoría**

```js
const progres = useRef(new Animated.Value(0)).current;
function entrar() {
  progres.setValue(0);
  Animated.timing(progres, { toValue: 1, duration: 800,
    easing: Easing.out(Easing.cubic), useNativeDriver: true,
  }).start(({ finished }) => setMissatge(finished ? 'finalitzada' : 'interrompuda'));
}
const translateY = progres.interpolate({ inputRange: [0, 1], outputRange: [80, 0] });
useEffect(() => {
  const bucle = Animated.loop(Animated.sequence([ /* escala 1 → 1.15 → 1 */ ]));
  bucle.start();
  return () => bucle.stop();
}, []);
<Animated.View style={{ opacity: progres, transform: [{ translateY }] }} />
```

**Mi versión final: menú + animado** · `src/components/AddMediaFab.tsx`

```tsx
const progress = useRef(new Animated.Value(0)).current;
const animation = useRef<Animated.CompositeAnimation | null>(null);

useEffect(() => {
	return () => animation.current?.stop();
}, []);

function animateTo(nextOpen: boolean) {
	animation.current?.stop();
	setOpen(nextOpen);
	animation.current = Animated.timing(progress, {
		toValue: nextOpen ? 1 : 0,
		duration: DURATION_MS, // 250
		easing: nextOpen ? Easing.out(Easing.back(1.5)) : Easing.in(Easing.cubic),
		useNativeDriver: true,
	});
	animation.current.start(({ finished }) => {
		console.log(`FAB ${nextOpen ? "open" : "close"} animation ${finished ? "finished" : "interrupted"}`);
	});
}

const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "45deg"] });
const opacity = progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });
const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
const actionY = actions.map((_, index) =>
	progress.interpolate({ inputRange: [0, 1], outputRange: [0, -ACTION_SPACING * (ACTION_COUNT - index)] }),
);
```

**Mi versión final: punto rojo que late** · `src/components/audio/RecordingPulse.tsx`

```tsx
const progress = useRef(new Animated.Value(0)).current;

useEffect(() => {
	if (!active) return;
	const pulse = Animated.loop(
		Animated.sequence([
			Animated.timing(progress, { toValue: 1, duration: PULSE_DURATION_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }),
			Animated.timing(progress, { toValue: 0, duration: PULSE_DURATION_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }),
		]),
	);
	pulse.start();
	return () => {
		pulse.stop();
		progress.setValue(0);
		console.log("Recording pulse animation finished");
	};
}, [active, progress]);

const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] });
const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });
```

```tsx
<RecordingPulse active={isRecording} />   // en RecorderScreen
```

**Mi versión final: vista previa del editor** · `src/components/editor/EditorPreview.tsx`

```tsx
export const PREVIEW_FADE_MS = 300;

const progress = useRef(new Animated.Value(1)).current;
const initialUri = useRef(preview.uri);
const hasChanged = useRef(false);

useEffect(() => {
	// …the untouched original is not animated on opening
	if (!hasChanged.current && preview.uri === initialUri.current) return;
	hasChanged.current = true;
	progress.setValue(0);
	const fadeIn = Animated.timing(progress, {
		toValue: 1,
		duration: PREVIEW_FADE_MS,
		easing: Easing.out(Easing.cubic),
		useNativeDriver: true,
	});
	fadeIn.start(({ finished }) => {
		console.log(`Preview fade ${finished ? "finished" : "interrupted"}`);
	});
	return () => fadeIn.stop();
}, [preview.uri, progress]);

const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
const scale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] });

<Animated.View style={[styles.image, { opacity, transform: [{ scale }] }]}>
	<Image source={{ uri: preview.uri }} style={styles.image} resizeMode="contain" />
</Animated.View>
```

<p align="center">
  <img src="img/menu-fab.gif" alt="Menú + abriéndose y cerrándose" width="220">
  <img src="img/grabadora-latido.gif" alt="Latido mientras se graba" width="220">
  <img src="img/editor-fade.gif" alt="Fade y escala de la vista previa del editor" width="220">
</p>

**Qué cambia**
- El menú anima en los dos sentidos (abrir y cerrar) con curvas distintas; la teoría solo anima la entrada.
- Un único valor `progress` mueve cuatro propiedades: giro del +, opacidad, escala y posición de cada acción.
- Antes de empezar una animación, paro la anterior (`animation.current?.stop()`). Si se pulsa a mitad, no se pisan.
- El latido depende de `active`: el efecto se limpia cuando para la grabación, no solo al desmontar. También vuelve a `setValue(0)` para que el halo no se quede a medias.
- La vista previa del editor hace el **fade + escala de 300 ms** del microejercicio 5 cada vez que cambia su `uri`. Como la teoría, usa `setValue(0)` y `Easing.out(Easing.cubic)`, pero se lanza desde un `useEffect` que depende de `preview.uri`, no desde un botón. Si llega otra vista previa antes de acabar, la limpieza del efecto para la animación anterior.
- Al abrir el editor, el original sin cambios no se anima: el `Modal` ya entra con `animationType="slide"`. Volver al original con Revertir sí se anima.
- Las tres animaciones escriben en consola cuando terminan, como pide el microejercicio 5.
- ⚠️ No está la ampliación con `Animated.parallel` o `stagger` para la lista de notas.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| `Animated.Value` en `useRef` | Sí. | En `AddMediaFab`, `RecordingPulse` y `EditorPreview`. | Igual. |
| `timing` + `easing` | 800 ms, `Easing.out(Easing.cubic)`. | 250 ms con `Easing.back` / `Easing.cubic`; 600 ms con `Easing.quad`; 300 ms con `Easing.out(Easing.cubic)`. | Igual, con duraciones adaptadas a cada uso. |
| `useNativeDriver` | `true`. | `true` en todas. | Igual. |
| `interpolate` | Un valor, varias propiedades. | Cuatro propiedades desde `progress`. | Igual. |
| `start(({ finished }))` | Avisa al terminar. | `console.log` con "finished" / "interrupted". | Igual. |
| `loop` + `stop()` | Limpieza en el `useEffect`. | `pulse.stop()` y `setValue(0)`. | Igual. |
| Punto rojo | Late mientras se graba. | `RecordingPulse`. | Igual. |
| Fade + escala 300 ms | Imagen procesada. | `EditorPreview.tsx`: `useEffect` sobre `preview.uri` con `PREVIEW_FADE_MS`; opacidad 0 → 1 y escala 0,96 → 1. | Igual. Salta la primera vista del original, porque el `Modal` ya entra animado. |

**Conclusión.** Las tres animaciones siguen la demo de la teoría, con interpolación y limpieza, incluida la de la imagen procesada del microejercicio 5. Solo falta la ampliación con `parallel` o `stagger`. `react-native-reanimated` está instalado, pero no se usa en `src/`.

---

## 8. Errores y pruebas

**Teoría** (diapositiva 32): permiso denegado → mensaje y acción desactivada; recurso inexistente → estado `error` y Reintentar; formato incompatible → mensaje claro; operación fallida → `try/catch` en cada `await`. No hay demo con código; los ejemplos están repartidos en las demos anteriores.

### Permiso denegado: acción desactivada

**Teoría** (Demo 3a): `if (!permis.granted) return Alert.alert('Sense micròfon no es pot gravar');`

**Mi versión final** · `src/screens/RecorderScreen.tsx`

```tsx
{permission && !granted && (
	<View style={styles.permission}>
		<AppText tone="secondary" style={styles.centeredText}>
			{permission.canAskAgain
				? "Sin permiso de micrófono no se puede grabar."
				: "El permiso de micrófono está desactivado. Actívalo en Ajustes para grabar notas de voz."}
		</AppText>
		{permission.canAskAgain ? (
			<Button label="Permitir" variant="accent" onPress={askPermission} />
		) : (
			<Button label="Abrir Ajustes" variant="accent" onPress={() => Linking.openSettings()} />
		)}
	</View>
)}
```

### Recurso inexistente

**Teoría** (Demo 4): `{status === 'error' && <Text>Error: {error?.message}</Text>}`

**Mi versión final**: vídeo con "Retry" (ver tema 6). En audio, `src/screens/AudioPlayerScreen.tsx`:

```tsx
const fileMissing = useMemo(() => (note ? !new File(note.uri).exists : false), [note]);
const canPlay = status.isLoaded && !fileMissing;
// …
{fileMissing && <AppText tone="danger">No se encuentra el archivo de esta nota.</AppText>}
```

### Operación fallida: `try/catch` y vuelta atrás

**Mi versión final** · `src/hooks/useImageEditor.ts`, dentro de `renderLatest()`

```ts
} catch (e) {
	if (latestOps.current === ops) {
		const failed = ops[ops.length - 1];
		const rollback = renderedOps.current;
		latestOps.current = rollback;
		setOperations(rollback);
		setError(`${failed ? `${describeOperation(failed)} failed` : "Preview failed"}: ${getErrorMessage(e)}`);
		break;
	}
}
```

**Qué cambia**
- El permiso denegado se explica en pantalla, desactiva el botón y ofrece "Abrir Ajustes", en lugar de un `Alert`.
- Si falta el archivo de una nota, se avisa y se desactiva reproducir. No hay Reintentar: volver a cargar un archivo borrado no sirve.
- Si una edición falla, no solo muestro el error: deshago esa operación para que la imagen no quede en un estado roto.

| Aspecto | La teoría dice | Mi implementación | Diferencia y por qué |
|---|---|---|---|
| Permiso denegado | Mensaje y acción desactivada. | Grabadora y cámara con texto, botón desactivado y "Abrir Ajustes". Galería con banner. Vídeo sin micrófono: aviso y `mute`. | Igual, con mejora en Ajustes. |
| Recurso inexistente | `status` `error` y Reintentar. | Vídeo con "Retry". Nota de voz con `fileMissing`. | Igual en vídeo. ⚠️ Sin Reintentar en audio, a propósito. |
| Formato incompatible | Mensaje claro. | `error.message` del reproductor. `isValidVideoUrl()` rechaza lo que no es `http(s)`. | ⚠️ En parte: el mensaje es el de la plataforma, sin traducir. |
| Operación fallida | `try/catch` en cada `await`. | En `pickFromLibrary()`, `takePicture()`, `toggleRecording()`, `startRecording()`, `stopAndSave()`, `togglePlayback()`, `save()`, `renderLatest()`, `runFormatLab()`. | Igual en casi todo. ⚠️ `setAudioModeAsync()` usa `.catch(() => {})` sin aviso, y el `await requestMicPermission()` de `selectMode()` no tiene `try/catch`. |
| Pruebas automáticas | — | No hay Jest ni tests. Solo `validateTemplate()` comprueba el mosaico en desarrollo. | ⚠️ No hay pruebas automáticas. |
| README | Versiones, cómo ejecutar, tabla de pruebas, permisos, limitaciones, fuentes y licencias. | `README.md` con tecnologías y versiones, cómo ejecutarlo (también el APK release), entornos, tabla de pruebas, permisos, limitaciones conocidas, fuentes y licencias, y capturas en `docs/img/`. | Igual. Las 19 pruebas pasan en el emulador y el Redmi. ⚠️ Falta probar en el iPhone. |

**Conclusión.** El manejo de errores en tiempo de ejecución va más allá de los ejemplos de la teoría: explica, desactiva y deshace. En la parte documental, el README tiene la tabla de pruebas (todas superadas en Android, pendientes en iPhone), los permisos y las licencias.

---

## Resumen de diferencias

1. **TypeScript y código repartido en `screens/`, `hooks/`, `services/` y `utils/`**: la teoría pone todo en una pantalla en JavaScript; separar facilita reutilizar y defender cada función.
2. **Cámara con `expo-camera` en vez de `launchCameraAsync()`**: pantalla propia que hace fotos y vídeos con flash, rejilla y cambio de cámara.
3. **`renderAndSave()` con una lista de operaciones**: una sola función de procesado para editor y laboratorio, con deshacer y sin tocar el original.
4. **`gallery.json` con `File` en vez de AsyncStorage**: la lista de recuerdos se guarda con `expo-file-system`, junto a las copias en `Paths.document`.
5. **Grabar manteniendo pulsado, con mínimo de 1 s y forma de onda**: experiencia de nota de voz; `isMeteringEnabled` da el nivel para la onda.
6. **Permisos explicados en pantalla con "Abrir Ajustes"** en lugar de `Alert`: la app no se bloquea y el usuario sabe qué hacer.
7. **Sin control de códec ni WebM, y vídeos de iOS en `.mov`** ⚠️: limitación de la plataforma y simplificación.
8. **Fade + escala de la vista previa desde un `useEffect`**: se anima cada imagen procesada nueva, sin botón, y se salta la apertura del editor porque el `Modal` ya entra animado.
9. **Pruebas en iPhone pendientes** ⚠️: la tabla de pruebas del README solo está completa en Android.
