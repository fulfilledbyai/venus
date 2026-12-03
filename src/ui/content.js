// Every word the visitor reads. Quotations are verbatim from the cited source; anything under
// "in this model" is our own assumption and says so. See research/ for the full source notes.

export const SOURCES = {
  CC: { label: 'The Venus Project, “Circular City” (website)', url: 'https://www.thevenusproject.com/resource-based-economy/environment/circular-city/' },
  DTF: { label: 'Jacque Fresco, Designing the Future (2007)', url: 'https://www.thevenusproject.com/' },
  BTMCB: { label: 'Jacque Fresco, The Best That Money Can’t Buy (2002)', url: 'https://www.thevenusproject.com/' },
  ROC: { label: 'The Venus Project: The Redesign of a Culture (1995)', url: 'https://www.thevenusproject.com/' },
  FBD: { label: 'Future by Design, film (2006)', url: 'https://www.thevenusproject.com/' },
  POO: { label: 'Paradise or Oblivion, film (2012)', url: 'https://www.thevenusproject.com/' },
  TCIO: { label: 'The Choice Is Ours, film (2016)', url: 'https://www.thevenusproject.com/' },
  LK74: { label: 'Jacque Fresco interviewed by Larry King, WTVJ Miami (1974)', url: 'https://www.thevenusproject.com/' },
  CS: { label: 'The Venus Project, “City Systems” (website, 2012)', url: 'https://www.thevenusproject.com/' },
  TR: { label: 'The Venus Project, “Transportation” (website)', url: 'https://www.thevenusproject.com/' },
  FAQ: { label: 'The Venus Project, FAQ (website)', url: 'https://www.thevenusproject.com/faq/' },
  AIMS: { label: 'The Venus Project, “Aims and Proposals”', url: 'https://www.thevenusproject.com/' },
  OW: { label: 'Orlando Weekly, “The view from Venus” (2011)', url: 'https://www.orlandoweekly.com/news/the-view-from-venus-2248863/' },
};

const q = (text, src) => ({ text, src });

