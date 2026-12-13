import { readFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const shots = read("src/timeline.json"),
  cues = read("src/cues.json");
const poses = [
  "idle_pockets",
  "hands_out",
  "gatling_fists",
  "stretched_hit",
  "laughing",
  "hand_sign",
  "knocked_back",
];
const scenes =
  "wide eyes fingers future red repel vista gojo rush gap luffy memory map hit orbs fuse blast ruins grab sign giant fall flight win".split(
    " ",
  );
if (shots.length !== cues.length)
  throw Error("Run npm run audio to refresh cue count");
shots.forEach((s, i) => {
  const c = cues[i],
    wav = readFileSync(`public/audio/${i}.wav`);
  if (
    !scenes.includes(s.scene) ||
    !poses.includes(s.gojo) ||
    !poses.includes(s.luffy) ||
    !Number.isSafeInteger(s.frames) ||
    s.frames < 1 ||
    !s.narration.trim() ||
    !"none rush barrier steam crack pulse draw charge fusion blast rubble drop"
      .split(" ")
      .includes(s.effect)
  )
    throw Error("Invalid timeline beat " + i);
  if (
    c.frames !== s.frames ||
    c.effect !== s.effect ||
    c.line !== (s.ttsText ?? s.narration) ||
    !c.line.trim() ||
    c.words.map((w) => w.text).join(" ") !== s.narration.toUpperCase() ||
    c.words[0].from !== 0 ||
    c.words.some(
      (w, k) =>
        !Number.isInteger(w.from) ||
        w.from >= s.frames ||
        w.text.split(" ").length > 2 ||
        (k && c.words[k - 1].from >= w.from),
    ) ||
    wav.length !== 44 + 1600 * s.frames ||
    wav.readUInt32LE(24) !== 24000 ||
    !wav.subarray(44).some(Boolean)
  )
    throw Error("Regenerate audio and captions for beat " + i);
});
console.log(
  shots.length,
  "beats,",
  shots.reduce((n, b) => n + b.frames, 0),
  "frames,",
  cues.flatMap((c) => c.words).length,
  "synced captions",
);
