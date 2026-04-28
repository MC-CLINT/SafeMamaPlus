# SafeMama+ Architecture

This document covers how the app is wired together: navigation graph, data shapes, the on-device AI pipeline, audio playback, and persistence. It is intended as a working reference for contributors and maintainers.

---

## High-level flow

```
                     ┌────────────────┐
                     │  Onboarding    │   4 carousel slides → "Get Started"
                     └────────┬───────┘
                              │ navigation.replace
                              ▼
                ┌──────────────────────────┐
                │     MotherDashboard      │   Hero CTA + 4 feature cards
                └──────────────────────────┘
                  │       │       │       │
                  ▼       ▼       ▼       ▼
            HerbalLens HerbalGarden TruthCheck Journal
                  │       │
                  │       └─► HerbDetail ──► AskMidwife (with herb context)
                  └────────────────────────► AskMidwife (with photo context)
                                                  │
                                                  ▼
                                              (mock midwife reply)

  MotherDashboard ──► MidwifeDashboard ──► MidwifeChatList   (Midwife portal)
```

All routing is defined declaratively in `App.js` using `@react-navigation/native-stack` inside a `SafeAreaProvider`. Headers are hidden globally; each screen renders its own header.

### Stack registration

| Route name | Component | Notes |
|---|---|---|
| `Onboarding` | `OnboardingScreen` | Initial route |
| `MotherHome` | `MotherDashboard` | Reachable via `navigation.replace` after onboarding |
| `HerbalLens` | `HerbalLensScreen` | Camera + AI |
| `HerbalGarden` | `HerbalGardenScreen` | Catalogue with search |
| `HerbDetail` | `HerbDetailScreen` | Receives `route.params.herb` |
| `TruthCheck` | `TruthCheckScreen` | Myth-vs-fact cards |
| `AskMidwife` | `AskMidwifeScreen` | Optional `route.params.herbContext` |
| `Journal` | `JournalScreen` | Persistent symptom log |
| `MidwifeDashboard` | `MidwifeDashboardScreen` | Mock admin home |
| `MidwifeChatList` | `MidwifeChatListScreen` | Mock patient list |

---

## Data model

### `HERBS_DATA` (`src/data/herbs.js`)

Single source of truth for both the Herbal Garden catalogue and the Herbal Lens result card.

```ts
type Herb = {
  id: string;                        // unique, used as FlatList key
  name: string;                      // English / scientific common name
  localName: string;                 // Ghanaian language name; '' if none
  safety: 'safe' | 'caution' | 'avoid';
  image: any;                        // require('../assets/images/...')
  description: string;               // short, shown on cards
  about: string;                     // longer paragraph, shown on detail
  uses: string[];                    // bullet list on detail
  preparation: string;
  safetyNote: string;                // shown in the alert box
  myth: { claim: string; fact: string };
  audio: {
    English: any | null;             // require(...) or null
    Twi: any | null;
    Ga: any | null;
    Ewe: any | null;
  };
};
```

Conventions:

- `safety` drives the badge colour (`#4CAF50` / `#FFC107` / `#D32F2F`) in `HerbalGardenScreen`, `HerbalLensScreen`, and `HerbDetailScreen`.
- `audio` is a **uniform** map across every herb so the player can read `herb.audio[lang]` without branching on schema. Languages without recordings are `null`.

### `MYTHS_DATA` (`src/data/myths.js`)

```ts
type Myth = {
  id: string;
  category: string;     // 'Labor', 'Nutrition', 'Pain', etc.
  myth: string;         // the popular claim
  fact: string;         // the corrected information
  audio: string;        // file name placeholder; not yet wired to playback
};
```

Used by `TruthCheckScreen` to populate both the active card and the topic list.

---

## AI pipeline (Herbal Lens)

The Herbal Lens flow is the most involved screen. It orchestrates camera capture, TensorFlow inference, and a staged scanning UI.

### Model

- Trained externally on Google Teachable Machine.
- Exported as **TensorFlow.js**, producing `model.json` plus `weights.bin`.
- Bundled into the app under `src/assets/model/`. Metro is configured to treat `.bin` as an asset extension (see `metro.config.js`).
- 5 output classes, in this order: `['Ginger', 'Raspberry Leaf', 'Blue Cohosh', 'Nothing', 'Pawpaw Leaf']`. The order **must** match the order shown in Teachable Machine — see the `LABELS` comment in `HerbalLensScreen.js`.

### Lifecycle

1. **On mount** — `loadModel()` runs:
   - `tf.ready()` waits for the TensorFlow runtime.
   - `bundleResourceIO(modelJson, modelWeights)` wraps the local files as a model loader.
   - `tf.loadLayersModel(...)` resolves the layers model.
   - On error, the message is captured into `modelError` state and the loading overlay swaps to a Retry / Go Back UI. `loadModel` is a `useCallback` so the retry button can re-invoke it.
2. **Camera permission** — handled via `useCameraPermissions()` from `expo-camera`. Three branches:
   - `!permission` → centred spinner.
   - `!permission.granted` → explanatory screen with a Grant Camera Access button (calls `requestPermission`).
   - `permission.granted` → the live `CameraView`.
3. **Capture** (`takePicture`):
   - `cameraRef.current.takePictureAsync({ quality: 0.8, base64: true, skipProcessing: true })` returns the photo.
   - `analysisStep` advances 1 → 2 → 3 → 4 over 1.5 s so the user sees progress through the four labelled scan steps.
   - At ~2 s, `runPrediction(photo.base64)` fires.
