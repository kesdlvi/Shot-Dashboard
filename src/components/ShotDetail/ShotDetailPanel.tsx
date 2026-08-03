import { PASSER_ZONE_LABELS, ZONE_LABELS } from "../../lib/court";
import { computeRateStats, formatPct, zoneBreakdown } from "../../lib/stats";
import { useFiltersStore } from "../../store/filtersStore";
import type { Shot } from "../../types/shot";
import "./ShotDetailPanel.css";

type Props = {
  shot: Shot;
  playerShots: Shot[];
  teamShots: Shot[];
};

export function ShotDetailPanel({ shot, playerShots, teamShots }: Props) {
  const clearSelection = useFiltersStore((s) => s.clearSelection);
  const lookNote = goodLookNote(shot, playerShots, teamShots);
  const rows = [
    { label: "Zone", value: `${shot.shotValue} · ${ZONE_LABELS[shot.zone]}` },
    { label: "Distance", value: `${shot.dist.toFixed(1)} ft` },
    { label: "Type", value: shot.shotType },
    { label: "Complex", value: formatCamel(shot.complexShotType) },
    { label: "Contest", value: titleCase(shot.contestLevel.replaceAll("_", " ")) },
    {
      label: "Look",
      value: `${shot.catchAndShoot ? "Spot-up" : "Off the dribble"} · ${shot.dribblesBefore} dribbles`,
    },
    {
      label: "Pass",
      value: shot.assisted ? "Assisted" : "Last touch",
    },
    {
      label: "From",
      value:
        shot.passDistance != null
          ? `${shot.passDistance.toFixed(1)} ft${shot.passerZone ? ` · ${PASSER_ZONE_LABELS[shot.passerZone]}` : ""}`
          : "—",
    },
  ];

  return (
    <aside className="shot-detail" aria-live="polite">
      <div className="shot-detail__header">
        <div className="shot-detail__heading">
          <div>
            <p className="shot-detail__eyebrow">Selected shot</p>
            <h2>{shot.shooterName}</h2>
          </div>
          <div className="shot-detail__summary">
            <span
              className={`shot-detail__pill ${shot.made ? "shot-detail__pill--make" : "shot-detail__pill--miss"}`}
            >
              <strong>{shot.made ? "Make" : "Miss"}</strong>
            </span>
            <span className="shot-detail__pill shot-detail__pill--mute">
              {shot.shotValue}
            </span>
            <span className="shot-detail__pill shot-detail__pill--mute">
              {shot.dist.toFixed(0)} ft
            </span>
          </div>
        </div>
        <button type="button" className="shot-detail__close" onClick={clearSelection}>
          Close
        </button>
      </div>

      <div className={`shot-detail__card shot-detail__card--${shot.made ? "make" : "miss"}`}>
        <h3>Shot details</h3>
        <ul className="shot-detail__stats">
          {rows.map((row) => (
            <li key={row.label} className="shot-detail__stat">
              <span className="shot-detail__stat-label">{row.label}</span>
              <span className="shot-detail__stat-value">{row.value}</span>
            </li>
          ))}
        </ul>
      </div>

      {lookNote && (
        <div className="shot-detail__card shot-detail__card--note">
          <h3>Context</h3>
          <p className="shot-detail__blurb">{lookNote}</p>
        </div>
      )}

      {shot.passerX != null && shot.passerX >= 0 && (
        <p className="shot-detail__footnote">
          Passer started in the backcourt — arrow drawn from halfcourt.
        </p>
      )}

      {!shot.hasPasser && (
        <p className="shot-detail__footnote">No passer coordinates for this shot.</p>
      )}
    </aside>
  );
}

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatCamel(value: string): string {
  return titleCase(
    value
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/_/g, " "),
  );
}

function goodLookNote(shot: Shot, playerShots: Shot[], teamShots: Shot[]): string | null {
  const minN = 20;
  const playerZone = zoneBreakdown(playerShots).find((z) => z.key === shot.zone);
  const teamZone = zoneBreakdown(teamShots).find((z) => z.key === shot.zone);
  const teamOverall = computeRateStats(teamShots);
  const zone = ZONE_LABELS[shot.zone];

  const contest =
    shot.contestLevel === "uncontested"
      ? "Open look"
      : shot.contestLevel === "heavily_contested"
        ? "Heavily contested"
        : "Lightly contested";

  if (playerZone && playerZone.attempts >= minN && playerZone.fgPct != null) {
    const vs =
      teamZone && teamZone.attempts >= minN && teamZone.fgPct != null
        ? `Team ${zone}: ${formatPct(teamZone.fgPct, 0)} FG.`
        : teamOverall.fgPct != null
          ? `Team overall: ${formatPct(teamOverall.fgPct, 0)} FG.`
          : "";
    return `${contest}. Player ${zone}: ${formatPct(playerZone.fgPct, 0)} FG on ${playerZone.attempts}. ${vs}`.trim();
  }

  return `${contest}. Not enough ${zone} samples yet.`;
}
