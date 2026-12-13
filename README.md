# Kai vs Nyx · The endless gap

A 96-second, 1080 × 1920 cartoon fight with 2,880 frames at 30 fps. Two original SVG fighters share a Three.js meadow. The cut includes rapid punches, brief black-and-white flashes, camera shake and lightning.

## Preview and export

Use Node.js 22 or 24, npm and a WebGL 2 browser. The repository includes the rendered speech clips and word timings. You only need Python for audio changes.

```sh
npm ci
npm run preview
npm run still
npm run build
npm run render
```

Select **Versus** in Remotion Studio. The still command creates `out/poster.png`. Build checks the script, audio, captions and TypeScript before bundling into `build/`. Render writes `out/versus.mp4` with H.264 picture and AAC sound. Generated exports stay out of Git.

The CLI can download its browser. For an existing Chromium installation on Linux, use `npm run render -- --browser-executable=/usr/bin/chromium --concurrency=1`. The still and render commands use EGL. On machines without EGL, change the two `--gl=angle-egl` flags in package.json to `--gl=swangle` for SwiftShader.

## Edit the story

[src/timeline.json](src/timeline.json) holds 32 beats. [src/story.ts](src/story.ts) sums their frame counts. Keep the total at 2,880 to maintain the runtime.

| Time | Action |
| --- | --- |
| 0–12 s | Kai keeps his hands in his pockets as Nyx tests the barrier. |
| 12–24 s | A close-up reveals the air gap. |
| 24–36 s | The stone bell flashback and blueprint explain the internal pulse. |
| 36–48 s | Nyx lands the pulse. Kai pulls his hands free and equalizes. |
| 48–60 s | Red and blue orbs merge into a purple blast. |
| 60–72 s | Three damaged pillars reveal the path. Nyx ties the score as her timer runs down. |
| 72–84 s | Nyx recognizes the hand sign and interrupts it. |
| 84–96 s | A giant fist sends Kai across the rocks. Nyx wins 3–2. |

Each beat has a positive integer `frames`, a `scene`, two pose fields (`kai` and `nyx`), an `effect`, clean `narration` and optional `ttsText`. See [scripts/check-audio.mjs](scripts/check-audio.mjs) for accepted values. The seven poses are `idle_pockets`, `hands_out`, `gatling_fists`, `stretched_hit`, `laughing`, `hand_sign` and `knocked_back`.

[src/Fighter.tsx](src/Fighter.tsx) draws the characters, faces, steam and gloves. [src/Stage.tsx](src/Stage.tsx) draws the field and scenery. [src/Effects.tsx](src/Effects.tsx) contains the cutaways, orbs, pillar damage and impact rays. [src/index.tsx](src/index.tsx) choreographs each exchange, the camera crops, scorch marks, timer and captions. If you reorder the second half, review the scorch and timer boundaries in that file.

## Regenerate speech and timed captions

Install FFmpeg on PATH and use Python 3.12. Run these commands from the repository root on Linux or macOS.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install piper-tts==1.3.0 pocketsphinx==5.0.4 numpy
python -m piper.download_voices --download-dir .voices en_US-joe-medium
npm run audio
```

After setup, activate the environment and run `npm run audio` after changing speech, effects, timing or order. Commit the resulting `public/audio/*.wav` and `src/cues.json` with the script. The model stays local.

[Before mixing](scripts/audio.py), Piper reads `ttsText` when supplied and otherwise reads `narration`. Keep one spoken token per written token. For instance, write “Nyx wins” and speak “Nicks wins”. Hyphenate multi-part pronunciations. Use words known to PocketSphinx’s English dictionary. Write numbers as words. Shorten lines that need over 1.5× speed.

PocketSphinx aligns the spoken transcript to the tempo-adjusted voice. Word starts are rounded to local frames and very short words may share a cue with one neighbor. On-screen text always comes from narration. The final mix adds filtered air, bass transients and rising energy tones. Each 24 kHz mono WAV contains exactly 800 samples per video frame.