/** Entity cards, keyed by feature kind (or id for the eight civic buildings). */
export const ENTITIES = {
  core: {
    title: 'Central Dome', belt: 'Centre',
    lead: 'The hub of the plan. Every district is the same short ride from it.',
    plan: [
      q('The central dome or theme center will house the core of the cybernated system, educational facilities, computerized communications, networking systems, health and child care facilities.', 'CC'),
      q('You can take an elevator down beneath the central dome, which has Maglev trains, etc. that will transport you to the center of any other city or any other region.', 'FBD'),
    ],
    why: 'Fresco put shared services where the travel to reach them is shortest for everyone. A circle has exactly one such place.',
    model: 'A 164 m ribbed shell with eight portals, one per boulevard, ringed by a reflecting pool. The maglev line passes directly beneath it. Size and shape are ours; Fresco gave no dimensions.',
  },
  access: {
    title: 'Access Center', belt: 'Access Centers',
    lead: 'Where goods are borrowed, not bought.',
    plan: [
      q('The eight buildings surrounding the central dome contain the access centers.', 'CC'),
      q('It is not that we need to possess objects. What we really need is to have the use of products when we need them.', 'FAQ'),
    ],
    why: 'Fresco compared distribution to a public library: take a camera, use it, hand it back at any other center. Shared use means far fewer objects need to be made.',
    model: 'One of eight different shells. Fresco’s 1995 text gives the eight domes named roles; we assigned one to each sector.',
  },
  science: { title: 'Science Center', belt: 'Access Centers', lead: 'Laboratories and an observatory, open to anyone curious.',
    plan: [q('The eight domes surrounding the central dome will house the library, science, art, music, research, exhibition, entertainment, and conference centers.', 'ROC')],
    why: 'Fresco wanted every city to work as a university. Putting science at the centre makes it part of daily life instead of a campus apart.', model: 'A main dome with a satellite observatory and a dish. Form is ours.' },
  music: { title: 'Art & Music Center', belt: 'Access Centers', lead: 'An open acoustic shell over an amphitheatre.',
    plan: [q('The eight domes surrounding the central dome will house the library, science, art, music, research, exhibition, entertainment, and conference centers.', 'ROC')],
    why: 'With machines doing repetitive work, Fresco expected people to spend their time on “research and development, the creative arts and crafts, travel and exploration”.', model: 'A half-shell stage with a gallery dome behind it. Form is ours.' },
  conference: { title: 'Conference Center', belt: 'Access Centers', lead: 'A lens-shaped hall raised on a glazed stem.',
    plan: [q('How are decisions arrived at in a cybernated resource-based society? To answer this question, we use the scientific method and have computers get direct feedback from the environment.', 'DTF')],
    why: 'Fresco spoke of decisions being “arrived at” from measured conditions, not made by opinion. This is where the measurements are argued over in public.', model: 'Form is ours.' },
  exhibition: { title: 'Exhibition Center', belt: 'Access Centers', lead: 'A ring gallery around an open court.',
    plan: [q('distribution centers ... similar to expositions', 'FAQ')],
    why: 'New products and ideas are shown and explained here before they reach the access centers.', model: 'Form is ours.' },
  researchdome: { title: 'Research Center', belt: 'Access Centers', lead: 'A domed core with three radiating wings.',
    plan: [q('The eight domes surrounding the central dome will house the library, science, art, music, research, exhibition, entertainment, and conference centers.', 'ROC')],
    why: 'It links the public centre to the three research rings just outside it.', model: 'Form is ours.' },
  library: { title: 'Library', belt: 'Access Centers', lead: 'Tiered terraces under a glass lantern.',
    plan: [q('You can think of this as being similar to the public library of today.', 'FAQ')],
    why: 'The library is Fresco’s own model for how a whole economy could work: free access, shared use, nothing owned.', model: 'Form is ours.' },
  entertainment: { title: 'Entertainment Center', belt: 'Access Centers', lead: 'An open bowl with a floating ring roof.',
    plan: [q('The next band provides the community with centers for cultural activities such as the arts, theater, exhibitions, concerts, exercise facilities and various forms of entertainment.', 'CC')],
    why: 'Recreation sits at the centre and again on the perimeter, so it is close to both work and home.', model: 'Form is ours.' },
  research: {
    title: 'Research Rings', belt: 'Research Rings',
    lead: 'Three concentric rings of laboratories and design studios.',
    plan: [
      q('The three rings of buildings adjacent to the access centers house the research facilities.', 'CC'),
      q('These new cities would serve as universities.', 'BTMCB'),
    ],
    why: 'Research sits between the public centre and the homes: a few minutes from both, so working on the city’s problems is part of living in it.',
    model: 'Curved bars 13 to 21 m high with a leaning glass front and taller pylons at each end, following the arc buildings in Fresco’s models. Planted roofs are our addition.',
  },
  culture: {
    title: 'Culture & Dining Band', belt: 'Culture & Dining Band',
    lead: 'Theatres, exercise domes and dining pavilions.',
    plan: [
      q('The next band provides the community with centers for cultural activities such as the arts, theater, exhibitions, concerts, exercise facilities and various forms of entertainment. There are also dining and other amenities.', 'CC'),
      q('Adjacent to the residential district a wide selection of healthy, organically-grown foods are available on a 24-hour basis.', 'DTF'),
    ],
    why: 'It is the first thing residents reach on the way in from home, so eating together and going out need no travel plan.',
    model: 'Each sector has an open-air theatre on its centre line with four pavilions beside it.',
  },
  homes: {
    title: 'Residential District', belt: 'Residential Districts',
    lead: 'Free-form houses, each in its own garden, around shared lakes.',
    plan: [
      q('The eight residential districts have a variety of free form unique architecture to fulfill the various needs of the occupant. Each home is immersed in lovely gardens isolating one from another with lush landscaping.', 'CC'),
      q('The residential belt features beautiful landscaping, lakes, and winding streams. The homes and apartments are gracefully contoured to blend in with the landscape.', 'DTF'),
    ],
    why: 'Fresco proposed shells of reinforced concrete with a ceramic coating, cast or extruded in hours: fire-, storm- and insect-resistant, and close to maintenance-free. A dome “requires the least amount of material to enclose a given area”. Planting, not fences, gives privacy.',
    model: 'Six house types, placed at random and never aligned. We allow three residents per house.',
  },
  tower: {
    title: 'Apartment Tower', belt: 'Apartment Towers',
    lead: 'A glazed cylinder braced by three tapered columns.',
    plan: [
      q('The skyscrapers will be a convenient place to live housing restaurants, educational facilities, entertainment, hobby areas, along with apartments.', 'CC'),
    ],
    why: 'Fresco’s towers stand on three massive columns so they resist earthquakes and high winds, and they free ground for parks. He gave the core as 150 ft wide and the columns as 100 ft wide at the base.',
    model: 'Core 45.7 m wide, columns 30.5 m at the base, as stated. The heights (about 165 and 195 m) are ours; Fresco published none. Sixteen towers house most of the city’s residents.',
  },
  hydroponics: {
    title: 'Indoor Agriculture', belt: 'Indoor Agriculture',
    lead: 'Glass vaults growing food all year without soil.',
    plan: [
      q('Next are the indoor hydroponic, aeroponic and aquaponic facilities and outdoor agricultural belts which will be used to grow a wide variety of organic plants without the use of pesticides.', 'CC'),
      q('A waterway surrounds the agricultural belt with its enclosed, transparent buildings.', 'DTF'),
    ],
    why: 'Food is grown a short conveyor ride from where it is eaten. Enclosed growing takes weather, pests and most of the water demand out of the equation.',
    model: 'About 250 radial vaults, 76 m long. At night they glow with pink grow-lights; that is our touch.',
  },
  fields: {
    title: 'Outdoor Agriculture', belt: 'Outdoor Agriculture',
    lead: 'Open fields tended by automated gantries.',
    plan: [
      q('In the agricultural belt electronic probes embedded in the soil automatically maintain a constant inventory of the water table, soil conditions, nutrients, etc., and act appropriately without the need for human intervention as conditions change.', 'DTF'),
    ],
    why: 'This is Fresco’s clearest example of cybernation: sensors measure the soil and machines respond. Nobody decides when to water.',
    model: 'Plots follow the circular plan, six strips to a sector. The gantries that sweep each plot are our interpretation of automated farming.',
  },
  canal: {
    title: 'Circular Waterway', belt: 'Circular Waterway',
    lead: 'A planted canal that irrigates the farms and cleans the city’s water.',
    plan: [
      q('A circular waterway for irrigation and filtration surrounds the agricultural belt.', 'CC'),
      q('…a circular waterway surrounding the agricultural belt, which will be supplied with indigenous plants that will remove contaminants and harmful bacteria from the water.', 'ROC'),
    ],
    why: 'One loop does three jobs: reservoir, filter and boating water. Its position outside the farms lets gravity and short pipes do the irrigation.',
    model: '55 m wide, crossed by eight bridges.',
  },
  recreation: {
    title: 'Recreation Belt', belt: 'Recreation Belt',
    lead: 'Parkland for walking, riding, golf and water sports.',
    plan: [
      q('The outermost perimeter is utilized for recreational activities such as biking, golfing, hiking and riding.', 'CC'),
      q('Between cities we let everything go back to nature.', 'LK74'),
    ],
    why: 'The city ends in parkland, not suburbs. Fresco’s cities are compact so the land between them can return to nature.',
    model: 'Groves, trails, greens, courts and ponds. Past the perimeter the landscape is left wild.',
  },
  'energy-wind': {
    title: 'Wind Generators', belt: 'Clean Energy Perimeter', lead: 'Part of the city’s ring of clean power.',
    plan: [q('Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others.', 'CC')],
    why: 'Fresco proposed drawing on many sources at once so that no single one has to carry the city.',
    model: 'Two sectors of nine turbines. We rate each at 1.2 MW.',
  },
  'energy-photovoltaic': {
    title: 'Photovoltaic Field', belt: 'Clean Energy Perimeter', lead: 'Concentric rows of solar panels.',
    plan: [q('Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others.', 'CC')],
    why: 'Fresco also wanted generation built into the city itself, with windows and building skins working as photovoltaic surfaces.',
    model: 'Field arrays here, plus roofs and façades across the city in our energy model.',
  },
  'energy-concentrator': {
    title: 'Heat Concentrator', belt: 'Clean Energy Perimeter', lead: 'Mirrors focus sunlight on a receiver tower.',
    plan: [q('Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others.', 'CC')],
    why: 'Stored heat keeps generating after sunset, which is what lets a solar city run through the evening peak.',
    model: 'Two plants, 6 MW each with eight hours of heat storage. Figures are ours.',
  },
  'energy-geothermal': {
    title: 'Geothermal Station', belt: 'Clean Energy Perimeter', lead: 'Steady power from the heat of the Earth.',
    plan: [q('If we develop and harness only 1% of the geothermal energy available in the crust of the earth, our energy problems would be eliminated.', 'DTF')],
    why: 'Geothermal was the source Fresco returned to most often, because it runs day and night. The figure above is his own claim; The Venus Project’s current energy page is more cautious.',
    model: 'Two stations, 4 MW each, running as baseload. Figures are ours.',
  },
  boulevard: {
    title: 'Radial Boulevard', belt: 'Movement', lead: 'One of eight spokes carrying transveyors from the dome to the perimeter.',
    plan: [
      q('Instead of motor vehicles in the city, all transportation is carried out by circular conveyors that are called transveyors. They move radially, circumferentially and vertically and serve the function of elevators and buses.', 'TR'),
      q('All of the garbage and waste is recycled under the ground underneath these roadways.', 'TCIO'),
    ],
    why: 'With radial and circular lines you can always return to where you started without retracing your route. Fresco called the circular scheme “by far, the most efficient”.',
    model: 'Two walking promenades flank a central transveyor lane. Three elevated loops cross it. No dimensions were published; ours are a 24 m corridor.',
  },
  maglev: {
    title: 'Maglev Portal', belt: 'Movement', lead: 'Where the intercity line dives under the city.',
    plan: [
      q('Transportation within cities will be by transveyors. City-to-city travel will be by monorail. Maglev trains are utilized for long distance travel.', 'POO'),
    ],
    why: 'In Fresco’s design passenger compartments can be lifted off a moving train and replaced, so the train itself never has to stop. He spoke of speeds “up to 2000 miles an hour” in evacuated tubes.',
    model: 'Our trains slow to a crawl under the dome instead of exchanging compartments. The line continues to the city in the sea.',
  },
  seacity: {
    title: 'City in the Sea', belt: 'Beyond the city', lead: 'A floating city for ocean farming, research and living.',
    plan: [
      q('Occupying 70.8% of the earth’s surface, we could easily meet present and future energy needs for millions of years.', 'DTF'),
    ],
    why: 'Fresco designed sea cities to relieve pressure on the land and to farm and study the oceans without harming them. He described platforms up to three-quarters of a mile across, on columns 20 ft in diameter reaching 150 ft down.',
    model: 'A 600 m ring platform around a lagoon and a glass dome, with three mariculture farms. The layout is ours, assembled from the elements he described.',
  },
  airport: {
    title: 'Airport', belt: 'Beyond the city', lead: 'One terminal dome at the centre of eight runways.',
    plan: [
      q('The central dome of this airport contains terminals, maintenance facilities, service centers, and hotels. The runways are arranged in a radial configuration, which allows airplanes to easily take off into the prevailing winds and to avoid dangerous crosswind landings.', 'DTF'),
      q('Emergency stations at the edge of the runways are fully equipped with built-in fire fighting equipment and emergency arresting gear. All runways are equipped with built-in sprinkler systems. Passengers are transported to and from the airport by underground conveyors.', 'DTF'),
    ],
    why: 'It is the circular city’s logic applied to flight. With runways pointing every way, one always faces the wind, and every gate is the same short distance from the centre.',
    model: 'The eight-pointed canopy, the ring taxiway and the slanted runways follow photographs of Fresco’s model. Sizes are ours: a 250 m canopy and 1,350 m runways. Aircraft here take off and land into a wind from the east-north-east. The maglev shuttle to the city is our stand-in for his underground conveyors.',
  },
};

