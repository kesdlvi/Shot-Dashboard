import { useEffect, useMemo, useRef, useState } from "react";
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
  const didInitPlayer = useRef(false);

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

  const selectedShotId = useFiltersStore((s) => s.selectedShotId);
  const clearSelection = useFiltersStore((s) => s.clearSelection);
  const setPlayer = useFiltersStore((s) => s.setPlayer);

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

  // Default to the highest-volume shooter once data is ready
  useEffect(() => {
    if (state.status !== "ready" || didInitPlayer.current) return;
    didInitPlayer.current = true;
    const top = playerShotCounts(state.shots)[0];
    if (top) setPlayer(top.name);
  }, [state, setPlayer]);

  const derived = useMemo(() => {
    if (state.status !== "ready") {
      return {
        players: [] as { name: string; count: number }[],
        shotTypes: [] as string[],
        contestLevels: [] as string[],
        filtered: [] as Shot[],
        rateShots: [] as Shot[],
        teamBaseline: [] as Shot[],
        selectedShot: null as Shot | null,
      };
    }

    const filtered = filterShots(state.shots, filters);
    // FG% / heatmap / scouting report always use makes + misses
    const rateShots = filterShots(state.shots, {
      ...filters,
      showMakes: true,
      showMisses: true,
    });
    const selectedShot =
      selectedShotId == null
        ? null
        : (filtered.find((s) => s.id === selectedShotId) ?? null);

    return {
      players: playerShotCounts(state.shots),
      shotTypes: [...new Set(state.shots.map((s) => s.shotType))].sort(),
      contestLevels: [...new Set(state.shots.map((s) => s.contestLevel))].sort(),
      filtered,
      rateShots,
      teamBaseline: filterContext(state.shots, filters),
      selectedShot,
    };
  }, [state, filters, selectedShotId]);

  useEffect(() => {
    if (selectedShotId && !derived.selectedShot) {
      clearSelection();
    }
  }, [selectedShotId, derived.selectedShot, clearSelection]);

  return { ...state, ...derived, filters, selectedShotId };
}
