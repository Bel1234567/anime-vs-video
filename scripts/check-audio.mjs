import { readFileSync } from "node:fs";
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const shots = read("src/timeline.json"),
  cues = read("src/cues.json");
const poses = "guard ready dash strike power wind hurt win".split(" ");
const scenes =
  "wide flint atlas rule tile dash volley low clash map slide back charge recoil bait leap dodge smash blast shift land verdict mapwin win".split(
    " ",
  );
if (
  shots.reduce((sum, b) => sum + b.frames, 0) !== 2880 ||
  shots[0]?.act !== 1 ||
  shots.at(-1)?.act !== 6
)
  throw Error("Expected six acts over 2880 frames");
if (shots.length !== cues.length)
  throw Error("Run npm run audio to refresh cue count");
shots.forEach((s, i) => {
  const c = cues[i],
    wav = readFileSync(`public/audio/${i}.wav`);
  if (
    !scenes.includes(s.scene) ||
    !poses.includes(s.flint) ||
    !poses.includes(s.atlas) ||
    !Number.isSafeInteger(s.frames) ||
    s.frames < 45 ||
    s.frames > 120 ||
    !Number.isInteger(s.act) ||
    (i > 0 && ![0, 1].includes(s.act - shots[i - 1].act)) ||
    !/^[A-Z]+(?: [A-Z]+){0,2}!?$/.test(s.caption) ||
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
