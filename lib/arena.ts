import { createArenaTacticalMap } from "./arena-map.ts";

import type {
  ArenaBiomeId,
  ArenaHazard,
  ArenaResource,
  ArenaState,
  ArenaWeatherId,
  ArenaWeatherState
} from "./model.ts";

export type RandomSource = () => number;

interface WeatherOption { id: ArenaWeatherId; weight: number; }
interface WeatherProfile extends Omit<ArenaWeatherState, "temperatureC"> {
  minTemperature: number;
  maxTemperature: number;
}
interface BiomeDefinition {
  id: ArenaBiomeId;
  name: string;
  arenaNames: readonly string[];
  description: string;
  climate: string;
  weight: number;
  weatherPool: readonly WeatherOption[];
  resources: readonly Omit<ArenaResource, "abundance">[];
  hazards: readonly Omit<ArenaHazard, "severity">[];
}

const WEATHER_PROFILES: Record<ArenaWeatherId, WeatherProfile> = {
  clair: { id: "clair", label: "Ciel dégagé", icon: "☀", description: "Une lumière franche éclaire l'arène.", minTemperature: 14, maxTemperature: 30, intensity: "faible" },
  pluie: { id: "pluie", label: "Pluie persistante", icon: "☂", description: "La pluie rend les chemins glissants et les abris précieux.", minTemperature: 5, maxTemperature: 19, intensity: "moderee" },
  orage: { id: "orage", label: "Orage", icon: "ϟ", description: "Les éclairs et le tonnerre rendent les déplacements dangereux.", minTemperature: 9, maxTemperature: 23, intensity: "forte" },
  brouillard: { id: "brouillard", label: "Brouillard dense", icon: "≋", description: "La visibilité chute et les silhouettes disparaissent rapidement.", minTemperature: 1, maxTemperature: 15, intensity: "moderee" },
  neige: { id: "neige", label: "Chutes de neige", icon: "❄", description: "La neige recouvre les traces et ralentit les déplacements.", minTemperature: -16, maxTemperature: 1, intensity: "forte" },
  canicule: { id: "canicule", label: "Canicule", icon: "☼", description: "La chaleur épuise les tributs et raréfie l'eau accessible.", minTemperature: 29, maxTemperature: 43, intensity: "forte" },
  vent: { id: "vent", label: "Rafales de vent", icon: "〰", description: "Des rafales secouent les abris et soulèvent la poussière.", minTemperature: 3, maxTemperature: 21, intensity: "moderee" },
  cendres: { id: "cendres", label: "Pluie de cendres", icon: "◇", description: "Une fine couche de cendres réduit la visibilité et irrite la respiration.", minTemperature: 8, maxTemperature: 31, intensity: "forte" },
  grele: { id: "grele", label: "Grêle", icon: "✧", description: "Des grêlons frappent le sol et exposent les tributs sans abri.", minTemperature: -1, maxTemperature: 12, intensity: "forte" },
  gel: { id: "gel", label: "Gel mordant", icon: "❄", description: "Le froid s'intensifie dès que la lumière baisse.", minTemperature: -22, maxTemperature: -5, intensity: "forte" }
};

