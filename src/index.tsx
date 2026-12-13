import {
  AbsoluteFill,
  Composition,
  Html5Audio,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import "@fontsource/anton/latin-400.css";
import "@fontsource/barlow-condensed/latin-800.css";
import { Stage, palette } from "./Stage";
import { beats, duration, type Beat } from "./story";
import { gold, purple } from "./Fighter";

function Diagram({ kind, t }: { kind: string; t: number }) {
  const r = kind === "radius" ? 265 + 260 * t : 285;
  const path =
    kind === "feint"
      ? "M845 880 Q670 470 525 685 L759 735"
      : kind === "wall"
        ? "M330 950 Q500 620 853 920"
        : "M254 940 L585 940";
  return (
    <svg width="1080" height="1920" style={{ position: "absolute" }}>
      <circle
        cx="305"
        cy="945"
        r={r}
        fill="#ffad2a18"
        stroke={gold}
        strokeWidth="6"
        strokeDasharray="20 11"
        strokeDashoffset={-150 * t}
      />
      {kind === "wall" && (
        <path
          d="M930 635V1210"
          stroke="#ff4433"
          strokeWidth="38"
          strokeDasharray="40 9"
        />
      )}
      <path
        d={path}
        pathLength="1"
        fill="none"
        stroke="white"
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray="1"
        strokeDashoffset={1 - Math.min(1, t * 1.6)}
      />
      <text
        x="540"
        y="480"
        textAnchor="middle"
        fill="#aaffff"
        fontSize="48"
        letterSpacing="6"
      >
        {
          (
            {
              reach: "STRIKE RANGE",
              wall: "BLOCKED EXIT",
              feint: "DECOY PATH",
              radius: "EXPANDING ZONE",
            } as Record<string, string>
          )[kind]
        }
      </text>
    </svg>
  );
}
function Match() {
  const now = useCurrentFrame();
  const { shot, start } = beats.find((b) => now < b.start + b.shot.frames)!;
  const frame = now - start,
    t = frame / shot.frames;
  const [sky, horizon] = palette[shot.scene as keyof typeof palette];
  const gray = shot.effect === "grayscale_flash";
  const flash =
    gray || shot.effect === "giant_impact" || shot.effect === "shockwave";
  return (
    <AbsoluteFill
      style={{
        background: "#100e20",
        color: "white",
        fontFamily: "Barlow Condensed",
        fontWeight: 800,
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 60% 32%, ${horizon} 0%, ${sky} 52%)`,
          filter: gray ? "grayscale(1) contrast(1.22)" : "none",
        }}
      >
        <ThreeCanvas
          width={1080}
          height={1920}
          dpr={1}
          gl={{ antialias: false, alpha: true, toneMapping: 0 }}
        >
          <Stage shot={shot} frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(#0b081fb5, transparent 24%, transparent 62%,#0c091cdb)",
        }}
      />
      {shot.diagram && <Diagram kind={shot.diagram} t={t} />}
      <div
        style={{
          position: "absolute",
          top: 122,
          left: 90,
          right: 90,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 60,
          letterSpacing: 4,
        }}
      >
        {["KAI", "NYX"].map((name, i) => (
          <div
            key={name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              flexDirection: i ? "row-reverse" : "row",
            }}
          >
            {name}
            {[0, 1, 2].map((j) => (
              <span
                key={j}
                style={{
                  width: 50,
                  height: 20,
                  transform: "skew(-22deg)",
                  background:
                    j < shot.score[i] ? (i ? purple : gold) : "#ffffff42",
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1320,
          width: "100%",
          textAlign: "center",
          transform: `scale(${1 + 0.14 * Math.exp(-frame / 3)}) skew(-7deg)`,
        }}
      >
        <span
          style={{
            fontSize: 40,
            background:
              shot.focus === "A"
                ? gold
                : shot.focus === "B"
                  ? purple
                  : "#a9fcff",
            padding: "3px 25px",
            letterSpacing: 5,
            color: "#110d23",
          }}
        >
          {shot.diagram
            ? "TACTICS"
            : shot.score[1] === 3
              ? "FINAL"
              : "FIRST TO 3"}
          {"  ·  "}
          {shot.score.join(" – ")}
        </span>
        <div
          style={{
            fontFamily: "Anton",
            fontWeight: 400,
            fontSize: Math.min(172, 1510 / shot.caption.length),
            marginTop: 14,
            WebkitTextStroke: "15px #100d21",
            paintOrder: "stroke fill",
            textShadow: "5px 10px #221739",
          }}
        >
          {shot.caption}
        </div>
      </div>
      {flash && frame < 4 && (
        <AbsoluteFill
          style={{ background: "white", opacity: 0.72 * (1 - frame / 4) }}
        />
      )}
      {beats.map(({ shot, start }, i) => (
        <Sequence
          key={start}
          from={start}
          durationInFrames={shot.frames}
          name={shot.caption}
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
