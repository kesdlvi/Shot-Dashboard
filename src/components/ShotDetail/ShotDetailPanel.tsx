import type { ReactNode } from "react";
import { ZONE_LABELS } from "../../lib/court";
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
  const context = buildShotContext(shot, playerShots, teamShots);
  const rows = [
    { label: "Zone", value: `${shot.shotValue} · ${ZONE_LABELS[shot.zone]}` },
    { label: "Distance", value: `${shot.dist.toFixed(1)} ft` },
    { label: "Type", value: formatCamel(shot.shotType) },
    { label: "Play Type", value: formatCamel(shot.complexShotType) },
    { label: "Contest", value: formatCamel(shot.contestLevel) },
    {
      label: "Look",
      value: `${shot.catchAndShoot ? "Spot-Up" : "Off The Dribble"} · ${shot.dribblesBefore} Dribbles`,
    },
    {
      label: "Pass",
      value: shot.assisted ? "Assisted" : "Last Touch",
    },
  ];

  return (
    <aside className="shot-detail" aria-live="polite">
      <div className="shot-detail__header">
        <div className="shot-detail__heading">
          <div>
            <p className="shot-detail__eyebrow">Selected Shot</p>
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
        <h3>Shot Details</h3>
        <ul className="shot-detail__stats">
          {rows.map((row) => (
            <li key={row.label} className="shot-detail__stat">
              <span className="shot-detail__stat-label">{row.label}</span>
              <span className="shot-detail__stat-value">{row.value}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="shot-detail__card shot-detail__card--note">
        <h3>Context</h3>
        <p className="shot-detail__blurb">{context.setup}</p>
        {context.lines.map((line, i) => (
          <p key={i} className="shot-detail__blurb">
            {line}
          </p>
        ))}
      </div>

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

function emName(children: ReactNode) {
  return <strong className="shot-detail__em shot-detail__em--name">{children}</strong>;
}

function emZone(children: ReactNode) {
  return <strong className="shot-detail__em shot-detail__em--zone">{children}</strong>;
}

function emPct(
  children: ReactNode,
  tone: "up" | "down" | "flat" | "neutral" = "neutral",
) {
  return (
    <strong className={`shot-detail__em shot-detail__em--pct shot-detail__em--${tone}`}>
      {children}
    </strong>
  );
}

function emNum(children: ReactNode) {
  return <strong className="shot-detail__em shot-detail__em--num">{children}</strong>;
}

type ShotContext = {
  setup: ReactNode;
  lines: ReactNode[];
};

function buildShotContext(
  shot: Shot,
  playerShots: Shot[],
  teamShots: Shot[],
): ShotContext {
  const minN = 20;
  const zone = ZONE_LABELS[shot.zone];
  const playerZone = zoneBreakdown(playerShots).find((z) => z.key === shot.zone);
  const teamZone = zoneBreakdown(teamShots).find((z) => z.key === shot.zone);
  const teamOverall = computeRateStats(teamShots);

  const contest =
    shot.contestLevel === "uncontested"
      ? "an open"
      : shot.contestLevel === "heavily_contested"
        ? "a heavily contested"
        : "a lightly contested";

  const look = shot.catchAndShoot ? "spot-up" : "off-the-dribble";
  const setup = (
    <>
      This was {contest} {look} look from the {emZone(zone)}.
    </>
  );

  if (!playerZone || playerZone.attempts < minN || playerZone.fgPct == null) {
    const n = playerZone?.attempts ?? 0;
    return {
      setup,
      lines: [
        n === 0 ? (
          <>
            No other {emZone(zone)} attempts for this player in the current filters, so FG%
            isn&apos;t shown yet.
          </>
        ) : (
          <>
            Only {emNum(n)} {emZone(zone)} attempt{n === 1 ? "" : "s"} so far — need about{" "}
            {emNum(minN)} before FG% is a fair read.
          </>
        ),
      ],
    };
  }

  const playerPct = formatPct(playerZone.fgPct, 0);
  const lines: ReactNode[] = [
    <>
      {emName(shot.shooterName)} shoots {emPct(playerPct)} from the {emZone(zone)} (
      {emNum(`${playerZone.makes}/${playerZone.attempts}`)}).
    </>,
  ];

  if (teamZone && teamZone.attempts >= minN && teamZone.fgPct != null) {
    const teamPct = formatPct(teamZone.fgPct, 0);
    const delta = playerZone.fgPct - teamZone.fgPct;
    const gap = Math.abs(delta).toFixed(0);
    const tone: "up" | "down" | "flat" =
      Math.abs(delta) < 1.5 ? "flat" : delta > 0 ? "up" : "down";
    const vs =
      tone === "flat" ? (
        <>{emPct("about even", "flat")} with</>
      ) : tone === "up" ? (
        <>{emPct(`${gap} points`, "up")} above</>
      ) : (
        <>{emPct(`${gap} points`, "down")} below</>
      );
    lines.push(
      <>
        The team shoots {emPct(teamPct)} from the {emZone(zone)} — this player is {vs}{" "}
        that mark.
      </>,
    );
  } else if (teamOverall.fgPct != null) {
    lines.push(
      <>
        Team {emZone(zone)} sample is still small; overall team FG is{" "}
        {emPct(formatPct(teamOverall.fgPct, 0))}.
      </>,
    );
  }

  return { setup, lines };
}
