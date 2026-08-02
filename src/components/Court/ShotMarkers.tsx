import type { Shot } from "../../types/shot";

type Props = {
  shots: Shot[];
};

export function ShotMarkers({ shots }: Props) {
  // Cap DOM nodes for very large filters; prefer recent-ish sample by shuffling stably
  const max = 2500;
  const visible =
    shots.length <= max
      ? shots
      : shots.filter((_, i) => i % Math.ceil(shots.length / max) === 0).slice(0, max);

  return (
    <g className="shot-markers" aria-hidden={false}>
      {visible.map((shot) =>
        shot.made ? (
          <circle
            key={shot.id}
            cx={shot.x}
            cy={shot.y}
            r={0.55}
            className="shot shot--make"
          >
            <title>
              {`Make · ${shot.shotValue} · ${shot.shotType} · ${shot.dist.toFixed(1)} ft`}
            </title>
          </circle>
        ) : (
          <g key={shot.id} className="shot shot--miss" transform={`translate(${shot.x} ${shot.y})`}>
            <title>
              {`Miss · ${shot.shotValue} · ${shot.shotType} · ${shot.dist.toFixed(1)} ft`}
            </title>
            <line x1={-0.55} y1={-0.55} x2={0.55} y2={0.55} />
            <line x1={-0.55} y1={0.55} x2={0.55} y2={-0.55} />
          </g>
        ),
      )}
    </g>
  );
}
