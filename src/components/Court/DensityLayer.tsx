import { BASKET_X, HALF_LENGTH, HALF_WIDTH } from "../../lib/court";
import type { Shot } from "../../types/shot";

type Props = {
  shots: Shot[];
};

/** Lightweight hex-ish density via binned rects (no chart library). */
export function DensityLayer({ shots }: Props) {
  if (shots.length < 8) return null;

  const bin = 2.5;
  const counts = new Map<string, { x: number; y: number; n: number }>();

  for (const s of shots) {
    if (s.x < -HALF_LENGTH - 1 || s.x > 2) continue;
    if (s.y < -HALF_WIDTH || s.y > HALF_WIDTH) continue;
    const bx = Math.floor(s.x / bin) * bin + bin / 2;
    const by = Math.floor(s.y / bin) * bin + bin / 2;
    const key = `${bx}:${by}`;
    const cell = counts.get(key);
    if (cell) cell.n += 1;
    else counts.set(key, { x: bx, y: by, n: 1 });
  }

  let max = 1;
  for (const c of counts.values()) max = Math.max(max, c.n);

  return (
    <g className="density" pointerEvents="none">
      {[...counts.values()].map((c) => {
        const t = c.n / max;
        return (
          <rect
            key={`${c.x}:${c.y}`}
            x={c.x - bin / 2}
            y={c.y - bin / 2}
            width={bin}
            height={bin}
            className="density__cell"
            opacity={0.08 + 0.45 * t}
          />
        );
      })}
      {/* keep rim readable above density */}
      <circle cx={BASKET_X} cy={0} r={0.01} opacity={0} />
    </g>
  );
}
