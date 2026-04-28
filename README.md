# SafeMama+

**Safe Mother, Healthy Baby.**

SafeMama+ is a mobile companion app for expectant mothers in Ghana that helps them avoid harmful traditional herbs, learn the truth behind common pregnancy myths, log daily symptoms, and reach a midwife when something does not feel right. It pairs an on-device AI herb identifier with a curated herbal database, multilingual audio guidance, and a chat link to healthcare professionals.

The project was built as a hackathon entry and is structured as an Expo (React Native) application.

---

## What it does

- **Herbal Lens** — point the camera at a herb and get an instant safety read (Safe / Caution / Avoid) using an on-device TensorFlow.js classifier trained on Teachable Machine.
- **Herbal Garden** — searchable catalogue of curated herbs with scientific and local names, common uses, preparation guidance, and safety notes.
- **Truth Check** — flippable myth-vs-fact cards that debunk common pregnancy folklore.
- **Ask a Midwife** — chat surface where mothers can describe a worry or send a herb photo to a healthcare professional.
- **My Journal** — daily mood, symptoms, and notes log with persistence and danger-symptom alerts (e.g. bleeding triggers an immediate go-to-hospital prompt).
- **Multilingual audio** — herb information is spoken in English, Twi, Ga, and Ewe (recordings rolled out per-herb).
- **Midwife portal** — a separate flow with a dashboard of priority alerts, regional trends, and a patient-chat list.

---

## Tech stack

| Area | Choice |
|---|---|
| Framework | Expo SDK 54 + React Native 0.81 |
| Navigation | `@react-navigation/native` (native-stack) |
| AI / Vision | `@tensorflow/tfjs` + `@tensorflow/tfjs-react-native`, model trained with Google Teachable Machine |
| Camera | `expo-camera` |
| Audio | `expo-av` (Sound API) |
| Persistence | `@react-native-async-storage/async-storage` |
| UI | `expo-linear-gradient`, `@expo/vector-icons` (Ionicons + MaterialCommunityIcons) |
| Safe areas | `react-native-safe-area-context` |

---

## Getting started

### Prerequisites

- Node.js 18 or newer
- npm (or pnpm / yarn)
- Expo CLI (auto-installed via `npx`)
- A physical device with the **Expo Go** app, or an Android emulator / iOS simulator
- For the Herbal Lens feature: a device with a camera (the simulator camera will not classify real herbs)

### Install

```bash
npm install
```

### Run

```bash
# Generic dev server (pick a target from the menu)
npm start

# Direct targets
npm run android
npm run ios
npm run web
```

Then scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `a` / `i` / `w` in the terminal to open an emulator / simulator / browser.

### Other scripts

| Command | What it does |
|---|---|
| `npm run lint` | Runs `expo lint` |
| `npm run build` | `npx expo export -p web` (web bundle) |

---

## Project structure

```
SafeMamaPlus/
  App.js                        Root component, navigation stack, SafeAreaProvider
  app.json                      Expo configuration
  src/
    assets/
      audio/                    Multilingual audio recordings (.mp3)
      images/                   Herb photos and onboarding splashes
      model/                    Teachable Machine TF.js model (model.json + weights.bin)
    constants/
      colors.js                 App-wide colour palette
    data/
      herbs.js                  HERBS_DATA: the herb catalogue
      myths.js                  MYTHS_DATA: myth-vs-fact cards
    screens/
      Onboarding/               Splash carousel
      Mother/                   Mother-facing screens (dashboard, lens, garden, detail, truth, ask, journal)
      Admin/                    Midwife dashboard and chat list
```

A deeper walkthrough of the data model, AI pipeline, and screen flow lives in [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Configuration notes

### Adding a new herb

Edit `src/data/herbs.js` and append an entry to `HERBS_DATA`:

```js
{
  id: '13',
  name: 'My Herb',
  localName: 'Local Name',
  safety: 'safe' | 'caution' | 'avoid',
  image: require('../assets/images/myherb.jpeg'),
  description: 'Short summary shown on cards.',
  about: 'Longer paragraph for the detail screen.',
  uses: ['Use one.', 'Use two.'],
  preparation: 'How to prepare it.',
  safetyNote: 'Important warning text.',
  myth: { claim: 'The popular belief.', fact: 'What is actually true.' },
  audio: {
    English: null,
    Twi: null,
    Ga: null,
    Ewe: null,
  },
},
```

The Herbal Lens camera will only recognise herbs the **model** was trained on — adding to `HERBS_DATA` alone is not enough for camera detection. See [ARCHITECTURE.md](./ARCHITECTURE.md) for retraining notes.

### Adding audio recordings

Drop the file in `src/assets/audio/` and reference it from the herb's `audio` map:

```js
audio: {
  English: null,
  Twi: require('../assets/audio/myherb_twi.mp3'),
  Ga: null,
  Ewe: null,
},
```

The detail screen automatically defaults the language picker to the first language with a recording.

### Replacing the AI model

The model lives in `src/assets/model/` as `model.json` and `weights.bin`. To swap it:

1. Train a new model on Teachable Machine and export as **TensorFlow.js**.
2. Replace both files.
3. Update `LABELS` in `src/screens/Mother/HerbalLensScreen.js` to match the new class order exactly.
4. If you add classes, also extend `HERBS_DATA` so each label has a matching herb entry.

---

## Known limitations

- **AI detection scope** — the bundled model only knows 5 classes (Ginger, Raspberry Leaf, Blue Cohosh, Nothing, Pawpaw Leaf). Other herbs in `HERBS_DATA` are reachable from the Herbal Garden but not from the camera.
- **Web build** — the camera + TensorFlow pipeline is React Native specific; `npm run web` will run, but the Herbal Lens flow is mobile-only.
- **New Architecture** — `@tensorflow/tfjs-react-native` (1.0.0) predates React Native's New Architecture. If you hit native module errors, try setting `"newArchEnabled": false` in `app.json`.
- **`expo-av` deprecation** — audio playback uses `expo-av`, which is deprecated in SDK 54 in favour of `expo-audio`. Migration is on the roadmap.
- **Audio coverage** — only Ginger (Ga) and Pawpaw Leaf (Twi/Ga/Ewe) currently ship with recordings; other herbs show "Audio Unavailable" until files are added.
- **Midwife portal** — currently a UI mock with seeded data. There is no backend behind it yet.
- **Journal storage** — entries are stored locally with AsyncStorage. There is no cloud sync.

---

## License

This project is a hackathon submission. See repository owner for licensing terms.
