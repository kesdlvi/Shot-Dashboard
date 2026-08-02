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
  const width = HALF_LENGTH; // 0 to -47 displayed via viewBox
  const height = HALF_WIDTH * 2;

  return (
    <div className="halfcourt">
      <svg
        viewBox={`${-HALF_LENGTH - 1} ${-HALF_WIDTH - 1} ${width + 3} ${height + 2}`}
        role="img"
        aria-label="Offensive halfcourt shot chart"
        className="halfcourt__svg"
      >
        <rect
          x={-HALF_LENGTH}
          y={-HALF_WIDTH}
          width={HALF_LENGTH}
          height={HALF_WIDTH * 2}
          className="halfcourt__floor"
        />
        <line x1={0} y1={-HALF_WIDTH} x2={0} y2={HALF_WIDTH} className="halfcourt__mark dashed" />
        <rect
          x={-HALF_LENGTH}
          y={-8}
          width={19}
          height={16}
          className="halfcourt__mark"
        />
        <circle cx={BASKET_X} cy={0} r={4} className="halfcourt__mark" />
        <circle cx={BASKET_X} cy={0} r={0.75} className="halfcourt__rim" />
        <line
          x1={BASKET_X - 0.4}
          y1={-3}
          x2={BASKET_X - 0.4}
          y2={3}
          className="halfcourt__backboard"
        />
        <path d={threePointPath()} className="halfcourt__three" />

        {showDensity && <DensityLayer shots={shots} />}
        <ShotMarkers shots={shots} />
      </svg>
      <p className="halfcourt__caption">
        Baseline left · halfcourt right · makes teal · misses coral
      </p>
    </div>
  );
}
