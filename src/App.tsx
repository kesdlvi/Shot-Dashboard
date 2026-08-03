import { useEffect, useState } from "react";
import { HalfCourt } from "./components/Court/HalfCourt";
import { PassInsights } from "./components/PassInsights/PassInsights";
import { PlayerSelect } from "./components/PlayerSelect/PlayerSelect";
import { ShotDetailPanel } from "./components/ShotDetail/ShotDetailPanel";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { useShotsData } from "./hooks/useShotsData";
import { useFiltersStore } from "./store/filtersStore";
import "./App.css";

export default function App() {
  const data = useShotsData();
  const clearSelection = useFiltersStore((s) => s.clearSelection);
  const [showReport, setShowReport] = useState(false);

  // Shot detail and scouting report share the right rail
  useEffect(() => {
    if (data.selectedShot) setShowReport(false);
  }, [data.selectedShot]);

  if (data.status === "loading") {
    return (
      <div className="shell shell--center">
        <p className="status">Loading shot data…</p>
      </div>
    );
  }

  if (data.status === "error") {
    return (
      <div className="shell shell--center">
        <div className="error-card" role="alert">
          <h1>Could not load shots</h1>
          <p>{data.message}</p>
          <p className="error-card__hint">
            Expected CSV at <code>public/data/shots.csv</code>.
          </p>
        </div>
      </div>
    );
  }

  const subject =
    data.filters.player === "ALL" ? "All Players" : data.filters.player;

  function openReport() {
    clearSelection();
    setShowReport(true);
  }

  function closeReport() {
    setShowReport(false);
  }

  return (
    <div className={`shell ${showReport ? "shell--report-open" : ""}`}>
      <Sidebar
        shotTypes={data.shotTypes}
        contestLevels={data.contestLevels}
      />

      <div
        className={[
          "shell__main",
          data.selectedShot ? "shell__main--detail-open" : "",
          showReport ? "shell__main--report-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="shell__content">
          {!showReport && !data.selectedShot && (
            <button
              type="button"
              className="report-toggle"
              aria-expanded={false}
              onClick={openReport}
            >
              Scouting Report
            </button>
          )}

          <div className="stage">
            <div className="stage__stack">
              <PlayerSelect players={data.players} />
              <HalfCourt
                shots={data.filtered}
                rateShots={data.rateShots}
                showDensity={data.filters.showDensity}
                selectedShot={data.selectedShot}
                showZoneHeatmap={showReport}
              />
            </div>
          </div>
        </div>

        {showReport && (
          <div className="panel-overlay panel-overlay--report">
            <PassInsights
              shots={data.rateShots}
              subject={subject}
              onClose={closeReport}
            />
          </div>
        )}

        {data.selectedShot && (
          <div className="panel-overlay">
            <ShotDetailPanel
              shot={data.selectedShot}
              playerShots={data.filtered}
              teamShots={data.teamBaseline}
            />
          </div>
        )}
      </div>
    </div>
  );
}
