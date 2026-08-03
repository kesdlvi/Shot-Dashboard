import type { Shot } from "../../types/shot";

type Props = {
  shot: Shot;
};

/**
 * Whiteboard-style dotted pass: passer → into the shot location.
 * Backcourt passers clamp to the halfcourt line for the viewBox.
 */
export function PassArrow({ shot }: Props) {
  if (!shot.hasPasser || shot.passerX == null || shot.passerY == null) {
    return null;
  }

  const from = clampPasserPoint(shot.passerX, shot.passerY, shot.x, shot.y);
  const to = { x: shot.x, y: shot.y };
  const fromBackcourt = shot.passerX >= 0;

  // Stop the line short of the shot marker so the arrowhead points into it
  const tip = pointToward(from, to, 0.95);

  const markerId = `pass-head-${cssSafeId(shot.id)}`;

  return (
    <g className="pass-arrow" pointerEvents="none">
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="4.5"
          markerHeight="4.5"
          orient="auto"
          markerUnits="strokeWidth"
        >
          {/* Open chevron — chalkboard diagram style */}
          <path d="M 1 1 L 9 5 L 1 9" className="pass-arrow__head" />
        </marker>
      </defs>

      <line
        x1={from.x}
        y1={from.y}
        x2={tip.x}
        y2={tip.y}
        className="pass-arrow__line"
        markerEnd={`url(#${markerId})`}
      />

      {/* Passer: hollow whiteboard player mark */}
      <circle
        cx={from.x}
        cy={from.y}
        r={0.85}
        className={`pass-arrow__passer ${fromBackcourt ? "pass-arrow__passer--edge" : ""}`}
      />
    </g>
  );
}

function cssSafeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "");
}

function pointToward(
  from: { x: number; y: number },
  to: { x: number; y: number },
  stopShortOf: number,
): { x: number; y: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return to;
  const t = Math.max(0, (len - stopShortOf) / len);
  return { x: from.x + dx * t, y: from.y + dy * t };
}

function clampPasserPoint(
  px: number,
  py: number,
  sx: number,
  sy: number,
): { x: number; y: number } {
  if (px < 0) {
    return { x: px, y: py };
  }

  const dx = sx - px;
  if (Math.abs(dx) < 1e-6) {
    return { x: 0, y: Math.max(-24.5, Math.min(24.5, py)) };
  }
  const t = (0 - px) / dx;
  const y = py + t * (sy - py);
  return { x: 0, y: Math.max(-24.5, Math.min(24.5, y)) };
}
