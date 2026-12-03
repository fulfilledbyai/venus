# Design decisions

This file records what the model takes from Jacque Fresco's published work and what we decided ourselves. Source keys refer to the table in `research/01-circular-city.md`; the short labels are also in `src/ui/content.js`.

## 1. The plan

Fresco and The Venus Project published at least four slightly different belt orders between 1995 and today. We follow the description on the current "Circular City" page because it is the most detailed and the most recent.

| # | Belt | Radius in this model (m) | Source for the belt | Source for the size |
| - | --- | --- | --- | --- |
| 1 | Central dome | 0–130 | Website; *Designing the Future* | Ours |
| 2 | Eight access centers | 130–300 | Website | Ours |
| 3 | Three research rings | 300–425 | Website | Ours |
| 4 | Culture and dining band | 425–505 | Website | Ours |
| 5 | Residential districts | 505–800 | Website | Ours |
| 6 | Apartment towers | 800–900 | Website | Ours |
| 7 | Indoor agriculture | 900–1000 | Website | Ours |
| 8 | Outdoor agriculture | 1000–1250 | Website | Ours |
| 9 | Circular waterway | 1250–1305 | Website | Ours |
| 10 | Recreation belt | 1305–1530 | Website | Ours |
| 11 | Clean energy | 1530–1610 | Website | Ours |

**Scale.** Fresco gave no diameter. The one figure on record is an *Orlando Weekly* journalist (2011) describing his tabletop model as a city "between one and two miles in diameter". We use two miles (3.22 km).

**Sectors.** Eight, as in every source. "We work out 1/8th of the city system and then we reproduce it" (*Paradise or Oblivion*, 2012). The code does the same: each generator loops over eight sectors.

**Where sources disagree, and what we chose.**

- *Energy.* The current site puts it on the outer perimeter with recreation. The 1995, 2002 and 2007 texts put "eight green sectors" of energy between the homes and the farms. We use the perimeter.
- *The eight buildings.* The current site calls them access centers. The 1995 text lists library, science, art, music, research, exhibition, entertainment and conference centers. We give each sector one role and its own shell, and keep one named Access Center.
- *Apartments.* Older texts put them near the centre; the current site and the films put towers outside the houses. We use the towers.

## 2. Buildings

| Element | Taken from the sources | Our decision |
| --- | --- | --- |
| Central dome | Contents (cybernated core, education, health and child care, communications); maglev station below | 164 m shell, eight portals, reflecting pool |
| Research rings | "Three rings of buildings" | Curved bars with a leaning glass front and end pylons, read from photographs of the models |
| Houses | Free-form, seamless, each in a garden, no two alike | Six types; three residents each |
| Towers | Cylindrical core 150 ft wide, three tapered columns 100 ft wide at the base | Heights of about 165 and 195 m; a glass podium |
| Pod towers | Fresco drew slim towers carrying plug-in apartment pods | Placement, one per sector |
| Indoor agriculture | "Enclosed, transparent buildings" | Radial glass vaults 76 m long; pink grow-lights at night |
| Waterway | Irrigation and filtration; planted | 55 m wide |
| Energy | Wind, photovoltaic, heat concentrators, geothermal | Two sectors each; ratings in `docs/MODEL.md` |
| Airport | Central dome holding terminals, maintenance, service centers and hotels; runways “in a radial configuration” for taking off into the wind; emergency stations at the runway edges; passengers arrive by underground conveyor (*Designing the Future*). His model shows an eight-pointed scalloped canopy, a ring taxiway and runways leaving it at a slant | 250 m canopy, eight 1,350 m runways turned 55° from the radial, a site 4.3 km east of the dome, delta-wing aircraft, wind from the east-north-east. A maglev shuttle on a short viaduct stands in for the underground conveyors |
| City in the sea | Platforms up to three-quarters of a mile across; columns 20 ft wide reaching 150 ft down; mariculture | Layout: ring platform, lagoon, glass dome, three farm discs |

Fresco's forms were surfaces of revolution: domes, saucers, lenses and cylinders. Nearly every building here is a lathe profile or an arc sweep for that reason.

## 3. Movement

- **Transveyors** run radially, circumferentially and vertically (Transportation page; *Future by Design*). We model the eight radial lines and three loops. Cabin shape is not specified anywhere, so the capsule cabins are ours.
- **Maglev.** The station beneath the dome is from *Future by Design*. Fresco's detachable passenger compartments are not modelled; our trains slow under the dome.
- **VTOL.** Fresco described a wingless lifting body with three turbines in line. The proportions are ours.
- **Not modelled:** underground freight tunnels. Fresco describes a utility and recycling layer under the roadways, but dedicated freight tunnels come from narration in *Zeitgeist: Moving Forward*, not from him.

## 3a. Walking

The street-level camera is ours; Fresco specified nothing of the kind. Three choices are worth knowing.

- **Speed.** A person walks at about 1.4 m/s, which would take 35 minutes to cross the city. The camera moves at 5.5 m/s, and 22 m/s with Shift.
- **Collisions.** Buildings are approximated by circles and ring segments, which fits shells of revolution. Culture pavilions, greenhouse vaults, transit pylons and the tower buttresses are not solid.
- **People.** About 720 figures stroll the promenades, the apron and the sea deck. They are scenery and are not connected to the 18,500 residents in the model.

## 4. Things we deliberately did not claim

- No population figure. In 1974 Fresco mentioned a city of 15,000 and designs "up to 2 million". Ours comes out at about 18,500 from the housing we placed.
- No quotation we could not trace. Several popular "Fresco quotes" could not be found in a primary source and are not used (list in `research/04-ideas-systems-legal.md`, section A8).
- The phrase "a machine for living" is Le Corbusier's, not Fresco's. His own metaphors were organism, nervous system and university.

## 5. Look

- White ceramic shells, teal glass, a lot of planting, after his physical models.
- Time of day is real: the sun follows the path for 27° N, the latitude of Venus, Florida.
- Lenses mute the city to a cool monochrome so the flow lines carry the picture.
