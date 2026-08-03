import {
  ARC_RADIUS,
  BASKET_X,
  CORNER_Y,
  HALF_LENGTH,
  HALF_WIDTH,
  isThreePointer,
} from "./court";
import type { Shot } from "../types/shot";

const MIN_ZONE_N = 3;
const PAINT_HALF = 8;
const FT_X = -HALF_LENGTH + 19;
const R_OUT = ARC_RADIUS - 0.08;
/** Outside-3PT fills sit just beyond the arc so stroke can be clipped cleanly. */
const R_OUTSIDE = ARC_RADIUS + 0.12;
const CENTER_A = 0.42;
const breakDx = Math.sqrt(Math.max(0, ARC_RADIUS ** 2 - CORNER_Y ** 2));
const breakX = BASKET_X + breakDx;
const CORNER_A = Math.atan2(CORNER_Y, breakDx);

export type HeatZoneId =
  | "paint"
  | "inside_center"
  | "inside_wing_left"
  | "inside_wing_right"
  | "inside_corner_left"
  | "inside_corner_right"
  | "corner3_left"
  | "corner3_right"
  | "wing3_left"
  | "wing3_right"
  | "above_break3";

export type HeatZoneStat = {
  id: HeatZoneId;
  path: string;
  labelX: number;
  labelY: number;
  makes: number;
  attempts: number;
  fgPct: number | null;
  fill: string;
};

export type ZoneHeatModel = {
  zones: HeatZoneStat[];
};

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function pct(makes: number, attempts: number): number | null {
  if (attempts === 0) return null;
  return (100 * makes) / attempts;
}

function basketAngle(x: number, y: number): number {
  return Math.atan2(y, x - BASKET_X);
}

function inPaint(x: number, y: number): boolean {
  return x >= -HALF_LENGTH && x <= FT_X && Math.abs(y) <= PAINT_HALF;
}

export function heatZoneFor(x: number, y: number): HeatZoneId {
  const three = isThreePointer(x, y);
  const angle = basketAngle(x, y);
  const a = Math.abs(angle);

  if (three) {
    if (Math.abs(y) >= CORNER_Y) return y >= 0 ? "corner3_left" : "corner3_right";
    if (a < CENTER_A) return "above_break3";
    return angle >= 0 ? "wing3_left" : "wing3_right";
  }

  if (inPaint(x, y)) return "paint";

  // Five zones around the paint (same splits as the 3PT zones)
  if (a < CENTER_A) return "inside_center";
  if (a < CORNER_A) return angle >= 0 ? "inside_wing_left" : "inside_wing_right";
  return angle >= 0 ? "inside_corner_left" : "inside_corner_right";
}

function expectedFg(id: HeatZoneId): number {
  if (id === "paint") return 55;
  if (id.startsWith("inside_center")) return 42;
  if (id.startsWith("inside_")) return 40;
  if (id.startsWith("corner3")) return 38;
  return 35;
}

export function zoneHeatFill(fgPct: number | null, expected: number): string {
  if (fgPct == null) return "rgba(120, 120, 120, 0.22)";
  const delta = fgPct - expected;
  if (delta >= 3) return "rgba(76, 175, 80, 0.5)";
  if (delta <= -3) return "rgba(229, 57, 53, 0.5)";
  return "rgba(251, 192, 45, 0.48)";
}

function arcPoints(r: number, a0: number, a1: number, n = 28): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    pts.push([BASKET_X + r * Math.cos(t), r * Math.sin(t)]);
  }
  return pts;
}

function pathFrom(pts: [number, number][]): string {
  if (!pts.length) return "";
  return (
    pts
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
      .join(" ") + " Z"
  );
}

/** First point just outside the paint along a ray from the basket. */
function exitPaint(a: number): [number, number] {
  for (let t = 4; t < 30; t += 0.15) {
    const px = BASKET_X + Math.cos(a) * t;
    const py = Math.sin(a) * t;
    if (!inPaint(px, py)) return [px, py];
  }
  return [BASKET_X + Math.cos(a) * 16, Math.sin(a) * 16];
}

/**
 * Region outside the paint and inside the arc between two angles.
 * Inner edge hugs the paint; outer edge is the 3PT arc.
 */
