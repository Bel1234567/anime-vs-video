import type { Beat } from "./story";
const ink = "#100f1b";
const violet = "#241a36";
export function Fist({
  color = violet,
  grab = false,
}: {
  color?: string;
  grab?: boolean;
}) {
  return (
    <g stroke={ink} strokeWidth={7} strokeLinejoin="round" fill={color}>
      <path d="M-68 -36L-16 -59L40 -51L62 -17L53 32L14 54L-55 35Z" />
      <path fill="#10052c44" d="M-60 5L45 -2L47 29L10 48L-50 30Z" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={10}
          y={-51 + i * 23}
          width={grab ? 76 : 53}
          height="26"
          rx="12"
          transform={`rotate(${grab ? (i - 2) * 9 : 0} 14 0)`}
        />
      ))}
      <path d="M-43 -25Q-18 -66 16 -46L42 -27Q46 -2 10 -11L-4 -15L-17 7" />
      <path stroke="white" strokeWidth="5" d="M-44 -20L-24 -39M31 -40L46 -38" />
    </g>
  );
}
export function Steam({ f }: { f: number }) {
  return (
    <g fill="white" stroke="#d3ceff" strokeWidth="4">
      {Array.from({ length: 10 }, (_, i) => {
        const u = (f * 0.017 + i * 0.17) % 1;
        return (
          <g
            key={i}
            opacity={Math.sin(u * Math.PI)}
            transform={`translate(${(i % 2 ? 1 : -1) * (115 + 45 * u) + 25 * Math.sin(7 * u)} ${-220 - 560 * u}) scale(${0.25 + u})`}
          >
            <path d="M-14 50Q-5 22 -30 13C-84 0 -46 -52 -22 -38C-5 -94 75 -56 48 -11Q87 12 24 21Z" />
            <path
              fill="none"
              d="M-35 0Q-3 15 16 -9Q31 -34 1 -29Q-14 -24 2 -16"
            />
          </g>
        );
      })}
    </g>
  );
}
// Local origin sits between the boots. Both rigs face right before mirroring.
export function Fighter({
  luffy = false,
  pose,
  f,
  t,
  draw = 1,
  charging = false,
}: {
  luffy?: boolean;
  pose: Beat["gojo"];
  f: number;
  t: number;
  draw?: number;
  charging?: boolean;
}) {
  const skin = luffy ? "#eda569" : "#f7d5cc",
    cloth = luffy ? "#fffaff" : "#191935";
  const laugh = pose === "laughing",
    hurt = pose === "knocked_back",
    sign = pose === "hand_sign",
    reach = pose === "stretched_hit" || pose === "gatling_fists";
  const wave = Math.sin(f * 0.18),
    bounce = laugh ? Math.abs(Math.sin(f * 0.39)) * 33 : 7 * wave;
  const pocket = pose === "idle_pockets";
  const tilt = hurt
    ? -27
    : reach
      ? 10 + 4 * Math.sin(f * 0.4)
      : sign
        ? 5
        : laugh
          ? -9
          : wave * 2;
  function arm(far: boolean) {
    const side = far ? 1 : -1;
    const endX = pocket
      ? side * 56
      : sign
        ? 124
        : reach && !far
          ? 108
          : far
            ? 162
            : -146;
    const endY = pocket
      ? -239
      : sign
        ? -437
        : reach
          ? -389
          : laugh
            ? -365
            : -304 + wave * 15;
    const x =
      side * 56 + (endX - side * 56) * draw + (charging ? side * 56 : 0);
    const y =
      -239 +
      (endY + 239) * draw -
      88 * Math.sin(draw * Math.PI) -
      (charging ? 215 : 0);
    const d = `M${side * 73} -411 Q${side * 175} ${pocket ? -310 : -360} ${x} ${y}`;
    return (
      <g>
        {[ink, luffy ? skin : cloth].map((c, i) => (
          <path
            key={c}
            d={d}
            stroke={c}
            strokeWidth={i ? 43 : 56}
            fill="none"
            strokeLinecap="round"
          />
        ))}
        <g transform={`translate(${x} ${y})`}>
          {pocket ? (
            <path d={`M${-side * 44} -37l${side * 75} 45`} strokeWidth={17} />
          ) : sign ? (
            <g
              transform={`rotate(${far ? 25 : -6 - (1 - t) * 30})`}
              fill={skin}
            >
              <path d="M-36 21L-45 -10L-24 -25L-16 -97Q-6 -113 4 -95L5 -42L20 -78Q36 -86 36 -63L26 -12L35 16L15 38L-26 31Z" />
              <path fill="none" d="M-28 -10L6 -17L16 9L-9 18" />
            </g>
          ) : (
            <g transform={`scale(${0.65 * draw}) rotate(${far ? -35 : -80})`}>
              <Fist color={skin} />
            </g>
          )}
        </g>
      </g>
    );
  }
  return (
    <g
      stroke={ink}
      strokeWidth={6}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={skin}
    >
      {luffy && <Steam f={f} />}
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${side * 39} -229) rotate(${-side * (luffy ? 22 : 7) - (hurt ? side * 29 : 0)})`}
        >
          <path fill={luffy ? skin : cloth} d="M-34 0H35L24 218H-25Z" />
          <path
            fill={luffy ? "#a75226" : "#101023"}
            d="M-25 202H24Q30 222 69 219Q83 223 75 239H-30Z"
          />
          {luffy && (
            <>
              <path fill={cloth} d="M-42 -15H44L40 110H-45Z" />
              <path
                fill={cloth}
                d="M-45 88Q-66 93 -45 119Q-31 136 -10 122Q15 140 27 120Q71 127 43 88Z"
              />
              <path d="M10 208L40 222" />
            </>
          )}
        </g>
      ))}
      <g transform={`translate(0 ${-bounce}) rotate(${tilt} 0 -240)`}>
        {luffy && (
          <g transform="rotate(-16 -85 -365)">
            <ellipse cx="-85" cy="-365" rx="56" ry="114" fill="#ffd254" />
            <path d="M-138 -390L-123 -321" stroke="#d42a28" strokeWidth="18" />
          </g>
        )}
        {arm(true)}
        <path
          fill={cloth}
          d="M-86 -424Q0 -476 80 -427L78 -289L93 -201L-98 -201L-73 -302Z"
        />
        {luffy ? (
          <>
            <path d="M-35 -439L51 -443L32 -250L-9 -250Z" />
            <path stroke="#ad543e" d="M-10 -390L31 -332M24 -388L-5 -336" />
            <path
              fill="#ad52d6"
              d={`M-80 -269L83 -277L86 -235L-72 -224Q-166 ${-160 + wave * 31} -214 -212Q-158 -215 -80 -269Z`}
            />
          </>
        ) : (
          <path
            fill="none"
            stroke="#343052"
            d="M54 -440L14 -392V-209M-64 -245L-40 -279"
          />
        )}
        {arm(false)}
        <g
          transform={`translate(0 -568) rotate(${laugh ? -20 + wave * 6 : hurt ? -13 : sign ? 9 : -3})`}
        >
          <path d="M-112 -43Q-88 -153 56 -123Q152 -88 130 42Q127 135 32 143Q-89 141 -112 44Z" />
          <path
            stroke="none"
            fill="#76304832"
            d="M-111 -24Q-49 108 96 119Q-29 201 -111 44Z"
          />
          <ellipse cx="-102" cy="29" rx="26" ry="34" />
          <path d="M-114 20L-99 33" />
          {luffy ? (
            <>
              <path
                fill="#fcf7ff"
                d="M-117 0C-225 25 -147 -51 -193 -77Q-161 -90 -156 -68C-222 -192 -78 -121 -127 -217Q-49 -217 -60 -164C-47 -251 49 -201 12 -272C114 -244 36 -160 113 -184Q133 -198 119 -221C193 -172 104 -152 162 -119Q224 -98 159 -40Q177 -5 134 4Q128 -76 65 -56C-44 -19 -11 -125 -83 -66Q-66 -6 -117 0Z"
              />
              <path
                fill="none"
                stroke="#d0c4ee"
                strokeWidth="14"
                d="M-149 -38Q-107 -41 -126 -86M-47 -127C-33 -191 70 -161 34 -113Q6 -86 -7 -115M75 -96Q149 -133 148 -84"
              />
              {[-1, 1].map((i) => (
                <g
                  key={i}
                  transform={`translate(${i === 1 ? 99 : 3} 19) scale(${i === 1 ? 0.68 : 1} 1)`}
                >
                  {laugh || hurt ? (
                    <path fill="none" d="M-38 10Q0 -32 37 8" />
                  ) : (
                    <>
                      <ellipse rx="39" ry="42" fill="white" />
                      <circle cx="9" r="23" fill="#f55263" />
                      <circle cx="10" r="10" />
                      <circle cx="4" cy="-8" r="6" fill="white" stroke="none" />
                    </>
                  )}
                  <path
                    fill="white"
                    d="M-43 -50Q-56 -59 -39 -69Q-24 -84 -10 -73Q9 -97 21 -72Q58 -73 38 -56Q11 -41 -43 -50Z"
                  />
                  <path
                    fill="none"
                    strokeWidth="4"
                    d="M-13 -64Q1 -80 9 -63L2 -59"
                  />
                </g>
              ))}
              <path
                d="M-62 57L-24 70M-50 54L-54 66M-34 60L-37 72"
                strokeWidth="4"
              />
              <path
                fill={laugh ? "#491d35" : "white"}
                d={
                  laugh
                    ? "M-58 75Q37 96 117 63Q26 215 -58 75Z"
                    : "M-53 75Q26 100 119 65Q61 159 -53 75Z"
                }
              />
              {laugh && (
                <>
                  <path
                    fill="white"
                    d="M-56 75Q46 94 115 64L96 88Q33 117 -34 95Z"
                  />
                  <path
                    stroke="none"
                    fill="#ef7782"
                    d="M-3 119Q28 98 69 115Q35 144 -3 119Z"
                  />
                </>
              )}
            </>
          ) : (
            <>
              <path
                fill="#e4e1ff"
                d="M-99 14L-193 -53L-141 -55L-235 -145L-144 -124L-173 -185L-74 -150L-84 -231L-11 -188L14 -251L47 -178L97 -202L99 -153L156 -163L136 -115L173 -65L110 -36Z"
              />
              <path
                fill="#b9b6e2"
                stroke="none"
                d="M-102 3L-184 -117L-80 -64L-123 -151L-15 -82L-22 -154L30 -80L69 -147L92 -55Z"
              />
              <path
                stroke="#9994c5"
                strokeWidth="4"
                d="M-92 -161L-42 -105M-13 -190L13 -125M0 -186L21 -132M79 -156L103 -103"
              />
              <path
                fill="#0e0b21"
                d="M-131 -50Q-32 -97 135 -64L152 31Q68 48 -98 42Z"
              />
              <path
                fill="none"
                stroke="#34304f"
                strokeWidth="4"
                d="M-121 -39Q-54 -9 136 -38M-87 18Q34 -1 146 10M-55 -42L-22 17"
              />
              <path
                fill={hurt ? "#6d2031" : "none"}
                d={
                  hurt
                    ? "M61 77Q109 55 101 91Q78 115 61 77Z"
                    : pocket
                      ? "M52 86Q89 101 105 73"
                      : "M54 87L96 82"
                }
              />
            </>
          )}
        </g>
        {luffy ? (
          <path
            fill="#f4efff"
            d="M-76 -395Q-164 -392 -142 -450Q-134 -481 -83 -456Q-57 -476 -21 -447Q26 -430 84 -462Q150 -496 141 -446Q134 -409 87 -414Q37 -352 -8 -386Q-45 -352 -76 -395Z"
          />
        ) : (
          <>
            <path fill={cloth} d="M-106 -503L94 -426L89 -385L-87 -411Z" />
            <circle cx="64" cy="-412" r="9" fill="#f7b934" />
          </>
        )}
      </g>
    </g>
  );
}
