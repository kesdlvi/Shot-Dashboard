import type { PasserZone, ShotZone } from "../types/shot";

/** Half-court geometry in feet. Origin at midcourt; offense on negative x. */
export const HALF_LENGTH = 47;
export const HALF_WIDTH = 25;
export const BASKET_X = -(HALF_LENGTH - 5.25); // -41.75
export const BASKET_Y = 0;

/** Assumed NBA 3PT line — validated against shot-density gaps in this dataset. */
export const ARC_RADIUS = 23.75;
export const CORNER_Y = 22;

export function shotDistance(x: number, y: number): number {
  return Math.hypot(x - BASKET_X, y - BASKET_Y);
}

export function isThreePointer(x: number, y: number): boolean {
  const dist = shotDistance(x, y);
  return Math.abs(y) >= CORNER_Y ? true : dist >= ARC_RADIUS;
}

export function zoneForShot(isThree: boolean, dist: number, y: number): ShotZone {
  if (!isThree) {
    if (dist < 8) return "paint";
    if (dist < 16) return "mid";
    return "long2";
  }
  if (Math.abs(y) >= CORNER_Y) return "corner3";
  if (Math.abs(y) < 12) return "above_break3";
  return "wing3";
}

/** Classify where the pass / last touch originated. */
export function passerZoneFor(x: number, y: number): PasserZone {
  if (x >= 0) return "backcourt";
  const dist = shotDistance(x, y);
  return zoneForShot(isThreePointer(x, y), dist, y);
}

export const ZONE_LABELS: Record<ShotZone, string> = {
  paint: "Paint",
  mid: "Midrange",
  long2: "Long 2",
  corner3: "Corner 3",
  wing3: "Wing 3",
  above_break3: "Above-break 3",
};

export const PASSER_ZONE_LABELS: Record<PasserZone, string> = {
  ...ZONE_LABELS,
  backcourt: "Backcourt",
};

export const ZONE_ORDER: ShotZone[] = [
  "paint",
  "mid",
  "long2",
  "corner3",
  "wing3",
  "above_break3",
];

export const PASSER_ZONE_ORDER: PasserZone[] = [...ZONE_ORDER, "backcourt"];

/** Vertices for the 3PT line (corner stubs + arc). */
export function threePointPath(nArc = 48): string {
  const breakDx = Math.sqrt(ARC_RADIUS ** 2 - CORNER_Y ** 2);
  const breakX = BASKET_X + breakDx;
  const theta = Math.atan2(CORNER_Y, breakDx);
  const parts: string[] = [
    `M ${-HALF_LENGTH} ${CORNER_Y}`,
    `L ${breakX} ${CORNER_Y}`,
  ];
  // Arc must run +theta → -theta (left break → right break). Going the other way
  // inserts a straight chord across the lane between the two breaks.
  for (let i = 0; i <= nArc; i++) {
    const a = theta - (2 * theta * i) / nArc;
    const px = BASKET_X + ARC_RADIUS * Math.cos(a);
    const py = ARC_RADIUS * Math.sin(a);
    parts.push(`L ${px} ${py}`);
  }
  parts.push(`L ${-HALF_LENGTH} ${-CORNER_Y}`);
  return parts.join(" ");
}

/** Closed 2PT area (inside the 3PT stubs + arc). */
export function insideThreePointPath(nArc = 48): string {
  return `${threePointPath(nArc)} Z`;
}

/**
 * Even-odd clip: halfcourt floor with the 2PT area punched out.
 * Use so outside-3PT zone fills/strokes cannot spill inside the arc.
 */
export function outsideThreePointClipPath(nArc = 48): string {
  const floor = [
    `M ${-HALF_LENGTH} ${-HALF_WIDTH}`,
    `L 0 ${-HALF_WIDTH}`,
    `L 0 ${HALF_WIDTH}`,
    `L ${-HALF_LENGTH} ${HALF_WIDTH}`,
    "Z",
  ].join(" ");
  return `${floor} ${insideThreePointPath(nArc)}`;
}
