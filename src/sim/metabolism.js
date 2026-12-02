// CITY METABOLISM — a small, transparent model of what the city produces and uses over a day.
// Fresco never published per-city figures, so every constant below is OUR assumption, chosen
// from present-day engineering references and kept in one place so it can be argued with.
// See docs/MODEL.md for the reasoning behind each number.
import { belt, SECTORS } from '../city/plan.js';
import { clamp, lerp, smooth } from '../engine/util.js';

export const ASSUMPTIONS = {
  // people
  personsPerHouse: 3.0,
  towerFloorHeight: 3.9,        // m (matches the facade bands)
  towerAptsPerFloor: 12,        // 45.7 m core, ~110 m² per apartment after circulation
  personsPerApartment: 2.3,
  podTowerPersons: 14 * 3,      // 14 pods per tower
  // energy (average electrical kW per person for an all-electric city incl. transit, farms, industry)
  kwPerPerson: 1.45,
  pvEfficiency: 0.22, pvPeakIrradiance: 1000,           // W/m²
  buildingPvArea: 30000,                                  // m² of roofs, canopies and south façades treated as PV
  windRatedMW: 1.2, windTurbines: 18,
  concentratorMW: 6, concentratorStorageH: 8,            // per plant, with thermal storage
  geothermalMW: 4,                                        // per station, baseload
  storageMWh: 140,
  // water
  litresPerPersonDay: 140, recycledFraction: 0.86, irrigationLitresPerM2Day: 2.6, hydroponicSaving: 0.9,
  // food
  kgFoodPerPersonYear: 560,
  hydroYieldKgM2Year: 30,      // leafy / fruiting crops in stacked controlled-environment beds
  fieldYieldKgM2Year: 3.4,     // mixed grains, legumes, roots, orchards
  hydroCoverage: 0.55, fieldCoverage: 0.86,
};

const ringArea = (b) => Math.PI * (b.r1 * b.r1 - b.r0 * b.r0);

export class Metabolism {
  constructor({ houses, towers, towerHeights }) {
    const A = ASSUMPTIONS;
    const towerPeople = towerHeights.reduce((s, h) => s + Math.floor((h * 0.86) / A.towerFloorHeight) * A.towerAptsPerFloor * A.personsPerApartment, 0);
    this.population = Math.round((houses * A.personsPerHouse + towerPeople + SECTORS * A.podTowerPersons) / 100) * 100;
    this.houses = houses; this.towers = towers;
    const e = belt('energy');
    this.pvFieldArea = (ringArea(e) / 8) * 2.6 * 0.42;  // two PV sectors + the arrays beside geothermal, 42 % ground cover
    this.hydroArea = ringArea(belt('hydroponics')) * A.hydroCoverage;
    this.fieldArea = ringArea(belt('fields')) * A.fieldCoverage;
    this.foodNeed = this.population * A.kgFoodPerPersonYear;
    this.foodHydro = this.hydroArea * A.hydroYieldKgM2Year;
    this.foodField = this.fieldArea * A.fieldYieldKgM2Year;
    this.storage = A.storageMWh * 0.6;
    this.thermal = 0.5; // state of the concentrators' heat store, 0..1
    this.windPhase = 0;
    this.state = {};
    this.history = { demand: [], supply: [] };
    this.step(16.5, 0);
  }

  /** Advance the model. hour = local solar time, dtHours = simulated hours since last step. */
  step(hour, dtHours, sunElevationSin = null) {
    const A = ASSUMPTIONS;
    const sunE = sunElevationSin ?? Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
    const sun = clamp(sunE, 0, 1);
    // demand: morning and evening shoulders around a daytime plateau
    const shape = 0.72 + 0.20 * smooth(5, 9, hour) - 0.02 * smooth(12, 15, hour) + 0.16 * smooth(16, 19.5, hour) - 0.34 * smooth(21, 24, hour) + (hour < 5 ? -0.0 : 0);
    const demand = (this.population * A.kwPerPerson * shape) / 1000; // MW
    // supply
    const pv = ((this.pvFieldArea + A.buildingPvArea) * A.pvEfficiency * A.pvPeakIrradiance * Math.pow(sun, 1.15)) / 1e6;
    this.windPhase += dtHours * 0.9;
    const windCf = clamp(0.36 + 0.16 * Math.sin(this.windPhase) + 0.10 * Math.sin(this.windPhase * 2.7 + 1.3) + 0.07 * (1 - sun), 0.05, 0.92);
    const wind = A.windTurbines * A.windRatedMW * windCf;
    const geo = 2 * A.geothermalMW;
    // concentrators charge their heat store by day and run the turbine into the evening
    this.thermal = clamp(this.thermal + dtHours * (sun * 0.19 - 0.075), 0, 1);
    const conc = 2 * A.concentratorMW * clamp(this.thermal * 2.2, 0, 1) * (sun > 0.05 ? 0.95 : 0.8);
    const supply = pv + wind + geo + conc;
    const net = supply - demand;
    this.storage = clamp(this.storage + net * dtHours, 0, A.storageMWh);
    const waterUse = (this.population * A.litresPerPersonDay) / 1000; // m³ per day
    const irrigation = (this.fieldArea * A.irrigationLitresPerM2Day + this.hydroArea * A.irrigationLitresPerM2Day * 3 * (1 - A.hydroponicSaving)) / 1000;
    this.state = {
      hour, population: this.population, demand, supply, net, pv, wind, geo, conc, windCf,
      storage: this.storage, storageFrac: this.storage / A.storageMWh,
      waterUse, waterRecycled: waterUse * A.recycledFraction, irrigation,
      foodSelf: (this.foodHydro + this.foodField) / this.foodNeed, foodHydroShare: this.foodHydro / (this.foodHydro + this.foodField),
      foodTonnesDay: (this.foodHydro + this.foodField) / 365 / 1000,
      hydroHa: this.hydroArea / 1e4, fieldHa: this.fieldArea / 1e4,
    };
    return this.state;
  }
}
