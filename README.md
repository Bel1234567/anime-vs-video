# Kai vs Nyx

A narrated, vertical anime-style matchup built with Remotion and React. The **Versus** composition is 1080 × 1920 at 30 fps. The 96-second cut has 44 shots across six acts. It includes brief high-contrast flashes and camera shake.

## Act guide

Blank lines in the timeline separate the acts. Frame numbers below include the first and last frame of each act.

| Time | Frames | Act | Beats |
| --- | --- | --- | --- |
| 0–12 s | 0–359 | Matchup and stakes | 4 |
| 12–30 s | 360–899 | Opening blitz and speed clash | 9 |
| 30–48 s | 900–1439 | Defense and tactics | 8 |
| 48–68 s | 1440–2039 | Transformation and power surge | 9 |
| 68–88 s | 2040–2639 | Final clash | 11 |
| 88–96 s | 2640–2879 | Verdict and outro | 3 |

The original [15-second prototype](https://github.com/Bel1234567/anime-vs-video/tree/e90356d501f0c2c838250a57a04a50a2820e16f3) is available in Git history.

## Run locally

Use Node.js 22 or 24 and npm. Run these commands from the repository root.

| Command | Result |
| --- | --- |
| `npm ci` | Install the locked dependencies, including local Anton and Barlow Condensed fonts. |
| `npm run preview` | Open Remotion Studio. Select **Versus** and press Space to play. |
| `npm run build` | Type-check the source and create the browser bundle in `build/`. |
| `npm run still` | Save frame 20 to `out/poster.png`. |
| `npm run render` | Export the full H.264 video with AAC audio to `out/versus.mp4`. |

Remotion can download Chrome Headless Shell on the first render. To use an existing Chromium installation on Linux, run `npm run render -- --browser-executable=/usr/bin/chromium`. The same flag works with `npm run still`. Generated files are ignored by Git.

## Narration and sound effects

The 44 mixed WAVs in `public/audio/` are included. No speech service, Python installation or API key is needed for normal playback or rendering. Each clip plays inside its shot's Remotion sequence, starting at the same frame. At 24 kHz and 30 fps each frame uses exactly 800 mono samples.

Edit each beat in [src/timeline.json](src/timeline.json). Write the clean sentence in `narration`. Piper reads that sentence unless the beat includes a nonempty `ttsText` pronunciation override. The renderer displays only `caption` and `label`. For example, use “Haki clash!” in narration and “Hah-kee clash!” for speech.

The generator uses the local [Piper Joe voice](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_US/joe/medium/MODEL_CARD) and FFmpeg for pitch-preserving timing adjustments. It rejects lines that need more than 1.5× speed. Shorten those lines and try again.

For regeneration only, install FFmpeg on your PATH and set up Python 3.12 once from the repo root (macOS/Linux).

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install piper-tts==1.3.0 numpy
python -m piper.download_voices --download-dir .voices en_US-joe-medium
```

With that environment active, run `npm run audio` after editing captions, timing, zoom, effects or spoken lines. Synthesis runs offline once the model is downloaded. Then run `npm run build` and `npm run render`. Commit the regenerated WAVs and `public/audio/cues.json` with your edits. Preview, build and render check the cue list and clip lengths first.

[scripts/audio.py](scripts/audio.py) adds a bass hit on shake, a filtered whoosh before cuts with Haki or flash, and a low pulsing tone under aura shots. Zoom at 1.4 or above boosts the hit. Each mix fades at the edges to prevent clicks.

## Edit the cut

Change the ordered array in [src/timeline.json](src/timeline.json). Each item starts immediately after the preceding one. For example, this shot lasts 1.5 seconds.

```json
{
  "frames": 45,
  "view": "nyx",
  "caption": "Nyx",
  "label": "Speed  /  1 – 1",
  "narration": "Speed goes to Nyx.",
  "ttsText": "Speed goes to Nicks.",
  "kaiPose": "hit",
  "nyxPose": "attack",
  "zoom": 1.21,
  "effects": ["flash", "aura", "shake"]
}
```

- **frames** is a positive whole number. The composition duration is their sum. Keep the sum at **2,880 frames** for 96 seconds. Each beat in this cut runs 45–105 frames (1.5–3.5 seconds).
- **view** selects `split`, `kai` or `nyx`.
- **kaiPose** and **nyxPose** each accept `idle`, `attack`, `guard`, `powerup` or `hit`. Both apply in split view. Solo shots use the visible fighter’s pose. Pose changes alone require no new audio. [src/Pose.tsx](src/Pose.tsx) controls the motion, glove, arcs and background energy.
- **caption** is the centered headline. **label** is the smaller gold tag. Both display in uppercase. Keep the text short and check the first frame of each shot for the largest type. Scores are written into labels by hand.
- **zoom** sets the final camera scale. Use 1 for no sustained zoom. Each shot begins with a short punch-in.
- **effects** accepts any combination of `shake` (decaying camera shake), `flash` (four grayscale frames), `aura` (purple energy) and `haki` (radial impact lines and lightning). Use `[]` to turn these off.

## Replace the artwork

[src/Fighter.tsx](src/Fighter.tsx) draws the portraits in SVG. The `nyx` flag selects the character. Keep the eyes near y = 450 in the 1080-wide panel when replacing the drawing. [src/index.tsx](src/index.tsx) contains the backgrounds, framing, effects, captions, name tags and composition settings. All motion uses the current frame, so scrubbing and rendering produce the same poses. No external images or audio files are required.
