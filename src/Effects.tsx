import { Fist, Fighter } from "./Fighter";
const ink = "#100e1b";
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Impact({ f }: { f: number }) {
  return (
    <g transform={`translate(540 880) rotate(${f * 0.27})`}>
      {range(62).map((i) => (
        <path
          key={i}
          transform={`rotate(${(i * 360) / 62})`}
          d={`M${195 + ((i * 47) % 346)} 0L1400 -47V30Z`}
          fill={i % 3 ? ink : "white"}
        />
      ))}
      {range(8).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 45 + (i % 3) * 13})`}
          d="M20 0L200 50L266 24L433 86L450 61L825 98M266 24L301 -36L435 -92"
          stroke="black"
          strokeWidth="7"
          fill="none"
        />
      ))}
    </g>
  );
}
export function Orb({
  x,
  y,
  hue,
  r,
}: {
  x: number;
  y: number;
  hue: string;
  r: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 100})`}>
      {[163, 131, 114, 100].map((v, i) => (
        <circle key={v} r={v} fill={hue} opacity={[0.13, 0.25, 0.51, 1][i]} />
      ))}
      <circle r="76" stroke="white" strokeWidth="6" fill="none" />
      <circle cx="-16" cy="-18" r="52" fill="white" />
    </g>
  );
}
export function Magic({
  scene,
  f,
  t,
}: {
  scene: string;
  f: number;
  t: number;
}) {
  const join = scene === "fuse" ? Math.max(0, 1 - t * 1.8) : 1;
  const blast = scene === "blast";
  return (
    <>
      {scene === "ruins" && (
        <g stroke="#442942" strokeWidth="9">
          {[2, 1, 0].map((i) => (
            <g
              key={i}
              transform={`translate(${437 + i * (100 - t * 79)} ${835 - i * 27}) scale(${1 - i * 0.18})`}
            >
              <path
                fill="#eed2a0"
                fillRule="evenodd"
                d="M-184 -624H184V556H-184Z M-139 6L-113 -94L-23 -143L67 -123L135 -48L126 69L38 140L-94 112Z"
              />
              <path fill="#927163" d="M184 -624L254 -650V516L184 556Z" />
              <path
                d="M-221 -690H217V-593H-221ZM-210 492H218V600H-210Z"
                fill="#ffecb9"
              />
              <path
                d="M-113 -94L-146 -186L-121 -214L-161 -389M126 69L83 199L148 241L110 356M67 -123L44 -243L105 -284"
                fill="none"
              />
            </g>
          ))}
          {range(19).map((i) => (
            <path
              key={i}
              fill="#7d6678"
              d="M-22 -12L19 -19L27 12L2 23Z"
              transform={`translate(${540 + Math.sin(i) * t * 880} ${860 + Math.cos(i) * 650 * t + 410 * t * t}) rotate(${i + f * 7})`}
            />
          ))}
        </g>
      )}
      {["orbs", "fuse"].includes(scene) &&
        join > 0 &&
        [-1, 1].map((side) => (
          <Orb
            key={side}
            x={540 + side * 247 * join}
            y={380 + side * Math.sin(f * 0.12) * 32 * join}
            hue={side < 0 ? "#ff1843" : "#1369ff"}
            r={87 + 10 * Math.sin(f * 0.29)}
          />
        ))}
      {join === 0 && <Orb x={540} y={333} r={104 + t * 45} hue="#9520ff" />}
      {blast && (
        <g transform={`translate(298 865) scale(${Math.min(1, f / 12)} 1)`}>
          {[420, 310, 235, 155].map((width, i) => (
            <path
              key={i}
              d="M0 0L1130 -180"
              stroke={["#9136ff66", "#7316ff", "#ea77ff", "white"][i]}
              strokeWidth={width}
            />
          ))}
          <Orb x={0} y={0} hue="#ac20ff" r={153 + 12 * Math.sin(f * 0.44)} />
        </g>
      )}
    </>
  );
}
export function Cutaway({
  scene,
  f,
  t,
  inside,
  sign,
}: {
  scene: string;
  f: number;
  t: number;
  inside: boolean;
  sign: boolean;
}) {
  return (
    <>
      <rect width="1080" height="1920" fill="#101c39" />
      {range(32).map((i) => (
        <path
          key={i}
          stroke="#21365a"
          strokeWidth={2}
          d={`M0 ${i * 64}h1080M${i * 64} 0v1920`}
        />
      ))}
      {scene === "memory" ? (
        <g transform="rotate(-5 540 850)">
          <rect
            x="38"
            y="278"
            width="1004"
            height="1020"
            fill="#ffdb7c"
            stroke="white"
            strokeWidth={22}
          />
          <path
            fill="#f29b53"
            d="M560 790L58 362L58 424ZM560 790L1025 300L1025 433ZM560 790L1025 900L1025 1058ZM560 790L140 1286H345Z"
          />
          <text x="103" y="402" fontSize="74" fill={ink}>
            {sign ? "THE TELL" : "TRAINING DAY"}
          </text>
          <g transform="translate(283 1190) scale(.84)">
            <Fighter
              f={f}
              pose={sign ? "hand_sign" : "hands_out"}
              nyx={!sign}
              t={t}
            />
          </g>
          {sign ? (
            <g transform="translate(806 1200) scale(-.76 .76)">
              <Fighter f={f} nyx pose="laughing" t={t} />
            </g>
          ) : (
            <g
              transform={`rotate(${Math.sin(f * 0.31) * 9} 758 571)`}
              stroke={ink}
              strokeWidth="13"
              fill="#8095ad"
            >
              <path d="M711 566V484H799V566M606 893Q659 869 655 668Q658 523 751 546Q875 520 875 699Q876 849 936 893Z" />
              <circle cx="765" cy="921" r="39" />
              <path
                stroke="white"
                fill="none"
                d="M589 614Q523 700 587 790M930 614Q997 700 932 790"
              />
            </g>
          )}
        </g>
      ) : (
        <>
          <text
            x="540"
            y="398"
            textAnchor="middle"
            fill="#85f6ff"
            fontSize="63"
            letterSpacing="6"
          >
            {inside ? "INTERNAL PULSE" : "SURFACE CONTACT"}
          </text>
          <rect
            x="497"
            y="520"
            width="394"
            height="583"
            rx="29"
            fill="#204c76"
            stroke="#8ae9ff"
            strokeWidth="10"
          />
          <path d="M491 500V1124" stroke="#fff" strokeWidth="16" />
          <g
            transform={`translate(${inside ? 339 : 65 + 272 * Math.min(1, t * 2)} 809) scale(2)`}
          >
            <Fist />
          </g>
          {inside && (
            <>
              <path
                d="M406 810H723"
                stroke="white"
                strokeWidth="9"
                strokeDasharray="20 17"
                strokeDashoffset={-f * 5}
              />
              <Orb x={687} y={812} hue="#bc45ff" r={40 + 68 * t} />
              <path
                d="M709 725L748 687L699 615L771 521M726 878L768 931L690 970L717 1108"
                fill="none"
                stroke="#92ffff"
                strokeWidth={14}
                opacity={t}
              />
            </>
          )}
        </>
      )}
    </>
  );
}