/** Fallback card for a belt when the click lands on open ground. */
export const BELT_TO_ENTITY = {
  core: 'core', civic: 'access', research: 'research', culture: 'culture', residential: 'homes', towers: 'tower',
  hydroponics: 'hydroponics', fields: 'fields', canal: 'canal', recreation: 'recreation', energy: 'energy-photovoltaic',
};

export const LENSES = [
  { id: null, name: 'City', hint: 'The city as built', text: null },
  { id: 'energy', name: 'Energy', hint: 'Perimeter to core',
    text: 'Power is collected on the outer ring from wind, sun and the Earth’s heat, then carried inward along the eight boulevards and shared out on each loop.',
    quote: q('The circular arrangement makes it easier to operate using far less energy than any other system.', 'FBD') },
  { id: 'water', name: 'Water', hint: 'One loop, used twice',
    text: 'The circular waterway irrigates the farms on its inner bank. Used water returns under the boulevards and is filtered by the planting in the canal before it goes round again.',
    quote: q('A circular waterway for irrigation and filtration surrounds the agricultural belt.', 'CC') },
  { id: 'food', name: 'Food', hint: 'Grown inside the city',
    text: 'Crops from the glass vaults and the open fields are gathered at the belt edge and sent in to the dining band and the access centers. Nothing travels more than about a kilometre.',
    quote: q('All of your garbage is compressed and pumped, recycled out to the agricultural belt; there are no garbage trucks, there are no dump fields.', 'LK74') },
  { id: 'movement', name: 'Movement', hint: 'No cars needed',
    text: 'Transveyors run out along every boulevard and round three loops. The maglev line passes under the dome to other cities, and a shuttle runs east to the airport.',
    quote: q('This system facilitates efficient transportation for city residents, eliminating the need for automobiles.', 'DTF') },
  { id: 'cybernation', name: 'Cybernation', hint: 'The city’s nervous system',
    text: 'Sensors in every belt report conditions to the core, which balances production against use. It manages water, soil, energy and air.',
    quote: q('The computers do not, I say it again, do not control people ... all the machines do is control the physical entities that comprise the environment.', 'LK74') },
];

