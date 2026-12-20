import type { ReactNode } from "react";

const players = [
  [22, 22, 11], [50, 16, 9], [78, 22, 7],
  [26, 43, 8], [50, 49, 6], [74, 43, 10],
  [16, 65, 3], [39, 72, 5], [61, 72, 4], [84, 65, 2],
  [50, 88, 1],
];

export const pitchPalettes = {
  green: { base: "#204531", stripe: "#244d37", line: "#a7c0a8" },
  dark: { base: "#1c262e", stripe: "#24333d", line: "#9caeb9" },
  light: { base: "#e5eadf", stripe: "#edf0e9", line: "#577065" },
};

export function Pitch({ children, tone = "green" }: { children?: ReactNode; tone?: keyof typeof pitchPalettes }) {
  const palette = pitchPalettes[tone];
  return (
    <svg viewBox="0 0 400 500" aria-hidden="true" className="block w-full rounded-md border border-[#54735e]">
      <rect width="400" height="500" fill={palette.base} />
      {[0, 100, 200, 300, 400].map((y) => (
        <rect key={y} y={y} width="400" height="50" fill={palette.stripe} />
      ))}
      <g fill="none" stroke={palette.line} strokeWidth="1.5" opacity=".75">
        <rect x="20" y="25" width="360" height="450" />
        <path d="M20 250h360 M103 25v77h194V25 M103 475v-77h194v77" />
        <path d="M155 25v27h90V25 M155 475v-27h90v27" />
        <circle cx="200" cy="250" r="48" />
      </g>
      {children}
    </svg>
  );
}

export function PitchPreview() {
  return (
    <Pitch>
      {players.map(([x, y, number]) => (
        <g key={number} transform={`translate(${x * 4} ${y * 5})`}>
          <circle r="19" fill="#d9fa74" stroke="#10271f" strokeWidth="2" />
          <text className="font-mono" textAnchor="middle" y="5" fontSize="15" fontWeight="800" fill="#10271f">{number}</text>
        </g>
      ))}
    </Pitch>
  );
}
