import type { FiltersState, Shot } from "../types/shot";

const baseFilters: FiltersState = {
  player: "ALL",
  shotValue: "all",
  showMakes: true,
  showMisses: true,
  showDensity: false,
  contestLevel: "ALL",
  catchAndShoot: "all",
  assisted: "all",
  shotTypes: [],
};

let seq = 0;

/** Minimal Shot factory for filter / zone unit tests. */
export function makeShot(partial: Partial<Shot> & Pick<Shot, "x" | "y" | "made">): Shot {
  seq += 1;
  return {
    id: `t-${seq}`,
    shooterId: "1",
    shooterName: "Test Player",
    year: 2024,
    month: 1,
    day: 1,
    period: 1,
    shotClock: 14,
    assisted: false,
    contested: false,
    contestLevel: "uncontested",
    catchAndShoot: false,
    dribblesBefore: 0,
    shotType: "JumpShot",
    complexShotType: "jumpShot",
    isThree: false,
    shotValue: "2PT",
    dist: 10,
    zone: "mid",
    passerX: null,
    passerY: null,
    hasPasser: false,
    passDistance: null,
    passerZone: null,
    ...partial,
  };
}

export function filters(partial: Partial<FiltersState> = {}): FiltersState {
  return { ...baseFilters, ...partial };
}

export function fgPct(shots: Shot[]): number {
  if (!shots.length) return 0;
  return (100 * shots.filter((s) => s.made).length) / shots.length;
}
