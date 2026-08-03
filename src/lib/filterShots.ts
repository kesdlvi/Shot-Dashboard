import type { FiltersState, Shot, TriFilter } from "../types/shot";

function matchTri(filter: TriFilter, value: boolean): boolean {
  if (filter === "all") return true;
  if (filter === "yes") return value;
  return !value;
}

/** Apply UI filters. Player "ALL" keeps the full team sample. */
export function filterShots(shots: Shot[], filters: FiltersState): Shot[] {
  return shots.filter((s) => {
    if (filters.player !== "ALL" && s.shooterName !== filters.player) return false;
    if (filters.shotValue === "2PT" && s.isThree) return false;
    if (filters.shotValue === "3PT" && !s.isThree) return false;
    if (!filters.showMakes && s.made) return false;
    if (!filters.showMisses && !s.made) return false;
    if (filters.contestLevel !== "ALL" && s.contestLevel !== filters.contestLevel) {
      return false;
    }
    if (!matchTri(filters.catchAndShoot, s.catchAndShoot)) return false;
    // Assists only apply to makes — miss rows are never assisted in this data.
    if (s.made && !matchTri(filters.assisted, s.assisted)) return false;
    if (filters.shotTypes.length > 0 && !filters.shotTypes.includes(s.shotType)) {
      return false;
    }
    return true;
  });
}

/**
 * Filters for FG% / heatmap / scouting report.
 * Always both outcomes; never asymmetric assist filtering.
 */
export function filtersForRateStats(filters: FiltersState): FiltersState {
  return {
    ...filters,
    showMakes: true,
    showMisses: true,
    assisted: "all",
  };
}

/** Context filters only (no player / make-miss), for fair team baselines. */
export function filterContext(shots: Shot[], filters: FiltersState): Shot[] {
  return shots.filter((s) => {
    if (filters.shotValue === "2PT" && s.isThree) return false;
    if (filters.shotValue === "3PT" && !s.isThree) return false;
    if (filters.contestLevel !== "ALL" && s.contestLevel !== filters.contestLevel) {
      return false;
    }
    if (!matchTri(filters.catchAndShoot, s.catchAndShoot)) return false;
    // Assists only apply to makes — same rule as filterShots.
    if (s.made && !matchTri(filters.assisted, s.assisted)) return false;
    if (filters.shotTypes.length > 0 && !filters.shotTypes.includes(s.shotType)) {
      return false;
    }
    return true;
  });
}
