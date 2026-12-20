/** Dressing a BgSet for 3D: the 2D backdrop only needs a few pieces across a painted band, a 3D set seen from a moving
 *  camera needs to be full on every side. dress3d() keeps the set's own pieces (they belong to the story) and fills
 *  the place around the cast with many more of the old pieces, by the kind of place: a street gets rows of shop houses
 *  on three sides and a busy pavement, a village a yard closed by fences, houses and trees, a forest layers of trees,
 *  a beach the sea and palms, a room its walls and furniture. Houses / trees come from the set's own farHouses /
 *  farTrees when it has them (the Python composer already chose them for the culture and era).
 *  World: metres, cast around the origin, camera on +z looking toward −z. */
import type { BgSet } from "../story/VectorBg";
import { PROP_GEO } from "../puppet/Props";
import { UNIT } from "./extrude";

export type Piece3 = { kind: string; x: number; z: number; y?: number; glow?: boolean; rotY?: number; s?: number; v?: number; flip?: boolean };
export type Place3 = "undersea" | "graveyard" | "street" | "market" | "park" | "river" | "harbour" | "station" | "field" | "village" | "nature" | "beach" | "room" | "open"
  // 2026-12-13 sci-fi (batch 37)
  | "moon" | "alien" | "future" | "ruins";
/** things that hang in the sky (batches 37–38): placed far off and big, never standing in the set */
const SKY = /^(planet-in-sky|ringed-planet|starfield-backdrop|twin-suns|earth-and-sun|moon-closeup|crescent-moon|solar-eclipse|black-hole|comet-in-sky|meteor-shower|falling-meteor|asteroid-field|exploding-planet|red-giant-sun|alien-mothership|big-moon)$/;

