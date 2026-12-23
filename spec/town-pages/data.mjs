// Towns, services and photos the town pages are built from.
// `near` is the link list on each page: real neighbours, nearest first.
export const TOWNS = {
  "los-angeles": { name: "Los Angeles", near: ["hollywood", "west-hollywood", "beverly-hills", "santa-monica"] },
  "santa-monica": { name: "Santa Monica", near: ["venice", "brentwood", "malibu", "beverly-hills"] },
  "beverly-hills": { name: "Beverly Hills", near: ["west-hollywood", "hollywood", "brentwood", "studio-city"] },
  malibu: { name: "Malibu", near: ["santa-monica", "calabasas", "venice", "woodland-hills"] },
  venice: { name: "Venice", near: ["santa-monica", "brentwood", "malibu", "los-angeles"] },
  hollywood: { name: "Hollywood", near: ["west-hollywood", "studio-city", "beverly-hills", "los-angeles"] },
  "west-hollywood": { name: "West Hollywood", near: ["beverly-hills", "hollywood", "studio-city", "los-angeles"] },
  "studio-city": { name: "Studio City", near: ["sherman-oaks", "hollywood", "west-hollywood", "encino"] },
  calabasas: { name: "Calabasas", near: ["woodland-hills", "malibu", "tarzana", "encino"] },
  "sherman-oaks": { name: "Sherman Oaks", near: ["studio-city", "encino", "tarzana", "brentwood"] },
  encino: { name: "Encino", near: ["tarzana", "sherman-oaks", "woodland-hills", "studio-city"] },
  "woodland-hills": { name: "Woodland Hills", near: ["calabasas", "tarzana", "encino", "malibu"] },
  brentwood: { name: "Brentwood", near: ["santa-monica", "beverly-hills", "sherman-oaks", "venice"] },
  tarzana: { name: "Tarzana", near: ["encino", "woodland-hills", "sherman-oaks", "calabasas"] },
};

// `link` is the anchor text ("Deep cleaning in Malibu"), `page` the anchor for
// the service page that holds the general scope, steps and prices.
// `photos` are keys of PHOTOS, given out in turn so neighbours differ.
export const SERVICES = {
  "post-construction": { link: "Construction cleaning", page: "Rough, final and touch-up cleaning explained", photos: ["hallway-before-after", "equipment-on-wood-floor", "vacuuming-hallway", "dusting-wall-by-mirror", "kitchen-floor-mop"] },
  "deep-cleaning": { link: "Deep cleaning", page: "What a deep clean covers", photos: ["wiping-inside-drawer", "dusting-wall-by-mirror", "white-bathroom", "wiping-kitchen-counter", "steel-fridge-wood-floor"] },
  "move-in-out": { link: "Move-out cleaning", page: "Our move-in and move-out checklist", photos: ["white-kitchen", "wiping-inside-drawer", "grey-bathroom", "kitchen-floor-mop", "vacuuming-hallway"] },
  "regular-cleaning": { link: "House cleaning", page: "How recurring visits work", photos: ["wiping-wood-table", "crew-of-five", "wiping-kitchen-counter", "vacuuming-hallway", "green-microfiber-cloths"] },
  "office-cleaning": { link: "Office cleaning", page: "Our office cleaning service", photos: ["crew-of-five", "vacuuming-hallway", "green-microfiber-cloths", "dusting-wall-by-mirror", "equipment-on-wood-floor"] },
  "condo-cleaning": { link: "Condo cleaning", page: "Condo and apartment cleaning explained", photos: ["black-kitchen-corner", "grey-bathroom", "wiping-kitchen-counter", "steel-fridge-wood-floor", "crew-of-five"] },
  "short-term-rental": { link: "Rental turnovers", ask: "Rental turnover", page: "How a rental turnover works", photos: ["white-bathroom", "green-microfiber-cloths", "black-kitchen-wood-floor", "wiping-wood-table", "wiping-kitchen-counter"] },
};

// The client's own job photos, cropped to 3:2 in assets/town/. The alt text
// says only what is visible. No town is named: none of the photos is labelled.
export const PHOTOS = {
  "hallway-before-after": "Two views of one hallway: covered in cardboard, paint cans and debris, then cleared with a clean dark tile floor",
  "equipment-on-wood-floor": "Vacuums, red tool boxes, a bucket and a folding ladder lined up on a light wood floor",
  "vacuuming-hallway": "A crew member vacuums a narrow hallway with a wood floor",
  "dusting-wall-by-mirror": "A crew member reaches up a white wall with a green duster on a pole, next to a round mirror",
  "kitchen-floor-mop": "A mop on the wood floor of an empty room with a black kitchen and glass doors",
  "wiping-inside-drawer": "Gloved hands wipe the inside of an open wood drawer with a red cloth",
  "white-bathroom": "A white bathroom with a square mirror, a single sink, a toilet and a tub",
  "grey-bathroom": "A grey bathroom with a white vanity and a glass shower",
  "wiping-kitchen-counter": "A crew member in purple gloves wipes a white kitchen counter with a red cloth",
  "steel-fridge-wood-floor": "A tall steel refrigerator set in black kitchen cabinets above a wood floor",
  "white-kitchen": "An empty white kitchen with a long counter, a gas range and a window over the sink",
  "wiping-wood-table": "A crew member leans over a wood table and wipes it with green cloths",
  "crew-of-five": "Hanniel Catalan and four crew members stand together in a kitchen",
  "green-microfiber-cloths": "A folded stack of green microfiber cloths",
  "black-kitchen-corner": "A small black kitchen with a white counter, a steel refrigerator and a light wood floor",
  "black-kitchen-wood-floor": "A black kitchen with a steel dishwasher, a white counter and two towels on hooks",
};
