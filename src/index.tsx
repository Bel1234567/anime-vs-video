import {
  AbsoluteFill,
  Composition,
  Html5Audio,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import "@fontsource/anton/latin-400.css";
import { Stage } from "./Stage";
import { beats, duration, type Beat } from "./story";
import { Fist, Fighter } from "./Fighter";
import { Cutaway, Impact, Magic, Orb, range } from "./Effects";
import cues from "./cues.json";

const ease = (u: number) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;
function Exchange({ shot, t, f }: { shot: Beat; t: number; f: number }) {
  const { scene, effect } = shot;
  const grab = scene === "grab",
    gap = scene === "gap",
    flight = scene === "flight";
  const giant = scene === "giant" || scene === "fall",
    charge = scene === "orbs" || scene === "fuse";
  const volley = shot.nyx === "gatling_fists";
  const kai = shot.kai === "knocked_back";
  const x = flight
    ? 930 - 1200 * t
    : giant
      ? 401
      : charge
        ? 540
        : scene === "blast"
          ? 119
          : grab || scene === "sign"
            ? 312
            : scene === "win" || scene === "nyx"
              ? -600
              : 253;
  const y = flight ? 1180 - 340 * Math.abs(Math.sin(t * 10)) * (1 - t) : 1250;
  const ny =
    scene === "win" ? 530 : giant ? 905 : volley ? 856 - 68 * ease(t * 2) : 832;
  const [cx, cy, z] =
    scene === "kai"
      ? [258, 815, 1.7 + t * 0.45]
      : scene === "nyx" || scene === "win"
        ? [ny, 821, 1.72 + t * 0.41]
        : gap
          ? [404, 739, 1.72 + t * 0.72]
          : scene === "sign" || grab
            ? [510, 843, 1.59 + t * 0.45]
            : scene === "rush"
              ? [518, 826, 1.16 + t * 0.22]
              : giant
                ? [543, 760, 0.89 + t * 0.09]
                : charge
                  ? [530, 848, 1 + t * 0.26]
                  : [540, 913, 1 + t * 0.091];
  const fall = scene === "fall";
  const drop = fall ? Math.min(1, (t / 0.65) ** 3) : 0;
  const shake =
    effect === "crack"
      ? Math.exp(-f / 11)
      : fall && drop === 1
        ? Math.exp(-(f - shot.frames * 0.65) / 13)
        : 0;
  const draw = effect === "draw" ? ease((f - 15) / 19) : 1;
  return (
    <g
      transform={`translate(${540 + shake * 32 * Math.sin(f * 16)} ${913 + shake * 29 * Math.cos(f * 8)}) scale(${z}) translate(${-cx} ${-cy})`}
    >
      <ellipse cx={x} cy="1252" rx="214" ry="42" fill="#26393955" />
      <g
        transform={`translate(${x} ${y}) rotate(${flight ? -35 - 365 * t : kai ? -44 * ease(t * 3) : 0} 0 -320) scale(${giant ? 0.72 : 1})`}
      >
        <Fighter
          charging={charge}
          draw={draw}
          pose={draw === 0 ? "idle_pockets" : shot.kai}
          f={f}
          t={t}
        />
      </g>
      {!flight && !charge && scene !== "kai" && (
        <>
          <ellipse cx={ny} cy="1252" rx="203" ry="44" fill="#26393955" />
          <g transform={`translate(${ny} 1250) scale(-1 1)`}>
            <Fighter pose={shot.nyx} nyx t={t} f={f} />
          </g>
        </>
      )}
      {(volley || gap || grab || scene === "hit") &&
        range(volley ? 6 : 1).map((i) => {
          const u = volley ? (f / 16 + i * 0.19) % 1 : 0;
          const m = gap
            ? 488 + Math.exp(-f * 0.2) * 74
            : grab
              ? 742 - 280 * ease(f / 10)
              : scene === "hit"
                ? 370 - 140 * ease(t * 3)
                : 493 + 305 * (1 - Math.sin(u * Math.PI));
          const n = grab
            ? shot.kai === "hand_sign"
              ? 826
              : 930
            : gap
              ? 708
              : volley
                ? 610 + i * 60
                : 742;
          return (
            <g key={i} opacity={volley ? 0.88 : 1}>
              {["#120e1b", "#b9613c"].map((c, j) => (
                <path
                  key={j}
                  d={`M${ny - 70} 856Q${(ny - 70 + m) / 2} ${n + (volley ? Math.sin(f * 0.44 + i) * 92 : 22)} ${m} ${n}`}
                  stroke={c}
                  strokeWidth={j ? 54 : 74}
                  strokeLinecap="round"
                  fill="none"
                />
              ))}
              <g transform={`translate(${m} ${n}) scale(-1 1)`}>
                <Fist grab={grab} />
              </g>
            </g>
          );
        })}
      {(gap || (volley && shot.kai === "idle_pockets")) && (
        <>
          <path
            d="M360 435Q482 713 348 1067"
            stroke="#0fbaff88"
            strokeWidth="28"
            fill="none"
          />
          <path
            d="M360 435Q482 713 348 1067"
            stroke="white"
            strokeWidth="6"
            fill="none"
          />
          {gap &&
            range(7).map((i) => (
              <path
                key={i}
                stroke="#88ffff"
                strokeWidth="6"
                fill="none"
                d={`M419 709l${35 * Math.sin(i * 14)} ${85 * Math.cos(i * 14 + f * 0.12)}`}
              />
            ))}
          {effect === "pulse" && (
            <Orb
              x={410 - 110 * ease(t * 2)}
              y={760 + 58 * t}
              r={19 + 22 * t}
              hue="#a900ff"
            />
          )}
        </>
      )}
      {scene === "sign" &&
        range(4).map((i) => (
          <circle
            key={i}
            cx="450"
            cy="788"
            r={160 + i * 63 + t * 153}
            stroke="#321a5c"
            strokeWidth="9"
            strokeDasharray="93 33"
            strokeDashoffset={f * 7}
            fill="none"
          />
        ))}
      {giant && (
        <g
          transform={`translate(401 ${fall ? 315 + drop * 592 : 320}) scale(${fall ? 4.4 : 1 + t * 3.4})`}
        >
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              {["#0e0a19", "#ff2938"].map((c, i) => (
                <path
                  key={c}
                  d={`M24 -120L72 -46L${49 + Math.sin(f) * 5} -18L98 21L76 30L131 99`}
                  stroke={c}
                  strokeWidth={i ? 4 : 11}
                  fill="none"
                />
              ))}
            </g>
          ))}
          <g transform="rotate(90)">
            <Fist color="#8b2dba" />
          </g>
        </g>
      )}
      {flight &&
        range(20).map((i) => (
          <path
            key={i}
            d="M0 0l36 -16l20 33l-34 20Z"
            fill="#62657d"
            stroke="#262535"
            strokeWidth={5}
            transform={`translate(${(i * 168 + f * 19) % 1080} ${1219 - Math.abs(Math.sin(f * 0.063 + i)) * 360}) rotate(${f * 7 + i})`}
          />
        ))}
    </g>
  );
}
function Match() {
  const now = useCurrentFrame(),
    index = beats.findIndex((b) => now < b.start + b.shot.frames);
  const { start, shot } = beats[index],
    f = now - start,
    t = f / (shot.frames - 1);
  const { scene, effect } = shot;
  const cut = scene === "memory" || scene === "map";
  const impact =
    effect === "drop"
      ? f - Math.ceil(shot.frames * 0.65)
      : effect === "crack"
        ? f
        : 99;
  const flash = impact >= 0 && impact < 5;
  const words = cues[index].words;
  const cue = words.filter((w) => w.from <= f).at(-1)!;
  const stamina = Math.max(0, 1 - (now - 1800) / 900);
  return (
    <AbsoluteFill
      style={{
        fontFamily: "Anton",
        background: "linear-gradient(#289afa,#a9f5ff 46%,#ffffcc 58%)",
      }}
    >
      <AbsoluteFill
        style={{ filter: flash ? "grayscale(1) contrast(8)" : "none" }}
      >
        <svg width="1080" height="1920" style={{ position: "absolute" }}>
          {range(9).map((i) => (
            <path
              key={i}
              fill="white"
              opacity=".8"
              d="M-184 0Q-166 -47 -109 -39Q-89 -112 -24 -86Q48 -179 90 -51Q176 -44 188 0Z"
              transform={`translate(${((i * 317 + now * 0.7) % 1500) - 220} ${276 + (i % 4) * 135})`}
            />
          ))}
        </svg>
        <Stage scene={scene} t={t} scorched={index >= 19} />
        <svg style={{ position: "absolute" }} width="1080" height="1920">
          {cut ? (
            <Cutaway
              scene={scene}
              f={f}
              t={t}
              inside={effect === "pulse"}
              sign={shot.kai === "hand_sign"}
            />
          ) : (
            <>
              {scene !== "ruins" && <Exchange shot={shot} t={t} f={f} />}
              <Magic scene={scene} f={f} t={t} />
            </>
          )}
          {impact >= 0 && impact < 12 && <Impact f={impact} />}
        </svg>
      </AbsoluteFill>
      {index >= 20 && index < 30 && (
        <svg
          width="170"
          height="170"
          style={{ position: "absolute", right: 49, top: 112 }}
        >
          <circle
            cx={85}
            cy={85}
            r={73}
            fill="#111324"
            stroke="#fff"
            strokeWidth={6}
          />
          <circle
            cx={85}
            cy={85}
            r={58}
            fill="none"
            stroke={stamina < 0.3 ? "#ff4137" : "#56ffd7"}
            strokeWidth={12}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - stamina}
            transform="rotate(-90 85 85)"
          />
          <text x={85} y={102} fill="white" fontSize={46} textAnchor="middle">
            {Math.ceil(stamina * 30)}
          </text>
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          top: 1285,
          width: "100%",
          textAlign: "center",
          whiteSpace: "nowrap",
          color: "white",
          fontSize: Math.min(155, 1410 / cue.text.length),
          WebkitTextStroke: "23px #0b0911",
          paintOrder: "stroke fill",
          textShadow: "0 9px #0b0911",
          transform: `scale(${1 + 0.093 * Math.exp(-(f - cue.from) / 2)})`,
        }}
      >
        {cue.text}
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
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={duration}
  />
));
