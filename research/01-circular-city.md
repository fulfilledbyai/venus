# The Venus Project circular city: plan documentation for procedural modelling

Research date: 2026-12-03. Purpose: give a programmer enough verified structure to model Jacque Fresco's circular city procedurally, with every claim tied to a source and tagged by how well it is supported.

## How to read the tags

- **[VERIFIED]** I read the statement in the cited source text (primary text by Fresco / The Venus Project, or a film's subtitles) during this research.
- **[SECONDARY]** I read it, but the source is a journalist or third party describing the design, not Fresco or the organisation.
- **[REPEATED, NOT FOUND]** Commonly stated about the project, but I could not find it in any primary source I read.
- **[INFERENCE]** My own reading, synthesis, or modelling suggestion. Not a sourced fact.

Quotations are exact from the text I read. Film quotations come from YouTube subtitle tracks, so punctuation is the subtitler's.

## Sources used (short keys)

| Key | Source | URL |
|---|---|---|
| CC-2025 | thevenusproject.com "Circular Cities" page (archived 2025-03-18) | https://web.archive.org/web/20250318064813/https://www.thevenusproject.com/resource-based-economy/environment/circular-city/ (live: https://www.thevenusproject.com/resource-based-economy/environment/circular-city/) |
| CS-2012 | thevenusproject.com "City Systems" page (archived 2012-12-25) | https://web.archive.org/web/20121225023510/http://www.thevenusproject.com/en/technology/city-systems |
| FAQ-2012 | thevenusproject.com "Frequently Asked Questions From Over 25 Years" (archived 2012-12-26) | https://web.archive.org/web/20121226225527/http://www.thevenusproject.com/en/the-venus-project/faq |
| WEB-1996 | "Cities that think", a 1996 CD-ROM mirror of the early Venus Project site | https://discmaster.textfiles.com/file/21496/OP4_96.ISO/surfen/esoterik/worldtra/venuscit.htm |
| ROC-1995 | Fresco, *The Venus Project: The Redesign of Culture* (1995), full text | https://archive.org/details/TheVenusProjectTheRedesignOfCulture |
| BTMCB-2002 | Fresco, *The Best That Money Can't Buy* (2002), OCR full text | https://archive.org/details/the-best-that-money-cant-buy |
| DTF-2007 | Fresco & Meadows, *Designing the Future* (2007), PDF | https://www.aiai.ed.ac.uk/~bat/IMG/SEA-CITY/JF/Jacque_Fresco-Designing_the_Future.pdf |
| FBD-2006 | *Future by Design* (Gazecki, 2006), official upload, subtitles | https://www.youtube.com/watch?v=I1IXWnS6vwk |
| POO-2012 | *Paradise or Oblivion* (2012), official upload, subtitles | https://www.youtube.com/watch?v=KphWsnhZ4Ag |
| TCIO-2016 | *The Choice Is Ours* (2016), official upload, subtitles | https://www.youtube.com/watch?v=Yb5ivvcTvRQ |
| ZMF-2011 | *Zeitgeist: Moving Forward* (Peter Joseph, 2011), auto-subtitles | https://www.youtube.com/watch?v=4Z9WVZddH9w |
| TR-2024 | thevenusproject.com "Transportation" page (archived 2024-12-04) | https://web.archive.org/web/20241204121230/https://www.thevenusproject.com/resource-based-economy/technology/transportation/ |
| TES-2024 | thevenusproject.com "Total Enclosure Systems" page (archived 2024-04-20) | https://web.archive.org/web/20240420012818/https://www.thevenusproject.com/resource-based-economy/environment/total-enclosure-systems/ |
| SEA-2024 | thevenusproject.com "Cities in the Sea" page (archived 2024-06-19) | https://web.archive.org/web/20240619233840/https://www.thevenusproject.com/resource-based-economy/environment/cities-in-the-sea/ |
| ENV-2025 | thevenusproject.com "Environment" index page (archived 2025-05-13) | https://web.archive.org/web/20250513072337/https://www.thevenusproject.com/resource-based-economy/environment/ |
| CON-2024 | thevenusproject.com "Construction" page (archived 2024-12-03) | https://web.archive.org/web/20241203220051/https://www.thevenusproject.com/resource-based-economy/technology/construction/ |
| CRM | thevenusproject.com "Center for Resource Management" page (archived 2025-01-15; roadmap "last updated: Jul 16, 2019") | https://web.archive.org/web/20250115121549/https://www.thevenusproject.com/center-for-resource-management/ (live: https://www.thevenusproject.com/center-for-resource-management/) |
| VISIT | thevenusproject.com "Visit" page (archived 2024-12-04) | https://web.archive.org/web/20241204092336/https://www.thevenusproject.com/visit/ |
| TG | The Venus Project official Telegram channel post | https://t.me/s/TheVenusProject/4120 |
| OW-2011 | Orlando Weekly, "The view from Venus" (2011-10-13) | https://www.orlandoweekly.com/news/the-view-from-venus-2248863/ |
| AO | Atlas Obscura, "The Venus Project" (archived 2024) | https://web.archive.org/web/2024/https://www.atlasobscura.com/places/venus-project |
| WP | Wikipedia, "The Venus Project" | https://en.wikipedia.org/wiki/The_Venus_Project |

Note on access: the live thevenusproject.com returned HTTP 502 to direct requests during this research, so site pages were read from web.archive.org snapshots.

---

## 1. The circular city master plan

### 1.1 The key finding: there is no single canonical ring order

Fresco and the organisation published at least four different textual orderings of the belts between 1995 and today, and the physical models (several were built) differ too. The centre (dome, then eight surrounding buildings) and the outer edge (agriculture, waterway, recreation) are stable. What moves is (a) the position of the clean-energy zone and (b) what sits in the rings between the eight buildings and the houses.

### 1.2 Version A: current website (CC-2025). Recommended baseline for modelling

Centre outward, exact list from the page ("A typical circular city is comprised of the following") [VERIFIED, CC-2025]:

1. "The central dome or theme center will house the core of the cybernated system, educational facilities, computerized communications, networking systems, health and child care facilities."
2. "The eight buildings surrounding the central dome contain the access centers."
3. "The three rings of buildings adjacent to the access centers house the research facilities."
4. "The next band provides the community with centers for cultural activities such as the arts, theater, exhibitions, concerts, exercise facilities and various forms of entertainment. There are also dining and other amenities."
5. "The eight residential districts have a variety of free form unique architecture to fulfill the various needs of the occupant. Each home is immersed in lovely gardens isolating one from another with lush landscaping."
6. "The skyscrapers will be a convenient place to live housing restaurants, educational facilities, entertainment, hobby areas, along with apartments."
7. "Next are the indoor hydroponic, aeroponic and aquaponic facilities and outdoor agricultural belts which will be used to grow a wide variety of organic plants without the use of pesticides."
8. "A circular waterway for irrigation and filtration surrounds the agricultural belt."
9. "The outermost perimeter is utilized for recreational activities such as biking, golfing, hiking and riding. Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others."

Sector statement from the same page [VERIFIED, CC-2025]: "The city is divided into radial sectors and circular belts." and "Only one part of the city is designed and replicated eight times to form the entire city using far fewer resources than conventional methods."

Notes:
- This is the only version that says "aquaponic", names the "three rings" of research buildings, and places the apartment skyscrapers explicitly outside the houses.
- Energy is on the outermost perimeter in this version only (shared with recreation).
- The page does not say whether indoor agriculture is inside or outside the outdoor agriculture. "indoor ... facilities and outdoor agricultural belts", in that order, suggests indoor first. Fresco's spoken order in POO-2012 confirms it: "As we move outward we come to the indoor agriculture or hydroponic farms. Then there is also outdoor agriculture." [VERIFIED, POO-2012]

### 1.3 Version B: 1995 book and 1996 website (ROC-1995, WEB-1996)

Described from the outside in. Reordered centre outward [VERIFIED, ROC-1995 and WEB-1996, near-identical wording]:

1. Central dome or "theme center": "will house the core of the cybernated system, educational facilities, shopping centers, computerized communications networking systems, health-care, and child-care facilities."
2. Eight domes: "The eight domes surrounding the central dome will house the library, science, art, music, research, exhibition, entertainment, and conference centers." Also "access centers" (their position is not given in this version).
3. "Next will be the apartments, design centers, and research labs."
4. Dining areas: "Adjacent to the residential district will be the dining areas where one can find a wide selection of food".
5. Residential belt: "beautifully landscaped featuring lakes and winding streams, and homes will be biomorphous with graceful contours".
6. Energy: "There will be eight sectors to provide and store clean, renewable energy through the use of wind generators, heat concentrating systems, and photovoltaics." (listed between the agricultural belt and the residential belt).
7. Agricultural belt "with its transparent, enclosed buildings".
8. Waterway: "a circular waterway surrounding the agricultural belt, which will be supplied with indigenous plants that will remove contaminants and harmful bacteria from the water." (ROC-1995 prints "circulating waterway".)
9. Outer perimeter: "recreational facilities such as golfing, bike paths, and riding or hiking trails."

This is the only version that lists eight functions for the eight domes (library is the eighth).

### 1.4 Version C: 2002 and 2007 books (BTMCB-2002, DTF-2007)

Same structure as Version B with small changes [VERIFIED, DTF-2007 p.35; BTMCB-2002 "CIRCULAR CITY" captions]:

- Outer perimeter adds water sports: "The outer perimeter is part of the recreational area with golf courses, hiking and biking trails, and opportunities for water sports."
- "A waterway surrounds the agricultural belt with its enclosed, transparent buildings."
- Energy: "Continuing into the city center, eight green sectors provide clean, renewable sources of energy using wind, thermal, and solar energy devices."
- "The residential belt features beautiful landscaping, lakes, and winding streams. The homes and apartments are gracefully contoured to blend in with the landscape."
- "Adjacent to the residential district a wide selection of healthy, organically-grown foods are available on a 24-hour basis. Next are the apartments and design centers, which surround the central dome."
- "Eight domes house the science, art, music, research, exhibition, entertainment, and conference centers". Only seven functions are named for eight domes (the library was dropped from the list).
- Central dome: "houses the cybernated system, educational facilities, health center, and facilities for shopping, communications, networking, and childcare. In addition, it serves as the core for most transportation services".

### 1.5 Version D: 2012 website (CS-2012)

Centre outward as listed on the page [VERIFIED, CS-2012]:

1. Central dome: "core of the cybernated system, educational facilities, access center, computerized communications, networking systems, health and child care facilities."
2. "The buildings surrounding the central dome provide the community with centers for cultural activities such as the arts, theater, exhibitions, concerts, access centers, and various forms of entertainment."
3. "Next is the design and development complex for this research and planning city. The design centers are beautifully landscaped in natural surroundings."
4. "The eight residential districts ..."
5. "Areas are set aside for renewable clean sources of energy such as wind generators, solar, heat concentrating systems, geothermal, photovoltaic and others."
6. "Next are the indoor hydroponic facilities and outdoor agricultural belts ..."
7. "The outermost perimeter is utilized for recreational activities such as biking, golfing, hiking and riding, etc."

No waterway and no skyscrapers are listed in this version.

### 1.6 Version E: Fresco walking a model on camera

*Paradise or Oblivion* [VERIFIED, POO-2012], Fresco speaking: "Surrounding the central dome, you have the research centers ... As we move away from the research centers we come to the recreational area which has tennis courts and all of the games that people require. As we move away from that we come to the residential district. There are streams, waterfalls, lakes throughout the area." Then: "As we move to the next sector, we come to apartments." Then: "As we move outward we come to the indoor agriculture or hydroponic farms. Then there is also outdoor agriculture."

*Future by Design* [VERIFIED, FBD-2006], Fresco: "As we move beyond the third sector we come to tennis courts, parks. Beyond that is the residential district, which consists of lakes, waterfalls, all kinds of beautiful plants throughout the area. Each house is concealed by plants so you can't see another building. Some people prefer as in the next sector, to live in apartment houses."

*The Choice Is Ours* [VERIFIED, TCIO-2016] names, while pointing at the model: residential district, skyscrapers, "Recreational Belt" ("art centers, music centers, recreational areas"), "bicycle paths ... tennis courts, and these are golf courses", "access buildings", "Research Centers".

Fresco also gives a construction order that doubles as a radial order [VERIFIED, FBD-2006]: "starting with the central portion of the city and working its way out to the different radial sectors, and then out to the final housing sectors, and then to the agricultural belt, and then to the recreation areas."

### 1.7 Where the sources disagree (summary table)

| Element | A: CC-2025 | B/C: 1995-2007 books | D: CS-2012 | E: films |
|---|---|---|---|---|
| Eight buildings round the dome | access centers | library, science, art, music, research, exhibition, entertainment, conference | culture + access centers (count not stated) | "access domes" / "access buildings" |
| Research / design | three rings of buildings | "apartments, design centers, and research labs" | "design and development complex" | research centers directly round the dome |
| Culture, sport, dining band | between research and houses | dining only, next to houses | folded into ring 2 | tennis courts, parks, games between research and houses |
| Apartments / skyscrapers | outside the houses | inside the houses (with design centers) | not listed | outside the houses |
| Energy | outermost perimeter, with recreation | eight sectors between residential and agricultural belts | between residential and agriculture | rooftops, wind generators; no belt named |
| Waterway | surrounds the agricultural belt | surrounds the agricultural belt | not listed | not mentioned |
| Shopping in central dome | no | yes | no ("access center" instead) | "medical, food, shopping" (FBD-2006) |

### 1.8 Number of radial sectors

Eight. [VERIFIED] in every source: "replicated eight times" (CC-2025); "eight residential districts" (CC-2025, CS-2012); "eight sectors" for energy (ROC-1995); "we only design one eight of the circular city and reproduce it" (FAQ-2012, sic); "we work out 1/8th of the city system and then we reproduce it" (POO-2012); "The five rings and eight slices" (CRM).

### 1.9 Dimensions and population

Fresco's published texts give no diameter, no ring widths, no building heights and no population for the land-based circular city. I searched all the books and pages above for "diameter", "miles", "population" and found nothing for the city itself. What exists:

- **Diameter, "between one and two miles"** [SECONDARY, OW-2011]. This is a journalist describing the model on Fresco's coffee table: "the 'transitional city' of his living room coffee table: between one and two miles in diameter, the city features at its core a massive dome that houses educational facilities and the provision of health care." It is the only diameter figure I found. One to two miles is roughly 1.6 to 3.2 km.
- **Size varies** [VERIFIED, BTMCB-2002]: "The size of the cities would vary depending on their geographic location and use."
- **Growth is capped, then green space** [VERIFIED, FBD-2006]: "When the city hits a certain number of people, we stop the development and let everything go back to nature between this and the next city." No number is given.
- **Population of a city: not stated anywhere I read.** A reader asked exactly this in the comments of a Venus Project page in 2017 and got no answer in the page text I read (https://www.thevenusproject.com/ulyces-futuristic-city-project-perhaps-key-world-without-money/).
- **Global city count** [VERIFIED, CRM]: "we estimate that somewhere between 15,000 and 30,000 cities will be sufficient to house all people on the planet", explicitly "As a thought experiment", and "The cities will likely vary in size". [INFERENCE] Dividing roughly 8 billion people by that range implies about 270,000 to 530,000 people per city on average. The organisation does not state that figure, and it is hard to reconcile with a 1 to 2 mile diameter, so treat it as an upper bound of loose arithmetic, not a design number.
- **Skyscraper tower width** [VERIFIED, TES-2024 and CS-2012]: "three massive, elongated, tapered columns. These support structures surround the cylindrical central tower, which is 150 feet wide." DTF-2007 p.37 instead says the three columns "are 100 feet wide at the base". The two numbers may describe different parts (tower vs. columns) or different designs.
- **Dining** is "available on a 24-hour basis" [VERIFIED, DTF-2007].
- **Figures such as "one mile across", specific populations (for example 50,000 or 100,000), or ring widths** that circulate in fan material: [REPEATED, NOT FOUND]. I found no primary source for any of them.

### 1.10 Suggested model parameters [INFERENCE throughout]

None of the following numbers come from Fresco. They are a proportional scheme that respects the verified order (Version A) and the one secondary diameter.

- Overall diameter: parameterise, default 2,400 m (mid-point of the 1 to 2 mile range).
- Sector count: 8, each 45 degrees; build one wedge and instance it eight times, which is literally Fresco's stated method.
- Suggested radial bands as a fraction of outer radius R: central dome 0 to 0.06; plaza and eight access domes 0.06 to 0.14; three research rings 0.14 to 0.26; culture, sport and dining band 0.26 to 0.34; residential belt with lakes and streams 0.34 to 0.56; apartment towers 0.56 to 0.62; indoor agriculture (transparent buildings) 0.62 to 0.72; outdoor agriculture 0.72 to 0.84; waterway 0.84 to 0.87; recreation and energy perimeter 0.87 to 1.0.
- Make the energy placement a toggle: "perimeter" (Version A) or "eight green sectors between residential and agriculture" (Versions B, C, D).
- Make the eight inner buildings a toggle for labels: "access centers" (A) or the eight named cultural/science centers (B).
- The published models and renders show the eight radial arms as raised linear structures running from the central dome outward, with houses scattered irregularly between them. I did not verify that from text, only from general familiarity with the imagery, so check it against reference images before modelling.

---

## 2. The central dome

What it contains, by source:

- Core of the cybernated system; educational facilities; computerized communications and networking systems; health and child care [VERIFIED, CC-2025].
- Shopping (older texts only): "facilities for shopping, communications, networking, and childcare" [VERIFIED, DTF-2007, BTMCB-2002]; "shopping centers" [VERIFIED, ROC-1995].
- An access center inside the dome [VERIFIED, CS-2012].
- Transport hub: "it serves as the core for most transportation services, which take the form of horizontal, vertical, radial, and circular conveyors that safely move passengers anywhere within the city." [VERIFIED, DTF-2007]
- Intercity station underneath: "you can take an elevator down beneath the central dome, which has Maglev trains, etc. that will transport you to the center of any other city or any other region." [VERIFIED, FBD-2006]
- Care services, Fresco: "In the central dome you have childcare schools, dental care, medical care." [VERIFIED, POO-2012]
- 1974 description (Larry King interview excerpted in FBD-2006): "The center of the city the nucleus, will house an electronic computer which only controls water purification, the atmospheric conditions that is, it controls air contamination systems, they maintain safety, they oversee the environment, maintain ecological balance between animal life and plant life. The center of the city is a university. A university that covers all subjects related to man." [VERIFIED, FBD-2006]

What the cybernated system does:

- "Cybernation is the linking of computers with automated systems. Eventually the central cybernated systems will coordinate all of the machinery and equipment that serve the entire city, the nation and ultimately the world. One can think of this as an electronic autonomic nervous system extending into all areas of the social complex." [VERIFIED, CS-2012]
- Agriculture and housing examples: "in the agricultural belt the computers could automatically monitor and maintain the water table, soil chemistry, and coordinate the planting and harvesting of crops. In the residential sector, the system could maintain environmental cleanliness and the recycling of waste materials." [VERIFIED, CS-2012]
- Sensors and redundancy: "all of the processes and services could be equipped with electronic environmental feedback sensors. These sensors could be coordinated with redundant, back-up systems that could operate in the event of failure or breakdown of the city's primary systems." [VERIFIED, CS-2012]
- Resource balancing: environmental sensors "would coordinate a balance between production and distribution and operate a balanced-load economy. Decisions are made on the basis of feedback from the environment." [VERIFIED, BTMCB-2002]
- Not surveillance: "This new technology will not dictate or monitor individual's lives, as in The Venus Project this would be considered socially offensive and counterproductive." [VERIFIED, CS-2012]
- Who programs it: "We are often asked, 'Who will direct and program this cybernated city system?' No-one will." [VERIFIED, BTMCB-2002]

A separate building type, the "Cybernated Complex", is a global resource-management centre, not the city dome: it projects "a 3-D 'virtual' image of the earth in real time" and tracks "worldwide weather conditions, ocean currents, resource inventories, population, agricultural conditions, and fish and animal migration patterns." [VERIFIED, DTF-2007 p.36]. [INFERENCE] The two are often merged in fan descriptions; the globe hologram belongs to the complex, not necessarily to every city dome.

---

## 3. Circulation

- **Transveyors, three axes** [VERIFIED, TR-2024]: "Instead of motor vehicles in the city, all transportation is carried out by circular conveyors that are called transveyors. They move radially, circumferentially and vertically and serve the function of elevators and buses. A circular route around the outer perimeters would connect transveyor systems to radial and vertical extensions, making it possible to travel to any part of the city quickly." Fresco says the same in FBD-2006: "They move radially, circumferentially and vertically. They serve the function of elevators, buses, conveyors."
- **Hub at the centre** [VERIFIED, DTF-2007]: the central dome "serves as the core for most transportation services".
- **Up buildings and into homes** [VERIFIED, DTF-2007 p.34]: "various types of escalators, elevators, conveyors, and transveyors can be designed to move in all directions throughout, even up the sides of buildings. They can be interconnected with other transport systems and extend into homes as well." The journalist's version: "once at a halt, specific cars would separate from the main body of the 'transveyor' and scale the sides of buildings." [SECONDARY, OW-2011]
- **Mag-lev transveyors** [VERIFIED, FAQ-2012]: "In the new cybernated cities, mag-lev transveyors will move horizontally, vertically, and circumferentially within and without."
- **No private cars needed** [VERIFIED, DTF-2007]: "This system facilitates efficient transportation for city residents, eliminating the need for automobiles." Cars still exist for long range (DTF-2007 p.41: "Streamlined cars would provide high-speed, energy efficient, and safe long-range transportation").
- **City to city**: "City-to-city transportation is provided by monorail and electrically operated vehicles." [VERIFIED, DTF-2007]; "Transportation within cities will be by transveyors. City-to-city travel will be by monorail. Maglev trains are utilized for long distance travel." [VERIFIED, POO-2012 narrator]. Maglev passenger compartments detach while the train keeps moving [VERIFIED, TR-2024, DTF-2007]. Station under the central dome [VERIFIED, FBD-2006, quoted in section 2].
- **Underground layer**, Fresco on build sequence: "sequence one will be the underground: the heating system, the electric generators, the piping systems, the recycling systems. After that, the next layer, which would serve as the first layer that contains the architecture the foundations for all the buildings." [VERIFIED, FBD-2006]
- **Waste and heat under the roadways**, Fresco: "All of the garbage and waste is recycled under the ground underneath these roadways. All of the roadways contain piping running up and back, and we use all of that hot water to operate the air conditioning, and the needs of the city." [VERIFIED, TCIO-2016]
- **Serviceable road edges** [VERIFIED, ROC-1995]: "Along the edges of the roadways will be removable sections or gratings to permit new installations and up-grades without damaging the roads each time a new installation is made." Roadways, walkways and bicycle paths also "collect and store radiant energy from the sun".
- **Goods delivery** [VERIFIED, BTMCB-2002]: "an order can be placed and the item automatically delivered directly to your residence. Raw materials for the manufacture of products can be transported directly to manufacturing facilities by automated transportation 'sequences' such as boats, monorails, mag-lev trains, pipelines, and pneumatic tubes."
- **Dedicated underground freight tunnels and pneumatic delivery tubes inside the city**: the explicit description ("water good waste and energy transport channels ... no more mailman or garbage men ... automated pneumatic tubes") is Peter Joseph's narration in ZMF-2011, not Fresco [VERIFIED as ZMF-2011 narration; REPEATED, NOT FOUND in Fresco's own city texts]. Fresco's own statements support an underground utility and recycling layer (above) but I did not find him describing freight tunnels as such. The "industrial belt" also comes only from ZMF-2011.
- **Return-path argument** [VERIFIED, CC-2025]: "People traveling within the city could easily return to the same place from where they started without having to take the same route back like in most linear cities."

[INFERENCE] For the model: eight radial transveyor lines along the sector boundaries or arm axes, at least one circumferential loop on the outer perimeter (verified) plus optional inner loops at belt boundaries, vertical runs on towers, and a sub-level maglev station under the dome with a radial tunnel or elevated monorail leaving the city.

---

## 4. Why circular: Fresco's stated reasons

1. **Design one wedge, copy it.** "The cities of the future are circular, not because I like circles; it's because you only have to design one segment of the system and then reproduce it in pie-shaped sectors and that would be the most economical way." [VERIFIED, TCIO-2016]. Also: "In the production and design of the cities we work out 1/8th of the city system and then we reproduce it instead of having architects design each building and each structure which is a tremendous waste of energy and talent." [VERIFIED, POO-2012]
2. **Shortest access to the centre and least energy.** "The circular scheme, or plan, brings each district closer to the central dome, which contains the medical, food, shopping, everything else that people need. The circular arrangement makes it easier to operate using far less energy than any other system. If you start at one end of the city and go through the city you'll always return to the same place. Whereas in a linear city, if you go to one end, you have to backtrack to get to the same point. The circular scheme is, by far, the most efficient." [VERIFIED, FBD-2006]
3. **Systems approach, prefabrication, low maintenance.** "The circular arrangement employs a systems approach, efficiently applying resources and energy conservation, ease of fabrication and relative freedom from maintenance." [VERIFIED, FAQ-2012; near-identical in BTMCB-2002]
4. **Self-contained, against sprawl.** "When you build 'Suburbia', it's spread out. Then you have to travel one way to the dentist, the other way for shopping, another way to the doctor... This system is self-contained." [VERIFIED, TCIO-2016]
5. **Function, not style.** "The circular configuration of the cities proposed by The Venus Project are not just stylized architectural conceptualization, but the results of years of research into an environment that best serves the needs of the occupants efficiently and economically." [VERIFIED, BTMCB-2002]
6. **Not uniformity.** "This would not create cookie-cutter cities. The notion that intelligent overall planning implies mass uniformity is absurd." [VERIFIED, FAQ-2012]
7. **City as organism and university.** "What we have to do is design a city as a living system as an organism, as a university: that all the cities of the future will be university cities that grow, that continue to exchange ideas." [VERIFIED, POO-2012]. "This would permit the city to function as an evolving integrated organism rather than as a static structure." [VERIFIED, FAQ-2012]. "These new cities would serve as universities." [VERIFIED, BTMCB-2002]
8. **Build new, do not retrofit.** "It would be far easier and would require less energy to build new, efficient cities than to attempt to update and solve the problems of the old ones." [VERIFIED, CC-2025, ROC-1995]
9. **Flat land.** "In most areas where the land is flat the optimal solution would be circular cities." [VERIFIED, ENV-2025]

On the phrase "a machine for living": [REPEATED, NOT FOUND]. I did not find Fresco using it. The nearest thing is Peter Joseph's line "the city is in fact one big Automated machine" [VERIFIED, ZMF-2011 narration]. The phrase itself is Le Corbusier's about houses. Fresco's own metaphors are organism, "biome" (FAQ-2012: "When we see a city as a biome that grows and adapts"), nervous system, and university.

Dome reasoning (for individual buildings) [VERIFIED, VISIT]: "The dome requires the least amount of material to enclose a given area. It offers ease of fabrication and prefabrication. It is the shape of maximum strength and stability."

---

## 5. Other city types

**General statement** [VERIFIED, DTF-2007, BTMCB-2002]: "Some cities can be circular while others may be linear, underground, or constructed as floating cities in the sea". The website maps type to terrain: circular for flat land, total enclosure for hostile environments, sea cities as marine laboratories [VERIFIED, ENV-2025].

**Total enclosure systems** [VERIFIED, DTF-2007]: "Many cities are designed as total enclosure systems, much like a cruise ship outfitted for a six-month cruise. They contain residences, theaters, parks, recreation, entertainment centers, health care, and educational facilities". Website: "Total enclosure systems, above ground and subterranean, provide a high standard of living and enable their inhabitants to investigate regions, generally unsuitable for human activity" in "polar and equatorial regions" [VERIFIED, TES-2024].

**University city** [VERIFIED, DTF-2007 p.37]: "This University of Architecture and Environmental Studies, or 'World University,' is a testing ground for each phase of architectural development ... People live in these experimental cities and provide feedback on the livability and serviceability of the various structures." Buildings "are designed 'from the inside out.'" The current site applies the same idea to every circular city: "The circular cities would act as universities for global resource management and environmental studies" [VERIFIED, CC-2025].

**Skyscraper cities** [VERIFIED, TES-2024]: "constructed of reinforced and pre-stressed concrete, steel and glass ... stabilized against earthquakes and high winds by three massive, elongated, tapered columns. These support structures surround the cylindrical central tower, which is 150 feet wide." "Each one of these towers will be a total enclosure system containing an access center, as well as child care, educational, health, and recreational facilities." DTF-2007 says "carbon fiber-reinforced and pre-stressed concrete" and columns "100 feet wide at the base". Note the sources say three tapered "columns" in a "tripod-like structure"; the word "fins" does not appear in what I read [REPEATED, NOT FOUND as wording]. A second tower type, "Circular towers radially arranged ... around a central core that houses elevators and all other household utilities", is cable-suspended and meant for earthquake regions [VERIFIED, DTF-2007 p.50].

**Subterranean and polar cities** [VERIFIED, CS-2012]: "For inhospitable regions of the planet, such as polar and desert areas, underground cities would provide entirely comfortable homes for many. Numerous elevators will readily allow residents to enjoy skiing and other recreational activities on the surface. The primary source of power for these cities, where feasible, would be geothermal energy." BTMCB-2002 adds that they "could be total-enclosure dome systems" with "lush gardens and waterfalls".

**Linear cities**: named as a type only. I found no description of their layout [VERIFIED that it is only named; details NOT FOUND].

**Cities in the sea.** The current site has three headings: "Offshore Living" (offshore apartment towers to relieve "Hong Kong, Tokyo, Los Angeles, and New York"), "Mariculture & Fish Farming" (floating farms that "permit the free flow of water throughout the system"), and "Automated Water Systems" (canal and flood-control network) [VERIFIED, SEA-2024]. Functions listed: oceanographic universities, sea farms, mining, environmental monitoring and clean-up [VERIFIED, SEA-2024]. Structural variants [VERIFIED, DTF-2007 p.60]:
- Circular, multi-storey: "One of the most efficient designs would be a circular configuration, multi-storied, and fabricated of steel, using glass of superior strength and pre-stressed concrete reinforced with carbon fibers."
- Floating or on pilings: "Some would be floating while others would be built on pilings with flotation barriers".
- Free-floating, column-stabilised: "ballasted by columns about 20 feet in diameter that penetrate 150 feet below the surface", with disks "that extend out about six feet, spaced approximately ten feet apart", plus a breakwater belt.
- Seabed-anchored dome-shaped mining bases, built in dry dock, towed, submerged.
- Size: "could be as large as three-quarters of a mile in diameter with flexible interconnections" [VERIFIED, BTMCB-2002]. Population "could vary from several hundred to many thousand" [VERIFIED, DTF-2007].
- One design has "a cylindrical concrete conduit" that "extends 150 feet above the ocean surface", ringed by "a floating dock system, which rises and falls with the tides" [VERIFIED, DTF-2007 p.63].
- 1974 statement: "We might build circular cities in the sea, where the water is about 30-35 feet deep." [VERIFIED, FBD-2006]
- The tidy three-way taxonomy "mariculture, floating, pillar" is a reasonable summary but is not Fresco's own list [INFERENCE].

**Airport** (same radial logic) [VERIFIED, DTF-2007]: "The central dome of this airport contains terminals, maintenance facilities, service centers, and hotels. The runways are arranged in a radial configuration".

**First city, test city** [VERIFIED, DTF-2007]: "the first city will test the validity of design parameters and make necessary changes as needed." FAQ-2012: "The first experimental city or planning center will conduct a global survey of arable land, production facilities, transportation, technical personnel, population". Meadows in TCIO-2016: "The first city would be a huge research center making automated systems for the next city." BTMCB-2002: "A circular city would be a transitional phase and could evolve from a semi-cooperative money-oriented society to a resource-based economy. This could be the prototype for a series of cities".

**Center for Resource Management (current plan)** [all VERIFIED, CRM]:
- "This facility will act as a stepping stone towards the development of our proposed network of cities."
- "The Center for Resource Management utilizes a circular arrangement, with all its components arranged in five rings." "The five rings and eight slices allow for efficiency, replicability and modularity."
- Rings, from the page's diagram captions: "1. The first ring includes the visitor area – Exhibition of the Future and Education Center"; "2. The second ring includes 7 domes: Access center, Media studios, Restaurant..."; "3. The third ring includes the living premises, R&D facilities, office spaces and hotel"; "4 & 5. Ring four includes the energy belt, and ring five the agricultural belt."
- Staging: "we plan to build the whole complex in stages, starting with 1/8th of the circle".
- Energy: peak demand estimate "18.4 MVA (estimate includes a high safety margin)", from an energy belt "planned to consist of solar panels and batteries"; "GeoExchange district energy system" for heating and cooling.
- Agriculture uses "the Polydome concept as developed by Except Integrated Sustainability".
- Scaling by splitting: "When the Center for Resource Management reaches the maximum population it was designed to support, half of its residents will transfer and initiate a first city". "after 15 divisions, there can be 16,000 cities."
- Status on the page: conceptual site plan "Done"; buildings and infrastructure "In Progress"; land estimate and fundraising for the 1/8th still listed as to-do. Roadmap dated "Jul 16, 2019". No land area, population or cost for the CRM is given in the page text. [INFERENCE] The CRM order (energy inside agriculture, no outer recreation ring) matches Versions B to D, not Version A.

---

## 6. The real research center in Venus, Florida

- **Location and start**: Venus, an unincorporated community in Highlands County, Florida; land bought in 1980 [VERIFIED, CRM, WP]. Address used by the organisation: 21 Valley Lane, Venus, FL 33960 [VERIFIED, VISIT].
- **Acreage, sources disagree**: "In 1980, Jacque Fresco and Roxanne Meadows purchased 10 acres of land in Venus, FL that later expanded to 21.5 acres." [VERIFIED, TG]. "in 1980 the founders purchased 21 acres" [VERIFIED, CRM]; "21 acres (8.5 ha)" [WP]. "22-acre research center" [VERIFIED, FAQ-2012]. "25-acre research and development center" [VERIFIED, ROC-1995]. So 21.5 acres is the organisation's most specific recent figure.
- **Buildings**: "constructing 3 residences and 7 additional structures comprising two shops, an editing suite, a lab (which now houses Fresco's archives), a supply shed, and 2 domes that eventually housed hundreds of scale models." [VERIFIED, TG]. "A 21-acre Center comprised of 10 buildings ... Its estimated cost is USD 1,250,000. This was paid for entirely by the founders" [VERIFIED, CRM].
- **Dates**: "Constructed between 1980 and 2006, the site features 10 curvilinear and domed buildings of neo-modernistic design. The all-white buildings still retain much of their original interiors ... Bubble windows and skylights bulge from their exterior." [SECONDARY, AO]. I did not find per-building construction dates.
- **Materials**: "The domes use reinforced concrete" [VERIFIED, VISIT]. One model dome is described in a CRM image caption as "A fiberglass and aluminum dome, housing hundreds of models of the future" [VERIFIED, CRM]. Another caption: "A bridge spanning 40 feet over one of the ponds" [VERIFIED, CRM].
- **Who built them**: Meadows did "a large part of the construction of the 10 buildings" [VERIFIED, TG]; "they were constructing the domes themselves" [SECONDARY, OW-2011].
- **Breakdown into "four domes and three barrel-vault structures"**: reported to me by an automated summary of OW-2011, but I could not find that wording in the article text I downloaded, so treat it as unverified [NOT VERIFIED].
- **Contents and use**: "Over 400 scale models, 5,500 design sketches" [VERIFIED, CRM]. Seminars and guided tours "every other Saturday" [VERIFIED, VISIT]. The site is landscaped with ponds and lakes; "no trees in a row" [VERIFIED, CRM].
- **Organisation**: founding date is given as 1985 in Wikipedia's infobox and 1980 in its history section [WP]; "In May 2018, it became a public 501(c)(3) not-for-profit organization." [VERIFIED, CRM]. Fresco died in 2017 (general knowledge, not checked here).

---

## 7. Open questions and cautions for the build

1. No primary dimension exists for the land city. Any scale in the visualisation is an interpretation; say so in the tribute's credits. The only anchor is the journalist's "between one and two miles in diameter".
2. No primary population figure exists for a city.
3. Ring order is version-dependent. Version A (current official page) is the safest default; the energy belt position is the main fork.
4. The "eight domes" have two different stated contents (access centers vs. named cultural and science centers), and the 2002/2007 list names only seven functions.
5. Underground freight tunnels and an "industrial belt" come from *Zeitgeist: Moving Forward* narration, not from Fresco. Fresco does describe an underground utility and recycling layer and a maglev station under the dome.
6. Visual details (arm geometry, number of towers per sector, dome proportions) were not established from text here and need image reference work: the official renders on the CC-2025 page and the model footage in TCIO-2016 and POO-2012 are the best references.
7. The texts and imagery are copyrighted by The Venus Project / Resource Based Economy, Inc.; quotations here are short excerpts for research.