export const BIOME_LIBRARY: readonly BiomeDefinition[] = [
  {
    id: "foret_boreale", name: "Forêt boréale", arenaNames: ["Le domaine des pins brisés", "La sylve des échos"],
    description: "Une forêt profonde de conifères, de clairières humides et de ruisseaux dissimulés sous les racines.",
    climate: "Frais et humide", weight: 1,
    weatherPool: [{ id: "clair", weight: 22 }, { id: "pluie", weight: 20 }, { id: "brouillard", weight: 30 }, { id: "vent", weight: 16 }, { id: "orage", weight: 12 }],
    resources: [
      { id: "forest_berries", label: "Baies sauvages", description: "Petits fruits comestibles à reconnaître avec prudence." },
      { id: "forest_water", label: "Eau de source", description: "Des ruisseaux permettent de remplir une gourde." },
      { id: "forest_herbs", label: "Plantes médicinales", description: "Des feuilles utiles pour nettoyer et protéger une blessure." },
      { id: "forest_wood", label: "Bois sec", description: "Des branches pour construire un abri ou un feu." }
    ],
    hazards: [
      { id: "forest_roots", label: "Racines traîtresses", description: "Des racines couvertes de mousse rendent les sentiers irréguliers." },
      { id: "forest_predators", label: "Prédateurs forestiers", description: "Des animaux suivent les odeurs et les traces des tributs." }
    ]
  },
  {
    id: "desert_rouge", name: "Désert rouge", arenaNames: ["La mer de verre", "Les dunes du soleil noir"],
    description: "Des dunes rouges s'étendent à perte de vue. Les rares abris projettent une ombre très recherchée.",
    climate: "Aride et brûlant", weight: 1,
    weatherPool: [{ id: "clair", weight: 18 }, { id: "canicule", weight: 42 }, { id: "vent", weight: 28 }, { id: "orage", weight: 12 }],
    resources: [
      { id: "desert_water", label: "Réserve d'eau", description: "Une poche d'eau rare, dissimulée dans le sable." },
      { id: "desert_cactus", label: "Cactus comestibles", description: "Une source de liquide et de nourriture après préparation." },
      { id: "desert_shelter", label: "Abri d'ombre", description: "Un renfoncement rocheux protège du soleil." }
    ],
    hazards: [
      { id: "desert_sand", label: "Sables mouvants", description: "Le sol cède sous le poids et peut engloutir un tribut." },
      { id: "desert_heat", label: "Chaleur extrême", description: "L'exposition au soleil provoque rapidement épuisement et déshydratation." }
    ]
  },
  {
    id: "toundra", name: "Toundra gelée", arenaNames: ["Le royaume du givre", "Les plaines du dernier hiver"],
    description: "Une étendue de glace, de neige et de roches où chaque déplacement coûte de l'énergie.",
    climate: "Polaire", weight: 1,
    weatherPool: [{ id: "neige", weight: 38 }, { id: "gel", weight: 28 }, { id: "vent", weight: 20 }, { id: "brouillard", weight: 10 }, { id: "clair", weight: 4 }],
    resources: [
      { id: "tundra_ice", label: "Glace à fondre", description: "De l'eau peut être obtenue en faisant fondre la glace." },
      { id: "tundra_lichen", label: "Lichens", description: "Une végétation rare, utile pour se nourrir avec précaution." },
      { id: "tundra_shelter", label: "Abri de neige", description: "Une cavité protège temporairement du vent glacial." }
    ],
    hazards: [
      { id: "tundra_crevasse", label: "Crevasses cachées", description: "Une couche de neige masque des fissures profondes." },
      { id: "tundra_frost", label: "Froid mordant", description: "Le gel menace les tributs qui restent immobiles trop longtemps." }
    ]
  },
  {
    id: "marais", name: "Marais brumeux", arenaNames: ["Les eaux dormantes", "Le labyrinthe des roseaux"],
    description: "Des mares troubles, des roseaux serrés et des îlots mouvants composent un labyrinthe silencieux.",
    climate: "Très humide", weight: 1,
    weatherPool: [{ id: "brouillard", weight: 32 }, { id: "pluie", weight: 30 }, { id: "orage", weight: 16 }, { id: "vent", weight: 12 }, { id: "clair", weight: 10 }],
    resources: [
      { id: "swamp_reeds", label: "Roseaux solides", description: "Des tiges pour fabriquer des liens ou réparer un abri." },
      { id: "swamp_water", label: "Eau filtrable", description: "Une eau qui doit être traitée avant consommation." },
      { id: "swamp_medicinal", label: "Herbes médicinales", description: "Des plantes utiles en petite quantité." }
    ],
    hazards: [
      { id: "swamp_bog", label: "Tourbières profondes", description: "Une surface apparemment solide peut se transformer en piège." },
      { id: "swamp_miasma", label: "Vapeurs toxiques", description: "Des émanations irritantes stagnent près des eaux mortes." }
    ]
  },
  {
    id: "volcan", name: "Champ volcanique", arenaNames: ["Le cratère rouge", "Les terres de cendre"],
    description: "Des coulées anciennes, des roches coupantes et des évents de vapeur entourent un volcan dormant.",
    climate: "Chaud et instable", weight: 1,
    weatherPool: [{ id: "cendres", weight: 38 }, { id: "canicule", weight: 22 }, { id: "vent", weight: 18 }, { id: "orage", weight: 14 }, { id: "clair", weight: 8 }],
    resources: [
      { id: "volcanic_obsidian", label: "Obsidienne", description: "Une roche vitreuse pouvant servir d'outil tranchant." },
      { id: "volcanic_ore", label: "Minerais", description: "Des fragments métalliques utilisables pour bricoler." },
      { id: "volcanic_shelter", label: "Abri de basalte", description: "Une cavité rocheuse coupe le vent et les cendres." }
    ],
    hazards: [
      { id: "volcanic_gas", label: "Fumerolles toxiques", description: "Des poches de gaz s'échappent des fissures." },
      { id: "volcanic_cracks", label: "Fissures brûlantes", description: "La roche peut être instable et conserver une forte chaleur." }
    ]
  },
  {
    id: "cite_ruinee", name: "Cité en ruines", arenaNames: ["Les rues englouties", "Le quartier des tours creuses"],
    description: "Des immeubles éventrés, des tunnels et des places désertes forment un terrain urbain imprévisible.",
    climate: "Variable", weight: 1,
    weatherPool: [{ id: "pluie", weight: 22 }, { id: "orage", weight: 20 }, { id: "brouillard", weight: 18 }, { id: "vent", weight: 20 }, { id: "clair", weight: 20 }],
    resources: [
      { id: "city_medkit", label: "Trousse médicale", description: "Des pansements et du matériel de premiers secours." },
      { id: "city_canned", label: "Conserves", description: "Des aliments protégés dans des boîtes métalliques." },
      { id: "city_scrap", label: "Pièces métalliques", description: "Des éléments pour renforcer un abri ou réparer un outil." }
    ],
    hazards: [
      { id: "city_collapse", label: "Bâtiments instables", description: "Des planchers et des façades menacent de s'effondrer." },
      { id: "city_wires", label: "Câbles sous tension", description: "Des fils dénudés peuvent encore être alimentés." }
    ]
  },
  {
    id: "prairie_florale", name: "Prairie florale", arenaNames: ["Le jardin des épines", "La vallée des fleurs hautes"],
    description: "Une prairie lumineuse cache des fleurs urticantes, des insectes et quelques sources discrètes.",
    climate: "Doux et changeant", weight: 1,
    weatherPool: [{ id: "clair", weight: 38 }, { id: "pluie", weight: 20 }, { id: "vent", weight: 16 }, { id: "brouillard", weight: 14 }, { id: "orage", weight: 12 }],
    resources: [
      { id: "meadow_flowers", label: "Fleurs comestibles", description: "Des fleurs identifiées comme non toxiques." },
      { id: "meadow_spring", label: "Petite source", description: "Un point d'eau caché dans les hautes herbes." },
      { id: "meadow_herbs", label: "Plantes apaisantes", description: "Des feuilles pouvant soulager les irritations." }
    ],
    hazards: [
      { id: "meadow_thorns", label: "Ronces et épines", description: "Des tiges coupantes blessent ceux qui traversent les massifs." },
      { id: "meadow_swarm", label: "Essaims d'insectes", description: "Des insectes agressifs défendent certaines zones fleuries." }
    ]
  },
  {
    id: "haute_montagne", name: "Haute montagne", arenaNames: ["Les aiguilles noires", "Le cirque des vents"],
    description: "Des crêtes étroites dominent des vallées abruptes. Les abris se trouvent rarement à proximité.",
    climate: "Froid et venteux", weight: 1,
    weatherPool: [{ id: "vent", weight: 28 }, { id: "neige", weight: 22 }, { id: "brouillard", weight: 20 }, { id: "clair", weight: 18 }, { id: "orage", weight: 12 }],
    resources: [
      { id: "mountain_spring", label: "Source de montagne", description: "Une eau claire coule entre les rochers." },
      { id: "mountain_cave", label: "Abri rocheux", description: "Une cavité protège du vent et des précipitations." },
      { id: "mountain_ore", label: "Fragments de minerai", description: "Des pierres et minerais à récupérer." }
    ],
    hazards: [
      { id: "mountain_rockfall", label: "Chutes de pierres", description: "Des blocs se détachent des parois instables." },
      { id: "mountain_cliff", label: "Falaises abruptes", description: "Un pas de côté peut entraîner une longue chute." }
    ]
  },
  {
    id: "jungle", name: "Jungle dense", arenaNames: ["La canopée des ombres", "Le cœur vert"],
    description: "Une végétation épaisse étouffe les sons et masque des animaux ainsi que des plantes dangereuses.",
    climate: "Tropical et humide", weight: 1,
    weatherPool: [{ id: "pluie", weight: 34 }, { id: "orage", weight: 22 }, { id: "brouillard", weight: 18 }, { id: "clair", weight: 16 }, { id: "vent", weight: 10 }],
    resources: [
      { id: "jungle_fruit", label: "Fruits tropicaux", description: "Des fruits à identifier avant de les consommer." },
      { id: "jungle_vines", label: "Lianes résistantes", description: "Des fibres pour attacher ou renforcer un abri." },
      { id: "jungle_medicinal", label: "Écorces médicinales", description: "Des écorces utilisées pour préparer des soins." }
    ],
    hazards: [
      { id: "jungle_venom", label: "Insectes venimeux", description: "Des insectes se dissimulent dans les feuilles et les troncs." },
      { id: "jungle_predators", label: "Faune prédatrice", description: "Des animaux suivent les tributs à travers la végétation." }
    ]
  },
  {
    id: "littoral", name: "Littoral rocheux", arenaNames: ["La côte des naufragés", "Les falaises salées"],
    description: "Des plages étroites alternent avec des rochers, des grottes et des falaises battues par les vagues.",
    climate: "Marin et venteux", weight: 1,
    weatherPool: [{ id: "clair", weight: 28 }, { id: "vent", weight: 24 }, { id: "brouillard", weight: 20 }, { id: "pluie", weight: 16 }, { id: "orage", weight: 12 }],
    resources: [
      { id: "coast_shellfish", label: "Coquillages", description: "Une source de nourriture à récolter à marée basse." },
      { id: "coast_water", label: "Eau douce", description: "Une source d'eau dissimulée derrière les rochers." },
      { id: "coast_driftwood", label: "Bois flotté", description: "Des morceaux de bois pour construire un abri." }
    ],
    hazards: [
      { id: "coast_tide", label: "Marée montante", description: "La mer peut couper une retraite et piéger les tributs." },
      { id: "coast_cliff", label: "Falaises friables", description: "Les bords rocheux s'effritent sous les pas." }
    ]
  },
  {
    id: "canyon", name: "Canyon aride", arenaNames: ["Les gorges du silence", "Le défilé rouge"],
    description: "Des couloirs de roche étroits s'ouvrent sur des ravins profonds et des passages sans issue.",
    climate: "Sec avec des pluies brutales", weight: 1,
    weatherPool: [{ id: "clair", weight: 32 }, { id: "canicule", weight: 22 }, { id: "vent", weight: 18 }, { id: "orage", weight: 16 }, { id: "pluie", weight: 12 }],
    resources: [
      { id: "canyon_shade", label: "Abri sous roche", description: "Une alcôve protège du soleil et des regards." },
      { id: "canyon_water", label: "Poche d'eau", description: "Une réserve cachée dans une faille rocheuse." },
      { id: "canyon_mineral", label: "Pierres utiles", description: "Des éclats minéraux pour fabriquer des outils simples." }
    ],
    hazards: [
      { id: "canyon_fall", label: "Éboulements", description: "Des blocs de pierre peuvent dévaler les parois." },
      { id: "canyon_flood", label: "Crues soudaines", description: "Un orage lointain peut remplir les gorges en quelques minutes." }
    ]
  },
  {
    id: "plaine_salee", name: "Plaine salée", arenaNames: ["La plaine blanche", "Le désert des miroirs"],
    description: "Une croûte de sel réfléchit le soleil. Les repères se ressemblent et l'eau est presque introuvable.",
    climate: "Sec et éblouissant", weight: 1,
    weatherPool: [{ id: "clair", weight: 30 }, { id: "vent", weight: 28 }, { id: "canicule", weight: 26 }, { id: "brouillard", weight: 10 }, { id: "orage", weight: 6 }],
    resources: [
      { id: "salt_crystals", label: "Cristaux de sel", description: "Des minéraux utiles en petite quantité." },
      { id: "salt_plants", label: "Plantes résistantes", description: "Une végétation rare adaptée au sol salé." },
      { id: "salt_water", label: "Eau souterraine", description: "Une poche d'eau difficile à atteindre." }
    ],
    hazards: [
      { id: "salt_dust", label: "Poussière saline", description: "Le vent soulève des particules qui irritent les yeux et la gorge." },
      { id: "salt_crust", label: "Croûte fragile", description: "Le sol masque parfois des bassins de saumure." }
    ]
  }
];

