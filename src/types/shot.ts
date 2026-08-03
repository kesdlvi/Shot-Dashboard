/** Raw row shape as parsed from shots.csv */
export type ShotCsvRow = {
  shooter_id: string;
  shooter_name: string;
  year: string;
  month: string;
  day: string;
  period: string;
  start_game_clock: string;
  end_game_clock: string;
  shot_clock: string;
  x: string;
  y: string;
  outcome: string;
  passer_x: string;
  passer_y: string;
  assisted: string;
  ast_opp: string;
  blocked: string;
  fouled: string;
  shot_type: string;
  complex_shot_type: string;
  contested: string;
  contest_level: string;
  catch_and_shoot: string;
  dribbles_before: string;
};

export type ShotValue = "2PT" | "3PT";

export type ShotZone =
  | "paint"
  | "mid"
  | "long2"
  | "corner3"
  | "wing3"
  | "above_break3";

/** Pass origin zone — same as shot zones, plus backcourt for passer_x >= 0 */
export type PasserZone = ShotZone | "backcourt";

/** Enriched shot used throughout the UI */
export type Shot = {
  id: string;
  shooterId: string;
  shooterName: string;
  year: number;
  month: number;
  day: number;
  period: number;
  shotClock: number;
  x: number;
  y: number;
  made: boolean;
  assisted: boolean;
  contested: boolean;
  contestLevel: string;
  catchAndShoot: boolean;
  dribblesBefore: number;
  shotType: string;
  complexShotType: string;
  isThree: boolean;
  shotValue: ShotValue;
  dist: number;
  zone: ShotZone;
  /** Passer / last-touch location when present in CSV */
  passerX: number | null;
  passerY: number | null;
  hasPasser: boolean;
  /** Distance from passer to shooter (ft); null if no passer */
  passDistance: number | null;
  passerZone: PasserZone | null;
};

export type ShotValueFilter = "all" | ShotValue;

export type TriFilter = "all" | "yes" | "no";

export type FiltersState = {
  player: string; // "ALL" = team profile
  shotValue: ShotValueFilter;
  showMakes: boolean;
  showMisses: boolean;
  showDensity: boolean;
  contestLevel: string; // "ALL" or specific
  catchAndShoot: TriFilter;
  assisted: TriFilter;
  shotTypes: string[]; // empty = all
};
