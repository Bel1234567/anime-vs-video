# Flint vs Atlas · The loose tile

A 96-second vertical cartoon fight at 1080 × 1920 and 30 fps. Flint uses speed and a green energy aura against Atlas, a caped heavyweight. A shifting platform decides the match. Includes brief high-contrast flashes, screen shake and impact sounds.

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
3. Add your new voice over that MP4 in an editor. Fit each line into its slot. If you use the optional word captions, their timing follows Piper and can drift with a different voice. Avoid adding a second copy of the effects.

Use `npm run script` to export just the TXT and SRT from the timeline without Python or a speech model. No ElevenLabs credentials are required.

## Edit the story

[src/timeline.json](src/timeline.json) holds 34 beats. [src/story.ts](src/story.ts) sums their frame counts. Keep the total at 2,880 to maintain the runtime.

| Act | Time | Action |
| --- | --- | --- |
| 1 | 0–16 s | Introduce the fighters, the ring-out rule and the white tile. |
| 2 | 16–32 s | Six rapid strikes and a shockwave shift the tile. |
| 3 | 32–48 s | A side view explains the loose foundation. |
| 4 | 48–64 s | Flint powers up but gets pushed to the edge. |
| 5 | 64–80 s | Atlas leaps and cracks the stone. Flint blasts the platform. |
| 6 | 80–96 s | Atlas lands outside the ring. A replay reveals how Flint won. |

Every shot specifies its `act`, `frames` (45–120), `scene`, `flint` and `atlas` poses, `effect`, uppercase `caption`, clean `narration` and optional `ttsText`. The [validator](scripts/check-audio.mjs) checks all six acts, the 2,880-frame total, accepted values and audio alignment.

The default centered captions last for one shot. For the rapid Piper-synced version, set `wordCaptions` in Studio or use this command.

```sh
npm run render -- --props='{"wordCaptions":true}'
```

[src/Fighter.tsx](src/Fighter.tsx) draws both articulated fighters. [src/Stage.tsx](src/Stage.tsx) draws the field and scenery. Run `npm run plates` after terrain changes to refresh the cached Three.js camera views. [src/Effects.tsx](src/Effects.tsx) draws diagrams, auras, shockwaves and comic impact rays. [src/index.tsx](src/index.tsx) choreographs the ring, camera moves, strikes and captions. The `drop` sound and impact animation both land 65% into a shot.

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

[Before mixing](scripts/audio.py), Piper reads `ttsText` when supplied and otherwise reads `narration`. Keep one spoken token per written token. For instance, write “heartbeat” and speak “heart-beat”. Hyphenate multi-part pronunciations. Use words known to PocketSphinx’s English dictionary. Write numbers as words. Shorten lines that need over 1.5× speed.

PocketSphinx aligns the spoken transcript to the tempo-adjusted voice. Word starts are rounded to local frames and very short words may share a cue with one neighbor. Word mode uses the clean narration for its text. The final mix adds filtered air, bass transients and rising energy tones. Each 24 kHz mono WAV contains exactly 800 samples per video frame.
