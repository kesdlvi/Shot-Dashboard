# NBA Shot Spacing Dashboard

Interactive halfcourt dashboard for exploring **pass → shot** spacing: where players shoot, where the ball came from, and which looks are efficient or contested.

## Tech stack

- **Vite + React + TypeScript** 
- **Zustand** — filters + selected shot
- **Papa Parse** — client-side CSV (`public/data/shots.csv`)
- **SVG halfcourt** — custom court, markers, pass arrows, zone heatmap (no chart library)
- **Vitest + oxlint** — unit tests for filters/zones; lint

## Dashboard features

1. **Player select** — defaults to highest-volume shooter; “All Players” for team view  
2. **Shot chart** — makes / misses on a rotated halfcourt. Click on green circle or red x for shot details. 
3. **Filters** — 2PT/3PT, make/miss, assists vs last-touch, optional contest / look / shot-type  
4. **Scouting report** — zone FG% heatmap + cards: best spots, best passes, cleanest looks, spot-up vs dribble  


## Assumptions

- Coordinates are feet; origin at midcourt; offense on **negative x**; basket at `(-41.75, 0)`
- **3PT:** 23.75 ft arc; corners at `|y| = 22` (aligned with density gaps in this file)
- `passer_x` / `passer_y` exist even when `assisted` is false → treat as **last touch**, not always a credited assist
- Default **Assists only** so pass analytics mean credited assists unless the user expands the filter
- Passers with `passer_x >= 0` are backcourt; arrows clamp to the halfcourt line
- Zone heat colors compare FG% to simple expected rates by zone (not opponent-adjusted)

## Tradeoffs

- **Assists-only default** — Chosen so pass analytics mean credited assists. Tradeoff: last-touch passes are hidden until the filter is expanded.
- **One click-arrow, not all** — Chosen for a readable chart at ~9k shots. Tradeoff: no full on-court pass network.
- **Client-side CSV** — Chosen to keep the app runnable with no backend. Tradeoff: everything loads in the browser, but in a real application we would require a backend. 
- **SVG court & markers** — Chosen for simple custom drawing (court, arrows, heatmap). Tradeoff: dense make/miss layers are heavier to paint than a canvas layer.
- **Fine heat zones vs coarser pass-origin zones** — Chosen so the heatmap matches the court while pass cards stay easy to read. Tradeoff: not every report card uses the same zone map as the heat.

## Future considerations

With a much larger dataset I would address scaling with a backend API and caching for player lists, zone FG% aggregates, and on-demand shot/pass detail. Scouting cards would run on the server from the same queries as the heatmap so the client stays thin.



## Run

```bash
nvm use 22   # Node 20+ 
npm install
npm run dev
```

```bash
npm run build
npm run lint
npm test
```

**Errors:** failed CSV load → error card; bad rows skipped with a console warning; selection clears if filters remove the shot.
