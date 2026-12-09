export interface DistrictProfile {
  district: number;
  industry: string;
  landscape: string;
  signal: string;
  symbol: string;
  emblem: string;
  pantoneName: string;
  pantoneCode: string;
  accent: string;
  deep: string;
  description: string;
}

/**
 * Identités de décor conçues pour L'Expiation.
 * Les industries reprennent les activités attribuées aux districts dans l'univers ;
 * les couleurs et les paysages sont une interprétation visuelle originale du jeu.
 */
export const DISTRICT_PROFILES = [
  { district: 1, industry: "Luxe et haute couture", landscape: "Avenues des maisons de prestige", signal: "LUXE", symbol: "✧", emblem: "/media/panem/emblems/district-01-poster.jpg", pantoneName: "Grenoble Green", pantoneCode: "15-0544", accent: "#d8bd78", deep: "#57442b", description: "Vitrines éclatantes, ateliers de joaillerie et façades cérémonielles. Le secteur fournit les objets de luxe qui font la réputation du Capitole." },
  { district: 2, industry: "Maçonnerie et défense", landscape: "Carrières et citadelles de pierre", signal: "PIERRE", symbol: "◈", emblem: "/media/panem/emblems/district-02-poster.jpg", pantoneName: "Dewberry", pantoneCode: "18-3533", accent: "#c28b76", deep: "#55352e", description: "Carrières monumentales, ateliers de taille et places d'entraînement. Le district est associé à la pierre, au bâtiment et aux forces de maintien de l'ordre." },
  { district: 3, industry: "Technologie et électronique", landscape: "Ateliers des circuits et des machines", signal: "TECH", symbol: "⌘", emblem: "/media/panem/emblems/district-03-poster.jpg", pantoneName: "Campanula", pantoneCode: "18-4141", accent: "#80c2d6", deep: "#274753", description: "Lignes d'assemblage, panneaux lumineux et ateliers de précision. Les écrans, circuits et mécanismes rythment le paysage industriel." },
  { district: 4, industry: "Pêche et aquaculture", landscape: "Ports, criques et halles marines", signal: "MER", symbol: "≋", emblem: "/media/panem/emblems/district-04-poster.jpg", pantoneName: "Blue Coral", pantoneCode: "19-4526", accent: "#73c7bd", deep: "#24534e", description: "Quais salés, filets suspendus et maisons tournées vers l'océan. La mer nourrit le district et façonne ses savoir-faire." },
  { district: 5, industry: "Production d'énergie", landscape: "Centrales et pylônes de transmission", signal: "ÉNERGIE", symbol: "ϟ", emblem: "/media/panem/emblems/district-05-poster.jpg", pantoneName: "Puffin’s Bill", pantoneCode: "16-1363", accent: "#e5c36d", deep: "#594624", description: "Centrales, transformateurs et lignes à haute tension composent un paysage technique parcouru de signaux électriques." },
  { district: 6, industry: "Transport", landscape: "Gares, voies et ateliers ferroviaires", signal: "RAIL", symbol: "➤", emblem: "/media/panem/emblems/district-06-poster.jpg", pantoneName: "Dusty Blue", pantoneCode: "16-4010", accent: "#a9bac6", deep: "#3d4a53", description: "Gares industrielles, dépôts et voies ferrées relient les secteurs. Le mouvement des marchandises est au cœur de son identité." },
  { district: 7, industry: "Exploitation forestière", landscape: "Forêts profondes et scieries", signal: "BOIS", symbol: "♧", emblem: "/media/panem/emblems/district-07-poster.jpg", pantoneName: "Caramel Café", pantoneCode: "18-1148", accent: "#91b47b", deep: "#334a32", description: "Pins immenses, chemins forestiers et scieries. Le bois structure les ateliers, les habitations et l'horizon du district." },
  { district: 8, industry: "Textiles et confection", landscape: "Filatures et ateliers de tissage", signal: "TISSU", symbol: "▤", emblem: "/media/panem/emblems/district-08-poster.jpg", pantoneName: "Shell Coral", pantoneCode: "15-1334", accent: "#ce9dbb", deep: "#51374e", description: "Filatures, métiers à tisser et longues salles de coupe. Les étoffes et les vêtements sortent de ses ateliers." },
  { district: 9, industry: "Céréales et grains", landscape: "Silos et plaines dorées", signal: "GRAIN", symbol: "✳", emblem: "/media/panem/emblems/district-09-poster.jpg", pantoneName: "Lemon Drop", pantoneCode: "12-0736", accent: "#dbb16c", deep: "#5b472b", description: "Plaines cultivées, greniers et silos dominent le paysage. Le district assure la production et le stockage des céréales." },
  { district: 10, industry: "Élevage et bétail", landscape: "Pâturages et fermes d'élevage", signal: "BÉTAIL", symbol: "♜", emblem: "/media/panem/emblems/district-10-poster.jpg", pantoneName: "Bossa Nova", pantoneCode: "18-1547", accent: "#c99672", deep: "#563b2f", description: "Pâturages, enclos et bâtiments d'élevage forment un territoire rural où le bétail et les soins aux animaux sont essentiels." },
  { district: 11, industry: "Agriculture et vergers", landscape: "Champs, vergers et serres", signal: "RÉCOLTE", symbol: "❋", emblem: "/media/panem/emblems/district-11-poster.jpg", pantoneName: "Pesto", pantoneCode: "18-0228", accent: "#b4c77c", deep: "#394a2b", description: "Champs étendus, vergers et serres nourrissent Panem. Les cultures et les récoltes dominent le rythme du district." },
  { district: 12, industry: "Mines de charbon", landscape: "Cités minières et veines de charbon", signal: "CHARBON", symbol: "⛏", emblem: "/media/panem/emblems/district-12-poster.jpg", pantoneName: "Black Onyx", pantoneCode: "19-4003", accent: "#b7a99a", deep: "#34312f", description: "Terrils, galeries minières et quartiers ouvriers composent un paysage de schiste et de charbon. Les mines façonnent son quotidien." }
] as const satisfies readonly DistrictProfile[];

export function getDistrictProfile(district: number): typeof DISTRICT_PROFILES[number] {
  return DISTRICT_PROFILES.find((profile) => profile.district === district) ?? DISTRICT_PROFILES[DISTRICT_PROFILES.length - 1];
}
