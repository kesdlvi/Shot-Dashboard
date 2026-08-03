import { memo, useMemo } from "react";
import type { Shot } from "../../types/shot";

type Props = {
  shots: Shot[];
  selectedShotId: string | null;
  onSelect: (id: string) => void;
};

function ShotMarkersImpl({ shots, selectedShotId, onSelect }: Props) {
  const max = 2500;
  const visible = useMemo(() => {
    if (selectedShotId) {
      return shots.filter((s) => s.id === selectedShotId);
    }
    if (shots.length <= max) return shots;
    const step = Math.ceil(shots.length / max);
    return shots.filter((_, i) => i % step === 0).slice(0, max);
  }, [shots, selectedShotId]);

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
            tabIndex={selected ? 0 : -1}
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
            <title>{label}</title>
            {/* Hit target first (under glyph) */}
            <circle r={1.2} className="shot__hit" />
            {selected && <circle r={1.05} className="shot__halo" />}
            {shot.made ? (
              <circle r={0.55} className="shot__glyph" />
            ) : (
              <path
                d="M-0.65 -0.65 L0.65 0.65 M-0.65 0.65 L0.65 -0.65"
                className="shot__glyph-line"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export const ShotMarkers = memo(ShotMarkersImpl);