export function safeRandom(random: RandomSource): number {
  const value = random();
  if (!Number.isFinite(value)) return 0;
  return Math.min(0.999999999, Math.max(0, value));
}

function weightedPick<T>(items: readonly T[], random: RandomSource, weightOf: (item: T) => number): T {
  if (items.length === 0) throw new Error("Aucun élément disponible pour générer l'arène.");
  const weights = items.map((item) => Math.max(0, weightOf(item)));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (total <= 0) return items[0];
  let cursor = safeRandom(random) * total;
  for (let index = 0; index < items.length; index += 1) {
    cursor -= weights[index];
    if (cursor < 0) return items[index];
  }
  return items[items.length - 1];
}

function createWeather(id: ArenaWeatherId, random: RandomSource): ArenaWeatherState {
  const profile = WEATHER_PROFILES[id];
  const temperatureC = profile.minTemperature + Math.floor(safeRandom(random) * (profile.maxTemperature - profile.minTemperature + 1));
  return {
    id: profile.id,
    label: profile.label,
    icon: profile.icon,
    description: profile.description,
    temperatureC,
    intensity: profile.intensity
  };
}

function chooseBiomeWeather(biome: BiomeDefinition, random: RandomSource, currentWeatherId?: ArenaWeatherId): ArenaWeatherState {
  const options = biome.weatherPool.filter((option) => option.id !== currentWeatherId);
  const selected = weightedPick(options.length ? options : biome.weatherPool, random, (option) => option.weight);
  return createWeather(selected.id, random);
}

