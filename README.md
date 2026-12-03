# Venus

An interactive 3D model of the circular city designed by Jacque Fresco (1916–2017). It runs in a browser, and the whole city is generated from one plan file.

> **Unofficial tribute.** This project is not affiliated with, endorsed by, or produced by The Venus Project or the Jacque Fresco Foundation, and it does not speak for them. The city shown is our own interpretation of Fresco's published work. See [NOTICE](NOTICE).

Live at **https://venus.tezzarida.io** · по-русски: **https://venus.tezzarida.io/ru/**

Source: https://github.com/fulfilledbyai/venus

## What you can do in it

- **Build it.** The intro raises the city ring by ring from bare ground.
- **Take the tour.** Fourteen stops explain the plan, each with a quotation from Fresco and its source.
- **Switch lenses.** Energy, Water, Food, Movement and Cybernation each draw one of the city's flows over a dimmed city.
- **Walk it.** Drop to street level and walk the boulevards, the airport apron or the deck of the sea city (`G`, or the “Walk the city” button). You follow the ground, cross water only on the bridges and are stopped by buildings and trees.
- **Click anything.** Every building and belt opens a panel that separates what Fresco said from what this model assumes.
- **Change the time.** Scrub through 24 hours. The top bar shows a small live model of the city's power, water and food.

## Run it

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/, works from any folder
```

Useful URL parameters: `?skip` (no intro), `?hour=21.5`, `?lens=energy`, `?tour=3`, `?walk=x,z,yaw,pitch` (start on foot; angles in degrees), `?q=low|medium|high`, `?fullrate` (never drop to the idle frame rate), `?view=x,y,z,dist,azimuth,elevation`.

## How it is put together

| Path | What it holds |
| --- | --- |
| `src/city/plan.js` | **The master plan.** Belt radii, sector count, lakes, neighbours. Change a number and the city regenerates around it. |
| `src/city/core.js` | Central dome, the eight buildings around it, boulevards and bridges |
| `src/city/districts.js` | Research rings, culture band, houses, apartment towers |
| `src/city/production.js` | Indoor and outdoor agriculture, waterway, recreation, energy |
| `src/city/transit.js` | Transveyor loops and cabins, maglev, boats, VTOL craft |
| `src/city/world.js` | The city in the sea |
| `src/city/airport.js` | The airport: star canopy, ring taxiway, eight slanted runways, aircraft, maglev shuttle |
| `src/city/ground.js` | Where a walker can stand and what blocks them |
| `src/city/people.js` | A few hundred strolling figures (scenery only) |
| `src/city/vegetation.js` | About 41,000 instanced trees |
| `src/city/flows.js` | The five lenses |
| `src/city/materials.js` | Procedural materials: window bands, dome ribs and night lighting are drawn in shaders |
| `src/sim/metabolism.js` | The energy, water and food model, with every assumption in one object |
| `src/ui/content.en.js` | Every word on screen, with a source key on each quotation |
| `src/ui/content.ru.js`, `src/ui/i18n.js` | The Russian text and interface strings. Fresco's quotations are our own translations and are marked as such |
| `src/engine/` | Renderer, sky and day/night cycle, orbit camera, walking camera, shared maths |
| `research/` | Source notes with a verification tag on every claim |
| `docs/` | Design decisions and the metabolism model explained |

There are no image or model files. Every shape is made by code, which is why the download is under 300 kB compressed plus fonts.

## How faithful is it?

Read [docs/DESIGN.md](docs/DESIGN.md) for the full account. In short:

- **From Fresco's published descriptions:** eight sectors; the order of the belts; what the central dome holds; transveyors running radially and round the city; a maglev station beneath the dome; skyscrapers with a 150 ft core on three columns 100 ft wide at the base; domed, seamless houses in gardens; a waterway that irrigates and filters; clean energy on the perimeter; an airport with one central dome and radial runways.
- **Our assumptions:** every dimension (he published none for the city), building heights, the number of residents, all energy, water and food figures, and the exact form of each building.

Each panel in the app keeps those two apart.

## Contributing

Ideas that would add most:

1. Corrections from people who knew the work first-hand. If a form or a claim is wrong, open an issue with the source.
2. More of the catalogue: the total-enclosure city, automated construction machines, the university city.
3. Interiors. The walking camera stops at every wall.
4. Better numbers in `src/sim/metabolism.js`, with references.
5. More translations: copy `src/ui/content.ru.js` and the dictionary in `src/ui/i18n.js`. Corrections to the Russian are welcome too.

Please keep to two rules. Quote Fresco only from a source you have read, and cite it. Mark anything you invent as an assumption.

## Licence

Code is under [Apache 2.0](LICENSE). Original content is under [CC BY-NC-SA 4.0](LICENSE-CONTENT.md). Neither grants any right in the names "The Venus Project" or "Jacque Fresco" or in Fresco's and Roxanne Meadows' designs and writings, which belong to their owners. Details are in [NOTICE](NOTICE).

For the official material, visit [thevenusproject.com](https://www.thevenusproject.com/).