function aroundPaint(a0: number, a1: number): string {
  const outer = arcPoints(R_OUT, a0, a1, 32);
  const innerStart = exitPaint(a0);
  const innerEnd = exitPaint(a1);
  const alongPaint: [number, number][] = [];
  const n = 16;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    alongPaint.push(exitPaint(a1 + (a0 - a1) * t));
  }
  // Must include both paint-exit endpoints or a sliver stays unshaded
  return pathFrom([innerStart, ...outer, innerEnd, ...alongPaint]);
}

/**
 * Short-corner 2PT: paint → baseline → inside of corner stub → ray at CORNER_A.
 * Shares the CORNER_A ray with the wing zone; stays inside the corner-3 line.
 */
function insideCorner(sign: 1 | -1): string {
  const inset = 0.15;
  const yStub = sign * (CORNER_Y - inset);
  const yPaint = sign * PAINT_HALF;
  const onArc: [number, number] = [
    BASKET_X + R_OUT * Math.cos(sign * CORNER_A),
    R_OUT * Math.sin(sign * CORNER_A),
  ];
  // Nudge onto the stub so we don't spill into corner 3
  const onStub: [number, number] = [Math.min(onArc[0], breakX), yStub];
  return pathFrom([
    [FT_X, yPaint],
    [-HALF_LENGTH + inset, yPaint],
    [-HALF_LENGTH + inset, yStub],
    onStub,
    onArc,
    exitPaint(sign * CORNER_A),
  ]);
}

function paintPath(): string {
  return pathFrom([
    [-HALF_LENGTH, -PAINT_HALF],
    [FT_X, -PAINT_HALF],
    [FT_X, PAINT_HALF],
    [-HALF_LENGTH, PAINT_HALF],
  ]);
}

/** Intersection of a basket ray with the free-throw line. */
function onFtLine(a: number): [number, number] {
  const t = (FT_X - BASKET_X) / Math.cos(a);
  return [FT_X, Math.sin(a) * t];
}

/**
 * Top-of-key band: FT line → arc, only between ±CENTER_A.
 * Must use the CENTER_A rays (not the paint corners) or the sides cut
 * diagonal triangles into the wing zones.
 */
function insideCenter(): string {
  return pathFrom([
    onFtLine(-CENTER_A),
    onFtLine(CENTER_A),
    ...arcPoints(R_OUT, CENTER_A, -CENTER_A, 28),
  ]);
}

function labelAt(a: number, r: number): { labelX: number; labelY: number } {
  return {
    labelX: BASKET_X + r * Math.cos(a),
    labelY: r * Math.sin(a),
  };
}

function corner3(sign: 1 | -1): string {
  const y0 = sign * CORNER_Y;
  const y1 = sign * HALF_WIDTH;
  return pathFrom([
    [-HALF_LENGTH, y0],
    [breakX, y0],
    [Math.min(breakX + 1.5, -2), y1],
    [-HALF_LENGTH, y1],
  ]);
}

function projectToCourtEdge(x: number, y: number): [number, number] {
  const dx = x - BASKET_X;
  const dy = y;
  let tMax = 80;
  if (dx > 1e-6) tMax = Math.min(tMax, (0 - BASKET_X) / dx);
  if (dx < -1e-6) tMax = Math.min(tMax, (-HALF_LENGTH - BASKET_X) / dx);
  if (dy > 1e-6) tMax = Math.min(tMax, HALF_WIDTH / dy);
  if (dy < -1e-6) tMax = Math.min(tMax, -HALF_WIDTH / dy);
  tMax = Math.max(tMax, 0.2);
  return [
    clamp(BASKET_X + dx * tMax, -HALF_LENGTH, 0),
    clamp(dy * tMax, -HALF_WIDTH, HALF_WIDTH),
  ];
}

function wing3(sign: 1 | -1): string {
  const along = arcPoints(R_OUTSIDE, sign * CORNER_A, sign * CENTER_A, 36);
  const start = along[0];
  const end = along[along.length - 1];
  const outerEnd = projectToCourtEdge(end[0], end[1]);
  const outerStart = projectToCourtEdge(start[0], start[1]);
  const ySide = sign * HALF_WIDTH;
  return pathFrom([
    ...along,
    outerEnd,
    [clamp(outerEnd[0], -HALF_LENGTH, 0), ySide],
    [clamp(outerStart[0], -HALF_LENGTH, 0), ySide],
    outerStart,
  ]);
}

