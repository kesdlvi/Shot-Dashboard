import { HalfCourt } from "./components/Court/HalfCourt";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { useShotsData } from "./hooks/useShotsData";
import "./App.css";

export default function App() {
  const data = useShotsData();

  if (data.status === "loading") {
    return (
      <div className="app app--center">
        <p className="status">Loading shot data…</p>
      </div>
    );
  }

  if (data.status === "error") {
    return (
      <div className="app app--center">
        <div className="error" role="alert">
          <h1>Could not load shots</h1>
          <p>{data.message}</p>
          <p className="error__hint">
            Expected CSV at <code>public/data/shots.csv</code>. Check the path and
            that the file is valid.
          </p>
        </div>
      </div>
    );
  }

  const playerLabel = data.filters.player === "ALL" ? "Team" : data.filters.player;

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">NBA shot spacing dashboard</p>
          <h1>{playerLabel} shot map</h1>
          <p className="lede">
            Select a player to see make and miss locations on the halfcourt.
          </p>
        </div>
        <div className="hero__meta">
          <span>{data.shots.length.toLocaleString()} shots loaded</span>
          <span>{data.filtered.length.toLocaleString()} in current view</span>
        </div>
      </header>

      <div className="layout">
        <Sidebar
          players={data.players}
          shotTypes={data.shotTypes}
          contestLevels={data.contestLevels}
        />

        <main className="main">
          <HalfCourt shots={data.filtered} showDensity={data.filters.showDensity} />
        </main>
      </div>
    </div>
  );
}
