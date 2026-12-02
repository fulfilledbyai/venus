# The metabolism model

The bar at the top of the screen shows people, power, storage, water and food. Those figures come from `src/sim/metabolism.js`, a deliberately small model.

Jacque Fresco published no energy, water or food figures for the circular city. **Every constant below is our assumption.** They sit in one object, `ASSUMPTIONS`, so they are easy to change and easy to argue with.

## People

| Assumption | Value | Reasoning |
| --- | --- | --- |
| Residents per house | 3.0 | Family-sized shells |
| Apartments per tower floor | 12 | 45.7 m core, about 110 m² each after lifts and corridors |
| Storey height | 3.9 m | Matches the façade bands; 86 % of tower height is habitable |
| Residents per apartment | 2.3 | Typical small-household average |

With 366 houses, 16 towers and 8 pod towers the model houses about **18,500 people**. For comparison, Fresco mentioned a city of 15,000 in his 1974 Larry King interview.

## Energy

Demand is 1.45 kW per person on average for an all-electric city, including transit, farms and light industry. It follows a daily curve with morning and evening shoulders.

| Source | Capacity | Behaviour |
| --- | --- | --- |
| Photovoltaic | About 110,000 m² in two perimeter sectors plus 30,000 m² on buildings, 22 % efficient | Follows the sun's elevation |
| Wind | 18 turbines × 1.2 MW | Capacity factor wanders between about 0.2 and 0.6 |
| Heat concentrators | 2 × 6 MW | Charge a heat store by day, generate into the evening |
| Geothermal | 2 × 4 MW | Constant |
| Storage | 140 MWh | Absorbs surplus, covers shortfall |

Over a day supply is about 30 % above demand, but not at every hour. From sunset to sunrise the city runs a deficit for roughly a third of the time: the Power bar turns amber and Storage falls to about 80 % before the sun refills it.

## Water

- 140 litres per person per day.
- 86 % is recovered through the planted waterway. The filtering role is Fresco's; the percentage is ours.
- Fields take 2.6 litres per m² per day. Hydroponic beds use about a tenth of the water of open soil for the same area.

## Food

| Belt | Growing area | Yield | Share of harvest |
| --- | --- | --- | --- |
| Indoor (glass vaults) | 55 % of the belt, about 33 ha | 30 kg/m²/year | About two-thirds |
| Outdoor (fields) | 86 % of the belt, about 152 ha | 3.4 kg/m²/year | About one-third |

Each resident needs 560 kg a year. The city grows about **1.4 times** what it eats.

## What the model leaves out

Seasons, weather, heating and cooling loads, materials and manufacturing, and anything outside the perimeter. It is a sketch to make the flows visible, not an engineering study. The Venus Project did publish engineering figures for a different, smaller design (its Center for Resource Management); those are summarised in `research/04-ideas-systems-legal.md`.
