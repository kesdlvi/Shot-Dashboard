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
  selectShot: (id: string | null) => void;
  clearSelection: () => void;
};

type StoreState = FiltersState & {
  selectedShotId: string | null;
};

const initialFilters: FiltersState = {
  player: "ALL",
  shotValue: "all",
  showMakes: true,
  showMisses: true,
  showDensity: false,
  contestLevel: "ALL",
  catchAndShoot: "all",
  assisted: "yes",
  shotTypes: [],
};

/** Changing filters clears the selected shot so the arrow/detail stay in sync. */
function withClearedSelection<T extends Partial<StoreState>>(patch: T): T & { selectedShotId: null } {
  return { ...patch, selectedShotId: null };
}

export const useFiltersStore = create<StoreState & FilterActions>((set, get) => ({
  ...initialFilters,
  selectedShotId: null,

  setPlayer: (player) => set(withClearedSelection({ player })),
  setShotValue: (shotValue) => set(withClearedSelection({ shotValue })),
  setShowMakes: (showMakes) => set(withClearedSelection({ showMakes })),
  setShowMisses: (showMisses) => set(withClearedSelection({ showMisses })),
  setShowDensity: (showDensity) => set({ showDensity }),
  setContestLevel: (contestLevel) => set(withClearedSelection({ contestLevel })),
  setCatchAndShoot: (catchAndShoot) => set(withClearedSelection({ catchAndShoot })),
  setAssisted: (assisted) => set(withClearedSelection({ assisted })),
  setShotTypes: (shotTypes) => set(withClearedSelection({ shotTypes })),

  toggleShotType: (type, allTypes) => {
    const current = get().shotTypes;
    if (current.length === 0) {
      set(withClearedSelection({ shotTypes: allTypes.filter((t) => t !== type) }));
      return;
    }
    const next = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    set(
      withClearedSelection({
        shotTypes: next.length === allTypes.length ? [] : next,
      }),
    );
  },

  resetFilters: () => set({ ...initialFilters, selectedShotId: null }),

  selectShot: (id) => set({ selectedShotId: id }),
  clearSelection: () => set({ selectedShotId: null }),
}));