/** The guided tour. view = { t:[x,y,z], dist, az, el }; hour sets the sun; lens optional. */
export const TOUR = [
  { id: 'intro', title: 'A city designed as one system', hour: 16.8, view: { t: [0, 0, 100], dist: 3300, az: -72, el: 21 }, drift: 0.012,
    text: 'Jacque Fresco (1916–2017) spent decades designing a city from first principles, the way an engineer designs an aircraft. This is an interactive model of that plan.',
    quote: q('It would be far easier and would require less energy to build new, efficient cities than to attempt to update and solve the problems of the old ones.', 'CC') },
  { id: 'eighth', title: 'One eighth, repeated', hour: 13.2, view: { t: [0, 0, 0], dist: 3900, az: -90, el: 78 }, drift: 0.02,
    text: 'From above the logic is plain: eight identical sectors, and belts that widen as they move out. Design one wedge well and you have designed the whole city.',
    quote: q('The cities of the future are circular, not because I like circles; it’s because you only have to design one segment of the system and then reproduce it in pie-shaped sectors and that would be the most economical way.', 'TCIO') },
  { id: 'core', title: 'The central dome', hour: 10.5, view: { t: [0, 22, 0], dist: 430, az: -64, el: 15 }, drift: 0.03,
    text: 'Schools, health care, communications and the systems that run the city share one building at the centre. No district is more than a few minutes away.',
    quote: q('The circular scheme, or plan, brings each district closer to the central dome, which contains the medical, food, shopping, everything else that people need.', 'FBD') },
  { id: 'access', title: 'Access, not ownership', hour: 11.5, view: { t: [120, 10, -150], dist: 520, az: 30, el: 22 }, drift: 0.02,
    text: 'Eight buildings ring the dome. They are access centers: you take what you need, use it and bring it back. Around them stand three rings of research buildings.',
    quote: q('Money is just an interference between what one needs and what one is able to get. It is not money that people need, it is access to resources.', 'DTF') },
  { id: 'homes', title: 'Homes in gardens', hour: 17.6, view: { t: [560, 4, -330], dist: 330, az: -25, el: 13 }, drift: 0.02,
    text: 'The houses are seamless shells, quick to produce and almost free of upkeep. No two neighbours match, and planting does the work of fences.',
    quote: q('Each home is immersed in lovely gardens isolating one from another with lush landscaping.', 'CC') },
  { id: 'towers', title: 'Towers on three columns', hour: 18.4, view: { t: [700, 80, 480], dist: 760, az: -150, el: 7 }, drift: 0.015,
    text: 'Most residents live in the ring of apartment towers. Each stands on three tapered columns for stability and holds its own restaurants, schools and workshops.',
    quote: q('The skyscrapers will be a convenient place to live housing restaurants, educational facilities, entertainment, hobby areas, along with apartments.', 'CC') },
  { id: 'food', title: 'Food grown where it is eaten', hour: 9.2, lens: 'food', view: { t: [-650, 0, -800], dist: 900, az: 128, el: 30 }, drift: 0.015,
    text: 'Two belts feed the city: glass vaults for year-round crops, then open fields. Sensors in the soil decide when to water and when to harvest.',
    quote: q('In the agricultural belt electronic probes embedded in the soil automatically maintain a constant inventory of the water table, soil conditions, nutrients, etc.', 'DTF') },
  { id: 'water', title: 'A waterway that cleans itself', hour: 15.4, lens: 'water', view: { t: [-900, 0, 900], dist: 1000, az: -140, el: 26 }, drift: 0.015,
    text: 'One canal circles the farms. It stores water, irrigates the fields, and filters what the city sends back.',
    quote: q('A circular waterway for irrigation and filtration surrounds the agricultural belt.', 'CC') },
  { id: 'energy', title: 'Power from the perimeter', hour: 18.9, lens: 'energy', view: { t: [0, 0, 0], dist: 3000, az: 35, el: 33 }, drift: 0.02,
    text: 'Wind, sunlight and geothermal heat are gathered on the outer ring and flow inward. Our model tracks supply and demand hour by hour; watch the bar at the top.',
    quote: q('Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others.', 'CC') },
  { id: 'movement', title: 'Moving without cars', hour: 20.6, lens: 'movement', view: { t: [200, 0, 250], dist: 1500, az: -110, el: 24 }, drift: 0.02,
    text: 'Transveyors run along every boulevard and round three loops, and a maglev line passes beneath the dome. Wherever you ride, you can return without retracing your route.',
    quote: q('If you start at one end of the city and go through the city you’ll always return to the same place.', 'FBD') },
  { id: 'cyber', title: 'The nervous system', hour: 22.3, lens: 'cybernation', view: { t: [0, 60, 0], dist: 2400, az: -60, el: 28 }, drift: 0.025,
    text: 'Sensors throughout the city report to the core, which keeps production and use in balance. Fresco was firm about its limits: it manages the environment, not the people in it.',
    quote: q('The computers do not, I say it again, do not control people ... all the machines do is control the physical entities that comprise the environment.', 'LK74') },
  { id: 'sea', title: 'Cities in the sea', hour: 7.1, view: { t: [1750, 20, 4550], dist: 1250, az: 62, el: 14 }, drift: 0.02,
    text: 'The maglev runs on to a floating city offshore, built for ocean farming and research. In Fresco’s plan cities are linked into a network and the land between them is left to recover.',
    quote: q('Between cities we let everything go back to nature.', 'LK74') },
  { id: 'airport', title: 'An airport on the same plan', hour: 8.3, view: { t: [4300, 10, -300], dist: 2300, az: 160, el: 27 }, drift: 0.015,
    text: 'East of the city, Fresco’s airport repeats the idea: one dome for everything, and runways fanned around it so that an aircraft can always take off into the wind.',
    quote: q('The runways are arranged in a radial configuration, which allows airplanes to easily take off into the prevailing winds and to avoid dangerous crosswind landings.', 'DTF') },
  { id: 'end', title: 'The future is a design problem', hour: 17.9, view: { t: [0, 0, 0], dist: 4300, az: -118, el: 16 }, drift: 0.02,
    text: 'None of this needs undiscovered science. Fresco’s point was that a city can be designed, tested and improved like any other machine. Now explore it yourself.',
    quote: q('If you want a better world you have to work towards it. If you do nothing, nothing will happen.', 'RM') },
];
SOURCES.RM = { label: 'Roxanne Meadows, open letter, 20 May 2017 (attributed to Jacque Fresco and herself)', url: 'https://www.thevenusproject.com/' };

