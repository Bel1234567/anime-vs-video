# Kai vs Nyx

A silent, vertical anime-style matchup built with Remotion and React. The **Versus** composition is 1080 × 1920 at 30 fps. Twelve shots cover a face-off, four comparisons, a tiebreak and a winner in 15 seconds. The sample includes brief high-contrast flashes and camera shake.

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

- **frames** is a positive whole number. The composition duration is their sum. For a 96-second edit, add or extend shots until they total **2,880 frames**. No code change is needed.
- **view** selects `split`, `kai` or `nyx`.
- **caption** is the centered headline. **label** is the smaller gold tag. Both display in uppercase. Keep the text short and check the first frame of each shot for the largest type. Scores are written into labels by hand.
- **zoom** sets the final camera scale. Use 1 for no sustained zoom. Each shot begins with a short punch-in.
- **effects** accepts any combination of `shake` (decaying camera shake), `flash` (four grayscale frames), `aura` (purple energy) and `haki` (radial impact lines and lightning). Use `[]` to turn these off.

## Replace the artwork

[src/Fighter.tsx](src/Fighter.tsx) draws the portraits in SVG. The `nyx` flag selects the character. Keep the eyes near y = 450 in the 1080-wide panel when replacing the drawing. [src/index.tsx](src/index.tsx) contains the backgrounds, framing, effects, captions, name tags and composition settings. All motion uses the current frame, so scrubbing and rendering produce the same poses. No external images or audio files are required.