4. **Inference** (`runPrediction`):
   - Decode: `tf.util.encodeString(base64, 'base64').buffer` → `Uint8Array` → `decodeJpeg`.
   - Preprocess: `tf.image.resizeBilinear(... [224, 224]).toFloat().div(127.5).sub(1)` (model expects 224×224 normalised to [-1, 1]).
   - Predict: `model.predict(resized.expandDims(0))` then `.data()` for raw probabilities.
   - Tensors are explicitly disposed via `tf.dispose([imageTensor, resized, result])` to avoid GPU memory leaks.
5. **Decision logic**:
   - If the top class is `'Nothing'` or its probability is below `CONFIDENCE_THRESHOLD` (0.5), the screen jumps to `analysisStep = 9` (Not Identified).
   - Otherwise the label is matched against `HERBS_DATA` with a **loose** comparison (substring, both directions) so `'Raspberry Leaf'` finds `'Red Raspberry Leaf'`. On a hit, `analysisStep = 5` and the result card renders with the herb's badge, description, and a Know More CTA.
   - On any thrown error, an `Alert` informs the user and the screen resets to `analysisStep = 0`.

### Step UI

The four scan steps are rendered from a `STEPS` array. Each row reads the current `analysisStep` and picks one of three visual states:

| State | Condition | Visual |
|---|---|---|
| Done | `analysisStep > stepNumber` | Filled circle + checkmark |
| Active | `analysisStep === stepNumber` | Filled circle + spinner |
| Pending | `analysisStep < stepNumber` | Empty grey circle |

---

## Audio playback (Herb Detail)

`HerbDetailScreen` plays the herb's recording in the selected language using `expo-av` `Audio.Sound`.

Key behaviours:

- `selectedLanguage` is **lazily initialised** to the first language in `LANGUAGES` (`English`, `Twi`, `Ga`, `Ewe`) that has a non-null entry in `herb.audio`. This means herbs with only Twi/Ga/Ewe audio (Pawpaw, Ginger) auto-default to a working language instead of falling through to "Audio Unavailable".
- The play / pause button maintains a single `sound` ref. When toggled mid-playback it pauses; switching language while playing stops the previous sound before loading the new one.
- The previous sound is unloaded before loading a new one (`sound.unloadAsync()`), and an unmount-time cleanup unloads the current sound to avoid orphaned native players.
- `setOnPlaybackStatusUpdate` resets `isPlaying` to `false` when the clip finishes.

> `expo-av` is deprecated in SDK 54. A migration to `expo-audio`'s `useAudioPlayer` hook is planned.

---

## Camera permissions

Handled via `useCameraPermissions` from `expo-camera`. The hook returns `[permission, requestPermission]`. The screen always renders a meaningful UI:

- Pending → spinner.
- Denied → explanation + button that calls `requestPermission`. There is no silent dead-end state.

---

## Persistence

The only screen that persists data is `JournalScreen`. It uses `@react-native-async-storage/async-storage` under the key `@safemama:journal_history`.

Pattern:

```js
useEffect(() => {
  AsyncStorage.getItem(KEY).then(raw => {
    if (raw) setHistory(JSON.parse(raw));
    setHydrated(true);
  });
}, []);

useEffect(() => {
  if (!hydrated) return;
  AsyncStorage.setItem(KEY, JSON.stringify(history));
}, [history, hydrated]);
```

The `hydrated` flag prevents the first render's seed `HISTORY_LOGS` from clobbering the stored value before it loads.

Everything else (Ask Midwife conversation, Midwife dashboard, etc.) is in-memory only.

---

## Theming

App-wide palette lives in `src/constants/colors.js`:

| Key | Hex | Used for |
|---|---|---|
| `primary` | `#4A90E2` | Headers, primary buttons, active nav |
| `secondary` | `#F06292` | Save / Ask Midwife CTAs |
| `accent` | `#FFC107` | Notification dots, scan line |
| `background` | `#F5F6F5` | App background |
| `text` | `#333333` | Default body text |
| `success` | `#4CAF50` | Safe badge |
| `danger` | `#D32F2F` | Avoid badge / danger symptoms |
| `white` | `#FFFFFF` | Cards |

Several screens still hardcode these values inline; centralising on `colors.js` is a cleanup target.

---

## Known constraints

- **Model class count** — `LABELS` must match the trained model exactly. Adding a 6th herb to `HERBS_DATA` does **not** make it camera-detectable; the model has to be retrained.
- **`tfjs-react-native@1.0.0`** — last published in 2022, predates React Native's New Architecture. Setting `"newArchEnabled": false` in `app.json` is a workaround if native errors appear.
- **Web target** — `bundleResourceIO` and `decodeJpeg` are React Native specific; the Herbal Lens screen will fail at import time on `expo start --web`. A `Platform.OS` guard is the planned fix.
- **Midwife portal data** — entirely seeded mock data (`recentAlerts`, `chats`). No backend, no auth, no real notifications.

---

## File map

```
App.js                                            Stack registration
src/
  constants/
    colors.js                                     Palette
    index.js                                      Re-export
  data/
    herbs.js                                      HERBS_DATA
    myths.js                                      MYTHS_DATA
    index.js                                      Re-export
  screens/
    Onboarding/OnboardingScreen.js                Auto-paging carousel
    Mother/MotherDashboard.js                     Home + bottom nav
    Mother/HerbalLensScreen.js                    Camera + TF.js
    Mother/HerbalGardenScreen.js                  Searchable list
    Mother/HerbDetailScreen.js                    Detail + audio
    Mother/TruthCheckScreen.js                    Myth/fact flip
    Mother/AskMidwifeScreen.js                    Chat (mock)
    Mother/JournalScreen.js                       Mood + symptoms (persistent)
    Admin/MidwifeDashboardScreen.js               Mock admin home
    Admin/MidwifeChatListScreen.js                Mock chat list
  assets/
    audio/                                        .mp3 recordings
    images/                                       Herb photos + splashes
    model/                                        TF.js model files
```