function createResources(biome: BiomeDefinition, random: RandomSource): ArenaResource[] {
  return biome.resources.map((resource) => {
    const roll = safeRandom(random);
    const abundance = roll < 0.24 ? "rare" : roll > 0.72 ? "abondante" : "moderee";
    return { ...resource, abundance };
  });
}

function createHazards(biome: BiomeDefinition, random: RandomSource): ArenaHazard[] {
  return biome.hazards.map((hazard) => {
    const roll = safeRandom(random);
    const severity = roll < 0.2 ? "moderee" : roll > 0.82 ? "extreme" : "elevee";
    return { ...hazard, severity };
  });
}

export function generateArena(random: RandomSource = Math.random, now = new Date(), weatherEnabled = true): ArenaState {
  const biome = weightedPick(BIOME_LIBRARY, random, (entry) => entry.weight);
  const arenaName = biome.arenaNames[Math.floor(safeRandom(random) * biome.arenaNames.length)] ?? biome.arenaNames[0];
  const weather = weatherEnabled
    ? chooseBiomeWeather(biome, random)
    : { id: "clair" as const, label: "Météo neutralisée", icon: "—", description: "La météo dynamique est désactivée pour cette partie.", temperatureC: 20, intensity: "faible" as const };
  return {
    biomeId: biome.id,
    biomeName: biome.name,
    arenaName,
    description: biome.description,
    climate: biome.climate,
    weatherEnabled,
    weather,
    weatherHistory: weatherEnabled ? [{ day: 1, weather }] : [],
    generatedAt: now.toISOString(),
    resources: createResources(biome, random),
    hazards: createHazards(biome, random), tacticalMap:createArenaTacticalMap(biome.id,Math.floor(safeRandom(random)*4294967295))
  };
}

export function advanceArenaWeather(arena: ArenaState, day: number, random: RandomSource = Math.random): ArenaState {
  if (!arena.weatherEnabled || day <= 1) return arena;
  const latest = arena.weatherHistory[arena.weatherHistory.length - 1];
  if (latest && latest.day >= day) return arena;
  const biome = BIOME_LIBRARY.find((entry) => entry.id === arena.biomeId);
  if (!biome) return arena;
  const weather = chooseBiomeWeather(biome, random, arena.weather.id);
  return {
    ...arena,
    weather,
    weatherHistory: [...arena.weatherHistory, { day, weather }].slice(-30)
  };
}
