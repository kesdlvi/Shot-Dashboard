import type { Shot } from "../../types/shot";

type Props = {
  shots: Shot[];
  selectedShotId: string | null;
  onSelect: (id: string) => void;
};

export function ShotMarkers({ shots, selectedShotId, onSelect }: Props) {
  const max = 2500;
  const sampled =
    shots.length <= max
      ? shots
      : shots.filter((_, i) => i % Math.ceil(shots.length / max) === 0).slice(0, max);

  // Focus mode: only the selected shot remains on the court
  const visible = selectedShotId
    ? shots.filter((s) => s.id === selectedShotId)
    : sampled;

  return (
    <g className={`shot-markers ${selectedShotId ? "shot-markers--focus" : ""}`}>
      {visible.map((shot) => {
        const selected = shot.id === selectedShotId;
        const className = [
          "shot",
          shot.made ? "shot--make" : "shot--miss",
          selected ? "shot--selected" : "",
        ]
          .filter(Boolean)
          .join(" ");

        const label = `${shot.made ? "Make" : "Miss"} · ${shot.shotValue} · ${shot.shotType} · ${shot.dist.toFixed(1)} ft — click to see pass`;

        return (
          <g
            key={shot.id}
            className={className}
            transform={`translate(${shot.x} ${shot.y})`}
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(shot.id);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onSelect(shot.id);
              }
            }}
          >
            <circle r={1.25} className="shot__hit" />
            <title>{label}</title>
            <circle r={1.05} className="shot__halo" />

            <g className="shot__visual">
              {shot.made ? (
                <circle r={0.55} className="shot__glyph" />
              ) : (
                <>
                  <line x1={-0.65} y1={-0.65} x2={0.65} y2={0.65} className="shot__glyph-line" />
                  <line x1={-0.65} y1={0.65} x2={0.65} y2={-0.65} className="shot__glyph-line" />
                </>
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}
