import { readFileSync } from "node:fs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const shots = read("src/timeline.json");
const cues = read("public/audio/cues.json");

shots.forEach(({ caption, frames, effects, zoom, narration, ttsText }, i) => {
  const line = ttsText === undefined ? narration : ttsText;
  if (!narration?.trim() || !line?.trim()) {
    throw new Error(`Missing narration or empty ttsText at beat ${i}`);
  }
  const cue = [caption, frames, effects, zoom, line];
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
