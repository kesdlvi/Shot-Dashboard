import { useState } from "react";
import { useFiltersStore } from "../../store/filtersStore";
import "./Sidebar.css";

type Props = {
  shotTypes: string[];
  contestLevels: string[];
};

function titleCase(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function ComplexityIcon() {
  return (
    <svg
      className="sidebar__complexity-icon"
      viewBox="0 0 20 20"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M3 6.5h6.2a2.25 2.25 0 0 0 4.4 0H17a.75.75 0 0 0 0-1.5h-3.4a2.25 2.25 0 0 0-4.4 0H3a.75.75 0 0 0 0 1.5Zm0 8h3.4a2.25 2.25 0 0 0 4.4 0H17a.75.75 0 0 0 0-1.5H10.8a2.25 2.25 0 0 0-4.4 0H3a.75.75 0 0 0 0 1.5Z"
      />
    </svg>
  );
}

export function Sidebar({ shotTypes, contestLevels }: Props) {
  const filters = useFiltersStore();
  const [complex, setComplex] = useState(false);

  return (
    <aside className={`sidebar ${complex ? "sidebar--complex" : ""}`}>
      <header className="sidebar__header">
        <div className="sidebar__heading">
          <p className="sidebar__eyebrow">Filters</p>
          <h1 className="sidebar__title">Shot chart</h1>
        </div>
        <div className="sidebar__actions">
          <button
            type="button"
            className="sidebar__reset"
            onClick={filters.resetFilters}
          >
            Reset
          </button>
          <button
            type="button"
            className={`sidebar__complexity ${complex ? "sidebar__complexity--on" : ""}`}
            aria-pressed={complex}
            aria-label={complex ? "Show simple filters" : "Show complex filters"}
            title={complex ? "Simple filters" : "More filters"}
            onClick={() => setComplex((v) => !v)}
          >
            <ComplexityIcon />
          </button>
        </div>
      </header>

      <nav className="sidebar__nav" aria-label="Filters">
        <section className="sidebar-card sidebar-card--chart">
          <h2>Value</h2>
          <fieldset className="segmented" aria-label="Shot value">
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

          <div className="sidebar__pills" role="group" aria-label="Outcome">
            <button
              type="button"
              className={`sidebar-pill sidebar-pill--make ${filters.showMakes ? "sidebar-pill--on" : ""}`}
              aria-pressed={filters.showMakes}
              onClick={() => filters.setShowMakes(!filters.showMakes)}
            >
              Makes
            </button>
            <button
              type="button"
              className={`sidebar-pill sidebar-pill--miss ${filters.showMisses ? "sidebar-pill--on" : ""}`}
              aria-pressed={filters.showMisses}
              onClick={() => filters.setShowMisses(!filters.showMisses)}
            >
              Misses
            </button>
          </div>
        </section>

        {filters.showMakes && (
          <section className="sidebar-card sidebar-card--passes">
            <h2>Passes</h2>
            <label className="field">
              <select
                value={filters.assisted}
                onChange={(e) =>
                  filters.setAssisted(e.target.value as "all" | "yes" | "no")
                }
                aria-label="Pass filter"
              >
                <option value="yes">Assists only</option>
                <option value="all">All with passer</option>
                <option value="no">No assist</option>
              </select>
            </label>
            <p className="sidebar__hint">
              Default is credited assists. “All” includes last-touch passes.
            </p>
          </section>
        )}

        {complex && (
          <>
            <section className="sidebar-card sidebar-card--context">
              <h2>Context</h2>
              <div className="sidebar-card__body">
                <label className="field">
                  <span className="field__label">Contest</span>
                  <select
                    value={filters.contestLevel}
                    onChange={(e) => filters.setContestLevel(e.target.value)}
                  >
                    <option value="ALL">All contests</option>
                    {contestLevels.map((level) => (
                      <option key={level} value={level}>
                        {titleCase(level)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field__label">Look</span>
                  <select
                    value={filters.catchAndShoot}
                    onChange={(e) =>
                      filters.setCatchAndShoot(e.target.value as "all" | "yes" | "no")
                    }
                  >
                    <option value="all">All</option>
                    <option value="yes">Spot-up</option>
                    <option value="no">Off the dribble</option>
                  </select>
                </label>
              </div>
            </section>

            <section className="sidebar-card sidebar-card--types">
              <h2>Shot types</h2>
              <p className="sidebar__hint">Leave all on to include every type</p>
              <div className="sidebar-card__body chip-list">
                {shotTypes.map((type) => {
                  const active =
                    filters.shotTypes.length === 0 ||
                    filters.shotTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      className={`chip ${active ? "chip--on" : ""}`}
                      onClick={() => filters.toggleShotType(type, shotTypes)}
                    >
                      {titleCase(type)}
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </nav>
    </aside>
  );
}
