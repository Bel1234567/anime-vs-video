import { interpolate } from "remotion";

const poses = ["idle", "attack", "guard", "powerup", "hit"] as const;
export type Pose = (typeof poses)[number];
export function parsePose(value: string): Pose {
  const pose = poses.find((p) => p === value);
  if (!pose) throw Error("Unknown fighter pose: " + value);
  return pose;
}

// Body pivots at the waist. The head follows from the base of the neck.
export function motion(pose: Pose, frame: number) {
  const breath = Math.sin(frame * 0.14);
  const drive = interpolate(
    frame,
    [0, 3, 8, 17, 36],
    [0, -0.32, 1, 0.72, 0.52],
    { extrapolateRight: "clamp" },
  );
  const recoil = interpolate(frame, [0, 4, 16, 40], [0.25, 1, 0.63, 0.42], {
    extrapolateRight: "clamp",
  });
  switch (pose) {
    case "attack":
      return {
        lean: 5 + 10 * drive,
        tilt: -6,
        lift: 5 + 24 * drive,
        extend: drive,
      };
    case "guard":
      return {
        lean: -6,
        tilt: 12,
        lift: 50 + 6 * breath,
        extend: Math.min(1, frame / 6),
      };
    case "powerup":
      return {
        lean: 2,
        tilt: -12 + 3 * breath,
        lift: -42 + 8 * breath,
        extend: 0,
      };
    case "hit":
      return {
        lean: -19 * recoil,
        tilt: -15 * recoil,
        lift: 55 * recoil,
        extend: 0,
      };
    case "idle":
      return { lean: breath, tilt: breath, lift: 7 * breath, extend: 0 };
  }
}

type Props = { pose: Pose; frame: number; light: string; accent: string };
export function Energy({ pose, frame, light, accent }: Props) {
  const pulse = Math.sin(frame * 0.38);
  switch (pose) {
    case "idle":
      return null;
    case "guard":
      return (
        <g fill="none" stroke={light} strokeWidth="12">
          {[0, 40, 90].map((d) => (
            <circle
              key={d}
              cx="480"
              cy="500"
              r={430 + d + 9 * pulse}
              opacity={1 - d / 120}
            />
          ))}
        </g>
      );
    case "powerup":
      return (
        <g fill={light} opacity=".8">
          {Array.from({ length: 15 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${i * 78} ${1050 - ((frame * 16 + i * 137) % 650)})`}
              d="M-30 300L3 -580L22 -305L34 -370L20 300Z"
            />
          ))}
        </g>
      );
    case "attack":
      return (
        <g fill={light}>
          {Array.from({ length: 18 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${((i * 321 + frame * 48) % 1850) - 320} ${i * 64 - 110})`}
              d="M-820 144L0 0L-480 107Z"
            />
          ))}
        </g>
      );
    case "hit":
      return (
        <g transform={`translate(665 470) rotate(${pulse * 4})`}>
          {Array.from({ length: 22 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${(i * 360) / 22})`}
              d="M0 0L1100 -132L620 16L920 84Z"
              fill={i % 2 ? accent : "white"}
            />
          ))}
        </g>
      );
  }
}

export function Arm({ pose, frame, light, accent }: Props) {
  const { extend } = motion(pose, frame);
  const guard = pose === "guard";
  if (!guard && pose !== "attack") return null;
  const x = guard ? 805 : 650 + 270 * extend;
  const y = guard ? 519 + 145 * (1 - extend) : 752 - 94 * extend;
  return (
    <>
      <g
        transform={`translate(${x} ${y}) rotate(${guard ? 12 : 68 + 12 * extend}) scale(0.8)`}
      >
        {/* Wrapped forearm and a clenched glove */}
        <path d="M-91 110L-190 604L110 584L80 121Z" fill="#302542" />
        <path d="M-101 133L-129 303L96 262L85 114Z" fill={accent} />
        <path d="M-111 196L84 154M-119 248L90 205" fill="none" />
        <path
          d="M-98 132L-142 44L-118 -76L-67 -112L71 -99L110 -53L88 86L67 137Z"
          fill="#262039"
        />
        <path
          d="M-118 -76L-67 -112L71 -99L110 -53L101 -6L-135 9Z"
          fill={accent}
        />
        <path d="M-54 -104L-67 7M2 -103L-3 3M58 -98L49 0" fill="none" />
        <path
          d="M-133 70L-141 -7L-53 -31L7 -3L-16 35L-70 35L-84 85Z"
          fill="#534363"
        />
        <path d="M-95 -76L-69 -96L58 -84Z" fill={light} stroke="none" />
      </g>
      <g stroke="none" fill={light}>
        {guard ? (
          <g transform={`translate(${10 * Math.sin(frame * 0.27)} 0)`}>
            <path d="M655 73Q1180 386 713 883Q1085 412 655 73Z" />
            <path
              fill="white"
              d="M782 125Q1115 423 807 795Q1076 415 782 125Z"
            />
          </g>
        ) : (
          <g transform={`rotate(${(1 - extend) * 26} 650 545)`}>
            <path d="M-100 920Q820 699 1220 132Q973 692 -100 920Z" />
            <path fill="white" d="M40 923Q850 740 1180 310Q920 721 40 923Z" />
          </g>
        )}
      </g>
    </>
  );
}
