import { create } from "zustand";
import type { FiltersState, ShotValueFilter, TriFilter } from "../types/shot";

type FilterActions = {
  setPlayer: (player: string) => void;
  setShotValue: (shotValue: ShotValueFilter) => void;
  setShowMakes: (show: boolean) => void;
  setShowMisses: (show: boolean) => void;
  setShowDensity: (show: boolean) => void;
  setContestLevel: (level: string) => void;
  setCatchAndShoot: (value: TriFilter) => void;
  setAssisted: (value: TriFilter) => void;
  setShotTypes: (types: string[]) => void;
  toggleShotType: (type: string, allTypes: string[]) => void;
  resetFilters: () => void;
};

const initialFilters: FiltersState = {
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

export const useFiltersStore = create<FiltersState & FilterActions>((set, get) => ({
  ...initialFilters,

  setPlayer: (player) => set({ player }),
  setShotValue: (shotValue) => set({ shotValue }),
  setShowMakes: (showMakes) => set({ showMakes }),
  setShowMisses: (showMisses) => set({ showMisses }),
  setShowDensity: (showDensity) => set({ showDensity }),
  setContestLevel: (contestLevel) => set({ contestLevel }),
  setCatchAndShoot: (catchAndShoot) => set({ catchAndShoot }),
  setAssisted: (assisted) => set({ assisted }),
  setShotTypes: (shotTypes) => set({ shotTypes }),

  toggleShotType: (type, allTypes) => {
    const current = get().shotTypes;
    // Empty means "all selected". First toggle narrows to all-except or just one.
    if (current.length === 0) {
      set({ shotTypes: allTypes.filter((t) => t !== type) });
      return;
    }
    const next = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    set({ shotTypes: next.length === allTypes.length ? [] : next });
  },

  resetFilters: () => set({ ...initialFilters }),
}));
