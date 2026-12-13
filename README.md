# Kai vs Nyx

A silent, vertical anime-style matchup built with Remotion and React. The **Versus** composition is 1080 × 1920 at 30 fps. The 96-second cut has 44 shots across six acts. It includes brief high-contrast flashes and camera shake.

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
| `npm run render` | Export the full H.264 video to `out/versus.mp4`. |

Remotion can download Chrome Headless Shell on the first render. To use an existing Chromium installation on Linux, run `npm run render -- --browser-executable=/usr/bin/chromium`. The same flag works with `npm run still`. Generated files are ignored by Git.

## Edit the cut

Change the ordered array in [src/timeline.json](src/timeline.json). Each item starts immediately after the preceding one. For example, this shot lasts 1.5 seconds.

```json
{
  "frames": 45,
  "view": "nyx",
  "caption": "Nyx",
  "label": "Speed  /  1 – 1",
  "zoom": 1.21,
  "effects": ["flash", "aura", "shake"]
}
```

- **frames** is a positive whole number. The composition duration is their sum. Keep the sum at **2,880 frames** for 96 seconds. Each beat in this cut runs 45–105 frames (1.5–3.5 seconds).
- **view** selects `split`, `kai` or `nyx`.
- **caption** is the centered headline. **label** is the smaller gold tag. Both display in uppercase. Keep the text short and check the first frame of each shot for the largest type. Scores are written into labels by hand.
- **zoom** sets the final camera scale. Use 1 for no sustained zoom. Each shot begins with a short punch-in.
- **effects** accepts any combination of `shake` (decaying camera shake), `flash` (four grayscale frames), `aura` (purple energy) and `haki` (radial impact lines and lightning). Use `[]` to turn these off.

## Replace the artwork

[src/Fighter.tsx](src/Fighter.tsx) draws the portraits in SVG. The `nyx` flag selects the character. Keep the eyes near y = 450 in the 1080-wide panel when replacing the drawing. [src/index.tsx](src/index.tsx) contains the backgrounds, framing, effects, captions, name tags and composition settings. All motion uses the current frame, so scrubbing and rendering produce the same poses. No external images or audio files are required.
