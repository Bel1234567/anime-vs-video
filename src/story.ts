import shots from "./timeline.json";
export type Beat = (typeof shots)[number];
export let duration = 0;
export const beats = shots.map((shot) => {
  const start = duration;
  duration += shot.frames;
  return { shot, start };
});
