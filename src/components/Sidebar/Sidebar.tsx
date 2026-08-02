import { useFiltersStore } from "../../store/filtersStore";
import "./Sidebar.css";

type Props = {
  players: { name: string; count: number }[];
  shotTypes: string[];
  contestLevels: string[];
};

export function Sidebar({ players, shotTypes, contestLevels }: Props) {
  const filters = useFiltersStore();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden />
        <div>
          <strong>NBA Shots</strong>
          <span>Spacing lab</span>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label="Filters">
        <div className="sidebar__section">
          <h2>Player</h2>
          <label className="field">
            <span className="field__label">Focus</span>
            <select
              value={filters.player}
              onChange={(e) => filters.setPlayer(e.target.value)}
            >
              <option value="ALL">Team (all players)</option>
              {players.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} ({p.count})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="sidebar__section">
          <h2>Shot chart</h2>
          <fieldset className="segmented">
            <legend className="field__label">Value</legend>
            {(
              [
                ["all", "All"],
                ["2PT", "2PT"],
                ["3PT", "3PT"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="segmented__option">
                <input
                  type="radio"
                  name="shotValue"
                  checked={filters.shotValue === value}
                  onChange={() => filters.setShotValue(value)}
                />
                {label}
              </label>
            ))}
          </fieldset>

          <label className="check">
            <input
              type="checkbox"
              checked={filters.showMakes}
              onChange={(e) => filters.setShowMakes(e.target.checked)}
            />
            Makes
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={filters.showMisses}
              onChange={(e) => filters.setShowMisses(e.target.checked)}
            />
            Misses
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={filters.showDensity}
              onChange={(e) => filters.setShowDensity(e.target.checked)}
            />
            Density overlay
          </label>
        </div>

        <div className="sidebar__section">
          <h2>Context</h2>
          <label className="field">
            <span className="field__label">Contest</span>
            <select
              value={filters.contestLevel}
              onChange={(e) => filters.setContestLevel(e.target.value)}
            >
              <option value="ALL">All contests</option>
              {contestLevels.map((level) => (
                <option key={level} value={level}>
                  {level.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field__label">Catch & shoot</span>
            <select
              value={filters.catchAndShoot}
              onChange={(e) =>
                filters.setCatchAndShoot(e.target.value as "all" | "yes" | "no")
              }
            >
              <option value="all">All</option>
              <option value="yes">Catch & shoot only</option>
              <option value="no">Off dribble only</option>
            </select>
          </label>

          <label className="field">
            <span className="field__label">Assisted</span>
            <select
              value={filters.assisted}
              onChange={(e) =>
                filters.setAssisted(e.target.value as "all" | "yes" | "no")
              }
            >
              <option value="all">All</option>
              <option value="yes">Assisted only</option>
              <option value="no">Unassisted only</option>
            </select>
          </label>
        </div>

        <div className="sidebar__section">
          <h2>Shot types</h2>
          <p className="sidebar__hint">Leave all on to include every type</p>
          <div className="chip-list">
            {shotTypes.map((type) => {
              const active =
                filters.shotTypes.length === 0 || filters.shotTypes.includes(type);
              return (
                <button
                  key={type}
                  type="button"
                  className={`chip ${active ? "chip--on" : ""}`}
                  onClick={() => filters.toggleShotType(type, shotTypes)}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <button type="button" className="sidebar__reset" onClick={filters.resetFilters}>
        Reset filters
      </button>
    </aside>
  );
}
