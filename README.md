# Gojo vs Luffy · Infinity meets Gear Five

A 96-second, 1080 × 1920 cartoon fight with 2,880 frames at 30 fps. Animated SVG fighters share a sunset meadow rendered in Three.js. Luffy wins the final exchange. The cut includes rapid punches, brief black-and-white flashes, camera shake and lightning.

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

The CLI can download its browser. For an existing Chromium installation on Linux, use `npm run render -- --browser-executable=/usr/bin/chromium --concurrency=1`. Only the optional plates command uses EGL. On machines without EGL, change its `--gl=angle-egl` flag to `--gl=swangle` for SwiftShader.

## Swap in an ElevenLabs voice

1. Copy [narration.txt](narration.txt) into ElevenLabs. Each of the 34 lines corresponds to one shot. For tighter timing, generate each line separately and place it at the start time in [narration.srt](narration.srt). The SRT contains whole lines and the exact available time per shot.
2. With the local audio setup below, run `npm run audio` to export separate 96-second `out/narration.wav` and `out/effects.wav` stems. After rendering, run `npm run effects` to make `out/versus-effects.mp4` with only the sound effects.
3. Add your new voice over that MP4 in an editor. Fit each line into its slot. The existing burned-in word captions follow Piper, so different delivery can shift individual word timings. Avoid adding a second copy of the effects.

Use `npm run script` to export just the TXT and SRT from the timeline without Python or a speech model. No ElevenLabs credentials are required.

## Edit the story

[src/timeline.json](src/timeline.json) holds 34 beats. [src/story.ts](src/story.ts) sums their frame counts. Keep the total at 2,880 to maintain the runtime.

| Time | Action |
| --- | --- |
| 0–15 s | Gojo's Six Eyes and Luffy's Gear Five |
| 15–26 s | Gatling punches freeze short of Infinity |
| 26–36 s | Reversal Red and Luffy's laughing recovery |
| 36–45 s | Ryuo cutaway and Kaido flashback |
| 45–57 s | An internal shock gets through |
| 57–68 s | Hollow Purple tears through three pillars |
| 68–85 s | Future sight, a wrist grab and an interrupted domain |
| 85–96 s | Bajrang Gun, impact and Luffy's victory |

Each beat has a positive integer `frames`, a `scene`, two pose fields (`gojo` and `luffy`), an `effect`, clean `narration` and optional `ttsText`. See [scripts/check-audio.mjs](scripts/check-audio.mjs) for accepted values. The seven poses are `idle_pockets`, `hands_out`, `gatling_fists`, `stretched_hit`, `laughing`, `hand_sign` and `knocked_back`.

[src/Fighter.tsx](src/Fighter.tsx) draws the characters, faces, steam and gloves. [src/Stage.tsx](src/Stage.tsx) draws the field and scenery. Run `npm run plates` after terrain changes to refresh the six transparent camera views in `public/meadow`. Remotion pans and zooms across these cached backgrounds during export. [src/Effects.tsx](src/Effects.tsx) contains the cutaways, orbs, pillar damage and impact rays. [src/index.tsx](src/index.tsx) choreographs each exchange, the camera crops, scorch marks, timer and captions. If you reorder the second half, review the scorch and timer boundaries in that file.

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

[Before mixing](scripts/audio.py), Piper reads `ttsText` when supplied and otherwise reads `narration`. Keep one spoken token per written token. For instance, write “Luffy wins” and speak “Loo-fee wins”. Hyphenate multi-part pronunciations. Use words known to PocketSphinx’s English dictionary. Write numbers as words. Shorten lines that need over 1.5× speed.

PocketSphinx aligns the spoken transcript to the tempo-adjusted voice. Word starts are rounded to local frames and very short words may share a cue with one neighbor. On-screen text always comes from narration. The final mix adds filtered air, bass transients and rising energy tones. Each 24 kHz mono WAV contains exactly 800 samples per video frame.
