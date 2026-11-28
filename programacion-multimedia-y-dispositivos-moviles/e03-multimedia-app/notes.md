Changes outside the file list:

- App.tsx: I didn't create it. The project starts through Expo Router (main: expo-router/entry), so an App.tsx would be ignored. src/app/index.tsx plays that role and renders GalleryScreen with the title "Gallery".
- ImagePickerScreen.tsx: deleted. All its logic and messages moved to useImagePicker (picking), useGallery (state) and ImageInfo (info card).
- ESLint: the first npx expo lint installed eslint and eslint-config-expo as devDependencies and created eslint.config.js. That's Expo's standard lint setup. If you don't want it, it's easy to revert.

Decisions, step by step

1. Types and utils.
   - utils/media.ts defines its own small PickedAsset type instead of importing ImagePickerAsset. The picker's assets fit it as they are, so only useImagePicker depends on expo-image-picker.
   - Each id combines the timestamp, a counter and a random part, so several images added in the same millisecond still get different ids (tested).
2. Spiral (fibonacciLayout). The 1,1,2,3,5 squares are placed turning counter-clockwise, with the small ones at the top and the 5 at the bottom.
   - An incomplete block is the start of the spiral, and the unused rows are cropped so no space is left empty.
   - The unit is (width + gap) / 5, so the block fills the width exactly with no outer margin.
   - In the test, 23 images with a gap had no overlaps and nothing out of bounds.
3. Hooks.
   - useImagePicker keeps your three cases (canceled, permission denied, exception) and messages, adds selectionLimit: 3, and hands back GalleryImage[] through onImages.
   - useGallery adds new images before the existing ones and selects by id. It has two // TODO(persistence) comments: loading at start, and copying files to Paths.document plus the JSON when adding.
4. FAB.
   - One Animated.Value (in useRef), with interpolate for rotation, opacity, scale and vertical position. It uses useNativeDriver: true and different easing for opening and closing.
   - start(({ finished }) => console.log(...)) logs whether the animation finished or was interrupted.
   - Each tap calls stop() on the running animation, so a quick double tap reverses smoothly. Unmounting also calls stop() as cleanup.
   - The container is large enough to hold the opened buttons, because Android doesn't deliver taps outside the parent's bounds. Its empty area lets taps through to the gallery.
5. ScrollView instead of SectionList. Each month is a single absolutely positioned block, so SectionList would need one fake item per section and could only skip rendering a whole month at a time. With few images per session and no persistence, ScrollView is simpler. With persistence and hundreds of photos, the right move would be a FlatList where each item is one 5-image block.
6. Modal.
   - Tapping the dark background closes it. The content blocks the tap with onStartShouldSetResponder, so tapping inside doesn't close it.
   - The image is fitted to the available space using its own width-to-height ratio. The info card sits top-left, below the status bar.
   - ImageTools already receives the image, ready for F2.
7. Status message. It's a bar above the gallery, part of the normal layout rather than an overlay, so it never covers images. Tapping it dismisses it.

Things you might want changed

- Lint rule turned off: reading useRef(...).current during render breaks the React Compiler rule react-hooks/refs. Since the spec requires useRef, I turned that rule off only around the interpolate calls in AddMediaFab.tsx, with a comment explaining why. The only way to avoid this is useState(() => new Animated.Value(0)), which goes against the spec.
- UI language: the empty-gallery text is "Pulsa + para añadir", exactly as you wrote it, but the existing messages and the FAB buttons ("Gallery", "Camera") are in English. Month headings follow the device language (in the test they came out as "noviembre de 2026"). Tell me which language you want throughout.
- 1–2 image blocks: a block with only 1 or 2 images puts the small squares on the right, where they sit in the spiral.
- Image component: I used React Native's Image, as your current code did, rather than expo-image, which is installed but not in your library list.

The Fibonacci grid now uses your fixed template table, and the gaps are fixed. Typecheck and npx expo lint pass, and the template and coverage checks below also pass. I still haven't run it on a device, and nothing is committed.

What changed (in src/utils/fibonacciLayout.ts):

- Templates: one fixed template per block size (1 to 5 images), with your exact cells and rectangles, replacing the old spiral algorithm.
- Scale per block: each block gets its own unit, width / rect width, so incomplete blocks also fill the full width. Blocks stack one under the other.
- Rounding: cell edges are rounded, not sizes, so the end of one cell is exactly the start of the next. Block heights are rounded the same way, so blocks touch exactly too.
- Gap: each cell is shrunk by gap/2 on every side, never added to positions. This leaves a gap/2 margin on the outer edge of the grid.
- Development check: when the app runs in development mode, it throws an error if any template is wrong. The check function validateTemplate() is exported, ready for the tests in F6.

Things that differ slightly from your text:

- Width and height per cell: because edges are rounded on both axes, a cell can end up 1 px off square (for example 117×118). So each cell now carries { x, y, width, height } instead of size, and I updated FibonacciBlock to match.
- Stronger check: besides sum of size² = width × height, it also checks that every cell is inside the rectangle and that no two cells overlap. The area check alone can be fooled when one overlap makes up for one hole.

Verification (a Node script in the scratchpad, not added to the project):

- All five templates are valid, and a template with a deliberate hole is detected.
- With gap 0, I checked every pixel for 1 to 23 images at widths 364, 371, 375.5 and 393. Each pixel is covered exactly once, so there are no holes and no 1 px lines.
