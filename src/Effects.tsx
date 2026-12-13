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
export function Aura({ f, color }: { f: number; color: string }) {
  return (
    <g>
      {[1, 0.83, 0.71].map((size, i) => (
        <g
          key={i}
          transform={`translate(0 -440) scale(${size + Math.sin(f * 0.24 + i) * 0.04})`}
        >
          <path
            d="M0 475Q-314 411 -258 42L-216 129Q-286 -61 -174 -377L-131 -205L-17 -565L80 -278L141 -421Q236 -260 213 -7L263 -102Q312 433 0 475Z"
            stroke={i ? "white" : color}
            strokeWidth="7"
            fill={color}
            opacity={0.27 + i * 0.16}
          />
        </g>
      ))}
      {range(20).map((i) => {
        const u = (i * 0.13 + f * 0.023) % 1;
        return (
          <path
            key={i}
            d="M0 0l-11 74 19 -26Z"
            fill="white"
            opacity={Math.sin(u * Math.PI)}
            transform={`translate(${Math.sin(i * 22.65 + u) * 245} ${-110 - u * 933}) rotate(${12 * Math.sin(i)})`}
          />
        );
      })}
    </g>
  );
}
export function Wave({ f, x, y }: { f: number; x: number; y: number }) {
  if (f < 0 || f > 36) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={(1 - f / 37) ** 1.5}>
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          rx={80 + f * 41 + i * 40}
          ry={80 + f * (i === 1 ? 9 : 28) + i * 30}
          fill="none"
          stroke={i === 1 ? "#44ffee" : "white"}
          strokeWidth={i === 1 ? 36 : 12}
        />
      ))}
      {range(30).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 12}) translate(${(f + 3) * (11 + (i % 6) * 5)} 0)`}
          fill={i % 3 ? "#fffcd0" : "#e36c29"}
          d="M0 0L-90 -18L-32 12Z"
        />
      ))}
    </g>
  );
}
export function Diagram({ scene, t }: { scene: string; t: number }) {
  const win = scene === "mapwin",
    rule = scene === "rule";
  const shift = win || scene === "slide" ? Math.min(1, t * 1.6) * 350 : 0;
  return (
    <g>
      <rect width="1080" height="1920" fill="#101c39" />
      {range(32).map((i) => (
        <path
          key={i}
          stroke="#21365a"
          strokeWidth="2"
          d={`M0 ${i * 64}h1080M${i * 64} 0v1920`}
        />
      ))}
      <text
        x="540"
        y="451"
        fill="#81ffff"
        fontSize="72"
        textAnchor="middle"
        letterSpacing="6"
      >
        {win ? "REPLAY" : rule ? "THE BOUNDARY" : "SIDE VIEW"}
      </text>
      <rect x="61" width="958" y="1050" height="92" fill="#99503d" />
      <g transform={`translate(${-shift} 0)`}>
        <path
          d="M146 909H886V1008H146Z"
          fill="#466594"
          stroke="white"
          strokeWidth="9"
        />
        <rect x="153" y="914" width="110" height="40" fill="#fff" />
        {range(9).map((i) => (
          <circle
            key={i}
            cx={189 + i * 79}
            cy="1029"
            r="21"
            stroke="#9ebbd6"
            fill="#263961"
            strokeWidth="4"
          />
        ))}
        <circle cx="345" cy="850" r="41" fill="#24f8d3" />
        <path
          d="M327 849l15 15 26 -31"
          fill="none"
          stroke={ink}
          strokeWidth="8"
        />
      </g>
      {win || rule ? (
        <g
          transform={`translate(${rule ? 716 + t * 243 : 737} ${win ? 1005 - 305 * (1 - Math.min(1, t * 1.18) ** 3) : 854 + 151 * Math.max(0, (t - 0.7) / 0.3)})`}
        >
          <circle r="44" fill="#ff774c" />
          <path
            stroke="white"
            d="M-19 -19L19 19M19 -19L-19 19"
            strokeWidth="9"
          />
        </g>
      ) : (
        <path
          d={
            scene === "slide"
              ? "M936 731H440V642L275 775L440 908V819H936Z"
              : "M551 651V796H480L580 893L680 796H609V651Z"
          }
          fill="#ffbd52"
        />
      )}
    </g>
  );
}
