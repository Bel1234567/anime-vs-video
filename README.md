# Kai vs Nyx · First to three

A 96-second narrated fight in a single full-screen Three.js scene. The 32 shots total 2,880 frames at 30 fps. Remotion exports a vertical 1080 × 1920 H.264 MP4 with AAC sound. The edit includes brief flashes, grayscale sequences and camera shake.

## Run it

Use Node.js 22 or 24, npm and a WebGL 2 capable browser. The fonts and 32 mixed WAVs are bundled.

```sh
npm ci
npm run preview
npm run still
npm run build
npm run render
```

In Studio select **Versus**. The still goes to `out/poster.png`. Build checks the timeline, audio and TypeScript and bundles the project into `build/`. Render writes `out/versus.mp4`. Both output directories are ignored by Git.

Still and render use `--gl=angle-egl` for WebGL on Linux with EGL. On systems without EGL, change both script flags to `--gl=swangle` for SwiftShader. The CLI can download Chrome Headless Shell. To use a local Chromium installation on Linux, run `npm run render -- --browser-executable=/usr/bin/chromium --concurrency=2`. For a quick test, append `--frames=0-89` to render only the opening three seconds to the same output path.

## Story

| Seconds | Location and action |
| --- | --- |
| 0–12 | Field introductions and the opening dash |
| 12–24 | Strike range, evasion and Nyx’s first point |
| 24–36 | Canyon defense and a blocked exit |
| 36–48 | Kai counters to tie the score |
| 48–60 | A feint gives Nyx a 2–1 lead |
| 60–72 | Kai expands his attack radius to equalize |
| 72–84 | Energy clash and a frozen instant |
| 84–96 | The final jump, knockback and Nyx’s 3–2 victory |

## Edit the fight

[src/timeline.json](src/timeline.json) is an ordered array. [src/story.ts](src/story.ts) accumulates the frame counts for both animation and audio. Keep their sum at 2,880 for this cut.

- **scene** selects `field`, `canyon`, `void` or `clash`.
- **camera** selects `wide_establishing`, `close_up`, `dynamic_push`, `low_angle_clash`, `cutaway_diagram` or `shake`. Set **focus** to `A` for Kai or `B` for Nyx in close-ups, and `both` for paired shots.
- **fighterA** and **fighterB** each have a **position** and **to** in world units [x, y, z]. The arena floor is y = 0 and positive z points toward the main camera. Set **scale** above zero and **aura** to `none`, `ember` or `violet`. Choose a **pose** from `stance`, `dash`, `strike`, `block`, `beam_or_orb`, `impact_knockback` and `defeated`.
- **effect** accepts `none`, `grayscale_flash`, `purple_burst`, `shockwave`, `giant_impact` or `diagram_overlay`. Pair the last one with the cutaway camera and a **diagram** of `reach`, `wall`, `feint` or `radius`.
- **score** is [Kai, Nyx]. **caption** contains one to three uppercase words. **narration** is the clean script. Optional **ttsText** overrides only the spoken pronunciation.

[src/Stage.tsx](src/Stage.tsx) sets the camera position, target and FOV for each frame. It also controls environment geometry, travel and hit-stop. [src/Fighter.tsx](src/Fighter.tsx) animates the joints, scarf, hair and energy. [src/index.tsx](src/index.tsx) mounts the ThreeCanvas, tactical overlays, scoreboard and audio sequences.

## Regenerate local narration

For regeneration, install FFmpeg on PATH and set up Python 3.12 once. On macOS or Linux run the following from the project root.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install piper-tts==1.3.0 numpy
python -m piper.download_voices --download-dir .voices en_US-joe-medium
npm run audio
```

After setup, activate the environment and run `npm run audio` whenever you change timing, shot order, caption, camera, effect or speech. Commit the generated WAV files and cue manifest with the timeline. [Piper Joe](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/joe/medium/MODEL_CARD) runs locally. FFmpeg fits speech without shifting pitch. Shorten any line that needs more than 1.5× speed.

[scripts/audio.py](scripts/audio.py) mixes bass impacts, filtered air and a pulsing tone with the narration. Each 24 kHz mono clip contains 800 samples per frame and starts at the shot’s first frame. Preview, render and build check the clips and timeline before starting.