export const ABOUT = {
  title: 'About this model',
  paragraphs: [
    'This is an interactive study of the circular city designed by Jacque Fresco (1916–2017), the industrial designer and social engineer who founded The Venus Project with Roxanne Meadows. The city is generated in your browser from one plan file: eight sectors, eleven belts, more than 40,000 trees and every building placed by rule.',
    'The order of the belts follows the description on The Venus Project’s website. Fresco published no dimensions, populations or energy figures for the city, so every size and number here is our assumption. The only recorded scale is a journalist’s note that his model represented a city “between one and two miles in diameter”; ours is two miles. Each panel separates what Fresco said from what we assumed.',
    'The live figures in the top bar come from a small open model of the city’s daily energy, water and food. Its constants are documented in the repository and are meant to be challenged.',
  ],
  disclaimer: 'This is an unofficial, non-commercial tribute made by independent volunteers. It is not affiliated with, endorsed by, or produced by The Venus Project or the Jacque Fresco Foundation, and it does not speak for them. The city shown is our own interpretation inspired by the published work of Jacque Fresco and Roxanne Meadows; it is not an official design, plan or statement of The Venus Project. “The Venus Project” is a registered service mark of The Venus Project, Inc. All original designs, drawings, models and writings by Jacque Fresco and Roxanne Meadows remain the property of their respective owners. Quotations are attributed to their sources. For the official material, visit thevenusproject.com.',
};
