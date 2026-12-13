import type { Beat } from "./story";
export type Vec = [number, number, number];
type PartProps = {
  at: Vec;
  size: Vec;
  c: string;
  rot?: Vec;
  shape?: "box" | "gem" | "spike";
  lit?: boolean;
};
export function Part({
  at,
  size,
  c,
  rot,
  shape = "box",
  lit = false,
}: PartProps) {
  return (
    <mesh position={at} scale={size} rotation={rot}>
      {shape === "box" ? (
        <boxGeometry />
      ) : shape === "gem" ? (
        <dodecahedronGeometry args={[0.5]} />
      ) : (
        <coneGeometry args={[0.5, 1, 5]} />
      )}
      {lit ? (
        <meshBasicMaterial color={c} />
      ) : (
        <meshLambertMaterial flatShading color={c} />
      )}
    </mesh>
  );
}
export const gold = "#ffb12b",
  purple = "#bf79ff";
const ink = "#17182e",
  slate = "#383850";
export function Fighter({
  spec,
  nyx,
  pos,
  t,
  f,
}: {
  spec: Beat["fighterA"];
  nyx: boolean;
  pos: Vec;
  t: number;
  f: number;
}) {
  const { pose, aura, scale } = spec;
  const run = pose === "dash",
    hit = pose === "impact_knockback",
    down = pose === "defeated",
    guard = pose === "block",
    cast = pose === "beam_or_orb";
  const punch = pose === "strike" ? Math.exp(-3.2 * t) : 0;
  const stride = Math.sin(f * 0.45),
    breath = Math.sin(f * 0.14);
  const lean = down
    ? 0
    : hit
      ? -0.7 * Math.sin(t * 2.5)
      : run
        ? 0.65
        : guard
          ? 0.28
          : cast
            ? -0.14
            : 0.1 + 0.32 * punch;
  const hot = nyx ? purple : gold,
    cloth = nyx ? "#7335d6" : "#f14020",
    hair = nyx ? "#eee3ff" : "#262035";
  const facing = nyx ? -1 : 1;
  const height = down
    ? 0.33
    : hit
      ? 1.02 + 0.6 * Math.sin(Math.PI * t)
      : run
        ? 0.83 + 0.09 * Math.abs(stride)
        : guard
          ? 0.86
          : 0.99 + 0.026 * breath;
  return (
    <group position={pos} scale={scale}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.014, 0]}
        scale={[0.86, 0.44, 1]}
      >
        <circleGeometry args={[1, 24]} />
        <meshBasicMaterial
          color="#100e23"
          transparent
          opacity={hit ? 0.22 : 0.52}
        />
      </mesh>
      <group rotation={[0, facing * (run ? 1.42 : 1.12 + 0.21 * punch), 0]}>
        {aura !== "none" &&
          Array.from({ length: 10 }, (_, i) => {
            const y = (i * 0.67 + f * 0.057) % 2.6;
            return (
              <Part
                key={i}
                at={[
                  Math.cos(i * 2.4) * 0.66,
                  y,
                  -0.44 + Math.sin(i * 2.4) * 0.39,
                ]}
                size={[0.055, 0.24 + 0.4 * (1 - y / 2.6), 0.055]}
                rot={[-(run ? 1.18 : 0.2), 0, 0]}
                shape="spike"
                c={aura === "ember" ? gold : purple}
                lit
              />
            );
          })}
        <group position={[0, height, 0]} rotation={[down ? -1.53 : 0, 0, 0]}>
          {[-1, 1].map((side) => {
            const bend = down
              ? 0.1
              : run
                ? 0.83 + 0.45 * side * stride
                : guard
                  ? 0.86
                  : 0.46;
            const kick = down
              ? 0
              : hit
                ? -0.74
                : run
                  ? side * stride * 0.94 - 0.36
                  : side * 0.47 - bend * 0.5;
            return (
              <group
                key={side}
                position={[0.16 * side, 0, 0]}
                rotation={[kick, 0, 0.16 * side]}
              >
                <Part
                  at={[0, -0.25, 0]}
                  size={[0.34, 0.63, 0.39]}
                  c={slate}
                  shape="gem"
                />
                <group position={[0, -0.48, 0]} rotation={[bend, 0, 0]}>
                  <Part at={[0, -0.2, 0]} size={[0.235, 0.46, 0.244]} c={ink} />
                  <Part
                    at={[0, -0.13, 0.09]}
                    size={[0.25, 0.09, 0.115]}
                    c={cloth}
                  />
                  <Part
                    at={[0, -0.435, 0.071]}
                    size={[0.27, 0.185, 0.41]}
                    c={ink}
                  />
                </group>
              </group>
            );
          })}
          <group rotation={[lean, facing * (0.24 - 0.52 * punch), 0]}>
            <Part
              at={[0, 0.41, 0]}
              size={[0.92, 1.19, 0.61]}
              c={nyx ? "#312750" : "#34334b"}
              shape="gem"
            />
            <Part at={[0, 0.1, 0]} size={[0.66, 0.17, 0.51]} c={cloth} />
            <Part
              at={[0, 0.55, 0.26]}
              size={[0.19, 0.19, 0.065]}
              c={hot}
              rot={[0, 0, 0.785]}
              lit
            />
            {/* Scarf tails trail the torso, oscillating independently. */}
            {[0, 1].map((i) => (
              <group
                key={i}
                position={[0, 0.88, -0.2]}
                rotation={[0.22 + i * 0.29 - 0.14 * breath - lean, i * 0.35, 0]}
              >
                <Part at={[0, 0, -0.59]} size={[0.21, 0.07, 1.25]} c={cloth} />
                <Part
                  at={[0, 0.05, -1.31]}
                  size={[0.18, 0.05, 0.38]}
                  rot={[0.31 + 0.22 * stride, 0, 0]}
                  c={hot}
                />
              </group>
            ))}
            <group
              position={[0, 1.22, 0]}
              rotation={[
                -lean * 0.74 + (guard ? 0.22 : 0),
                -facing * 0.29,
                hit ? 0.22 : 0,
              ]}
            >
              <Part
                at={[0, 0, 0]}
                size={[0.88, 0.95, 0.87]}
                c="#ffbc8a"
                shape="gem"
              />
              <Part
                at={[0, -0.145, 0.19]}
                size={[0.85, 0.52, 0.61]}
                c={ink}
                shape="gem"
              />
              <Part
                at={[0, -0.36, 0]}
                size={[0.91, 0.36, 0.88]}
                c={cloth}
                shape="gem"
              />
              <Part
                at={[0, 0.235, -0.08]}
                size={[1, 0.76, 1]}
                c={hair}
                shape="gem"
              />
              {Array.from({ length: 9 }, (_, i) => (
                <Part
                  key={i}
                  shape="spike"
                  at={[
                    0.33 * Math.cos(i * 2.4),
                    0.44 + 0.08 * Math.sin(i),
                    0.31 * Math.sin(i * 2.4) - 0.15,
                  ]}
                  size={[0.42, nyx ? 0.53 : 0.72, 0.44]}
                  rot={[-0.48 - 0.07 * breath, 0, -0.52 * Math.cos(i * 2.4)]}
                  c={hair}
                />
              ))}
              {nyx && (
                <Part
                  shape="spike"
                  at={[0, -0.04, -0.63]}
                  size={[0.55, 1.48, 0.56]}
                  rot={[2.54 + 0.13 * breath, 0, 0]}
                  c="#cab3ff"
                />
              )}
              {[-1, 1].map((side) => (
                <group
                  key={side}
                  position={[side * 0.166, 0.058, 0.384]}
                  rotation={[
                    0,
                    side * 0.33,
                    side * (hit ? -0.18 : 0.17 + punch * 0.1),
                  ]}
                >
                  <Part at={[0, 0, 0]} size={[0.29, 0.138, 0.075]} c={ink} />
                  <Part
                    at={[0, -0.013, 0.042]}
                    size={[0.206, hit || down ? 0.012 : 0.061, 0.02]}
                    c={cast ? "white" : hot}
                    lit
                  />
                  <Part
                    at={[side * 0.16, 0.11, -0.11]}
                    size={[0.14, 0.48, 0.21]}
                    shape="spike"
                    rot={[0.24, 0, 3.06]}
                    c={hair}
                  />
                </group>
              ))}
            </group>
            {[-1, 1].map((side) => {
              const lead = side === -facing;
              const thrust = lead ? punch : 0;
              const swing = cast
                ? -1.52
                : guard
                  ? -0.94
                  : hit
                    ? 0.95
                    : run
                      ? side * stride * 1.24
                      : (lead ? -0.57 : -0.16) - thrust * 1.4;
              const elbow = cast
                ? -0.3
                : guard
                  ? -1.88
                  : hit
                    ? -0.25
                    : run
                      ? -1.03
                      : -1.38 * (1 - thrust);
              return (
                <group
                  key={side}
                  position={[side * 0.4, 0.69, 0]}
                  rotation={[swing, 0, side * 0.14]}
                >
                  <Part
                    at={[0, 0, 0]}
                    size={[0.47, 0.44, 0.47]}
                    c={cloth}
                    shape="gem"
                  />
                  <Part
                    at={[0, -0.24, 0]}
                    size={[0.236, 0.48, 0.25]}
                    c={slate}
                  />
                  <group position={[0, -0.43, 0]} rotation={[elbow, 0, 0]}>
                    <Part at={[0, -0.2, 0]} size={[0.28, 0.38, 0.29]} c={ink} />
                    <Part
                      at={[0, -0.31, 0]}
                      size={[0.3, 0.086, 0.3]}
                      c={hot}
                      lit
                    />
                    <Part
                      at={[0, -0.48, 0]}
                      size={[0.405, 0.44, 0.42]}
                      c={cloth}
                      shape="gem"
                    />
                  </group>
                </group>
              );
            })}
          </group>
        </group>
        {cast && (
          <group
            position={[0, 1.69, 1.05]}
            scale={0.58 + 0.21 * t + 0.035 * stride}
          >
            <Part at={[0, 0, 0]} size={[1, 1, 1]} shape="gem" c="#fffada" lit />
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[i + f * 0.062, i * 2 + 0.04 * f, 0]}>
                <torusGeometry args={[0.61, 0.048, 5, 28]} />
                <meshBasicMaterial color={hot} />
              </mesh>
            ))}
          </group>
        )}
        {guard && (
          <mesh position={[0, 1.67, 0.86]} rotation={[0, 0, f * 0.03]}>
            <torusGeometry args={[0.68, 0.037, 5, 6]} />
            <meshBasicMaterial color={hot} />
          </mesh>
        )}
      </group>
    </group>
  );
}
