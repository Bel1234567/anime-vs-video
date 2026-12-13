import type { Beat } from "./story";
const ink = "#100f1b";

export function Fist({ color }: { color: string }) {
  return (
    <g stroke={ink} strokeWidth={7} strokeLinejoin="round" fill={color}>
      <path d="M-68 -36L-16 -59L40 -51L62 -17L53 32L14 54L-55 35Z" />
      <path fill="#10052c44" d="M-60 5L45 -2L47 29L10 48L-50 30Z" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={10} y={-51 + i * 23} width="53" height="26" rx="12" />
      ))}
      <path d="M-43 -25Q-18 -66 16 -46L42 -27Q46 -2 10 -11L-4 -15L-17 7" />
      <path stroke="white" strokeWidth="5" d="M-44 -20L-24 -39M31 -40L46 -38" />
    </g>
  );
}
// Local origin is between the boots. Mirror the entire rig for the other corner.
export function Fighter({
  hero = false,
  pose,
  f,
  t,
  reach = 0,
}: {
  hero?: boolean;
  pose: Beat["flint"];
  f: number;
  t: number;
  reach?: number;
}) {
  const skin = hero ? "#8e4737" : "#cf774b",
    fabric = hero ? "#48367b" : "#18334b",
    edge = hero ? "#ffb442" : "#33ffe0";
  const hurt = pose === "hurt",
    dash = pose === "dash",
    win = pose === "win",
    power = pose === "power",
    wind = pose === "wind",
    strike = pose === "strike";
  const wave = Math.sin(f * 0.19),
    bob = wave * (power ? 9 : 5) + (wind ? 19 * t : 0);
  const lean = hurt
    ? -24
    : dash
      ? 36
      : wind
        ? -16
        : strike
          ? 10 * reach
          : power
            ? 9
            : wave * 1.7;
  const body = hero ? 1.17 : 1;
  function arm(far: boolean) {
    const s = far ? 1 : -1;
    let x = far ? 163 : 31,
      y = pose === "ready" ? -222 : -429;
    if (pose === "ready") x = s * 135;
    if (power) {
      x = far ? 172 : 99;
      y = far ? -382 : -300;
    }
    if (wind && !far) {
      x = -234;
      y = -383;
    }
    if (dash) {
      x = far ? 91 : -230;
      y = far ? -419 : -280;
    }
    if (win && !far) {
      x = -148;
      y = -660;
    }
    if (hurt) {
      x = s * 208;
      y = -303 + wave * 40;
    }
    if (strike && !far) {
      x = 27 + 295 * reach;
      y = -417 + reach * 10;
    }
    const start = s * 76,
      elbow = far ? 158 : wind ? -171 : -103 + (strike ? reach * 221 : 0);
    const ey = win && !far ? -534 : strike && !far ? -280 - 125 * reach : -285;
    const d = "M" + start + " -395 L" + elbow + " " + ey + " L" + x + " " + y;
    return (
      <g>
        {[ink, hero ? fabric : skin].map((c, i) => (
          <path
            key={c}
            d={d}
            stroke={c}
            strokeWidth={(hero ? 82 : 56) - i * 14}
            fill="none"
          />
        ))}
        <circle
          cx={start}
          cy={-395}
          r={hero ? 55 : 33}
          fill={hero ? "#c46c31" : skin}
        />
        {hero && (
          <path
            fill={edge}
            transform={"translate(" + start + " -395)"}
            d="M-64 5Q-34 -105 64 -23L56 11L-37 32Z"
          />
        )}
        <g
          transform={
            "translate(" +
            x +
            " " +
            y +
            ") rotate(" +
            (pose === "ready"
              ? 85
              : win
                ? -75
                : strike
                  ? -53 * (1 - reach)
                  : -64) +
            ") scale(" +
            (hero ? 1 : 0.76) +
            ")"
          }
        >
          <Fist color={hero ? "#ffb442" : "#dffafa"} />
          <path
            d="M-54 -32V30M-39 -41V33"
            stroke={hero ? "#743223" : "#258894"}
            strokeWidth="6"
          />
        </g>
      </g>
    );
  }
  return (
    <g
      stroke={ink}
      strokeWidth={8}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={skin}
    >
      {hero ? (
        <g transform={"rotate(" + (wind ? 15 : wave * 4) + " -70 -443)"}>
          <path
            fill="#9d193d"
            d={`M-98 -447C-184 -412 -167 -162 -307 ${-81 + wave * 37}Q-226 -142 -166 -97L-173 -69Q-97 -123 -42 -65L2 -434Z`}
          />
          <path
            fill="#e94553"
            stroke="none"
            d="M-105 -406Q-141 -207 -246 -117Q-170 -167 -138 -128L-81 -271Z"
          />
        </g>
      ) : (
        <path
          fill={edge}
          d={`M-66 -459Q-169 ${-505 + wave * 43} -278 ${-433 - 43 * wave}L-198 -431L-234 -405Q-134 -452 -56 -421Z`}
        />
      )}
      {[-1, 1].map((s) => (
        <g
          key={s}
          transform={
            "translate(" +
            s * 46 +
            " -226) rotate(" +
            (-s * (dash ? 48 : hero ? 11 : 20) + (dash ? wave * 15 : 0)) +
            ")"
          }
        >
          <path
            d="M-53 -14L51 -27L49 98L29 193H-33L-44 107L-57 78Z"
            fill={fabric}
          />
          <path
            d="M-40 131L39 120L35 191L76 209L75 230H-42Z"
            fill={hero ? "#2b2447" : "#102235"}
          />
          <path d="M-43 127L39 115L38 145L-39 153Z" fill={edge} />
          <path d="M-36 218H71" stroke={edge} strokeWidth="8" />
        </g>
      ))}
      <g transform={`translate(0 ${bob}) rotate(${lean} 0 -238)`}>
        {arm(true)}
        <g transform={"scale(" + body + " 1)"}>
          <path
            d="M-104 -413Q-7 -478 105 -422L72 -243L91 -206H-87L-72 -259Z"
            fill={hero ? fabric : "#fff2ce"}
          />
          {hero ? (
            <>
              <path
                fill="#271b46"
                d="M-90 -405L0 -362L93 -404L73 -344L-4 -291L-77 -338Z"
              />
              <path fill={edge} d="M15 -415L52 -363L15 -312L-24 -363Z" />
            </>
          ) : (
            <>
              <path fill="#bbd0bf" d="M-91 -413L-20 -321L69 -283L-75 -244Z" />
              <path
                d="M-59 -439L25 -330L92 -423M25 -330L-28 -262"
                fill="none"
                stroke={fabric}
                strokeWidth="20"
              />
            </>
          )}
          <path d="M-79 -273H79L82 -237L-84 -232Z" fill={edge} />
          <rect x="0" y="-278" width="45" height="50" rx="8" fill={fabric} />
        </g>
        <g
          transform={`translate(0 -544) rotate(${hurt ? -14 : wind ? -6 : win ? -11 : power ? 7 : wave * 2})`}
        >
          <path d="M-112 23C-164 -180 121 -198 124 -31L123 27L136 48L117 57L87 103L14 120L-80 82Z" />
          <path
            fill="#45182955"
            stroke="none"
            d="M-116 -23L-31 51L71 103L9 116L-87 75Z"
          />
          <ellipse cx="-97" cy="31" rx="26" ry="33" />
          <path d="M-104 22L-90 35" fill="none" />
          {hero ? (
            <>
              <path
                fill="#fff"
                stroke="none"
                opacity=".45"
                d="M-73 -76Q-18 -140 55 -107Q-16 -114 -73 -76"
              />
              <path
                fill="#e3d5d1"
                d="M-65 33L3 80L46 67L87 78L115 56L102 108L42 147L-42 103Z"
              />
              <path d="M-77 -57L-45 -70L-62 -39" stroke={edge} fill="none" />
            </>
          ) : (
            <>
              <path
                fill="#0b6672"
                d="M-81 20L-178 -64L-122 -64L-218 -171L-93 -145L-141 -223L-13 -168L-19 -212L68 -154L115 -180L146 -77L89 -28L84 -68L-18 -17L-6 -52L-70 -12Z"
              />
              <path
                fill="#26e1cd"
                stroke="none"
                d="M-167 -143L-65 -120L-105 -194L6 -136L1 -179L75 -119L110 -155L134 -83L87 -54L90 -96L-12 -53L-1 -89L-81 -54Z"
              />
              <path d="M-52 60L-19 50M-39 73L-23 67" stroke={edge} />
            </>
          )}
          {[-1, 1].map((s) => (
            <g
              key={s}
              transform={
                "translate(" +
                (s === 1 ? 93 : 5) +
                " 13) scale(" +
                (s === 1 ? -0.58 : 1) +
                " 1)"
              }
            >
              {hurt || win ? (
                <path
                  d={win ? "M-32 12Q-5 -21 30 9" : "M-33 -6L24 13L-29 24"}
                  fill="none"
                />
              ) : (
                <>
                  <path
                    fill={power ? "#a9fff3" : "white"}
                    d="M-40 -16L35 0Q12 40 -23 23Z"
                  />
                  <ellipse
                    cx={s === 1 ? -2 : 15}
                    cy="11"
                    rx="10"
                    ry="13"
                    fill={ink}
                  />
                </>
              )}
              <path
                d={hero ? "M-41 -22L32 -11" : "M-44 -38L33 -11"}
                stroke={hero ? "#f5dcb9" : ink}
                strokeWidth={13}
              />
            </g>
          ))}
          <path
            d={
              win || power || wind
                ? "M7 54L86 48Q43 108 7 54Z"
                : hurt
                  ? "M26 66Q42 41 79 63Z"
                  : hero
                    ? "M25 58H78"
                    : "M19 64Q53 73 85 48"
            }
            fill={win || power || wind ? "white" : "none"}
          />
        </g>
        <path
          fill={hero ? "#dc294c" : edge}
          d="M-94 -475Q-33 -416 79 -437L70 -399Q-31 -385 -98 -427Z"
        />
        {arm(false)}
      </g>
    </g>
  );
}
