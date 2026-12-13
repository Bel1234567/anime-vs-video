import { readFileSync, writeFileSync } from "node:fs";
const shots = JSON.parse(readFileSync("src/timeline.json", "utf8"));
let frame = 0;
const time = (f) =>
  new Date(Math.round((f * 1000) / 30))
    .toISOString()
    .slice(11, 23)
    .replace(".", ",");
const timed = shots.map(({ frames, narration }, i) => {
  const start = frame;
  frame += frames;
  return [i + 1, time(start) + " --> " + time(frame), narration].join("\n");
});
writeFileSync("narration.txt", shots.map((s) => s.narration).join("\n") + "\n");
writeFileSync("narration.srt", timed.join("\n\n") + "\n");
