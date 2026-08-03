# NBA Shot Spacing Dashboard

Interactive React app for exploring **pass → shot** spacing: who shoots where, where the ball came from, and which pass origins create efficient or contested looks.

## What you can do

1. Select a player (defaults to the highest-volume shooter)
2. See makes / misses on a rotated halfcourt
3. **Click a shot** → passer→shooter arrow + context panel
4. Read four aggregate insight cards for the current filters

## Important data caveat

Rows include `passer_x` / `passer_y` even when `assisted` is false (likely last touch).  

**Default filter is Assisted only**, so Pass → Shot analytics mean *credited assists*. Switch Assisted to “All with passer coords” to include last-touch locations (labeled in the detail panel).

## Stack

- Vite + React + TypeScript
- Zustand (filters + selected shot)
- Papa Parse (CSV in `public/data/shots.csv`)
- SVG halfcourt (no chart library)

## Project structure

```
public/data/shots.csv
src/
  components/
    Court/           # HalfCourt, ShotMarkers, PassArrow, DensityLayer
    ShotDetail/      # Clicked-shot context panel
    PassInsights/    # Four research cards
    Sidebar/
  hooks/useShotsData.ts
  lib/
    court.ts         # Geometry, 3PT line, zones
    parseShots.ts    # CSV → enriched Shot
    filterShots.ts
    stats.ts
    passAnalytics.ts # Pass-origin aggregates
  store/filtersStore.ts
  types/shot.ts
```

## Coordinate system

- Origin `(0, 0)` at midcourt
- **X** baseline ↔ baseline (offense on **negative** x)
- **Y** sideline ↔ sideline
- Basket at `(-41.75, 0)`
- **3PT:** 23.75 ft arc; corners at `|y| = 22` (matches density gaps in this dataset)
- Passers with `passer_x >= 0` are **backcourt**; arrows clamp to the halfcourt line

## Getting started

Node **20+** (22 recommended).

```bash
nvm use 22
npm install
npm run dev
```

```bash
npm run build
npm run preview
npm run lint
npm test
```

## Tradeoffs

| Choice | Why |
|---|---|
| Assisted-only default | Cleaner “pass” definition; last-touch is ambiguous |
| Click one arrow, not all | Readable; aggregates answer the macro questions |
| Client-side CSV (~9k rows) | Simple repo; no backend required |
| Zustand | Small typed state for filters + selection |
| SVG court | Few deps; easy custom pass arrows |
| Min N ≈ 15 on insight tables | Avoid overclaiming tiny samples |

## Error handling

- Failed CSV fetch → error card with expected path
- Malformed rows skipped with console warning
- Selection clears when filters remove the shot from view
