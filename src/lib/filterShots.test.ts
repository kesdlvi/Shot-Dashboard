import { describe, expect, it } from "vitest";
import {
  filterContext,
  filterShots,
  filtersForRateStats,
} from "./filterShots";
import { filters, fgPct, makeShot } from "./testFixtures";

const sample = [
  makeShot({ x: -30, y: 0, made: true, assisted: true }),
  makeShot({ x: -30, y: 0, made: true, assisted: false }),
  makeShot({ x: -30, y: 0, made: false, assisted: false }),
  makeShot({ x: -30, y: 0, made: false, assisted: false }),
];

describe("filterShots assisted handling", () => {
  it("with assisted=yes keeps all misses but only assisted makes", () => {
    const out = filterShots(sample, filters({ assisted: "yes" }));
    expect(out).toHaveLength(3);
    expect(out.filter((s) => s.made)).toHaveLength(1);
    expect(out.every((s) => !s.made || s.assisted)).toBe(true);
  });

  it("with assisted=yes FG% is biased low vs full sample", () => {
    const chart = filterShots(sample, filters({ assisted: "yes" }));
    expect(fgPct(chart)).toBeCloseTo(100 / 3, 5);
    expect(fgPct(sample)).toBe(50);
  });
});

describe("filtersForRateStats", () => {
  it("forces both outcomes and assisted=all even when UI says otherwise", () => {
    const rate = filtersForRateStats(
      filters({
        showMakes: false,
        showMisses: true,
        assisted: "yes",
      }),
    );
    expect(rate.showMakes).toBe(true);
    expect(rate.showMisses).toBe(true);
    expect(rate.assisted).toBe("all");
  });

  it("rate sample keeps true FG% under default assists-only UI", () => {
    const ui = filters({ assisted: "yes", showMakes: true, showMisses: true });
    const chart = filterShots(sample, ui);
    const rates = filterShots(sample, filtersForRateStats(ui));
    expect(fgPct(chart)).toBeCloseTo(100 / 3, 5);
    expect(rates).toHaveLength(sample.length);
    expect(fgPct(rates)).toBe(50);
  });
});

describe("filterContext", () => {
  it("does not drop misses when assisted=yes (no more 100% team FG)", () => {
    const ctx = filterContext(sample, filters({ assisted: "yes" }));
    expect(ctx.filter((s) => !s.made)).toHaveLength(2);
    expect(fgPct(ctx)).not.toBe(100);
    expect(fgPct(ctx)).toBeCloseTo(100 / 3, 5);
  });

  it("still excludes unassisted makes when assisted=yes", () => {
    const ctx = filterContext(sample, filters({ assisted: "yes" }));
    expect(ctx.filter((s) => s.made && !s.assisted)).toHaveLength(0);
  });
});
