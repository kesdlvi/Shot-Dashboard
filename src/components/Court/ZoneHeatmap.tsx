import { useId, useMemo } from "react";
import { outsideThreePointClipPath } from "../../lib/court";
import { buildZoneHeatmap, type HeatZoneId } from "../../lib/zoneHeatmap";
import type { Shot } from "../../types/shot";

type Props = {
  shots: Shot[];
  /** Draw fills under court lines, labels on top. */
  layer?: "fills" | "labels" | "all";
};

const OUTSIDE_ZONE_IDS = new Set<HeatZoneId>([
  "above_break3",
  "wing3_left",
  "wing3_right",
  "corner3_left",
  "corner3_right",
]);

export function ZoneHeatmap({ shots, layer = "all" }: Props) {
  const model = useMemo(() => buildZoneHeatmap(shots), [shots]);
  const clipId = `outside-3-${useId().replace(/:/g, "")}`;

  const fills =
    layer === "fills" || layer === "all" ? (
      <g className="zone-heat__shapes">
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path d={outsideThreePointClipPath()} clipRule="evenodd" />
          </clipPath>
        </defs>
        {model.zones.map((zone) => (
          <path
            key={zone.id}
            d={zone.path}
            fill={zone.fill}
            className="zone-heat__region"
            clipPath={
              OUTSIDE_ZONE_IDS.has(zone.id) ? `url(#${clipId})` : undefined
            }
          />
        ))}
      </g>
    ) : null;

  const labels =
    layer === "labels" || layer === "all" ? (
      <g className="zone-heat__labels">
        {model.zones.map((zone) => {
          const fg =
            zone.fgPct == null ? "—" : `${zone.fgPct.toFixed(2)}%`;
          const count =
            zone.attempts === 0 ? "0 / 0" : `${zone.makes} / ${zone.attempts}`;
          return (
            <g
              key={`label-${zone.id}`}
              className="zone-heat__label"
              transform={`translate(${zone.labelX} ${zone.labelY}) rotate(-90)`}
            >
              <rect
                className="zone-heat__label-bg"
                x={-4.2}
                y={-2.15}
                width={8.4}
                height={4.3}
                rx={0.5}
              />
              <text className="zone-heat__makes" textAnchor="middle" y={-0.2}>
                {count}
              </text>
              <text className="zone-heat__pct" textAnchor="middle" y={1.4}>
                {fg}
              </text>
            </g>
          );
        })}
      </g>
    ) : null;

  return (
    <g className="zone-heat" pointerEvents="none">
      {fills}
      {labels}
    </g>
  );
}
