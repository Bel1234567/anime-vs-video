import { parsePose, type Pose } from "./Pose";
import {
  AbsoluteFill,
  Html5Audio,
  staticFile,
  Composition,
  registerRoot,
  Sequence,
  useCurrentFrame,
  random,
} from "remotion";
import "@fontsource/anton/latin-400.css";
import "@fontsource/barlow-condensed/latin-800.css";
import shots from "./timeline.json";
import { Fighter } from "./Fighter";

const effects = ["flash", "aura", "shake", "haki"];
let duration = 0;
const sequence = shots.map((shot, i) => {
  if (
    !Number.isSafeInteger(shot.frames) ||
    shot.frames < 1 ||
    !["split", "kai", "nyx"].includes(shot.view) ||
    !(shot.zoom >= 1 && Number.isFinite(shot.zoom)) ||
    !shot.caption?.trim() ||
    !shot.label?.trim() ||
    !Array.isArray(shot.effects) ||
    shot.effects.some((e) => !effects.includes(e))
  )
    throw Error("Invalid timeline shot " + (i + 1));
  const from = duration;
  duration += shot.frames;
  return {
    shot: {
      ...shot,
      kaiPose: parsePose(shot.kaiPose),
      nyxPose: parsePose(shot.nyxPose),
    },
    from,
  };
});

type Shot = (typeof sequence)[number]["shot"];
const rays = Array.from({ length: 68 }, (_, i) => random(i));
function Panel({
  pose,
  nyx,
  frame,
  solo,
  aura,
  scale,
}: {
  pose: Pose;
  nyx: boolean;
  frame: number;
  solo: boolean;
  aura: boolean;
  scale: number;
}) {
  const id = nyx ? "violet" : "ember";
  const x = nyx ? 248 : 832;
  const action = pose === "attack" || pose === "guard";
  const z = scale * (solo ? (action ? 1.21 : 1.48) : 1);
  const center = solo ? (action ? 575 : 680) : 480;
  return (
    <g transform={`translate(540 ${center}) scale(${z}) translate(-540 -450)`}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={nyx ? "#24145f" : "#a50624"} />
          <stop offset=".55" stopColor={nyx ? "#9356ff" : "#ff5722"} />
          <stop offset="1" stopColor={nyx ? "#ffb7fe" : "#ffd36b"} />
        </linearGradient>
        <pattern
          id={id + "dots"}
          width="15"
          height="15"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <circle r="3.5" cx="7" cy="7" />
        </pattern>
      </defs>
      <rect x="-200" y="-200" width="1480" height="1400" fill={`url(#${id})`} />
      <circle
        cx={x}
        cy="396"
        r={310 + frame * 0.55}
        fill={nyx ? "#ffeaff" : "#fff3ae"}
      />
      <circle
        cx={x}
        cy="396"
        r={338 + frame * 0.55}
        stroke="white"
        strokeWidth="4"
        fill="none"
      />
      <rect
        x="-200"
        y="-200"
        width="1480"
        height="1400"
        fill={`url(#${id}dots)`}
        opacity=".16"
      />
      {rays.slice(0, 22).map((v, i) => (
        <path
          key={i}
          fill="#170d30"
          opacity=".55"
          transform={`translate(${((frame * 12 + i * 345) % 1800) - 400} ${v * 1240 - 100})`}
          d="M-480 76L0 0L-160 34Z"
        />
      ))}
      {aura &&
        rays.slice(0, 18).map((v, i) => {
          const h = 330 + v * 500 + Math.sin(i + frame * 0.35) * 90;
          return (
            <g key={i} transform={`translate(${i * 75 - 80} 880)`}>
              <path
                fill="#8f00ff"
                opacity=".72"
                d={`M-102 0L-28 -365L-57 -310L35 ${-h}L15 -278L79 -345L55 0Z`}
              />
              <path
                stroke="#f5cfff"
                fill="none"
                strokeWidth="8"
                d={`M0 0L45 -312L0 -273L35 ${-h}`}
              />
            </g>
          );
        })}
      <Fighter pose={pose} frame={frame} nyx={nyx} />
      {rays.slice(0, 30).map((v, i) => (
        <path
          key={i}
          transform={`translate(${((i * 313 + frame * 3) % 1250) - 80} ${1080 - ((v * 1200 + frame * (4 + (i % 7))) % 1300)}) scale(${v + 0.35})`}
          d="M0 0L17 -16L7 5L-18 16Z"
          fill={nyx ? "#edbaff" : "#ffda68"}
        />
      ))}
    </g>
  );
}