const rnd = (seed: number) => { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const has = (k: string) => !!PROP_GEO[k];
const only = (ks: string[]) => ks.filter(has);
const widthOf = (k: string, s = 1) => (PROP_GEO[k]?.w ?? 600) * UNIT * s;

const STREET_HOUSES = ["tube-house", "town-house", "shop-front", "rice-shop-front", "colonial-house", "tube-house"];
/** shop fronts that stand in the facade row among the houses (batch 28): a city street reads at a glance */
const CITY_FRONTS = ["karaoke-building-neon", "beer-street-shopfront", "bubble-tea-shop-front", "pho-shop-doorway", "flower-shop-front", "cafe-terrace-fairy-lights",
  "stacked-shop-signboards", "bank-front-atm", "alley-mouth-wires", "motorbike-repair-shopfront"];
const PAVEMENT = ["vintage-vespa-parked", "water-jug-delivery-moto", "ba-gac-furniture-load", "garbage-hand-cart-bell", "sidewalk-tree-painted-trunk", "electric-box-posters", "moto-parking-attendant-stand", "bus-stop-route-pole", "pedestrian-signal-pole", "loa-phuong-pole", "potted-plant", "parked-motorbikes", "motorbike", "bicycle", "plastic-stool", "plastic-table", "tea-stall",
  "banh-mi-cart", "sugarcane-juice-cart", "flower-stall", "fruit-basket-stall", "trash-can", "electric-pole", "bench", "stall-awning",
  "bubble-tea-stall", "crates", "sacks", "potted-plant", "scooter", "street-vendor-cart", "motorbike-taxi", "sale-sign", "fire-hydrant", "cooler-box", "plastic-stool"];
const VILLAGE_HOUSES = ["village-house", "straw-hut", "wooden-house", "stilt-house", "communal-house"];
const FENCES = ["bamboo-fence", "wooden-fence", "hedge", "picket-fence", "stone-fence"];
const YARD = ["haystack", "water-jar", "carrying-baskets", "winnowing-basket", "rice-drying-mat", "stump", "log", "crates", "sacks", "bench", "flower-bed",
  "potted-plant", "rocks", "tall-grass", "wildflowers", "grass-tuft", "onggi-jars", "chicken-coop-house", "clothesline", "rain-barrel", "well", "bush",
  "hay-mound-pitchfork", "rice-sheaves", "scarecrow-flapping", "rice-seedling-bundles", "well-sweep", "beehive-boxes", "hen-chicks", "duck-flock",
  "buffalo-grazing", "firewood-stack", "tree-stump-axe", "live-chicken-basket", "herb-basket", "pot-bellied-pig-family", "geese-pair", "rooster-crowing-post",
  "cow-resting", "dog-sleeping-doorstep", "log-beehive", "bamboo-weaving-station", "pigeon-loft-pole", "hanging-songbird-cage", "clay-pot-drying-yard", "pumpkin-vine-trellis", "raised-veg-beds",
  "garden-tools-compost-corner", "chicken-cage-bicycle", "brick-laden-wheelbarrow", "hand-tractor-trailer", "harvest-straw-rick", "well-rice-washing-basin", "dish-washing-water-tank", "chong-tre-family-meal"];
const VILLAGE_TREES = ["bamboo-clump", "banana-tree", "areca-palm", "big-tree", "longan-tree", "coconut-tree", "mango-tree", "jackfruit-tree", "guava-tree", "pomelo-tree",
  "lychee-tree", "frangipani-tree", "purple-sugarcane-clump"];
const FOREST_TREES = ["pine-tree", "big-tree", "birch-tree", "maple-tree", "cypress-tree", "poplar-tree"];
const WILD = ["rocks", "rock", "stump", "log", "tall-grass", "wildflowers", "grass-tuft", "bush", "shrub", "flowering-bush",
  "wildflower-bush", "mushroom-cluster", "fallen-log", "wind-bent-grass", "autumn-leaf-pile", "nest-branch", "mossy-river-rocks", "reed-clump", "tree-stump-axe", "moss-boulder-ferns"];
const WILD_BIG = ["rock-outcrop", "waterfall-cascade", "tent-campfire", "moss-boulder-ferns", "giant-tree-fern"];
const SNOW = ["snowman-pair", "snowy-bush", "frozen-pond", "snow-pine", "rocks"];
const BEACH = ["starfish-shell-sand-patch", "coconut-leaf-beach-hut", "seine-net-drying-poles", "boat-on-repair-trestles", "lobster-cage-stack", "palm-tree", "coconut-tree", "beach-umbrella", "sun-lounger", "rocks", "basket-boat", "cooler-box",
  "sandcastle-flag", "beach-towel-spot", "surfboard-rack", "beach-ball", "crab-shells-patch", "driftwood", "leaning-coconut-palm", "surf-rocks", "coconut-cart"];
const ROOM_OLD = ["altar", "water-jar", "potted-plant", "wooden-chest", "bench", "chest", "shelf", "rice-sacks", "basket", "stool", "barrel", "sideboard"];
const ROOM_MODERN = ["sofa", "tv-cabinet", "potted-plant", "floor-lamp", "bookshelf", "sideboard", "standing-fan", "armchair",
  "cushion-sofa", "plant-bookshelf", "magnet-fridge", "bedside-lamp-table", "goldfish-bowl-stand", "toy-chest", "front-load-washer"];
const ROOM_OLD2 = ["carved-wardrobe", "tea-glass-cabinet", "carved-wood-sofa", "crt-tv-cabinet", "rattan-armchair", "rice-bin", "herbal-wine-jar", "electric-rice-cooker"];
const WALL_OLD = ["window", "wall-scroll", "wall-picture", "wall-clock", "wall-lantern", "hanging-altar-shelf", "ancestor-portraits", "tear-off-day-calendar",
  "pendulum-wall-clock", "barred-window"];
const WALL_MODERN = ["window", "wall-picture", "wall-clock", "wall-shelf", "wall-calendar", "sliding-balcony-door", "wall-art-trio", "certificate-wall", "wall-fan",
  "coat-hooks-wall", "window-blinds", "wall-tv"];
/** rooms with a trade: what stands along their walls and what hangs on them */
const ROOMS: Record<string, { test: RegExp; floor: string[]; wall: string[] }> = {
  school: { test: /blackboard|classroom|school-desk|flip-chart|school-drum/, floor: ["school-desk", "classroom-desks", "bookshelf", "potted-plant", "globe", "school-drum", "flip-chart", "recycling-bins"],
    wall: ["school-blackboard", "wall-clock", "window", "certificate-wall", "fire-extinguisher"] },
  hospital: { test: /hospital|iv-stand|medicine-cabinet|wheelchair|medical-cart|eye-chart|queue-ticket|hand-sanitizer/, floor: ["hospital-bed", "iv-stand", "medical-cart", "waiting-chairs", "wheelchair", "medicine-cabinet",
    "hand-sanitizer-stand", "queue-ticket-machine", "hospital-screen", "snake-plant-pot"], wall: ["eye-chart", "window", "wall-clock", "fire-extinguisher"] },
  office: { test: /office|filing-cabinet|water-cooler|computer|desk-pc|standing-desk|desk-printer|conference-tv/, floor: ["office-cubicle", "filing-cabinet", "water-cooler", "standing-desk", "desk-printer",
    "snake-plant-pot", "conference-tv-stand", "flip-chart", "snack-vending-machine", "office-chair"], wall: ["window-blinds", "wall-clock", "certificate-wall", "fire-extinguisher", "wall-art-trio"] },
  airport: { test: /checkin-counter|security-arch|airport|luggage-carousel/, floor: ["checkin-counter", "security-arch", "departure-board", "waiting-chairs", "snack-vending-machine",
    "parcel-stack", "potted-plant", "luggage-carousel", "hand-sanitizer-stand"], wall: ["window-blinds", "wall-clock", "sliding-balcony-door", "fire-extinguisher"] },
  haunted: { test: /haunted|cobweb|creaky-armoire/, floor: ["haunted-rocking-chair", "creaky-armoire", "melted-candle-cluster", "haunted-dollhouse", "haunted-music-box",
    "spirit-board-table", "coffin-lid-ajar", "wooden-chest", "barrel"], wall: ["cobweb-corner", "haunted-broken-window", "haunted-portrait", "wall-clock"] },
  wizard: { test: /spellbook|wizard|armillary|hourglass|potion/, floor: ["floating-spellbook", "wizard-staff-stand", "armillary-sphere", "magic-hourglass", "potion-shelf",
    "cauldron", "crystal-ball", "treasure-chest-open", "bookshelf"], wall: ["window", "wall-scroll", "cobweb-corner", "wall-torch"] },
  museum: { test: /museum-|dinosaur-skeleton|marble-bust|ceramics-display|meteorite-display|gallery-wall/, floor: ["museum-vitrine-bronze-drum", "dinosaur-skeleton-display", "marble-bust-plinth",
    "ceramics-display-cabinet", "meteorite-display-podium", "museum-sarcophagus-upright", "museum-rope-plaque-barrier", "gallery-wall-viewing-bench"], wall: ["gallery-wall-viewing-bench", "wall-picture", "wall-art-trio"] },
  library: { test: /library-/, floor: ["library-rolling-ladder-shelf", "library-card-catalogue", "library-reading-carrel", "bookshelf", "globe", "brass-orrery-side-table"], wall: ["window", "wall-clock", "periodic-table-wall-chart"] },
  lab: { test: /chemistry-demo|lab-fume|microscope-lab|anatomy-skeleton|robotics-workbench|server-room|science-fair/, floor: ["chemistry-demo-bench", "lab-fume-hood", "microscope-lab-desk", "anatomy-skeleton-model",
    "robotics-workbench-arm", "solar-system-model-stand", "fire-hose-cabinet"], wall: ["periodic-table-wall-chart", "window", "wall-clock", "fire-extinguisher"] },
  arts: { test: /art-studio-easel|clay-modelling|music-room-instrument|cello-violin|choir-risers|ballet-barre|proscenium-stage/, floor: ["art-studio-easel-paint-cart", "clay-modelling-stand", "cello-violin-music-stand",
    "choir-risers", "guitar-amp-mic-corner", "potted-plant"], wall: ["music-room-instrument-wall", "ballet-barre-mirror-wall", "window", "wall-art-trio"] },
  pagoda: { test: /pagoda-buddha/, floor: ["pagoda-buddha-altar", "wooden-fish-bell-stand", "incense-burner", "candle-stand", "potted-plant", "temple-bell"],
    wall: ["wall-scroll", "window", "wall-lantern"] },
  church: { test: /church-pew|church-chancel|church-pipe/, floor: ["church-chancel-stained-glass", "church-pew-rows", "church-pew-rows", "church-pipe-organ", "candle-stand"],
    wall: ["window", "wall-lantern", "wall-picture"] },
  mosque: { test: /mosque-mihrab/, floor: ["mosque-mihrab-prayer-rugs", "potted-plant"], wall: ["window", "wall-lantern"] },
  rental: { test: /tro-loft-bed|trifold-foam|zip-cover-wardrobe|mini-fridge-rice|induction-hob|floor-mosquito-net|gas-bottle-rice/, floor: ["tro-loft-bed-ladder", "zip-cover-wardrobe",
    "mini-fridge-rice-cooker", "induction-hob-corner", "trifold-foam-mattress", "indoor-parked-scooter", "plastic-drawer-tower", "gas-bottle-rice-sack", "plastic-box-fan", "folding-lap-desk-laptop",
    "bottled-water-dispenser", "door-slipper-pile"], wall: ["window", "poster-collage-wall", "wall-calendar", "coat-hooks-wall", "stairwell-electric-meters"] },
  bathroom: { test: /squat-toilet|wall-water-heater|tiled-wash-basin|bathroom-corner-shelf|blue-water-drum|top-load-washer|toilet|bathtub/, floor: ["tiled-wash-basin-mirror", "squat-toilet-flush",
    "blue-water-drum-scoop", "top-load-washer-lid", "bathroom-corner-shelf"], wall: ["wall-water-heater-shower", "window", "bathroom-corner-shelf"] },
  kids: { test: /plush-toy-pile|ergonomic-kids|backpack-uniform|racing-gaming-chair|poster-collage|kids-bed|toy-chest/, floor: ["ergonomic-kids-study-desk", "plush-toy-pile", "kids-bed", "toy-chest",
    "racing-gaming-chair", "plastic-drawer-tower", "plastic-box-fan", "bookshelf"], wall: ["poster-collage-wall", "backpack-uniform-hooks", "window", "wall-clock"] },
  dorm: { test: /dorm-iron-bunk|dorm-wash-trough|barracks-bunk/, floor: ["dorm-iron-bunk-row", "dorm-iron-bunk-row", "plastic-drawer-tower", "trifold-foam-mattress", "plastic-box-fan", "bottled-water-dispenser"],
    wall: ["window", "backpack-uniform-hooks", "poster-collage-wall", "wall-clock"] },
  factory: { test: /sewing-line-row|conveyor-belt-line|hydraulic-press|forklift-pallet|pallet-racking|shift-time-clock/, floor: ["sewing-line-row", "conveyor-belt-line", "hydraulic-press-machine", "forklift-pallet",
    "pallet-racking", "fire-hose-cabinet", "crates", "oil-drums"], wall: ["shift-time-clock", "window", "fire-extinguisher", "site-safety-sign"] },
  civic: { test: /police-front-desk|one-stop-service|defendant-dock|prison-visiting|firefighter-gear|canteen-serving/, floor: ["police-front-desk", "one-stop-service-counter", "waiting-chairs", "belt-queue-barriers",
    "neighbourhood-notice-case", "potted-plant", "water-cooler", "fire-hose-cabinet", "canteen-serving-counter", "firefighter-gear-rack"], wall: ["window", "wall-clock", "certificate-wall", "wall-calendar"] },
  barber: { test: /barber|salon-|nail-salon/, floor: ["barber-mirror-station", "salon-dryer-hood", "salon-wash-basin", "nail-salon-table", "waiting-chairs", "potted-plant", "standing-fan"],
    wall: ["window", "wall-clock", "wall-picture", "certificate-wall"] },
  tailor: { test: /tailor|sewing-workstation|mannequin|fitting-room|shoe-shop|optical-eyeglass/, floor: ["mannequin-outfit", "tailor-cutting-table", "sewing-workstation", "fitting-room-curtain", "shoe-shop-wall",
    "optical-eyeglass-wall", "clothes-rack", "potted-plant"], wall: ["window", "wall-clock", "wall-picture"] },
  shop: { test: /checkout-belt|tap-hoa|cooler-wall|konbini|convenience-shelf|drinks-fridge|pharmacy-cross|stationery-shelf|toy-shop|pet-shop|tv-store|hardware-pegboard/,
    floor: ["tap-hoa-shelf", "cooler-wall-glass-doors", "checkout-belt-scanner", "konbini-shelf-aisle", "convenience-shelf", "stationery-shelf", "toy-shop-shelf", "pharmacy-cross-shelves",
      "pet-shop-tank-wall", "tv-store-screen-wall", "hardware-pegboard-wall", "belt-queue-barriers", "plastic-basket-stack"], wall: ["window", "wall-clock", "sale-sign"] },
  counter: { test: /phone-shop|repair-bench|post-office|pawn-shop|gold-shop|print-shop/, floor: ["phone-shop-showcase", "repair-bench-soldering", "post-office-parcel-counter", "pawn-shop-counter",
    "gold-shop-showcase", "print-shop-counter", "belt-queue-barriers", "waiting-chairs", "potted-plant", "parcel-stack"], wall: ["window", "wall-clock", "certificate-wall", "wall-calendar"] },
  food: { test: /bakery|cake-decorating|ice-cream-scoop|juice-bar|noodle-kitchen|chalk-menu/, floor: ["bakery-bread-rack", "cake-decorating-table", "ice-cream-scoop-case", "juice-bar-counter",
    "noodle-kitchen-pass", "chalk-menu-board", "plastic-table", "plastic-stool", "potted-plant"], wall: ["window", "wall-clock", "menu-lightbox", "wall-picture"] },
  laundry: { test: /laundromat|photo-studio/, floor: ["laundromat-washer-row", "photo-studio-backdrop", "waiting-chairs", "plastic-basket-stack", "potted-plant"], wall: ["window", "wall-clock"] },
  gym: { test: /spin-exercise|speed-bag|yoga-mat|boxing-bag|treadmill|dumbbell/, floor: ["spin-exercise-bike", "speed-bag-platform", "yoga-mat-blocks", "boxing-bag", "treadmill", "dumbbell-rack", "water-cooler"],
    wall: ["window", "wall-clock", "wall-tv", "wall-art-trio"] },
  arcade: { test: /pinball|air-hockey|dance-arcade|arcade-basketball|whack-a-mole|foosball|kids-ball-pit|bumper-car|claw-machine/, floor: ["pinball-machine", "air-hockey-table", "dance-arcade-machine",
    "arcade-basketball-hoops", "whack-a-mole-game", "foosball-table", "claw-machine", "snack-vending-machine"], wall: ["wall-tv", "quan-neon-sign", "wall-clock"] },
  cinema: { test: /cinema-seat|popcorn-cart|movie-poster|ticket-touch|film-projector/, floor: ["movie-poster-standee", "popcorn-cart", "ticket-touch-kiosk", "cinema-seat-row", "belt-queue-barriers", "snack-vending-machine"],
    wall: ["wall-tv", "wall-clock", "movie-poster-standee"] },
  music: { test: /guitar-amp|dj-turntable|karaoke/, floor: ["guitar-amp-mic-corner", "dj-turntable-booth", "karaoke-set", "speaker-stack", "sofa", "floor-lamp"], wall: ["wall-art-trio", "wall-picture", "window"] },
  pcbang: { test: /pc-bang|gaming-desk/, floor: ["pc-bang-row", "gaming-desk", "snack-vending-machine", "water-cooler", "office-chair"], wall: ["wall-tv", "quan-neon-sign", "wall-clock"] },
  japan: { test: /fusuma|tokonoma|butsudan|floor-futon|kotatsu/, floor: ["kotatsu", "floor-futon-bed", "butsudan-altar", "tokonoma-alcove", "fusuma-sliding-doors", "potted-plant"],
    wall: ["fusuma-sliding-doors", "wall-scroll", "window"] },
  korea: { test: /banchan|kimchi-fridge|apartment-shoe|samgyeopsal/, floor: ["banchan-floor-table", "kimchi-fridge", "apartment-shoe-cabinet", "samgyeopsal-soju-table", "sofa", "potted-plant"],
    wall: ["window", "wall-tv", "wall-clock", "wall-picture"] },
  basement: { test: /basement|furnace|attic-ladder|creaky-closet|rabbit-ears/, floor: ["basement-furnace", "basement-stairs-bulb", "crates", "barrel", "creaky-closet-door", "rabbit-ears-tv", "wooden-chest"],
    wall: ["cobweb-corner", "wall-clock", "barred-window"] },
  hearth: { test: /bep-cui|bep-rom|xoi-steamer|smoked-meat-rack|ca-kho-clay/, floor: ["bep-cui-gac-bep-hearth", "bep-rom-straw-stove", "xoi-steamer-clay-stove", "smoked-meat-rack", "ca-kho-clay-pot-coals",
    "water-jar", "firewood-stack", "rice-bin", "fish-sauce-spice-shelf"], wall: ["window", "wall-scroll", "tear-off-day-calendar"] },
  kitchen: { test: /kitchen|stove|sink|fridge|rice-cooker|cupboards/, floor: ["kitchen-counter", "sink-dish-rack", "magnet-fridge", "mini-gas-stove-pot", "electric-rice-cooker", "rice-bin", "water-jar", "herbal-wine-jar",
    "mortar-pestle-kitchen-bench", "fish-sauce-spice-shelf", "dumpling-making-table"],
    wall: ["kitchen-wall-cupboards", "window", "wall-clock", "tear-off-day-calendar", "coat-hooks-wall"] },
};
const MARKET = ["xoi-basket", "bun-cha-grill", "banh-trang-grill", "fruit-pyramid-stall", "fish-basin", "vegetable-mat", "flower-buckets", "lottery-ticket-board",
  "che-counter", "bread-basket", "rice-sack-display", "egg-tray-stack", "live-chicken-basket", "plastic-basket-stack", "hanging-bananas", "tofu-tray",
  "price-chalkboard", "snail-stall", "herb-basket", "butcher-table", "ice-block-cart", "coconut-cart", "bao-steamer", "fruit-basket-stall", "flower-stall",
  "fish-stall", "carrying-baskets", "plastic-stool", "crates", "sacks"];
const MARKET_BACK = ["market-sap", "tarp-canopy", "hu-tieu-cart", "squid-grill-cart", "stall", "market-umbrella", "che-counter", "cotton-candy-cart"];
const STREET_FOOD = ["phin-coffee-table", "tra-da-corner", "street-wok-stove", "banh-khot-pan", "quan-neon-sign", "menu-lightbox", "key-cutting-stall",
  "produce-motorbike", "atm-booth", "e-scooter", "recycling-bins", "parcel-stack", "bike-share-dock", "parking-meter", "bollard-chain", "planter-box",
  "crosswalk-sign", "blinker-barrier", "snack-vending-machine"];
const PARK = ["rose-bush-hedge", "garden-pond-stone-rim", "orchid-rack", "bonsai-bench", "lamp-bench", "planter-box", "park-gym", "playground-spinner", "drinking-fountain", "climbing-dome", "spring-rider", "spiral-slide",
  "recycling-bins", "city-map-board", "park-bench", "flower-bed", "bush", "flowering-bush", "swing-set", "seesaw", "sandbox", "bicycle"];

/** the inside of a spaceship / space station: what stands along its walls and what hangs on them */
const SHIP_FLOOR = ["spaceship-control-console", "hologram-table", "cryo-sleep-pod", "server-rack", "teleporter-pad", "scifi-captain-chair", "reactor-core", "robotics-workbench-arm", "patrol-robot"];
const SHIP_WALL = ["spaceship-porthole", "spaceship-wall-panel", "spaceship-porthole", "spaceship-wall-panel"];
const SPACE_SHIP = /spaceship|airlock|cryo-sleep|reactor-core|hologram-table|teleporter|scifi-captain/;

export function placeOf(set: BgSet): Place3 {
  if (set.mode === "in") return "room";
  if ((set as { space?: boolean }).space) {
    const own = set.pieces.map((p) => p.kind).join(" ");
    if ((set as { ruins?: boolean }).ruins) return "ruins";
    return /futuristic|hover-car|patrol-robot/.test(own) ? "future" : /alien|crystal|landed-starship/.test(own) ? "alien" : "moon";
  }
  const kinds = set.pieces.map((p) => p.kind).join(" ") + " " + (set.farHouses ?? []).join(" ");
  if ((set as { undersea?: boolean }).undersea) return "undersea";
  const own = set.pieces.map((p) => p.kind).join(" ");
  if (set.groundKind === "sand" || set.farKind === "sea" || /fisher-stilt-huts|seine-net-drying|lobster-cage|boat-on-repair|whale-shrine|coconut-leaf-beach-hut|squid-drying-line/.test(own)) return "beach";
  if (/heaven-court|but-apparition-cloud|moon-rabbit-pounding/.test(own)) return "open";
  if (/halong-karst|turtle-tower-islet|golden-turtle-sword|carp-dragon-gate|frogs-on-lily|lotus-stem-clump|willow-by-pond|crocodile-on-riverbank|turtles-sunning|fish-cage-raft|floating-fish-farm|pearl-farm-raft|seaweed-farm|ferry-landing|pontoon-float|river-bridge-pier/.test(own)) return "river";
  // a tea stall under the village banyan (a tea basket, a bamboo bed) is the village, not a market
  if (/stall|market|sap\b|fish-basin|vegetable-mat|basket/.test(own.replace(/tea-basket/g, "")) && !/tube-house|town-house|shop-front/.test(own) && !/banyan|chong-tre|tea-bushes/.test(own)) return "market";
  if (/park-bench|swing|slide|seesaw|fountain|playground|spring-rider|lamp-bench|park-gym/.test(kinds)) return "park";
  if (/gravestone|tombstone|grave|crypt|mausoleum|cemetery/.test(own)) return "graveyard";
  if (/container-stack|quay-crane|mooring-bollard|harbour|fishing-port|cargo-ship/.test(own)) return "harbour";
  if (/platform-bench|departure-board|locomotive|loco-front|rail-|railway|train-station|station-ticket/.test(own)) return "station";
  if (/jetty|skiff|lift-net|sampan|noria|river-|fishing-boat|basket-boat|ferry|reeds/.test(own) || set.river) return "river";
  if (/rice-sheaves|scarecrow|seedling|buffalo|paddy|rice-field|tea-bushes/.test(own) || set.farKind === "tea") return "field";
  if (/crane-mast-base|rebar-bundles|bamboo-scaffold|brick-pallet|construction-hoarding|mortar-tray|site-worker-shack|roadworks-trench/.test(own)) return "street";
  // a festive yard (a wedding, Tết, a lantern night) out in the country: the village round it, not a wood
  if (/wedding|double-happiness|balloon|lantern|peach-blossom|kumquat|tet-|banh-chung|firecracker|lion-dance/.test(own) && !/tube-house|town-house|shop-front|street/.test(kinds)
    && set.groundKind !== "paved" && set.farKind !== "town" && set.farKind !== "city") return "village";
  // a brick yard at a country house (sân gạch) is paved too, but it is the village, not a street
  // a well / water jar / drying mat / hens are a country yard too (a sân gạch with a giếng became a street of shops, 2026-12-17)
  const country = /village-house|straw-hut|wooden-house|bamboo-clump|haystack|chong-tre|well|water-jar|rice-drying|chicken|hen-chicks|areca|banana-tree|bep-rom|duck-/.test(kinds) && !/tube-house|town-house|shop-front|street|lamp-post/.test(kinds);
  if ((set.groundKind === "paved" && !country) || set.farKind === "town" || set.farKind === "city" || /tube-house|shop|town-house|street|lamp-post/.test(kinds)) return "street";
  if (/house|hut|well|haystack|fence/.test(kinds) || set.farKind === "hedge" || set.farKind === "bamboo" || set.farKind === "terraces") return "village";
  if (set.farKind === "forest" || set.farKind === "mountains" || set.farKind === "hills") return "nature";
  return "open";
}

/** a row of pieces side by side along x at depth z, from x0 to x1 */
function row(out: Piece3[], ks: string[], x0: number, x1: number, z: number, r: () => number, o: { s?: number; gap?: number; rotY?: number; jitterZ?: number; deck?: boolean } = {}) {
  if (!ks.length) return;
  let x = x0;
  // deck: each kind once before any repeats (a room has one fridge, not three)
  let deck: string[] = [];
  const draw = () => {
    if (!o.deck) return ks[Math.floor(r() * ks.length)]!;
    if (!deck.length) deck = [...new Set(ks)].sort(() => r() - 0.5);
    return deck.pop()!;
  };
  while (x < x1) {
    const k = draw(), s = (o.s ?? 1) * (0.92 + r() * 0.16), w = widthOf(k, s);
    out.push({ kind: k, x: x + w / 2, z: z + (r() - 0.5) * (o.jitterZ ?? 0), s, v: Math.floor(r() * 4), rotY: o.rotY ?? 0 });
    x += w + (o.gap ?? 0.2);
  }
}
/** a row of facades along z (a side of a street), turned to face the middle */
function sideRow(out: Piece3[], ks: string[], x: number, z0: number, z1: number, r: () => number, s = 1) {
  if (!ks.length) return;
  let z = z0;
  while (z > z1) {
    const k = ks[Math.floor(r() * ks.length)]!, sc = s * (0.92 + r() * 0.16), w = widthOf(k, sc);
    out.push({ kind: k, x, z: z - w / 2, s: sc, v: Math.floor(r() * 4), rotY: x < 0 ? Math.PI / 2 : -Math.PI / 2 });
    z -= w + 0.15;
  }
}
/** pieces scattered in a box, kept off the cast area and off each other */
function scatter(out: Piece3[], ks: string[], n: number, x0: number, x1: number, z0: number, z1: number, r: () => number, keep: (x: number, z: number) => boolean = () => true) {
  if (!ks.length) return;
  for (let i = 0, tries = 0; i < n && tries < n * 12; tries++) {
    const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    if (!keep(x, z)) continue;
    const k = ks[Math.floor(r() * ks.length)]!;
    const w = widthOf(k);
    if (out.some((p) => Math.abs(p.x - x) < (widthOf(p.kind, p.s) + w) * 0.42 && Math.abs(p.z - z) < 1.1)) continue;
    out.push({ kind: k, x, z, v: Math.floor(r() * 4), flip: r() < 0.5, rotY: (r() - 0.5) * 0.5 });
    i++;
  }
}
const LANDMARK = /pagoda|temple|shrine|church|cathedral|waterfall|lighthouse|castle|palace|citadel|communal-house|mausoleum|tower|gate$|-gate|torii|windmill|wedding-arch|stage|ferris|big-buddha|statue/;
/** the cast's own space (and the camera's way in) stays clear */
const clear = (x: number, z: number) => !(Math.abs(x) < 3.3 && z > -2.2) && !(Math.abs(x) < 1.6 && z > -3.4);

export function dress3d(set: BgSet): { place: Place3; pieces: Piece3[] } {
  const place = placeOf(set);
  const r = rnd((set.seed ?? 1) * 7919 + 17);
  const out: Piece3[] = [];
  // the set's own pieces first, a little closer than in 2D: they are what the story needs to see
  // landmarks the place is named for (a pagoda, a temple gate, a waterfall…) stand big, centred behind the cast, not lost in a side row
  let lm = 0;
  const marks: Piece3[] = [];
  // sky pieces: the specific one the story asked for (the Earth by the Sun, an eclipse…) takes the place behind the cast,
  // generic sky filler (a planet, a ring planet, rocks) goes after it
  const GENERIC_SKY = /^(planet-in-sky|ringed-planet|asteroid-field|starfield-backdrop|meteor-shower)$/;
  const skyRank = new Map(set.pieces.filter((p) => SKY.test(p.kind)).sort((a, b) => Number(GENERIC_SKY.test(a.kind)) - Number(GENERIC_SKY.test(b.kind))).map((p, i) => [p, i]));
  let sky = 0;
  for (const p of set.pieces) {
    const d = p.d ?? 0.5;
    if (SKY.test(p.kind)) {
      // a sky piece: far behind everything, scaled up so it reads as huge, off-centre so it frames the cast
      // the first one nearly behind the cast (a vertical frame is narrow), lifted above the horizon; a second one off to the side
      const k = skyRank.get(p) ?? sky;
      out.push({ kind: p.kind, x: k === 0 ? (p.x < 0.5 ? -3 : 3) : (k % 2 ? 9 : -9), y: k === 0 ? 3 : 6, z: -46 - k * 8, s: k === 0 ? 3.4 : 2.6, v: p.v, glow: true });
      sky++;
      continue;
    }
    if (place !== "room" && LANDMARK.test(p.kind) && lm < 2) {
      out.push({ kind: p.kind, x: lm === 0 ? (p.x - 0.5) * 3 : (p.x < 0.5 ? -1 : 1) * 7, z: lm === 0 ? -9.5 : -11, s: (p.s ?? 1) * 1.35, v: p.v, flip: p.flip });
      lm++;
      marks.push(out[out.length - 1]!);
      continue;
    }
    // in a village the fence runs at z −4.8: the set's own pieces stand in the yard, in front of it
    const afloat = (place === "river" || place === "harbour" || place === "beach") && /halong-karst|turtle-tower-islet|golden-turtle-sword|sea-stack|fish-cage-raft|floating-fish-farm|pearl-farm-raft|seaweed-farm|offshore-wind|islet-rock|squid-boat/.test(p.kind);
    const zo = afloat ? -8.5 - (1 - d) * 9 : place === "room" ? -3.6 + d * 1.2 : place === "village" ? -2.4 - (1 - d) * 2 : -2.6 - (1 - d) * 4.5;
    out.push({ kind: p.kind, x: (p.x - 0.5) * (place === "room" ? 9 : 10 + (1 - d) * 6), z: zo, s: p.s ?? 1, v: p.v, flip: p.flip });
  }
  const houses = (set.farHouses?.length ? set.farHouses : []).filter(has);
  const snowy = set.groundKind === "snow" || (set as { weather?: string }).weather === "snow";
  const COLD = /pine|fir|spruce|cypress|poplar|snow|bare|dead-tree|larch|maple/;
  const treesAll = (set.farTrees?.length ? set.farTrees : []).filter(has);
  const trees = snowy ? treesAll.filter((k) => COLD.test(k)) : treesAll;
  if (place === "street") {
    const hs0 = houses.length ? [...houses, ...only(STREET_HOUSES)] : only(STREET_HOUSES);
    // the facing row mixes real shop fronts in (1 in 3); the far row stays plain houses
    const hs = [...hs0, ...hs0, ...only(CITY_FRONTS).sort(() => r() - 0.5).slice(0, Math.max(1, Math.ceil(hs0.length / 2)))];
    const ts = trees.length ? trees : only(["big-tree", "flame-tree", "areca-palm", "tamarind-tree", "crape-myrtle-tree", "milk-flower-tree", "flame-tree-petal-rain", "royal-palm-tree"]);
    row(out, hs, -30, 30, -8.2, r, { gap: 0.05 });                  // the facing row of shop houses
    sideRow(out, hs0, -6.2, 2.5, -7.8, r);                              // the two sides of the street
    sideRow(out, hs0, 6.2, 2.5, -7.8, r);
    row(out, hs0, -30, 30, -20, r, { s: 1.15, gap: 0.05 });            // the next street, further away
    scatter(out, only([...PAVEMENT, ...STREET_FOOD]), 28, -5.6, 5.6, -7.2, -2.6, r, clear); // pavement in front of the houses
    scatter(out, only(PAVEMENT), 8, -5.6, -3.6, -2.6, 1.2, r, clear);   // pavement down both sides (not in the camera's way)
    scatter(out, only(PAVEMENT), 8, 3.6, 5.6, -2.6, 1.2, r, clear);
    const lamp = only(["street-light", "lamp-post"])[(set.seed ?? 1) % 2] ?? "lamp-post";  // one kind of street lamp, in a row
    for (const sx of [-1, 1]) for (const z of [-7, -1.5]) out.push({ kind: lamp, x: sx * 5.5, z, flip: sx > 0 });
    row(out, ts, -5.5, 5.5, -7.3, r, { gap: 3.5, jitterZ: 0.4 });     // street trees
    scatter(out, ts, 6, -30, 30, -20, -14, r);
  } else if (place === "market") {
    const hs = houses.length ? [...houses, ...only(STREET_HOUSES)] : only(STREET_HOUSES);
    row(out, hs, -30, 30, -10.5, r, { gap: 0.1 });                     // the town behind the market
    row(out, only(MARKET_BACK), -12, 12, -6.6, r, { gap: 0.25, jitterZ: 0.5 });  // a row of stalls and awnings
    for (const sx of [-1, 1]) sideRow(out, only(MARKET_BACK), sx * 6, 2, -6, r);
    scatter(out, only(MARKET), 34, -6, 6, -5.6, 2.5, r, clear);           // goods on the ground, baskets, basins
    scatter(out, only(MARKET), 10, -20, 20, -9.5, -7.5, r);
  } else if (place === "park") {
    const ts = trees.length ? trees : only(["big-tree", "flame-tree", "tamarind-tree", "maple-tree", "willow-tree", "crape-myrtle-tree", "willow-by-pond", "royal-palm-tree", "golden-ginkgo-tree"]);
    row(out, ts, -30, 30, -10, r, { gap: 0.6, jitterZ: 2 });
    row(out, ts, -30, 30, -16, r, { gap: 0.4, jitterZ: 3, s: 1.1 });
    row(out, houses.length ? houses : only(["apartment-block", "town-house", "tube-house"]), -40, 40, -24, r, { gap: 0.5, s: 1.2 });
    scatter(out, only(PARK), 22, -8, 8, -8, 2.5, r, clear);
    for (const sx of [-1, 1]) for (const z of [-6, -1]) if (has("lamp-post")) out.push({ kind: "lamp-post", x: sx * 5.2, z, flip: sx > 0 });
  } else if (place === "graveyard") {
    // rows of graves into the mist, dead trees, the fence and gate behind, ghost lights
    const ts = only(["crow-perch-tree", "dead-tree", "haunted-tree-swing", "big-tree"]);
    row(out, only(["cemetery-gate-fence", "wooden-fence", "stone-fence"]), -24, 24, -12, r, { gap: 0 });
    for (const z of [-4, -6.5, -9]) row(out, only(["crooked-gravestones", "earth-mound-grave", "tombstone-cross", "gravestone"]), -14, 14, z, r, { gap: 1.2 + r() * 1.5, jitterZ: 0.8 });
    row(out, ts, -30, 30, -15, r, { gap: 2, jitterZ: 3 });
    scatter(out, only(["ground-mist", "will-o-wisps", "graveyard-lantern-post", "votive-paper-burner", "wandering-souls-offering", ...(/jack-o-lantern|halloween|pumpkin/.test(set.pieces.map((p) => p.kind).join(" ")) ? ["jack-o-lantern-pile"] : []), "tall-grass"]), 12, -8, 8, -3.5, 3, r, clear);
    for (const sx of [-1, 1]) for (let z = 3; z > -3; z -= 3) out.push({ kind: ts[Math.floor(r() * ts.length)]!, x: sx * (7 + r() * 2), z, v: Math.floor(r() * 4) });
    if (has("crypt-mausoleum")) out.push({ kind: "crypt-mausoleum", x: (r() < 0.5 ? -1 : 1) * 7, z: -10 });
  } else if (place === "harbour") {
    // the quay (the cast), the harbour water from z −4.5, cranes and containers along both sides, ships beyond
    row(out, only(["container-stack", "quay-crane", "container-stack", "fish-crate-stack", "oil-drums"]), -30, -6, -2, r, { gap: 0.4, jitterZ: 2 });
    row(out, only(["container-stack", "quay-crane", "container-stack", "oil-drums"]), 6, 30, -2, r, { gap: 0.4, jitterZ: 2 });
    for (const x of [-4.5, -1.5, 1.5, 4.5]) if (has("mooring-bollard")) out.push({ kind: "mooring-bollard", x: x + (r() - 0.5), z: -4.1 });
    scatter(out, only(["fish-crate-stack", "crates", "oil-drums", "sacks", "fishing-net-pile", "life-ring-post", "lifebuoy-post"]), 10, -6, 6, -3.8, 2.5, r, clear);
    scatter(out, only(["moored-wooden-boat", "fishing-boat", "basket-boat", "channel-buoy", "squid-boat-lamps", "floating-fish-farm-house"]), 5, -14, 14, -14, -6, r);
    row(out, only(["harbour-beacon", "lighthouse"]), -18, 18, -26, r, { gap: 18 });
  } else if (place === "station") {
    // a platform: the cast on it, the track behind them (rails drawn by Set3D), a train waiting, the station on the far side
    row(out, only(["platform-bench-sign", "station-clock-post", "departure-board", "station-ticket-window", "potted-plant", "trash-can"]), -14, 14, -2.8, r, { gap: 1.6, jitterZ: 0.3 });
    for (const sx of [-1, 1]) if (has("rail-signal-post")) out.push({ kind: "rail-signal-post", x: sx * 6.5, z: -8.6 });
    const loco = only(["diesel-locomotive-front", "steam-loco-front"]);
    if (loco.length) out.push({ kind: loco[Math.floor(r() * loco.length)]!, x: (r() < 0.5 ? -1 : 1) * (8 + r() * 3), z: -6.6, rotY: 0 });
    row(out, houses.length ? houses : only(["colonial-house", "town-house", "shop-front"]), -30, 30, -13, r, { gap: 0.3 });
    if (has("rail-buffer-stop")) out.push({ kind: "rail-buffer-stop", x: -16, z: -6.6 });
  } else if (place === "river") {
    // the near bank (the cast) and the water from z −4.5 back to −24; the far bank: trees, a few houses
    const ts = trees.length ? [...trees, ...only(["bamboo-clump", "banana-tree"])] : only(VILLAGE_TREES);
    row(out, ts, -40, 40, -26, r, { gap: 0.3, jitterZ: 2, s: 1.1 });
    row(out, houses.length ? houses : only(VILLAGE_HOUSES), -30, 30, -28.5, r, { gap: 3, s: 1.1 });
    scatter(out, only(["reed-clump", "mossy-river-rocks", "reeds", "tall-grass", "wind-bent-grass", "rocks"]), 14, -9, 9, -4.4, 3, r, clear);
    scatter(out, only(["river-skiff", "basket-boat", "sampan", "lift-net"]), 3, -12, 12, -16, -7, r);
    for (const sx of [-1, 1]) for (let z = 3; z > -4; z -= 2.4) out.push({ kind: ts[Math.floor(r() * ts.length)]!, x: sx * (7 + r() * 3), z, s: 0.9 + r() * 0.2, v: Math.floor(r() * 4) });
  } else if (place === "field") {
    // paddies all round (drawn by Set3D), a dyke path for the cast, the village tree line far off
    const ts = trees.length ? trees : only(VILLAGE_TREES);
    row(out, ts, -50, 50, -30, r, { gap: 0.2, jitterZ: 3, s: 1.2 });
    row(out, houses.length ? houses : only(VILLAGE_HOUSES), -40, 40, -33, r, { gap: 4, s: 1.2 });
    scatter(out, only(["rice-sheaves", "rice-seedling-bundles", "scarecrow-flapping", "buffalo-grazing", "hay-mound-pitchfork", "duck-flock", "carrying-baskets"]), 12, -14, 14, -18, -3, r, clear);
    scatter(out, only(["grass-tuft", "wildflowers", "tall-grass"]), 10, -8, 8, -3, 3, r, clear);
  } else if (place === "village") {
    const hs = houses.length ? houses : only(VILLAGE_HOUSES);
    const ts = snowy ? only(["snow-pine", "pine-tree", "cypress-tree", "snow-pine", ...trees]) : trees.length ? [...trees, ...only(["bamboo-clump", "banana-tree"])] : only(VILLAGE_TREES);
    const fence = only(FENCES).slice(0, set.tropic === false ? 5 : 3);
    const fk = fence[Math.floor(r() * fence.length)];
    if (fk) { row(out, [fk], -16, -1.6, -4.8, r, { gap: 0 }); row(out, [fk], 1.6, 16, -4.8, r, { gap: 0 }); }
    if (has("village-gate") && r() < 0.5) out.push({ kind: "village-gate", x: 0, z: -5 });
    row(out, hs, -22, 22, -8.5, r, { gap: 2.2, jitterZ: 1.5 });          // houses behind the fence
    row(out, ts, -24, 24, -6.6, r, { gap: 0.8, jitterZ: 1 });       // trees between
    row(out, ts, -30, 30, -16, r, { s: 1.2, gap: 0.2, jitterZ: 3 });  // the village grove behind
    for (const sx of [-1, 1]) {                                        // trees and bamboo down both sides
      for (let z = 3; z > -6; z -= 2.2) out.push({ kind: ts[Math.floor(r() * ts.length)]!, x: sx * (5.4 + r() * 2), z: z + r(), s: 0.9 + r() * 0.3, v: Math.floor(r() * 4) });
      if (fk) out.push({ kind: fk, x: sx * 5, z: -2.2, rotY: Math.PI / 2 });
    }
    const fest = set.pieces.map((p) => p.kind).filter((k) => /wedding|double-happiness|balloon|lantern|peach-blossom|kumquat|tet-|banh-chung|firecracker|lion-dance/.test(k));
    if (fest.length) scatter(out, only(fest), 8, -6, 6, -4.2, 0.5, r, clear);   // the party fills the yard
    scatter(out, only(snowy ? [...SNOW, "firewood-stack", "crates", "log", "rocks", "well", "sacks"] : YARD), 26, -5, 5, -4.5, 3.5, r, clear);           // the yard
  } else if (place === "nature") {
    const ts = snowy ? only(["snow-pine", "pine-tree", "cypress-tree", "snow-pine", "snowy-bare-oak"]) : trees.length ? [...trees, ...only(FOREST_TREES)] : only(FOREST_TREES);
    // the wood starts a few steps behind the cast (a tree right behind them is a green wall in a medium shot) and thickens
    for (const z of [-8.5, -11.5, -15, -19, -24]) row(out, ts, -34, 34, z, r, { gap: 0.4 + r() * 1.6, jitterZ: 2, s: 0.9 + (-z) * 0.015 });
    for (const sx of [-1, 1]) for (let z = 1; z > -7; z -= 2.2) out.push({ kind: ts[Math.floor(r() * ts.length)]!, x: sx * (8 + r() * 3), z, s: 0.9 + r() * 0.2, v: Math.floor(r() * 4) });
    scatter(out, only(snowy ? [...SNOW, ...WILD.slice(0, 4)] : WILD), 30, -8, 8, -6, 3.5, r, clear);
    scatter(out, only(WILD_BIG), 2, -14, 14, -14, -9, r);
  } else if (place === "undersea") {
    // the sea floor: reef and kelp close round the cast, rock arches and wrecks further off, fish over it all
    const REEF = ["branching-coral-cluster", "brain-coral-sea-fan", "anemone-clownfish", "seahorse-seagrass", "pufferfish-urchin-rocks", "starfish-shell-sand-patch",
      "pearl-oyster-bed", "octopus-on-rock", "anchor-chain-seabed", "sunken-amphora-jars", "coral-reef", "giant-clam", "seaweed"];
    scatter(out, only(REEF), 26, -9, 9, -7, 3, r, clear);
    row(out, only(["giant-kelp-forest", "reef-rock-arch-coral", "giant-kelp-forest", "branching-coral-cluster"]), -26, 26, -11, r, { gap: 0.8, jitterZ: 2 });
    row(out, only(["giant-kelp-forest", "reef-rock-arch-coral", "sunken-ship-bow"]), -36, 36, -20, r, { gap: 2.5, jitterZ: 3, s: 1.3 });
    scatter(out, only(["fish-school-swirl", "glowing-jellyfish-group", "swimming-sea-turtle"]), 4, -10, 10, -14, -5, r);
    for (const sx of [-1, 1]) for (let z = 3; z > -6; z -= 2.6) if (has("giant-kelp-forest")) out.push({ kind: "giant-kelp-forest", x: sx * (6 + r() * 2), z, s: 0.9 + r() * 0.3, v: Math.floor(r() * 4) });
  } else if (place === "beach") {
    scatter(out, only(BEACH), 20, -10, 10, -7, 3, r, clear);
    for (const sx of [-1, 1]) for (let z = 3; z > -6; z -= 2.5) out.push({ kind: has("coconut-tree") ? "coconut-tree" : "palm-tree", x: sx * (6 + r() * 2), z, s: 1 + r() * 0.3, v: Math.floor(r() * 4) });
  } else if (place === "room") {
    const own = set.pieces.map((p) => p.kind).join(" ");
    const ship = SPACE_SHIP.test(own);
    const trade = ship ? { test: SPACE_SHIP, floor: SHIP_FLOOR, wall: SHIP_WALL } : Object.values(ROOMS).find((t) => t.test.test(own));
    const ks = only(trade ? trade.floor : set.style === "modern" ? ROOM_MODERN : [...ROOM_OLD, ...ROOM_OLD2]);
    row(out, ks, -5, 5, -4.2, r, { gap: 0.35, deck: true });          // against the back wall
    for (const sx of [-1, 1]) sideRow(out, [...ks].sort(() => r() - 0.5).slice(0, 5), sx * 5.0, 1.5, -3.8, r);
    // a second, nearer layer on both sides of the cast: the room reads lived-in, not a stage with furniture against the wall
    const small = ks.filter((k) => (PROP_GEO[k]?.w ?? 600) < 520);
    for (const sx of [-1, 1]) for (const z of [-2.7, -0.6]) if (small.length && r() < 0.85) out.push({ kind: small[Math.floor(r() * small.length)]!, x: sx * (3.6 + r() * 0.9), z, v: Math.floor(r() * 4), rotY: -sx * 0.35 });
    // on the back wall: windows, a door, pictures / scrolls / a clock (their drawings hang themselves at height)
    const wall = only(trade ? trade.wall : set.style === "modern" ? WALL_MODERN : WALL_OLD);
    if (ship && has("airlock-door")) out.push({ kind: "airlock-door", x: r() < 0.5 ? -3.6 : 3.6, z: -4.72 });
    else if (has("door")) out.push({ kind: "door", x: set.door !== undefined ? (set.door - 0.5) * 9 : (r() < 0.5 ? -3.6 : 3.6), z: -4.72 });
    for (const x of [-3.4, -1.1, 1.1, 3.4]) if (wall.length && r() < 0.8) out.push({ kind: wall[Math.floor(r() * wall.length)]!, x: x + (r() - 0.5) * 0.6, z: -4.74, v: Math.floor(r() * 4) });
    // a second, higher band of small hangings (pictures, scrolls, a calendar, a clock): a vertical Short sees the wall up to
    // the ceiling behind a close shot, and it was a bare beige field over every face (user 2026-12-18 "bố cục rất tệ")
    const HIGH = only(set.style === "modern" ? ["wall-picture", "wall-clock", "wall-art-trio", "wall-calendar", "certificate-wall"]
      : ["wall-scroll", "wall-picture", "ancestor-portraits", "tear-off-day-calendar", "wall-clock", "wall-lantern"]);
    for (const x of [-4.2, -2.25, 0, 2.25, 4.2]) if (HIGH.length && r() < 0.85) out.push({ kind: HIGH[Math.floor(r() * HIGH.length)]!, x: x + (r() - 0.5) * 0.5, y: 1.15 + r() * 0.35, z: -4.745, s: 0.8 + r() * 0.2, v: Math.floor(r() * 4) });
  } else if (place === "moon") {
    // grey dust and rocks to the horizon, craters, nothing that grows; a big planet hangs far off in the black sky
    scatter(out, only(["moon-rocks", "impact-crater", "moon-rocks", "rocks", "rock"]), 22, -10, 10, -8, 3, r, clear);
    row(out, only(["impact-crater", "moon-rocks", "impact-crater"]), -30, 30, -14, r, { gap: 1.5, jitterZ: 3 });
    if (has("planet-in-sky") && !set.pieces.some((p) => p.kind === "planet-in-sky")) out.push({ kind: "planet-in-sky", x: (r() - 0.5) * 8, y: 3, z: -46, s: 3, glow: true });
  } else if (place === "alien") {
    // an alien world: glowing crystals and strange plants round the cast, giant mushroom trees behind, a ringed planet above
    const near = only(["glowing-alien-crystals", "alien-plant", "rocks", "glowing-alien-crystals", "alien-plant", "rock"]);
    scatter(out, near, 20, -10, 10, -7, 3, r, clear);
    for (const z of [-10, -15]) row(out, only(["alien-mushroom-tree", "glowing-alien-crystals", "alien-mushroom-tree", "alien-plant"]), -30, 30, z, r, { gap: 1, jitterZ: 2 });
    for (const sx of [-1, 1]) for (let z = 2; z > -6; z -= 2.8) if (has("alien-mushroom-tree")) out.push({ kind: r() < 0.5 ? "alien-mushroom-tree" : "alien-plant", x: sx * (7 + r() * 2), z, s: 0.9 + r() * 0.3, v: Math.floor(r() * 4) });
    if (has("ringed-planet") && !set.pieces.some((p) => p.kind === "ringed-planet")) out.push({ kind: "ringed-planet", x: (r() - 0.5) * 8, y: 3, z: -46, s: 3, glow: true });
  } else if (place === "ruins") {
    // the end of the world: rows of burnt-out buildings, toppled towers, wrecks and rubble, fires here and there
    const ruins = only(["ruined-city-block", "toppled-skyscraper", "ruined-city-block"]);
    row(out, ruins, -34, 34, -13, r, { gap: 0.3, jitterZ: 2 });
    sideRow(out, ruins, -7.5, 3, -10, r);
    sideRow(out, ruins, 7.5, 3, -10, r);
    row(out, ruins, -44, 44, -26, r, { s: 1.3, gap: 0.2 });
    scatter(out, only(["burnt-out-car", "rocks", "rock", "burnt-out-car", "lava-earth-crack", "rocks"]), 16, -8, 8, -8, 2.5, r, clear);
    if (has("fireball-explosion") && r() < 0.6) out.push({ kind: "fireball-explosion", x: (r() < 0.5 ? -1 : 1) * (6 + r() * 4), z: -16, s: 1.4 });
  } else if (place === "future") {
    // a city of glass towers on three sides, hover cars and patrol robots on a clean plaza
    const towers = only(["futuristic-glass-tower"]);
    row(out, towers, -30, 30, -12, r, { gap: 0.6, jitterZ: 2 });
    sideRow(out, towers, -7, 3, -9, r);
    sideRow(out, towers, 7, 3, -9, r);
    row(out, towers, -40, 40, -24, r, { s: 1.3, gap: 0.4 });
    scatter(out, only(["hover-car", "patrol-robot", "bench", "potted-plant", "hover-car", "lamp-post"]), 14, -7, 7, -7, 2, r, clear);
  } else if (/heaven-court|but-apparition-cloud|moon-rabbit-pounding/.test(set.pieces.map((p) => p.kind).join(" "))) {
    // the heavens: nothing grows here — a few clouds and lanterns round the gate
    scatter(out, only(["palace-lantern-stands", "honour-parasols", "incense-burner", "but-apparition-cloud-lotus"]), 6, -8, 8, -7, -1, r, clear);
  } else {
    const ts = trees.length ? trees : only(["big-tree", "bush", "pine-tree"]);
    row(out, ts, -30, 30, -10, r, { gap: 1, jitterZ: 3 });
    scatter(out, only(WILD), 20, -9, 9, -7, 3, r, clear);
  }
  // pieces drawn with their front at the side rows must not stand in the camera's way
  // nothing generated may stand between the cast and a landmark
  const blocks = (p: Piece3) => marks.some((m) => p !== m && !set.pieces.some((q) => q.kind === p.kind) && p.z > m.z && p.z < -3.2
    && Math.abs(p.x - m.x) < widthOf(m.kind, m.s ?? 1) / 2 + 1);
  return { place, pieces: out.filter((p) => has(p.kind) && !blocks(p)) };
}
