import { PASSER_ZONE_LABELS, PASSER_ZONE_ORDER } from "./court";
import { computeRateStats, formatPct, groupBy, type GroupStat } from "./stats";
import {
  heatZoneFor,
  HEAT_ZONE_LABELS,
  HEAT_ZONE_ORDER,
  type HeatZoneId,
} from "./zoneHeatmap";
import type { PasserZone, Shot } from "../types/shot";

const MIN_N = 8;

export type InsightTone = "hot" | "cold" | "neutral";

export type InsightRow = {
  label: string;
  /** e.g. "12/30" */
  count: string;
  /** Big number, e.g. "40%" */
  value: string;
  detail?: string;
  tone: InsightTone;
};

export type InsightCard = {
  id: string;
  kind: "spots" | "passes" | "contests" | "looks";
  title: string;
  blurb: string;
  rows: InsightRow[];
};

function toneVs(value: number | null, baseline: number | null): InsightTone {
  if (value == null || baseline == null) return "neutral";
  const d = value - baseline;
  if (d >= 4) return "hot";
  if (d <= -4) return "cold";
  return "neutral";
}

function heavyContestPct(shots: Shot[]): number | null {
  if (!shots.length) return null;
  const n = shots.filter((s) => s.contestLevel === "heavily_contested").length;
  return (100 * n) / shots.length;
}

/** Uncontested + lightly contested share. */
function openPct(shots: Shot[]): number | null {
  if (!shots.length) return null;
  const n = shots.filter(
    (s) =>
      s.contestLevel === "uncontested" ||
      s.contestLevel === "lightly_contested",
  ).length;
  return (100 * n) / shots.length;
}

function countStr(makes: number, attempts: number): string {
  return `${makes}/${attempts}`;
}

export function passOriginBreakdown(shots: Shot[]): (GroupStat & {
  heavyContestPct: number | null;
  openPct: number | null;
})[] {
  const withOrigin = shots.filter(
    (s): s is Shot & { passerZone: PasserZone } =>
      s.hasPasser && s.passerZone != null,
  );

  return groupBy(
    withOrigin,
    (s) => s.passerZone as PasserZone,
    (z) => PASSER_ZONE_LABELS[z],
    PASSER_ZONE_ORDER,
  ).map((g) => {
    const zone = g.key as PasserZone;
    const groupShots = withOrigin.filter((s) => s.passerZone === zone);
    return {
      ...g,
      label: PASSER_ZONE_LABELS[zone],
      heavyContestPct: heavyContestPct(groupShots),
      openPct: openPct(groupShots),
    };
  });
}

/** Same zone map as the court heatmap — keeps report + chart aligned. */
export function heatZoneEfficiency(shots: Shot[]): GroupStat[] {
  return groupBy(
    shots,
    (s) => heatZoneFor(s.x, s.y),
    (z) => HEAT_ZONE_LABELS[z as HeatZoneId] ?? z,
    HEAT_ZONE_ORDER,
  ).map((g) => ({
    ...g,
    label: HEAT_ZONE_LABELS[g.key as HeatZoneId] ?? g.label,
  }));
}

/** Scouting cards from the full make+miss sample (rateShots). */
export function buildPassInsightCards(
  shots: Shot[],
  _subject: string,
  minN = MIN_N,
): InsightCard[] {
  const overall = computeRateStats(shots);
  const zones = heatZoneEfficiency(shots).filter((z) => z.attempts >= minN);
  const origins = passOriginBreakdown(shots).filter((o) => o.attempts >= minN);

  const bestZones = [...zones].sort(
    (a, b) => (b.fgPct ?? -1) - (a.fgPct ?? -1),
  );
  const bestPasses = [...origins].sort(
    (a, b) => (b.fgPct ?? -1) - (a.fgPct ?? -1),
  );
  const cleanest = [...origins].sort(
    (a, b) => (b.openPct ?? -1) - (a.openPct ?? -1),
  );

  const lookStats = [
    {
      label: "Spot-up",
      ...computeRateStats(shots.filter((s) => s.catchAndShoot)),
    },
    {
      label: "Off the dribble",
      ...computeRateStats(shots.filter((s) => !s.catchAndShoot)),
    },
  ]
    .filter((l) => l.attempts >= minN)
    .sort((a, b) => (b.fgPct ?? -1) - (a.fgPct ?? -1));

  return [
    {
      id: "efficient-spots",
      kind: "spots",
      title: "Most efficient shots",
      blurb: bestZones[0]
        ? `${bestZones[0].label} leads at ${formatPct(bestZones[0].fgPct, 0)} FG.`
        : `Need ${minN}+ shots in a zone to rank spots.`,
      rows: bestZones.slice(0, 3).map((z) => ({
        label: z.label,
        count: countStr(z.makes, z.attempts),
        value: formatPct(z.fgPct, 0),
        detail: `${z.share.toFixed(0)}% of shots`,
        tone: toneVs(z.fgPct, overall.fgPct),
      })),
    },
    {
      id: "best-passes",
      kind: "passes",
      title: "Best passes",
      blurb: bestPasses[0]
        ? `From the ${bestPasses[0].label} → ${formatPct(bestPasses[0].fgPct, 0)} FG.`
        : `Need ${minN}+ passes from a zone to rank them.`,
      rows: bestPasses.slice(0, 3).map((o) => ({
        label: o.label,
        count: countStr(o.makes, o.attempts),
        value: formatPct(o.fgPct, 0),
        detail: `${formatPct(o.heavyContestPct, 0)} heavy`,
        tone: toneVs(o.fgPct, overall.fgPct),
      })),
    },
    {
      id: "clean-looks",
      kind: "contests",
      title: "Cleanest looks",
      blurb: cleanest[0]
        ? `Most open shots start from the ${cleanest[0].label}.`
        : `Need ${minN}+ passes from a zone to rank space.`,
      rows: cleanest.slice(0, 3).map((o) => ({
        label: o.label,
        count: countStr(o.makes, o.attempts),
        value: formatPct(o.openPct, 0),
        detail: `open · ${formatPct(o.fgPct, 0)} FG`,
        tone: toneVs(o.openPct, 40),
      })),
    },
    {
      id: "look-type",
      kind: "looks",
      title: "Spot-up vs dribble",
      blurb: lookStats[0]
        ? `${lookStats[0].label} is better (${formatPct(lookStats[0].fgPct, 0)} FG).`
        : `Need ${minN}+ shots of each look to compare.`,
      rows: lookStats.map((l) => ({
        label: l.label,
        count: countStr(l.makes, l.attempts),
        value: formatPct(l.fgPct, 0),
        detail: `${((100 * l.attempts) / Math.max(shots.length, 1)).toFixed(0)}% of shots`,
        tone: toneVs(l.fgPct, overall.fgPct),
      })),
    },
  ];
}
