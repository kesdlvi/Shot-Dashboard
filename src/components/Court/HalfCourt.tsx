import { startTransition, useEffect, useState } from "react";
import {
  BASKET_X,
  HALF_LENGTH,
  HALF_WIDTH,
  threePointPath,
} from "../../lib/court";
import { useFiltersStore } from "../../store/filtersStore";
import type { Shot } from "../../types/shot";
import { DensityLayer } from "./DensityLayer";
import { PassArrow } from "./PassArrow";
import { ShotMarkers } from "./ShotMarkers";
import { ZoneHeatmap } from "./ZoneHeatmap";
import "./HalfCourt.css";

const HINT_KEY = "nba-shots-click-hint-dismissed";
/** Stable pad so toggling heatmap does not relayout the whole SVG. */
const VIEW_PAD = 4;

type Props = {
  /** Make/miss markers (chart view). */
  shots: Shot[];
  /** Make+miss rate sample for the zone heatmap / report alignment. */
  rateShots?: Shot[];
  showDensity: boolean;
  selectedShot: Shot | null;
  showZoneHeatmap?: boolean;
};

export function HalfCourt({
  shots,
  rateShots,
  showDensity,
  selectedShot,
  showZoneHeatmap = false,
}: Props) {
  const selectShot = useFiltersStore((s) => s.selectShot);
  const clearSelection = useFiltersStore((s) => s.clearSelection);
  const [showHint, setShowHint] = useState(false);
  // Defer painting markers until after heatmap/layout work finishes.
  const [showMarkers, setShowMarkers] = useState(!showZoneHeatmap);
  const heatShots = rateShots ?? shots;

  useEffect(() => {
    try {
      setShowHint(sessionStorage.getItem(HINT_KEY) !== "1");
    } catch {
      setShowHint(true);
    }
  }, []);

  useEffect(() => {
    if (selectedShot && showHint) {
      setShowHint(false);
      try {
        sessionStorage.setItem(HINT_KEY, "1");
      } catch {
        /* ignore */
      }
    }
  }, [selectedShot, showHint]);

  useEffect(() => {
    if (showZoneHeatmap) {
      setShowMarkers(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      startTransition(() => setShowMarkers(true));
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [showZoneHeatmap]);

  const viewX = -HALF_WIDTH - VIEW_PAD;
  const viewY = -HALF_LENGTH - VIEW_PAD;
  const viewW = HALF_WIDTH * 2 + VIEW_PAD * 2;
  const viewH = HALF_LENGTH + VIEW_PAD * 2;
  const paintDepth = 19;
  const paintHalf = 8;
  const ftLineX = -HALF_LENGTH + paintDepth;
  const hoopX = BASKET_X;

  return (
    <div className={`halfcourt ${showZoneHeatmap ? "halfcourt--heat" : ""}`}>
      <svg
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        role="img"
        aria-label={
          showZoneHeatmap
            ? "Offensive halfcourt FG% zone heatmap for the scouting report."
            : "Offensive halfcourt shot chart. Hover a shot, then click to see the pass."
        }
        className="halfcourt__svg"
        onClick={() => clearSelection()}
      >
        <g transform="rotate(90)">
          <rect
            x={-HALF_LENGTH}
            y={-HALF_WIDTH}
            width={HALF_LENGTH}
            height={HALF_WIDTH * 2}
            className="halfcourt__floor"
          />

          {showZoneHeatmap && <ZoneHeatmap shots={heatShots} layer="fills" />}

          <line
            x1={0}
            y1={-HALF_WIDTH}
            x2={0}
            y2={HALF_WIDTH}
            className="halfcourt__mark halfcourt__mark--subtle"
          />

          <rect
            x={-HALF_LENGTH}
            y={-paintHalf}
            width={paintDepth}
            height={paintHalf * 2}
            className={
              showZoneHeatmap
                ? "halfcourt__paint halfcourt__paint--outline"
                : "halfcourt__paint"
            }
          />

          <g className={showZoneHeatmap ? "halfcourt__ft-hidden" : undefined}>
            <path
              d={`M ${ftLineX} ${-paintHalf} A 6 6 0 0 1 ${ftLineX} ${paintHalf}`}
              className="halfcourt__mark"
            />
            <path
              d={`M ${ftLineX} ${-paintHalf} A 6 6 0 0 0 ${ftLineX} ${paintHalf}`}
              className="halfcourt__mark halfcourt__mark--dashed"
            />
          </g>

          <path
            d={`M ${hoopX} -4 A 4 4 0 0 1 ${hoopX} 4`}
            className="halfcourt__mark"
          />

          <line
            x1={hoopX - 0.4}
            y1={-3}
            x2={hoopX - 0.4}
            y2={3}
            className="halfcourt__backboard"
          />
          <circle cx={hoopX} cy={0} r={0.75} className="halfcourt__rim" />

          <path d={threePointPath()} className="halfcourt__three" />

          {showDensity && !selectedShot && !showZoneHeatmap && (
            <DensityLayer shots={shots} />
          )}

          {selectedShot && <PassArrow shot={selectedShot} />}

          {showMarkers && (
            <ShotMarkers
              shots={shots}
              selectedShotId={selectedShot?.id ?? null}
              onSelect={(id) => selectShot(id)}
            />
          )}

          {showZoneHeatmap && <ZoneHeatmap shots={heatShots} layer="labels" />}
        </g>
      </svg>

      {showZoneHeatmap ? (
        <div className="halfcourt__legend-bar" aria-label="FG% legend">
          <span className="halfcourt__legend-item">
            <span className="halfcourt__heat-cold" />
            Cold
          </span>
          <span className="halfcourt__legend-item halfcourt__legend-item--scale">
            vs expected by zone
          </span>
          <span className="halfcourt__legend-item">
            <span className="halfcourt__heat-hot" />
            Hot
          </span>
        </div>
      ) : showHint && !selectedShot ? (
        <div className="halfcourt__hint" aria-hidden={false}>
          <div className="halfcourt__hint-pill">
            <span className="halfcourt__legend">
              <span className="halfcourt__hint-dot" title="Make" />
              <span className="halfcourt__hint-miss" title="Miss" aria-hidden>
                <span />
                <span />
              </span>
            </span>
            Hover a make or miss, then click to see the pass
          </div>
        </div>
      ) : !selectedShot ? (
        <div className="halfcourt__legend-bar" aria-label="Shot legend">
          <span className="halfcourt__legend-item">
            <span className="halfcourt__hint-dot" />
            Make
          </span>
          <span className="halfcourt__legend-item">
            <span className="halfcourt__hint-miss" aria-hidden>
              <span />
              <span />
            </span>
            Miss
          </span>
        </div>
      ) : null}
    </div>
  );
}
