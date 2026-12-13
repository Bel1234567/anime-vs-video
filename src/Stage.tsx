import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import { Fighter, Part, type Vec, gold, purple } from "./Fighter";
import type { Beat } from "./story";

function Lens({
  shot,
  a,
  b,
  t,
  f,
}: {
  shot: Beat;
  a: Vec;
  b: Vec;
  t: number;
  f: number;
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  useLayoutEffect(() => {
    const s = t * t * (3 - 2 * t);
    const orbit = s * 2 - 1;
    const focus = shot.focus === "A" ? a : b;
    const dir = shot.focus === "A" ? 1 : -1;
    const mid = (a[0] + b[0]) / 2;
    let eye: Vec,
      target: Vec = [mid * 0.6, 1.27 + 0.12 * s, 0],
      fov = 45 - 3 * s;
    switch (shot.camera) {
      case "wide_establishing":
        eye = [-3 + 5 * s, 4.6 - 2.7 * s, 12.9 - 3.6 * s];
        fov = 50 - 5 * s;
        break;
      case "dynamic_push":
        eye = [1.65 * orbit, 2.9 - 1.6 * s, 10 - 3.9 * s];
        break;
      case "low_angle_clash":
        eye = [-1.7 * orbit, 0.34 + 0.38 * s, 7.25 - 1.42 * s];
        break;
      case "cutaway_diagram":
        eye = [orbit * 0.8, 10 - s, 3.3 + s];
        target = [mid, 0.25 + 0.18 * s, 0];
        fov = 53 - 2 * s;
        break;
      case "close_up":
        eye = [
          focus[0] + dir * (1.1 + orbit * 0.55),
          2.6 - 0.75 * s,
          4.1 - 0.95 * s,
        ];
        target = [focus[0] + dir * 0.35, 1.87 + 0.23 * s, 0];
        fov = 39 - 4 * s;
        break;
      case "shake": {
        const amp = 0.19 * Math.exp(-f / 8);
        eye = [
          orbit + amp * Math.sin(f * 24),
          1.63 + amp * Math.cos(f * 13),
          6.2 + 3.25 * s,
        ];
        fov = 43 + 3 * s;
        break;
      }
      default:
        throw Error("Bad camera");
    }
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }, [camera, a, b, shot, f, t]);
  return null;
}

export const palette = {
  field: ["#3577aa", "#ffce97", "#526558", "#365369", "#fff4b2"],
  canyon: ["#712c50", "#ff915e", "#803f43", "#b44c36", "#ffce67"],
  void: ["#09091c", "#2f3959", "#161b31", "#495477", "#8fdaff"],
  clash: ["#140635", "#953de7", "#302048", "#422778", "#ef99ff"],
};
function SetDesign({ scene, f }: { scene: Beat["scene"]; f: number }) {
  const [, haze, floor, rock, line] = palette[scene as keyof typeof palette];
  const canyon = scene === "canyon",
    dark = scene === "void" || scene === "clash";
  return (
    <>
      <fog attach="fog" args={[haze, 9, 26]} />
      <hemisphereLight intensity={1.75} color="#fff6f1" groundColor="#aa91ff" />
      <directionalLight position={[4, 7, 4]} intensity={2.05} />
      <directionalLight position={[-3, 4, -6]} color={line} intensity={3} />
      <mesh position={[0, -0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[22, 48]} />
        <meshBasicMaterial color={floor} />
      </mesh>
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[5, 5.4, 0.7, 24]} />
        <meshLambertMaterial
          color={dark ? "#302546" : canyon ? "#b86a50" : "#95857e"}
        />
      </mesh>
      {[1.45, 2.85, 4.6, 4.76].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <ringGeometry args={[r, r + 0.036, 64]} />
          <meshBasicMaterial color={line} />
        </mesh>
      ))}
      {dark && (
        <gridHelper args={[32, 32, rock, rock]} position={[0, 0.004, 0]} />
      )}
      {Array.from({ length: 24 }, (_, i) => {
        const angle = ((i * 2.4) % 3.6) - 1.8,
          r = 8 + (i % 6);
        const h = (canyon ? 6 : 2.4) + ((i * 7) % 11) * 0.32;
        return (
          <group
            key={i}
            position={[Math.sin(angle) * r, 0, -Math.cos(angle) * r]}
          >
            {!dark ? (
              <Part
                at={[0, h * 0.24, 0]}
                size={canyon ? [3, h, 3] : [6, h, 7]}
                shape={canyon ? "gem" : "spike"}
                rot={[0, i, 0.14]}
                c={rock}
              />
            ) : (
              <Part
                at={[0, 2 + Math.sin(i + f * 0.04), 0]}
                size={[0.58, h, 0.61]}
                rot={[i * 0.12, i + f * 0.02, 0.35]}
                c={rock}
                shape="gem"
              />
            )}
            {i % 3 === 0 && (
              <Part
                at={[0, h * 0.4, 0]}
                size={[0.21, h * 1.1, 0.21]}
                c={line}
                lit
              />
            )}
          </group>
        );
      })}
      {canyon &&
        [-1, 1].map((i) => (
          <group key={i} position={[i * 3.6, 0, -2.9]}>
            <Part at={[0, 2, 0]} size={[0.93, 4, 1]} c="#97402d" />
            <Part at={[0, 4, 0]} size={[1.4, 0.4, 1.3]} c="#e88e53" />
          </group>
        ))}
      {scene === "clash" &&
        [3, 3.2, 4.4].map((r) => (
          <mesh
            key={r}
            position={[0, 2, -5]}
            rotation={[0.2, 0, f * 0.006 * r]}
          >
            <torusGeometry args={[r, 0.042, 5, 12]} />
            <meshBasicMaterial color={line} />
          </mesh>
        ))}
    </>
  );
}

