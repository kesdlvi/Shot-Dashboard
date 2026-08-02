import { useEffect, useMemo, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { filterContext, filterShots } from "../lib/filterShots";
import { loadShots } from "../lib/parseShots";
import { playerShotCounts } from "../lib/stats";
import { useFiltersStore } from "../store/filtersStore";
import type { FiltersState, Shot } from "../types/shot";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; shots: Shot[] };

export function useShotsData() {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  const filters: FiltersState = useFiltersStore(
    useShallow((s) => ({
      player: s.player,
      shotValue: s.shotValue,
      showMakes: s.showMakes,
      showMisses: s.showMisses,
      showDensity: s.showDensity,
      contestLevel: s.contestLevel,
      catchAndShoot: s.catchAndShoot,
      assisted: s.assisted,
      shotTypes: s.shotTypes,
    })),
  );

  useEffect(() => {
    let cancelled = false;
    loadShots()
      .then((shots) => {
        if (!cancelled) setState({ status: "ready", shots });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            status: "error",
            message: err instanceof Error ? err.message : "Failed to load shot data",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const derived = useMemo(() => {
    if (state.status !== "ready") {
      return {
        players: [] as { name: string; count: number }[],
        shotTypes: [] as string[],
        contestLevels: [] as string[],
        filtered: [] as Shot[],
        teamBaseline: [] as Shot[],
      };
    }

    return {
      players: playerShotCounts(state.shots),
      shotTypes: [...new Set(state.shots.map((s) => s.shotType))].sort(),
      contestLevels: [...new Set(state.shots.map((s) => s.contestLevel))].sort(),
      filtered: filterShots(state.shots, filters),
      teamBaseline: filterContext(state.shots, filters),
    };
  }, [state, filters]);

  return { ...state, ...derived, filters };
}
