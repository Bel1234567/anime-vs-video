import { Composition, registerRoot, useCurrentFrame } from "remotion";
import { Stage } from "./Stage";
function Plate() {
  const f = useCurrentFrame();
  return (
    <Stage
      scene={f === 4 ? "ruins" : f === 5 ? "flight" : "wide"}
      t={[0, 0.52, 0.94, 0.32, 0.16, 0.68][f]}
      scorched={f >= 3}
    />
  );
}
registerRoot(() => (
  <Composition
    id="Meadow"
    component={Plate}
    durationInFrames={6}
    fps={30}
    width={1080}
    height={1920}
  />
));
