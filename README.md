# 🎹 PianoTutor

A free, open piano-learning app for kids — inspired by Simply Piano, with **no paywall, no ads, no accounts, and no subscriptions. Ever.**

Notes scroll across a real music staff toward a play line. The app **listens to your actual piano through the microphone** and waits for the right note before moving on. Kids earn stars, unlock lessons, and progress from single notes to playing full songs with both hands.

## Features

- 🎤 **Microphone mode** — prop a tablet on the piano and play; pitch detection (McLeod Pitch Method) hears which note was played. No cables needed.
- 🎹 **MIDI keyboard mode** — plug in a USB keyboard for perfectly accurate detection (Chrome/Edge).
- 👆 **Touch mode** — an on-screen keyboard, so you can practice anywhere.
- 🐣 **19 lessons in 4 courses** — from "Meet Middle C" through five-finger position, bass clef, and both-hands songs. All public-domain music: Hot Cross Buns, Mary Had a Little Lamb, Ode to Joy, London Bridge, Frère Jacques, Jingle Bells, Twinkle Twinkle, Happy Birthday, When the Saints…
- 🎼 **Real notation** — treble & bass clef, note letters inside note heads for beginners, finger-number hints, half/whole/dotted notes.
- 🕰️ **Learn mode & Play mode** — Learn mode waits patiently on every note; Play mode runs at tempo with a metronome and scores 1–3 stars.
- 🦁 **Kid profiles** — each child gets their own avatar, progress, and unlocks, stored locally on the device.
- 📱 **Tablet-first** — designed for an iPad/tablet in landscape on the music stand; works on laptops too.

## Getting started

```bash
npm install
npm run dev      # local development
npm test         # unit tests (pitch detection, game engine, song content)
npm run build    # production build in dist/
```

Open the printed URL in Chrome/Edge/Safari. For microphone mode you'll be asked for mic permission the first time.

## Free hosting with GitHub Pages

This repo ships with a deploy workflow (`.github/workflows/deploy.yml`). To put the app on a free URL your kids can open from any device:

1. On GitHub go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Merge/push this code to the `main` branch (or run the workflow manually from the Actions tab).
3. The app appears at `https://<your-username>.github.io/<repo-name>/`.

GitHub Pages serves over HTTPS, which is required for microphone access.

### iPad notes

- Open the site in Safari, then **Share → Add to Home Screen** for a full-screen, app-like experience.
- The microphone prompt appears the first time a lesson starts in mic mode; tap **Allow**.
- Turn the volume up — the on-screen keyboard and demo playback use a built-in synth.

## How it works

| Piece | Where | What it does |
| --- | --- | --- |
| Pitch detection | `src/audio/pitchDetector.ts` | McLeod Pitch Method (autocorrelation + NSDF peak picking) on mic input |
| Game engine | `src/engine/songPlayer.ts` | Wait/tempo/demo modes, hit windows, scoring — fully unit-tested |
| Notation | `src/notation/StaffRenderer.tsx` | Canvas-drawn scrolling staff: clefs, ledger lines, stems, accidentals |
| Sound | `src/audio/synth.ts` | Zero-sample additive synth for keys, metronome, and demos |
| Songs | `src/content/courses.ts` | Curriculum in a terse text notation (`"E/3 D C:2"`) |
| Progress | `src/state/progress.ts` | Profiles, stars, and unlocks in `localStorage` — nothing leaves the device |

### Limitations

- Microphone detection is **monophonic** (one note at a time). That covers the whole curriculum through single-hand songs; for the both-hands songs in the last course, a MIDI keyboard or touch mode works best — or use Learn mode and let each hand's notes be heard one at a time.
- Web MIDI requires Chrome or Edge (Safari doesn't support it yet).

## License

MIT — free for everyone, forever. All included songs are in the public domain.
