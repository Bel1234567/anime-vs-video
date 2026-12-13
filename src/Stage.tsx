import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { PerspectiveCamera } from "three";
import type { Beat } from "./story";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function Terrain({
  scene,
  t,
  scorched,
}: {
  scene: string;
  t: number;
  scorched: boolean;
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const rush = scene === "flight",
    ruins = scene === "ruins";
  useLayoutEffect(() => {
    const x = rush ? 6 - 12 * t : ruins ? -4 + 7 * t : 1.25 * Math.sin(t * 2.8);
    camera.position.set(x, ruins ? 4.8 - t * 2 : 3.2, 9.6 - 1.7 * t);
    camera.lookAt(rush ? x : 0, ruins ? 1.42 : 1.98, 0);
    camera.fov = 46 - 3 * t;
    camera.updateProjectionMatrix();
  }, [camera, t, rush, ruins]);
  return (
    <>
      <fog attach="fog" args={["#ffcfad", 12, 35]} />
      <hemisphereLight args={["#fffcea", "#b6d3ff", 2]} />
      <directionalLight intensity={2.05} position={[-6, 10, 5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[90, 90]} />
        <meshBasicMaterial color="#8db326" />
      </mesh>
      {range(15).map((i) => (
        <mesh
          key={i}
          position={[(i - 7) * 3, 0, -16 - (i % 3)]}
          rotation={[0, i, 0]}
          scale={[7, 5 + (i % 4) * 2, 6]}
        >
          <coneGeometry args={[1, 1, 6]} />
          <meshLambertMaterial
            color={i % 2 ? "#a38284" : "#cc9080"}
            flatShading
          />
        </mesh>
      ))}
      {range(18).map((i) => (
        <group
          key={i}
          position={[
            (i % 2 ? 1 : -1) * (2.45 + i * 0.71),
            0,
            -2 - ((i * 7) % 9),
          ]}
          scale={0.64 + (i % 4) * 0.17}
        >
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[0.16, 0.36, 2.6, 5]} />
            <meshLambertMaterial color="#803937" />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh
              key={k}
              position={[k === 0 ? 0 : k === 1 ? -0.66 : 0.66, k ? 2 : 3, 0]}
              rotation={[i, k, 0]}
            >
              <dodecahedronGeometry args={[k ? 0.86 : 1.36]} />
              <meshLambertMaterial
                flatShading
                color={k ? "#18364a" : "#386154"}
              />
            </mesh>
          ))}
        </group>
      ))}
      {range(22).map((i) => (
        <mesh
          key={i}
          position={[
            (i % 2 ? 1 : -1) * (2.2 + ((i * 13) % 11)),
            0.12,
            3 - ((i * 7) % 8),
          ]}
          rotation={[i, i, 0.42]}
          scale={[1.2, 0.65 + (i % 4) * 0.23, 0.96]}
        >
          <dodecahedronGeometry args={[0.56]} />
          <meshLambertMaterial
            flatShading
            color={i % 2 ? "#75809a" : "#aca5a9"}
          />
        </mesh>
      ))}
      {range(230).map((i) => (
        <group
          key={i}
          position={[((i * 13.83) % 15) - 7.5, 0.04, 5 - ((i * 7.9) % 8)]}
        >
          <mesh position={[0, 0.09, 0]}>
            <coneGeometry args={[0.039, 0.22, 4]} />
            <meshBasicMaterial color="#368944" />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <octahedronGeometry args={[0.049]} />
            <meshBasicMaterial color={["#fff5ac", "#ffbe14", "white"][i % 3]} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 2.65, 0, -4]}>
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[0, [0.26, 2.52, 4.73][k], 0]}>
              <cylinderGeometry
                args={[
                  k === 1 ? 0.52 : 0.76,
                  k === 1 ? 0.58 : 0.76,
                  k === 1 ? 4.18 : 0.52,
                  8,
                ]}
              />
              <meshLambertMaterial color="#bf917b" flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {scorched &&
        [0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[0, 0.022 + i * 0.008, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[40, [2.2, 1.42, 0.25][i]]} />
            <meshBasicMaterial color={["#643e39", "#241330", "#bb5eff"][i]} />
          </mesh>
        ))}
    </>
  );
}
export function Stage({
  scene,
  t,
  scorched,
}: {
  scene: Beat["scene"];
  t: number;
  scorched: boolean;
}) {
  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      dpr={1}
      gl={{ antialias: false, alpha: true, toneMapping: 0 }}
    >
      <Terrain {...{ scene, t, scorched }} />
    </ThreeCanvas>
  );
}
