import { useMemo } from "react";
import { buildPassInsightCards } from "../../lib/passAnalytics";
import { computeRateStats, formatPct } from "../../lib/stats";
import type { Shot } from "../../types/shot";
import "./PassInsights.css";

type Props = {
  shots: Shot[];
  subject: string;
  onClose: () => void;
};

export function PassInsights({ shots, subject, onClose }: Props) {
  const cards = useMemo(
    () => buildPassInsightCards(shots, subject),
    [shots, subject],
  );
  const overall = useMemo(() => computeRateStats(shots), [shots]);
  const isTeam = subject === "All Players";

  return (
    <aside className="pass-insights" aria-label="Scouting report">
      <div className="pass-insights__header">
        <div className="pass-insights__heading">
          <div>
            <p className="pass-insights__eyebrow">Scouting report</p>
            <h2>{isTeam ? "All Players" : subject}</h2>
          </div>
          <div className="pass-insights__summary">
            <span className="pass-insights__pill">
              <strong>{formatPct(overall.fgPct, 0)}</strong> FG
            </span>
            <span className="pass-insights__pill pass-insights__pill--mute">
              {overall.makes}/{overall.attempts}
            </span>
            <span className="pass-insights__pill pass-insights__pill--mute">
              {formatPct(overall.efgPct, 0)} eFG
            </span>
          </div>
        </div>
        <button type="button" className="pass-insights__close" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="pass-insights__list">
        {cards.map((card) => (
          <article
            key={card.id}
            className={`insight-card insight-card--${card.kind}`}
          >
            <h3>{card.title}</h3>
            <p className="insight-card__blurb">{card.blurb}</p>
            {card.rows.length > 0 ? (
              <ul className="insight-stats">
                {card.rows.map((row) => (
                  <li key={row.label} className="insight-stat">
                    <div className="insight-stat__text">
                      <span className="insight-stat__label">{row.label}</span>
                      <span className="insight-stat__detail">
                        {row.count}
                        {row.detail ? ` · ${row.detail}` : ""}
                      </span>
                    </div>
                    <span
                      className={`insight-stat__value insight-stat__value--${row.tone}`}
                    >
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="insight-card__empty">Not enough shots yet.</p>
            )}
          </article>
        ))}
      </div>
    </aside>
  );
}
