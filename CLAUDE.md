# 05 — Venus (Jacque Fresco / Venus Project tribute)

Interactive three.js model of Fresco's circular city. Static site, Vite, no assets: everything is procedural.

## Commands
- `npm run dev` (port 5173), `npm run build` → `dist/` (relative base, host anywhere)
- Screenshots for visual QA: `node tools/shots.mjs <name> "<query>" ...` with the dev server running.
  Env: `SHOT_DIR`, `W`, `H`, `WAIT` (ms), `EVAL` (JS run before the shot). Queries: `skip`, `hour=`, `view=x,y,z,dist,az,el`, `lens=`, `tour=`, `q=low|medium|high`, `walk=x,z,yawDeg,pitchDeg`.
- `node tools/walktest.mjs` drives the walking camera (walk, run into the dome, teleport, leave) and prints positions.

## Where things are
- `src/city/plan.js` is the single source of truth for geometry (belt radii, sectors, lakes).
- `src/ui/content.en.js` holds all on-screen text; every quotation carries a source key. `content.ru.js` overlays Russian words onto it
  (same keys, quotes in the same order) and `i18n.js` holds interface strings keyed by the English text. Add a string in both.
- Two entry pages, `index.html` and `ru/index.html`, share the app; each has its own share tags. `node tools/og.mjs` re-renders
  `public/og.jpg`, `og-ru.jpg` and the icon PNGs from the running dev server.
- `src/sim/metabolism.js` holds every modelling assumption in `ASSUMPTIONS`; `docs/MODEL.md` must match it.
- `research/01..05` are the source notes (verification tags on each claim).

## Rules for this project
- Quote Fresco only from a traced source (see research/04 §A8 for the traced / untraced lists).
- Anything not from a source is labelled "in this model" / "ours".
- No Venus Project assets or logo. The product is called "Venus" (renamed from "Circular City" by the owner on 2026-12-03); it is an unofficial tribute and says so on every screen.
- Published on 2026-12-03 at https://venus.tezzarida.io (Cloudflare Workers static assets; `npm run build && npx wrangler deploy`,
  needs `CLOUDFLARE_API_TOKEN`). The owner chose to publish before hearing from The Venus Project, whose terms reserve all
  rights and who have issued a takedown against a fan-made circular-city video before. The permission letter is still unsent:
  `docs/LETTER-TO-THE-VENUS-PROJECT.md`. The GitHub repo has not been pushed.

## Walking camera
- `src/engine/walk.js` owns the camera while `walk.active`; `main.js` then skips `rig.update`. It sets near 0.4 / fov 62 and restores both on exit.
- `src/city/ground.js` is the only place that knows what is walkable or solid. New buildings need a circle there or people walk through them.
- The airport sits at `AIRPORT` in plan.js (level 5 m). `heightAt` grades the airfield flat; keep `AIRPORT.flatR` larger than the farthest runway end.

## Power saving
- `main.js` drops to 15 fps (24 while the view drifts) after 20 s without input or camera movement. `?fullrate` turns this off;
  use it when measuring frame rate. `tools/shots.mjs` measures within the first 20 s, so it is unaffected.

## Gotchas
- three is pinned to 0.187 (postprocessing 6.39 requires < 0.188). `PCFSoftShadowMap` and `Clock` are gone in r187.
- `arcSweepGeometry` needs a counter-clockwise profile in (dr, y); closed profiles are auto-corrected, open ones are not.
- Materials built with `inject()` discard fragments beyond `shared.uBuild` (the construction reveal). Shadows ignore it,
  so `sun.shadow.intensity` is held at 0 until the reveal ends.
- Tree cost dominates the triangle budget. Distant woodland uses the one-blob `wild` geometry and casts no shadow.
