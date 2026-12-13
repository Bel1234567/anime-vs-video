import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const shots = read("src/timeline.json");
const cues = read("public/audio/cues.json");

shots.forEach(({ caption, frames, effect, camera, narration, ttsText }, i) => {
  const line = ttsText === undefined ? narration : ttsText;
  if (!narration?.trim() || !line?.trim()) {
    throw new Error(`Missing narration or empty ttsText at beat ${i}`);
  }
  const cue = [caption, frames, effect, camera, line];
  const wav = readFileSync(`public/audio/${i}.wav`);
  // The generator writes a 44-byte PCM header, then 24 kHz mono int16.
  if (
    JSON.stringify(cues[i]) !== JSON.stringify(cue) ||
    wav.length !== 44 + frames * 1600 ||
    wav.readUInt32LE(24) !== 24000 ||
    !wav.subarray(44).some(Boolean)
  ) {
    throw new Error(
      `Beat ${i} (${caption}) needs new audio. Run npm run audio.`,
    );
  }
});
console.log(`Verified ${shots.length} audio cues.`);

const poses = [
  "stance",
  "dash",
  "strike",
  "block",
  "beam_or_orb",
  "impact_knockback",
  "defeated",
];
function vector(v) {
  return Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
}
function fighter(spec) {
  return (
    spec &&
    poses.includes(spec.pose) &&
    vector(spec.position) &&
    vector(spec.to) &&
    Number.isFinite(spec.scale) &&
    spec.scale > 0 &&
    ["ember", "violet", "none"].includes(spec.aura)
  );
}
for (const [i, b] of shots.entries()) {
  const diagram = b.effect === "diagram_overlay";
  if (
    !Number.isSafeInteger(b.frames) ||
    b.frames < 6 ||
    !["field", "canyon", "void", "clash"].includes(b.scene) ||
    ![
      "wide_establishing",
      "close_up",
      "dynamic_push",
      "low_angle_clash",
      "cutaway_diagram",
      "shake",
    ].includes(b.camera) ||
    !["A", "B", "both"].includes(b.focus) ||
    ![
      "none",
      "grayscale_flash",
      "purple_burst",
      "shockwave",
      "giant_impact",
      "diagram_overlay",
    ].includes(b.effect) ||
    diagram !== (b.camera === "cutaway_diagram") ||
    (diagram
      ? !["reach", "wall", "feint", "radius"].includes(b.diagram)
      : b.diagram !== undefined) ||
    !fighter(b.fighterA) ||
    !fighter(b.fighterB) ||
    !b.caption.trim() ||
    b.caption !== b.caption.toUpperCase() ||
    b.caption.trim().split(/\s+/).length > 3 ||
    b.score.length !== 2 ||
    !b.score.every((n) => Number.isInteger(n) && n >= 0 && n <= 3)
  )
    throw new Error(`Invalid scene data at beat ${i} (${b.caption})`);
}
console.log(
  "Validated 3D timeline:",
  shots.reduce((n, b) => n + b.frames, 0),
  "frames",
);