function Scene({ shot }: { shot: Shot }) {
  const f = useCurrentFrame();
  const has = (e: string) => shot.effects.includes(e);
  const split = shot.view === "split";
  const shake = has("shake") ? Math.max(0, 1 - f / 12) * 29 : 0;
  const scale =
    1 +
    ((shot.zoom - 1) * f) / Math.max(1, shot.frames - 1) +
    0.12 * Math.exp(-f / 3);
  const panel = { frame: f, scale, solo: !split, aura: has("aura") };
  const caption = shot.caption.toUpperCase();
  const size = Math.min(caption === "VS" ? 272 : 207, 1510 / caption.length);
  const pop = 1 + 0.35 * Math.exp(-f * 0.35) * Math.cos(f * 0.53);
  return (
    <AbsoluteFill
      style={{
        background: "#100e20",
        filter:
          has("flash") && f < 4
            ? "grayscale(1) contrast(1.6) brightness(1.32)"
            : "none",
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        <g
          transform={`translate(${shake * Math.sin(f * 42 + 1)} ${shake * Math.cos(f * 17)})`}
        >
          <Panel
            {...panel}
            pose={shot.view === "nyx" ? shot.nyxPose : shot.kaiPose}
            nyx={shot.view === "nyx"}
          />
          {split && (
            <>
              <clipPath id="bottom">
                <path d="M-60 1050L1140 870V2000H-60Z" />
              </clipPath>
              <g clipPath="url(#bottom)">
                <g transform="translate(0 960)">
                  <Panel {...panel} pose={shot.nyxPose} nyx />
                </g>
              </g>
            </>
          )}
        </g>
        {has("haki") && (
          <g transform="translate(540 960)">
            {rays.map((v, i) => (
              <path
                key={i}
                transform={`rotate(${(i * 360) / rays.length})`}
                fill={i % 4 ? "#0c0819" : "white"}
                opacity=".83"
                d={`M${235 + v * 410 + 92 * Math.sin(f * 0.56 + i)} 0L1200 -24L1200 25Z`}
              />
            ))}
            {[0, 180].map((a) => (
              <path
                key={a}
                transform={`rotate(${a + 8 * Math.sin(f * 0.38)})`}
                fill="#10091d"
                stroke="#ff356b"
                strokeWidth="5"
                d="M0 0L367 -223L324 -128L688 -394L277 -47L307 -140Z"
              />
            ))}
          </g>
        )}
      </svg>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(#09051877,transparent 18%,transparent 78%,#090518aa)",
          fontFamily: "Barlow Condensed",
          fontWeight: 800,
          color: "white",
        }}
      >
        {split &&
          ["KAI", "NYX"].map((name, i) => (
            <div
              key={name}
              style={{
                position: "absolute",
                ...(i ? { bottom: 95, right: 69 } : { top: 95, left: 69 }),
                background: "#100e20",
                padding: "2px 30px 8px",
                fontSize: 62,
                letterSpacing: 6,
                transform: "skew(-10deg)",
                borderLeft: "13px solid " + (i ? "#b480ff" : "#ff5722"),
              }}
            >
              {name}
            </div>
          ))}
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            transform: "rotate(-8.53deg)",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 1350,
              height: 162,
              background: "#100e20",
              borderBlock: "6px solid #fff4da",
            }}
          />
          <div
            style={{
              position: "absolute",
              fontFamily: "Anton",
              fontWeight: 400,
              fontSize: size,
              WebkitTextStroke: "24px #100e20",
              paintOrder: "stroke fill",
              textShadow: "8px 11px #ee293e",
              transform: `scale(${pop}) skew(-8deg)`,
              whiteSpace: "nowrap",
            }}
          >
            {caption}
          </div>
          <div
            style={{
              position: "absolute",
              top: 960 + Math.max(105, size * 0.52),
              background: "#ffeb96",
              color: "#100e20",
              fontSize: 44,
              letterSpacing: 6,
              padding: "3px 28px 8px",
              textTransform: "uppercase",
            }}
          >
            {shot.label}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
function Match() {
  return (
    <>
      {sequence.map(({ shot, from }, index) => (
        <Sequence
          key={from}
          from={from}
          durationInFrames={shot.frames}
          name={shot.caption}
        >
          <Scene shot={shot} />
          <Html5Audio src={staticFile(`audio/${index}.wav`)} />
        </Sequence>
      ))}
    </>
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
