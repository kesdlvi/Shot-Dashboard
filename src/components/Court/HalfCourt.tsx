import {
  BASKET_X,
  HALF_LENGTH,
  HALF_WIDTH,
  threePointPath,
} from "../../lib/court";
import type { Shot } from "../../types/shot";
import { ShotMarkers } from "./ShotMarkers";
import { DensityLayer } from "./DensityLayer";
import "./HalfCourt.css";

type Props = {
  shots: Shot[];
  showDensity: boolean;
};

export function HalfCourt({ shots, showDensity }: Props) {
  // Data coords: baseline at x=-47, halfcourt at x=0.
  // rotate(90) maps (x,y) → (-y, x) so baseline is top, halfcourt bottom.
  const pad = 1.5;
  const viewX = -HALF_WIDTH - pad;
  const viewY = -HALF_LENGTH - pad;
  const viewW = HALF_WIDTH * 2 + pad * 2;
  const viewH = HALF_LENGTH + pad * 2;
  const paintDepth = 19;
  const paintHalf = 8;
  const ftLineX = -HALF_LENGTH + paintDepth;
  const hoopX = BASKET_X;

  return (
    <div className="halfcourt">
      <svg
        viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
        role="img"
        aria-label="Offensive halfcourt shot chart"
        className="halfcourt__svg"
      >
        <g transform="rotate(90)">
          {/* Floor */}
          <rect
            x={-HALF_LENGTH}
            y={-HALF_WIDTH}
            width={HALF_LENGTH}
            height={HALF_WIDTH * 2}
            className="halfcourt__floor"
          />

          {/* Halfcourt line */}
          <line
            x1={0}
            y1={-HALF_WIDTH}
            x2={0}
            y2={HALF_WIDTH}
            className="halfcourt__mark halfcourt__mark--subtle"
          />

          {/* Paint */}
          <rect
            x={-HALF_LENGTH}
            y={-paintHalf}
            width={paintDepth}
            height={paintHalf * 2}
            className="halfcourt__paint"
          />

          {/* Free-throw circle (toward halfcourt) */}
          <path
            d={`M ${ftLineX} ${-paintHalf} A 6 6 0 0 1 ${ftLineX} ${paintHalf}`}
            className="halfcourt__mark"
          />
          <path
            d={`M ${ftLineX} ${-paintHalf} A 6 6 0 0 0 ${ftLineX} ${paintHalf}`}
            className="halfcourt__mark halfcourt__mark--dashed"
          />

          {/* Restricted area */}
          <path
            d={`M ${hoopX} -4 A 4 4 0 0 1 ${hoopX} 4`}
            className="halfcourt__mark"
          />

          {/* Backboard + rim */}
          <line
            x1={hoopX - 0.4}
            y1={-3}
            x2={hoopX - 0.4}
            y2={3}
            className="halfcourt__backboard"
          />
          <circle cx={hoopX} cy={0} r={0.75} className="halfcourt__rim" />

          {/* 3PT line */}
          <path d={threePointPath()} className="halfcourt__three" />

          {showDensity && <DensityLayer shots={shots} />}
          <ShotMarkers shots={shots} />
        </g>
      </svg>
    </div>
  );
}
