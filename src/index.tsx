import {
  AbsoluteFill,
  Composition,
  Html5Audio,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "@fontsource/montserrat/latin-900.css";
import "@fontsource/anton/latin-400.css";
import { Img } from "remotion";
import { beats, duration, type Beat } from "./story";
import { Fighter } from "./Fighter";
import { Aura, Diagram, Wave, Impact, Orb, range } from "./Effects";
import cues from "./cues.json";
const ease = (u: number) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;
function Arena({
  shot,
  f,
  t,
  impact,
}: {
  shot: Beat;
  f: number;
  t: number;
  impact: number;
}) {
  const { scene, act } = shot;
  const clash = scene === "clash",
    smash = scene === "smash",
    shift = scene === "shift",
    land = scene === "land",
    low = scene === "low",
    volley = scene === "volley";
  const after = land || scene === "verdict" || scene === "win";
  const punch =
    clash || smash ? ease((t - 0.45) * 5) * (1 - ease((t - 0.76) * 4)) : 0;
  const rush = Math.sin(Math.PI * ((t * 6) % 1)) ** 4;
  const slide = after ? 1 : shift ? ease(t * 1.35) : 0;
  const drift = scene === "tile" && act === 2 ? ease(t * 2) : Number(act > 2);
  const platform = -411 * slide - 38 * drift;
  // Positions are boot anchors in the 1080-wide arena before camera tracking.
  type Pair = [number, number];
  const jump = Math.sin(t * Math.PI);
  const flintTracks: Record<string, Pair> = {
    dash: [92 + 390 * ease(t), 1200 - 135 * jump],
    volley: [264 + 60 * rush, 1200],
    low: [195 + 250 * ease(t), 1200],
    clash: [182, 1200],
    back: [356 - 179 * t, 1200],
    recoil: [312 - 161 * ease(t), 1200],
    dodge: [155 + 710 * ease(t), 1200],
    smash: [860, 1200],
    blast: [930, 1375],
    shift: [891 - 579 * ease(t), 1200 - 393 * jump],
    win: [309, 1200],
    tile: [275 - 38 * drift, 1200],
  };
  const [x, y] = flintTracks[scene] ?? [act >= 4 && !after ? 178 : 275, 1200];
  const atlasTracks: Record<string, Pair> = {
    back: [870 - t * 218, 1200],
    leap: [704 - 194 * t, 1200 - 339 * ease(t)],
    dodge: [510 - 61 * t, 861 + 71 * t],
    smash: [449 + 91 * punch, 932 + 238 * punch],
    blast: [452, 918],
    shift: [480 + t * 289, 940 - 109 * jump],
    land: [940 - 136 * t, 940 + 470 * Math.min(1, (t / 0.65) ** 2)],
    clash: [898, 1200],
    volley: [807, 1200],
  };
  const [bx, by] = atlasTracks[scene] ?? [
    act >= 4 && !after ? 686 : 804,
    after ? 1410 : 1200,
  ];
  const tile = scene === "tile";
  type Camera = [number, number, number];
  const closeUp: Camera = [x, 739, 1.69 + 0.35 * t];
  const cameras: Record<string, Camera> = {
    flint: closeUp,
    win: closeUp,
    atlas: [bx, 718, 1.74 + 0.42 * t],
    tile: [183, 1140, 2.27 + t * 0.62],
    verdict: [679, 1297, 1.68 + t * 0.37],
    charge: [x + 78, 795, 1.06 + 0.36 * t],
    blast: [773, 1045, 1.35 + t * 0.09],
    low: [521, 956, 1.31 + 0.25 * t],
    clash: [540, 808, 1.07 + 0.34 * punch],
    wide: [540, 849, 0.86 + 0.19 * t],
    smash: [590, 821, 1 + 0.12 * punch],
  };
  const [cx, cy, z] = cameras[scene] ?? [540, 859, 1 + 0.08 * t];
  const debrisTime =
    smash || land ? Math.max(0, impact / (shot.frames * 0.35)) : t;
  const shake =
    impact >= 0 ? Math.exp(-impact / 11) * 32 : shift ? 9 * (1 - t) : 0;
  const reverse = smash || scene === "blast";
  const heroReverse = smash || shift || scene === "blast";
  const flintAura =
    shot.flint === "power" || (act === 4 && clash) || scene === "win";
  const flashX = smash ? 660 : land ? bx : 540;
  const flashY = smash ? 1148 : land ? 1400 : 800;
  return (
    <g
      transform={`translate(${540 + Math.sin(f * 11) * shake} ${890 + Math.cos(f * 21) * shake}) scale(${z}) translate(${-cx} ${-cy})`}
    >
      <ellipse cx="540" cy="1448" rx="960" ry="172" fill="#9c704d" />
      <ellipse cx="465" cy="1410" rx="713" ry="112" fill="#54374477" />
      <g transform={`translate(${platform} 0)`}>
        <path
          d="M78 1266H1002L980 1412H102Z"
          stroke="#392e48"
          strokeWidth="10"
          fill="#766481"
        />
        <path
          d="M78 1266L180 1009H900L1002 1266Z"
          stroke="#392e48"
          strokeWidth="10"
          fill="#c8c2c7"
        />
        {range(7).map((i) => (
          <path
            key={i}
            d={`M${210 + 110 * i} 1010L${94 + 148 * i} 1265L${110 + 144 * i} 1406`}
            stroke="#665978"
            strokeWidth="5"
            fill="none"
          />
        ))}
        <path d="M149 1092H931M113 1173H964" stroke="#665978" strokeWidth="6" />
        <path
          d="M94 1265L135 1173H262L242 1265Z"
          fill="white"
          stroke="#2bcdc2"
          strokeWidth={tile ? 10 : 4}
        />
        <path d="M83 1275H995" stroke="#ffe59a" strokeWidth="14" />
        {tile && (
          <path
            transform={`translate(115 ${1053 + 14 * Math.sin(f * 0.23)})`}
            d="M-15 0V39H-38L0 83L38 39H15V0Z"
            fill="#ff5d48"
            stroke="#282638"
            strokeWidth="5"
          />
        )}
        {((smash && impact >= 0) || shift || after || scene === "blast") && (
          <path
            d="M651 1140L529 1164L549 1218L463 1261L496 1323L453 1404M651 1140L741 1161L706 1190L916 1215M651 1140L611 1097L656 1051L601 1010"
            stroke="#392441"
            strokeWidth="11"
            fill="none"
          />
        )}
      </g>
      <ellipse
        cx={bx}
        cy={after ? 1412 : 1206}
        rx="147"
        ry="28"
        fill="#200d3355"
      />
      <ellipse
        cx={x}
        cy={scene === "blast" ? 1381 : 1206}
        rx="124"
        ry="27"
        fill="#200d3355"
      />
      {(shot.effect === "rush" || shift || scene === "dodge") &&
        range(34).map((i) => (
          <path
            key={i}
            d={`M${((i * 157 - f * 49 + 12000) % 1540) - 200} ${450 + i * 24}l${112 + (i % 6) * 49} -12 -95 15Z`}
            fill="white"
            opacity=".7"
          />
        ))}
      <g
        transform={`translate(${bx} ${by}) scale(${heroReverse ? 1 : -1} 1) rotate(${smash ? 73 * punch : scene === "leap" ? -16 * t : 0} 0 -370)`}
      >
        {shot.atlas === "wind" && <Aura f={f} color="#ff6945" />}
        <Fighter
          hero
          pose={shot.atlas}
          t={t}
          f={f}
          reach={punch || (scene === "dodge" ? ease(t) : 0)}
        />
      </g>
      {(volley || scene === "dash" || scene === "dodge") &&
        [3, 2, 1].map((i) => (
          <g
            key={i}
            opacity={0.28 / i}
            transform={`translate(${x - i * 91} ${y})`}
          >
            <Fighter pose="dash" f={f - i * 3} t={t} />
          </g>
        ))}
      <g
        transform={`translate(${x} ${y}) scale(${reverse ? -1 : 1} ${low || scene === "dodge" ? 0.68 : 1})`}
      >
        {flintAura && <Aura f={f} color="#13ddbc" />}
        <Fighter pose={shot.flint} f={f} t={t} reach={volley ? rush : punch} />
      </g>
      {volley && <Wave f={((f + 8) % 15) * 2} x={640} y={810} />}
      {scene === "blast" && (
        <g>
          <path
            d="M817 1040L590 1217"
            stroke="#00ddce"
            strokeWidth={108 + Math.sin(f) * 21}
          />
          <path d="M817 1040L590 1217" stroke="white" strokeWidth="56" />
          <Orb
            x={603}
            y={1211}
            hue="#15dfe7"
            r={100 + Math.sin(f * 0.4) * 19}
          />
        </g>
      )}
      {(clash || smash || land) && <Wave f={impact} x={flashX} y={flashY} />}
      {debrisTime > 0 &&
        (smash || land || scene === "recoil" || shift) &&
        range(19).map((i) => (
          <path
            key={i}
            fill="#827893"
            stroke="#392c4d"
            strokeWidth="4"
            d="M-13 -12L9 -19L23 0L7 15L-21 13Z"
            transform={`translate(${flashX + Math.sin(i * 92) * 553 * debrisTime} ${flashY + 70 - 1120 * debrisTime * (1 - debrisTime) * (1 + (i % 4) * 0.36)}) rotate(${f * 9 + i})`}
          />
        ))}
    </g>
  );
}
function Match({ wordCaptions }: { wordCaptions: boolean }) {
  const now = useCurrentFrame(),
    index = beats.findIndex((b) => now < b.start + b.shot.frames);
  const { start, shot } = beats[index],
    f = now - start,
    t = f / (shot.frames - 1);
  const { scene, effect } = shot;
  const cut = ["rule", "map", "slide", "mapwin"].includes(scene);
  const impact =
    effect === "drop"
      ? f - Math.ceil(shot.frames * 0.65)
      : effect === "crack"
        ? f
        : 99;
  const flash = impact >= 0 && impact < 5;
  const words = cues[index].words;
  const cue = wordCaptions
    ? words.filter((w) => w.from <= f).at(-1)!
    : { text: shot.caption, from: 0 };
  // Render the 3D backgrounds once and track the camera across each plate.
  const plate = index % 3;
  const close = ["flint", "atlas", "tile", "verdict"].includes(scene);
  const pan =
    scene === "dash" ? -320 : scene === "shift" ? 300 : index % 2 ? 76 : -76;
  return (
    <AbsoluteFill
      style={{
        fontFamily: "Anton",
        background:
          "radial-gradient(circle at 25% 31%,#fffccc 0%,#ffce9d 20%,transparent 37%),linear-gradient(#7a8dcc,#ffc6aa 42%,#ffe2b6 58%)",
      }}
    >
      <AbsoluteFill
        style={{
          filter: flash
            ? "grayscale(1) contrast(8)"
            : scene === "bait"
              ? "saturate(.24)"
              : "none",
        }}
      >
        <svg width="1080" height="1920" style={{ position: "absolute" }}>
          {range(9).map((i) => (
            <path
              key={i}
              fill="#ffe0be"
              opacity=".65"
              d="M-184 0Q-166 -47 -109 -39Q-89 -112 -24 -86Q48 -179 90 -51Q176 -44 188 0Z"
              transform={`translate(${((i * 317 + now * 0.7) % 1500) - 220} ${276 + (i % 4) * 135})`}
            />
          ))}
        </svg>
        {!cut && (
          <Img
            src={staticFile(`meadow/element-${plate}.png`)}
            style={{
              position: "absolute",
              width: 1080,
              height: 1920,
              transformOrigin: "50% 64%",
              transform: `translateX(${pan * (t - 0.5)}px) scale(${(Math.abs(pan) > 100 ? 1.38 : close ? 1.34 : 1.09) + t * 0.105})`,
              filter: close ? "blur(6px)" : "none",
            }}
          />
        )}
        <svg width="1080" height="1920" style={{ position: "absolute" }}>
          {range(48).map((i) => (
            <circle
              key={i}
              cx={(i * 361.32 + now * 0.53) % 1090}
              cy={1420 - ((i * 127 + now * 0.9) % 1280)}
              fill="#fffbce"
              opacity={0.37 + 0.32 * Math.sin(i + now * 0.057)}
              r={2 + (i % 5)}
            />
          ))}
        </svg>
        {["blast", "charge", "smash", "clash"].includes(scene) && (
          <AbsoluteFill
            style={{ background: "linear-gradient(#20164caa,#33226944)" }}
          />
        )}
        <svg style={{ position: "absolute" }} width="1080" height="1920">
          {cut ? (
            <Diagram scene={scene} t={t} />
          ) : (
            <Arena shot={shot} t={t} f={f} impact={impact} />
          )}
          {impact >= 0 && impact < 10 && <Impact f={impact} />}
        </svg>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 1260,
          fontFamily: "Montserrat",
          fontWeight: 900,
          width: "100%",
          textAlign: "center",
          whiteSpace: "nowrap",
          color: "white",
          fontSize: Math.min(109, 1100 / cue.text.length),
          WebkitTextStroke: "23px #0b0911",
          paintOrder: "stroke fill",
          textShadow: "0 9px #0b0911",
          transform: `scale(${1 + 0.093 * Math.exp(-(f - cue.from) / 2)})`,
        }}
      >
        {cue.text.replace(/[.,!]/g, "")}
      </div>
      {beats.map(({ shot, start }, i) => (
        <Sequence
          key={start}
          from={start}
          durationInFrames={shot.frames}
          name={shot.narration}
        >
          <Html5Audio src={staticFile(`audio/${i}.wav`)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <Composition
    id="Versus"
    component={Match}
    defaultProps={{ wordCaptions: false }}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={duration}
  />
));
