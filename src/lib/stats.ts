import type { Shot, ShotZone } from "../types/shot";
import { ZONE_ORDER } from "./court";

export type RateStats = {
  attempts: number;
  makes: number;
  fgPct: number | null;
  threeAttempts: number;
  threeMakes: number;
  threePct: number | null;
  efgPct: number | null;
  assistPct: number | null;
  catchAndShootPct: number | null;
};

export type GroupStat = RateStats & {
  key: string;
  label: string;
  share: number;
};

function pct(num: number, den: number): number | null {
  if (den === 0) return null;
  return (100 * num) / den;
}

export function computeRateStats(shots: Shot[]): RateStats {
  const attempts = shots.length;
  const makes = shots.filter((s) => s.made).length;
  const threes = shots.filter((s) => s.isThree);
  const threeAttempts = threes.length;
  const threeMakes = threes.filter((s) => s.made).length;
  const assisted = shots.filter((s) => s.assisted).length;
  const cns = shots.filter((s) => s.catchAndShoot).length;

  return {
    attempts,
    makes,
    fgPct: pct(makes, attempts),
    threeAttempts,
    threeMakes,
    threePct: pct(threeMakes, threeAttempts),
    // eFG% = (FGM + 0.5 * 3PM) / FGA
    efgPct: pct(makes + 0.5 * threeMakes, attempts),
    assistPct: pct(assisted, attempts),
    catchAndShootPct: pct(cns, attempts),
  };
}

export function groupBy<T extends string>(
  shots: Shot[],
  keyFn: (s: Shot) => T,
  labelFn: (key: T) => string = (k) => String(k),
  order?: T[],
): GroupStat[] {
  const map = new Map<T, Shot[]>();
  for (const shot of shots) {
    const key = keyFn(shot);
    const list = map.get(key);
    if (list) list.push(shot);
    else map.set(key, [shot]);
  }

  const keys = order ?? ([...map.keys()] as T[]);
  const total = shots.length || 1;

  return keys
    .filter((k) => map.has(k))
    .map((key) => {
      const group = map.get(key)!;
      return {
        key,
        label: labelFn(key),
        share: (100 * group.length) / total,
        ...computeRateStats(group),
      };
    })
    .sort((a, b) => b.attempts - a.attempts);
}

export function zoneBreakdown(shots: Shot[]): GroupStat[] {
  return groupBy(
    shots,
    (s) => s.zone,
    (z) => z,
    ZONE_ORDER,
  ).map((g) => ({
    ...g,
    label: g.key, // caller maps via ZONE_LABELS
  }));
}

export function shotTypeBreakdown(shots: Shot[]): GroupStat[] {
  return groupBy(shots, (s) => s.shotType);
}

export function contextBreakdown(
  shots: Shot[],
  kind: "contest" | "catchAndShoot" | "assisted" | "period",
): GroupStat[] {
  switch (kind) {
    case "contest":
      return groupBy(shots, (s) => s.contestLevel);
    case "catchAndShoot":
      return groupBy(shots, (s) => (s.catchAndShoot ? "Catch & shoot" : "Off the dribble"));
    case "assisted":
      return groupBy(shots, (s) => (s.assisted ? "Assisted" : "Unassisted"));
    case "period":
      return groupBy(
        shots,
        (s) => String(s.period),
        (k) => (Number(k) <= 4 ? `Q${k}` : `OT${Number(k) - 4}`),
        ["1", "2", "3", "4", "5", "6"],
      );
  }
}

export function formatPct(value: number | null, digits = 1): string {
  if (value == null) return "—";
  return `${value.toFixed(digits)}%`;
}

export type EfficiencyFlag = "efficient" | "average" | "inefficient";

/** Compare group eFG% to a baseline (usually team eFG%). */
export function efficiencyFlag(
  groupEfg: number | null,
  baselineEfg: number | null,
  minAttempts = 20,
  attempts = 0,
): EfficiencyFlag {
  if (groupEfg == null || baselineEfg == null || attempts < minAttempts) {
    return "average";
  }
  const delta = groupEfg - baselineEfg;
  if (delta >= 3) return "efficient";
  if (delta <= -3) return "inefficient";
  return "average";
}

export function playerShotCounts(shots: Shot[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of shots) {
    map.set(s.shooterName, (map.get(s.shooterName) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function zoneDelta(
  playerZones: GroupStat[],
  teamZones: GroupStat[],
): { zone: ShotZone; playerShare: number; teamShare: number; delta: number }[] {
  return ZONE_ORDER.map((zone) => {
    const p = playerZones.find((z) => z.key === zone);
    const t = teamZones.find((z) => z.key === zone);
    const playerShare = p?.share ?? 0;
    const teamShare = t?.share ?? 0;
    return { zone, playerShare, teamShare, delta: playerShare - teamShare };
  });
}
