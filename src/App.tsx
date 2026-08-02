import { HalfCourt } from "./components/Court/HalfCourt";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { useShotsData } from "./hooks/useShotsData";
import "./App.css";

export default function App() {
  const data = useShotsData();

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

  return (
    <div className="shell">
      <Sidebar
        players={data.players}
        shotTypes={data.shotTypes}
        contestLevels={data.contestLevels}
      />

      <div className="shell__main">
        <div className="shell__content">
          <HalfCourt shots={data.filtered} showDensity={data.filters.showDensity} />
        </div>
      </div>
    </div>
  );
}