function travel(spec: Beat["fighterA"], t: number): Vec {
  const p =
    spec.pose === "dash"
      ? 1 - (1 - t) ** 3
      : spec.pose === "impact_knockback"
        ? 1 - (1 - t) ** 4
        : t * t * (3 - 2 * t);
  const [x, y, z] = spec.position.map((v, i) => v + (spec.to[i] - v) * p);
  return [x, y, z + (spec.pose === "dash" ? 0.42 * Math.sin(t * Math.PI) : 0)];
}
export function Stage({ shot, frame }: { shot: Beat; frame: number }) {
  const impact = ["grayscale_flash", "giant_impact", "shockwave"].includes(
    shot.effect,
  );
  const f = impact ? Math.max(0, frame - 5) : frame;
  const t = f / (shot.frames - 1 - (impact ? 5 : 0));
  const a = travel(shot.fighterA, t),
    b = travel(shot.fighterB, t);
  const burst = shot.effect === "purple_burst";
  const hue = burst ? purple : shot.effect === "giant_impact" ? gold : "#fff";
  const origin = burst ? b[0] : (a[0] + b[0]) / 2;
  return (
    <>
      <Lens {...{ shot, a, b, t, f }} />
      <SetDesign scene={shot.scene} f={f} />
      <Fighter spec={shot.fighterA} pos={a} nyx={false} t={t} f={f} />
      <Fighter spec={shot.fighterB} pos={b} nyx t={t} f={f} />
      {(impact || burst) && f < 30 && (
        <group position={[origin, 1.53, 0]} rotation={[0, 0, f * 0.03]}>
          {[0, 1].map((i) => (
            <mesh key={i} rotation={[i * 1.28, 0, 0]}>
              <torusGeometry args={[0.24 + f * 0.14, 0.044, 5, 48]} />
              <meshBasicMaterial color={hue} />
            </mesh>
          ))}
          {Array.from({ length: 16 }, (_, i) => (
            <group key={i} rotation={[0, i * 0.42, i * 2.4]}>
              <Part
                at={[0, 0.54 + f * 0.115, 0]}
                size={[0.06, 0.44 + (i % 3) * 0.2, 0.07]}
                shape="spike"
                c={hue}
                lit
              />
            </group>
          ))}
        </group>
      )}
    </>
  );
}
