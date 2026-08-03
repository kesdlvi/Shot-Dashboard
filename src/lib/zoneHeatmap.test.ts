import { describe, expect, it } from "vitest";
import { BASKET_X, CORNER_Y } from "./court";
import { heatZoneFor } from "./zoneHeatmap";

describe("heatZoneFor", () => {
  it("classifies paint near the rim", () => {
    expect(heatZoneFor(BASKET_X + 2, 0)).toBe("paint");
  });

  it("classifies above-break 3 outside the arc at center", () => {
    expect(heatZoneFor(BASKET_X + 25, 0)).toBe("above_break3");
  });

  it("classifies corner 3 past the corner stub", () => {
    expect(heatZoneFor(-45, CORNER_Y + 0.5)).toBe("corner3_left");
    expect(heatZoneFor(-45, -(CORNER_Y + 0.5))).toBe("corner3_right");
  });

  it("classifies inside center between FT line and arc", () => {
    // FT line is at x = -28; point just outside paint on center line
    expect(heatZoneFor(-24, 0)).toBe("inside_center");
  });

  it("splits inside wings by side", () => {
    expect(heatZoneFor(-24, 10)).toBe("inside_wing_left");
    expect(heatZoneFor(-24, -10)).toBe("inside_wing_right");
  });
});
