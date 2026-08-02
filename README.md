# NBA Shot Spacing Dashboard

Interactive React dashboard for exploring team and player shooting tendencies from tracking-style shot locations.

## What it shows

Interactive halfcourt shot chart: pick a player (or the full team), filter by context, and see make / miss locations with an optional density overlay.

## Stack

- **Vite + React + TypeScript** — app shell
- **Zustand** — filter / view state
- **Papa Parse** — CSV load from `public/data/shots.csv`
- **SVG halfcourt** — makes / misses / optional density (no chart library required)

## Project structure

```
public/data/shots.csv     # source shot log
src/
  components/             # UI (Court, Sidebar)
  hooks/useShotsData.ts   # load + filter derivation
  lib/                    # court geometry, parse, stats, filters
  store/filtersStore.ts   # Zustand filter state
  types/shot.ts           # shared types
```

## Coordinate system

- Origin `(0, 0)` at midcourt
- **X** baseline ↔ baseline (offense always on **negative** x)
- **Y** sideline ↔ sideline
- Basket assumed at `(-41.75, 0)`
- **3PT line:** 23.75 ft arc from the rim; corner straightaways at `|y| = 22`

These thresholds match the density gap in this dataset (few midrange jumpers near 22 ft; volume jumps beyond ~24 ft / corners near 22.5 ft).

## Getting started

Requires **Node 20+** (22 recommended).

```bash
nvm use 22   # if you use nvm
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

```bash
npm run build    # production build to dist/
npm run preview  # serve the production build
npm run lint
```

## Tradeoffs

| Choice | Why |
|---|---|
| Client-side CSV | Keeps the repo simple; ~9k rows is fine in-browser |
| Zustand over Redux | Small, typed filter state without boilerplate |
| SVG court over Plotly/D3 | Fewer deps; markers stay readable; easy to maintain |

## Error handling

- Missing / failed CSV fetch surfaces an alert with the expected path
- Papa Parse errors and malformed rows are reported (bad rows skipped with a console warning)