function aboveBreak3(): string {
  const along = arcPoints(R_OUTSIDE, -CENTER_A, CENTER_A, 36);
  const start = along[0];
  const end = along[along.length - 1];
  const outerEnd = projectToCourtEdge(end[0], end[1]);
  const outerStart = projectToCourtEdge(start[0], start[1]);
  return pathFrom([
    ...along,
    outerEnd,
    [0, outerEnd[1]],
    [0, outerStart[1]],
    outerStart,
  ]);
}

type ZoneGeo = { path: string; labelX: number; labelY: number };

function heatZonePaths(): Record<HeatZoneId, ZoneGeo> {
  const midR = (Math.abs(FT_X - BASKET_X) + R_OUT) / 2;
  return {
    paint: {
      path: paintPath(),
      labelX: (-HALF_LENGTH + FT_X) / 2,
      labelY: 0,
    },
    inside_center: {
      path: insideCenter(),
      ...labelAt(0, midR + 1),
    },
    inside_wing_left: {
      path: aroundPaint(CENTER_A, CORNER_A),
      ...labelAt((CENTER_A + CORNER_A) / 2, midR + 1),
    },
    inside_wing_right: {
      path: aroundPaint(-CORNER_A, -CENTER_A),
      ...labelAt(-(CENTER_A + CORNER_A) / 2, midR + 1),
    },
    inside_corner_left: {
      path: insideCorner(1),
      labelX: -HALF_LENGTH + 4,
      labelY: CORNER_Y - 3.5,
    },
    inside_corner_right: {
      path: insideCorner(-1),
      labelX: -HALF_LENGTH + 4,
      labelY: -(CORNER_Y - 3.5),
    },
    corner3_left: {
      path: corner3(1),
      // Past the sideline so the pill stays readable
      labelX: -HALF_LENGTH + 2.5,
      labelY: HALF_WIDTH + 2.5,
    },
    corner3_right: {
      path: corner3(-1),
      labelX: -HALF_LENGTH + 2.5,
      labelY: -(HALF_WIDTH + 2.5),
    },
    wing3_left: {
      path: wing3(1),
      ...labelAt((CENTER_A + CORNER_A) / 2, ARC_RADIUS + 4.5),
    },
    wing3_right: {
      path: wing3(-1),
      ...labelAt(-(CENTER_A + CORNER_A) / 2, ARC_RADIUS + 4.5),
    },
    above_break3: {
      path: aboveBreak3(),
      ...labelAt(0, ARC_RADIUS + 5),
    },
  };
}

const ZONE_ORDER: HeatZoneId[] = [
  "above_break3",
  "wing3_left",
  "wing3_right",
  "corner3_left",
  "corner3_right",
  "inside_center",
  "inside_wing_left",
  "inside_wing_right",
  "inside_corner_left",
  "inside_corner_right",
  "paint",
];

export const HEAT_ZONE_ORDER = ZONE_ORDER;

export const HEAT_ZONE_LABELS: Record<HeatZoneId, string> = {
  paint: "Paint",
  inside_center: "Nail",
  inside_wing_left: "Left wing 2",
  inside_wing_right: "Right wing 2",
  inside_corner_left: "Left short corner",
  inside_corner_right: "Right short corner",
  corner3_left: "Left corner 3",
  corner3_right: "Right corner 3",
  wing3_left: "Left wing 3",
  wing3_right: "Right wing 3",
  above_break3: "Above break 3",
};

export function buildZoneHeatmap(shots: Shot[]): ZoneHeatModel {
  const paths = heatZonePaths();
  const buckets = new Map<HeatZoneId, { makes: number; attempts: number }>();
  for (const id of ZONE_ORDER) buckets.set(id, { makes: 0, attempts: 0 });

  for (const s of shots) {
    if (s.x < -HALF_LENGTH - 1 || s.x > 1) continue;
    if (Math.abs(s.y) > HALF_WIDTH + 1) continue;
    const id = heatZoneFor(s.x, s.y);
    const b = buckets.get(id);
    if (!b) continue;
    b.attempts += 1;
    if (s.made) b.makes += 1;
  }

  return {
    zones: ZONE_ORDER.map((id) => {
      const b = buckets.get(id)!;
      const geo = paths[id];
      const fgPct = b.attempts >= MIN_ZONE_N ? pct(b.makes, b.attempts) : null;
      return {
        id,
        path: geo.path,
        labelX: geo.labelX,
        labelY: geo.labelY,
        makes: b.makes,
        attempts: b.attempts,
        fgPct,
        fill: zoneHeatFill(fgPct, expectedFg(id)),
      };
    }),
  };
}
