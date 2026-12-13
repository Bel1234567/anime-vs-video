import type { Beat } from "./story";
const ink = "#100f1b";
const violet = "#713ada",
  red = "#f23e25";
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
      <path fill="#291833" d="M-60 5L45 -2L47 29L10 48L-50 30Z" />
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
  nyx = false,
  pose,
  f,
  t,
  draw = 1,
  charging = false,
}: {
  nyx?: boolean;
  pose: Beat["kai"];
  f: number;
  t: number;
  draw?: number;
  charging?: boolean;
}) {
  const skin = nyx ? "#b9613c" : "#ffb373",
    shadow = nyx ? "#80384a" : "#da6542";
  const cloth = nyx ? violet : red,
    trim = nyx ? "#4bf2da" : "#ffd138";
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
        {[ink, cloth].map((c, i) => (
          <path
            key={c}
            d={d}
            stroke={c}
            strokeWidth={i ? 62 : 83}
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
              <Fist color={cloth} />
            </g>
          )}
        </g>
      </g>
    );
  }
  return (
    <g
      stroke={ink}
      strokeWidth={10}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={skin}
    >
      {nyx && <Steam f={f} />}
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={`translate(${side * 51} -222) rotate(${-side * (12 + (hurt ? 23 : 0))})`}
        >
          <path
            fill={nyx ? "#342248" : "#243452"}
            d="M-53 -9L54 -14L64 96L39 128L38 200L-35 200L-41 134L-61 103Z"
          />
          <path fill={cloth} d="M-41 158H40L60 198L86 206L88 232H-51Z" />
          <path d="M-46 219H83" stroke="white" strokeWidth="10" />
          <path fill={trim} d="M-42 123L40 113L38 139L-41 149Z" />
        </g>
      ))}
      <g transform={`translate(0 ${-bounce}) rotate(${tilt} 0 -240)`}>
        {nyx && (
          <g transform={`rotate(${wave * 10} -84 -656)`}>
            <path
              fill="#432469"
              d="M-71 -689Q-249 -782 -211 -572Q-172 -414 -264 -373Q-39 -389 -126 -619L-51 -601Z"
            />
            <path fill={trim} d="M-125 -707L-69 -681L-98 -619L-153 -652Z" />
          </g>
        )}
        {arm(true)}
        <path
          fill={cloth}
          d="M-100 -426Q-32 -490 88 -437L104 -301L125 -190L20 -207L-5 -251L-18 -201L-125 -169L-87 -318Z"
        />
        <path fill={ink} d="M-47 -426L52 -309L88 -438L53 -222L13 -221Z" />
        <path fill={trim} d="M-103 -273L100 -286L109 -245L-109 -228Z" />
        <path
          fill={trim}
          d={`M-32 -470L-228 ${-454 + wave * 26}L-188 -428L-259 -413L-43 -414Z`}
        />
        <path fill={trim} d="M-120 -478L93 -487L109 -410L-73 -390Z" />
        {arm(false)}
        <g
          transform={`translate(0 -568) rotate(${laugh ? -15 : hurt ? -12 : sign ? 9 : -3})`}
        >
          <path d="M-123 -60Q32 -203 122 -69L125 30L153 52L122 61Q116 152 16 143L-77 96Z" />
          <path
            fill={shadow}
            stroke="none"
            d="M-91 27L-46 -25L-26 69L50 139L19 137L-76 89Z"
          />
          <path d="M-81 24C-145 -39 -172 68 -85 78" />
          <path fill="none" d="M-118 35L-98 47" />
          {nyx ? (
            <>
              <path
                fill="#40265f"
                d="M-104 31Q-201 -45 -115 -136Q-112 -219 -15 -184Q85 -215 145 -113Q187 -89 149 -54Q95 -40 62 -97Q48 -24 -46 -11L-26 -63L-94 61Z"
              />
              <path
                fill="#9151ea"
                stroke="none"
                d="M-132 -54Q-88 -172 -14 -150Q83 -181 123 -97L67 -123L52 -88L-10 -112L-60 -68L-51 -120Z"
              />
              <circle cx="-106" cy="79" r="14" fill={trim} />
            </>
          ) : (
            <>
              <path
                fill={ink}
                d="M-90 59L-132 -5L-187 -19L-137 -55L-211 -129L-102 -101L-132 -195L-37 -143L-24 -223L32 -155L125 -195L98 -131L185 -132L122 -54L44 -77L-29 -16L-20 -70Z"
              />
              <path
                fill="#414368"
                stroke="none"
                d="M-138 -91L-48 -74L-85 -143L-4 -94L5 -146L30 -111L82 -148L55 -94L-6 -90L-95 -38Z"
              />
              <path fill={trim} d="M-138 -52L-57 -66L-82 -27L-135 -15Z" />
            </>
          )}
          {[-1, 1].map((side) => (
            <g
              key={side}
              transform={`translate(${side === 1 ? 99 : 12} 14) scale(${side === 1 ? 0.54 : 1} 1)`}
            >
              {laugh || hurt ? (
                <path
                  d={
                    hurt
                      ? "M-30 -13L24 18M-30 18L24 -13"
                      : "M-36 13Q-4 -34 34 7"
                  }
                  fill="none"
                />
              ) : (
                <>
                  <path fill="white" d="M-46 -25L41 -8Q19 55 -24 21Z" />
                  <ellipse fill={ink} cx="17" cy="6" rx="12" ry="19" />
                  <circle stroke="none" fill="white" cx="21" cy="0" r="5" />
                  <path
                    strokeWidth="14"
                    d={pocket ? "M-40 -38L30 -32" : "M-43 -54L33 -25"}
                  />
                </>
              )}
            </g>
          ))}
          {laugh ? (
            <>
              <path
                fill="#451a34"
                d="M-28 63Q43 80 105 51Q97 130 47 129Q-9 126 -28 63Z"
              />
              <path
                fill="white"
                d="M-26 64Q38 81 105 52L92 79Q41 102 -12 86Z"
              />
              <path
                fill="#ff6c77"
                stroke="none"
                d="M14 110Q57 87 75 113Q47 137 14 110Z"
              />
            </>
          ) : (
            <path
              fill={hurt || reach ? "white" : "none"}
              d={
                hurt || reach
                  ? "M22 83L100 72L92 97L30 104Z"
                  : pocket
                    ? "M31 80Q60 99 93 74"
                    : "M39 86L94 77"
              }
            />
          )}
        </g>
      </g>
    </g>
  );
}
