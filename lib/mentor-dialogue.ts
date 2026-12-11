import type { SimulationEventLog, SimulationState, Tribute } from "./model.ts";
import { seedFromText } from "./arena-map.ts";

export interface MentorProfile {
  id: string;
  name: string;
  district: number;
  age: number;
  experienceYears: number;
  background: string;
  temperament: string;
  register: string;
  voice: "direct" | "analytique" | "imagé" | "ironique" | "prudent" | "chaleureux" | "technique" | "réservé" | "vif" | "méthodique" | "franc" | "diplomate";
}

export interface MentorChatMessage {
  id: string;
  author: string;
  district: number | null;
  kind: "mentor" | "player" | "system";
  text: string;
  sequence: number;
}

const ARCHETYPES: ReadonlyArray<Omit<MentorProfile, "id" | "district">> = [
  { name: "Lysandre Voss", age: 18, experienceYears: 0, background: "apprenti cartographe", temperament: "curieux et spontané", register: "familier", voice: "vif" },
  { name: "Mara Sorel", age: 35, experienceYears: 16, background: "ancienne intendante", temperament: "patiente et très observatrice", register: "posé", voice: "méthodique" },
  { name: "Ilyan Corbeau", age: 24, experienceYears: 4, background: "messager des hauts quartiers", temperament: "ironique et débrouillard", register: "piquant", voice: "ironique" },
  { name: "Nessa Valen", age: 29, experienceYears: 9, background: "soigneuse de district", temperament: "protectrice et lucide", register: "chaleureux", voice: "chaleureux" },
  { name: "Soren Delac", age: 21, experienceYears: 2, background: "ouvrier des ateliers", temperament: "franc et impatient", register: "direct", voice: "direct" },
  { name: "Aïna Merrow", age: 32, experienceYears: 12, background: "ancienne responsable de récoltes", temperament: "précise et prudente", register: "mesuré", voice: "analytique" },
  { name: "Tomas Rive", age: 27, experienceYears: 7, background: "guide des zones rurales", temperament: "imaginatif et indépendant", register: "imagé", voice: "imagé" },
  { name: "Eden Varga", age: 19, experienceYears: 1, background: "élève mécanicienne", temperament: "réservée mais perspicace", register: "sobre", voice: "réservé" },
  { name: "Noé Ardent", age: 34, experienceYears: 15, background: "ancien négociateur", temperament: "diplomate et calculateur", register: "élégant", voice: "diplomate" },
  { name: "Maëlle Kest", age: 26, experienceYears: 5, background: "technicienne des réseaux", temperament: "rationnelle et inventive", register: "technique", voice: "technique" },
  { name: "Ruben Solas", age: 30, experienceYears: 10, background: "ouvrier forestier", temperament: "calme et méfiant", register: "prudent", voice: "prudent" },
  { name: "June Arlow", age: 23, experienceYears: 3, background: "archiviste bénévole", temperament: "attentive et nuancée", register: "posé", voice: "franc" }
];

function hashIndex(value: string, length: number): number {
  return length > 0 ? seedFromText(value) % length : 0;
}

function peopleByDistrict(simulation: SimulationState): Map<number, Tribute[]> {
  const people = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const districts = new Map<number, Tribute[]>();
  for (const entry of simulation.roster) {
    const tribute = people.get(entry.tributeId);
    if (!tribute) continue;
    const bucket = districts.get(tribute.district) ?? [];
    bucket.push(tribute);
    districts.set(tribute.district, bucket);
  }
  return districts;
}

/** Un mentor simulé par district représenté ; jamais de PNJ dans une partie multijoueur. */
export function createMentorProfiles(simulation: SimulationState, mentorDistrict: number | null): MentorProfile[] {
  if (simulation.origin === "multijoueur") return [];
  const districts = [...peopleByDistrict(simulation).keys()]
    .filter((district) => district !== mentorDistrict)
    .sort((a, b) => a - b);
  const offset = hashIndex(simulation.id, ARCHETYPES.length);
  return districts.map((district, index) => {
    const archetype = ARCHETYPES[(index + offset) % ARCHETYPES.length];
    return {
      ...archetype,
      id: simulation.id + ":mentor:" + district,
      district
    };
  });
}

function message(
  id: string,
  author: string,
  district: number | null,
  kind: MentorChatMessage["kind"],
  text: string,
  sequence: number
): MentorChatMessage {
  return { id, author, district, kind, text, sequence };
}

/** Messages d'ouverture clairement attribués à des mentors fictifs locaux. */
export function buildMentorOpeningMessages(
  profiles: readonly MentorProfile[],
  simulation: SimulationState
): MentorChatMessage[] {
  if (profiles.length === 0 || simulation.origin === "multijoueur") return [];
  const latest = simulation.events[simulation.events.length - 1];
  return profiles.slice(0, Math.min(3, profiles.length)).map((profile, index) => {
    const lines = [
      "Je découvre encore cette arène. Je préfère observer les premières réactions avant de me prononcer.",
      "Je connais surtout le terrain de mon district, pas celui-ci. La carte va être intéressante à suivre.",
      "Je ne vais pas vendre une recette miracle. On verra ce que les tributs font réellement avec ce terrain."
    ];
    const text = latest?.sequence > 1 && index === 0
      ? "J'ai suivi le dernier signal : " + latest.title.toLocaleLowerCase("fr") + ". Je garde un œil sur les conséquences."
      : lines[(index + hashIndex(profile.id, lines.length)) % lines.length];
    return message("opening:" + profile.id, profile.name, profile.district, "mentor", text, simulation.sequence);
  });
}

function intentOf(input: string): "greeting" | "map" | "resource" | "alliance" | "sponsor" | "injury" | "danger" | "victory" | "situation" | "general" {
  const value = input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/bonjour|salut|coucou|bonsoir|hello/.test(value)) return "greeting";
  if (/carte|position|emplacement|ou sont|ou se trouve|terrain|biome|deplacement/.test(value)) return "map";
  if (/ressource|eau|nourriture|manger|boire|materiel|sac|provision/.test(value)) return "resource";
  if (/alliance|allie|confiance|trahir|ennemi|rival/.test(value)) return "alliance";
  if (/sponsor|credit|cadeau|parachute|colis|soutien/.test(value)) return "sponsor";
  if (/blesse|blessure|soin|sante|etat|fatigue/.test(value)) return "injury";
  if (/danger|risque|piege|menace|prudence|surviv/.test(value)) return "danger";
  if (/gagner|victoire|vainqueur|finale|strategie|plan|conseil/.test(value)) return "victory";
  if (/quoi|pense|evenement|dernier|vient de|maintenant|situation/.test(value)) return "situation";
  return "general";
}

function profileSignature(profile: MentorProfile): string {
  const signatures: Record<MentorProfile["voice"], string> = {
    direct: "Je préfère être clair plutôt que rassurant.",
    analytique: "Je regarde les faits avant les impressions.",
    imagé: "Le terrain finit toujours par raconter ce qu'il cache.",
    ironique: "On a déjà vu de meilleures idées finir en fanfare.",
    prudent: "Je ne prendrai pas un pari sans issue de secours.",
    chaleureux: "Je n'oublie pas qu'il y a une personne derrière chaque fiche.",
    technique: "Je vérifie les contraintes avant de conclure.",
    réservé: "Je parle peu, mais je suis chaque signal.",
    vif: "J'ai encore beaucoup à apprendre, alors je pose des questions.",
    méthodique: "Je note les changements et je compare.",
    franc: "Je préfère dire ce que je pense, même si ça déplaît.",
    diplomate: "Il vaut mieux garder plusieurs portes ouvertes."
  };
  return signatures[profile.voice];
}

function contextualFact(simulation: SimulationState): string {
  const alive = simulation.roster.filter((entry) => entry.alive).length;
  return "À cet instant, " + alive + " tribut(s) sont encore en jeu dans " + simulation.arena.biomeName.toLocaleLowerCase("fr") + ".";
}

function chooseVariant(lines: readonly string[], profile: MentorProfile, seed: string, recent: readonly string[]): string {
  const start = hashIndex(seed + profile.id, lines.length);
  for (let offset = 0; offset < lines.length; offset += 1) {
    const candidate = lines[(start + offset) % lines.length];
    if (!recent.includes(candidate)) return candidate;
  }
  return lines[start] ?? "Je préfère attendre le prochain signal.";
}

/** Réponse locale par intentions et banque de formulations, sans appel réseau ni modèle IA. */
export function createMentorReply(
  profiles: readonly MentorProfile[],
  input: string,
  simulation: SimulationState,
  messageIndex: number,
  recentTexts: readonly string[] = []
): MentorChatMessage | null {
  if (simulation.origin === "multijoueur" || profiles.length === 0 || !input.trim()) return null;
  const districtMatch = input.match(/(?:district|\bd)\s*0?(1[0-2]|[1-9])\b/i);
  const profile = districtMatch
    ? profiles.find((candidate) => candidate.district === Number(districtMatch[1]))
    : profiles[Math.abs(messageIndex) % profiles.length];
  const speaker = profile ?? profiles[Math.abs(messageIndex) % profiles.length];
  const fact = contextualFact(simulation);
  const latest = simulation.events[simulation.events.length - 1];
  const banks: Record<ReturnType<typeof intentOf>, readonly string[]> = {
    greeting: ["Salut. Je suis " + speaker.name + ", mentor du District " + speaker.district + ". Je suis les Jeux depuis mon poste.", "Bonsoir. Ici " + speaker.name + ". Je préfère discuter sans faire semblant de tout savoir.", "Salut à toi. " + speaker.name + ", District " + speaker.district + ". On échange les observations ?"],
    map: ["La carte indique une " + simulation.arena.biomeName.toLowerCase() + ". Les cases difficiles coûtent plus de déplacement ; je surveillerais les passages praticables.", "Je suivrais les marqueurs sur la grille plutôt que de supposer qu'une ligne droite est franchissable.", "Les positions sur la carte changent au fil des événements. Un détour praticable peut valoir mieux qu'un raccourci bloqué."],
    resource: ["Les ressources de l'arène ne sont pas toutes accessibles au même coût. Je comparerais le détour avec le besoin réel du tribut.", "Pour l'eau et la nourriture, je regarderais d'abord ce que le journal confirme, pas les suppositions.", "Un sac plein ne sert à rien si le terrain empêche de le rejoindre. Il faut mettre les deux en balance."],
    alliance: ["Une alliance n'a de valeur que si les intérêts restent compatibles. Je regarderais les actes, pas les promesses.", "Je ne ferais pas confiance à une alliance juste parce qu'elle paraît rassurante. Les événements finissent par la tester.", "On peut coopérer sans oublier qu'il n'y aura qu'un seul vainqueur. C'est cette tension qui compte."],
    sponsor: ["Le soutien sponsor doit répondre à un besoin concret du tribut. Un colis spectaculaire n'est pas forcément le plus utile.", "Je regarderais le coût, l'état du tribut et ce qu'il possède déjà avant d'envoyer un parachute.", "Les crédits sont précieux. Je préfère un soutien opportun à une dépense faite pour impressionner."],
    injury: ["Le journal mentionne les blessures et les soins. Je distinguerais toujours une blessure confirmée d'une simple fatigue.", "Un tribut blessé doit adapter ses déplacements. Je surveillerais les soins disponibles et les prochains signaux.", "Je ne conclurais pas trop vite sur son état : les dossiers et les événements sont les sources fiables."],
    danger: ["Les obstacles et les terrains coûteux changent les risques. Une position isolée peut devenir un piège.", "Je me méfie surtout des passages qui semblent simples sur la carte mais coûtent cher à traverser.", "Je regarderais les dangers du biome et les issues de sortie avant de conseiller un mouvement."],
    victory: ["Je ne crois pas aux stratégies toutes faites. Il faut partir du tribut, du terrain et des événements qui se présentent.", "Un plan doit pouvoir changer. Le bon choix dépendra des ressources, des alliances et de l'état réel du tribut.", "Je préfère garder plusieurs options et décider quand une information nouvelle apparaît."],
    situation: [latest ? "Le dernier événement est « " + latest.title + " ». " + fact : fact, latest ? "Depuis « " + latest.title.toLowerCase() + " », je surveille surtout les conséquences sur les tributs concernés." : fact, fact + " Je préfère attendre un nouvel événement avant d'affirmer davantage."],
    general: ["Je t'entends. De mon côté, je croise ce que tu dis avec les événements visibles et le terrain.", "Je n'ai pas réponse à tout. Je peux partager mon expérience, mais je préfère rester honnête sur ce qu'on ignore.", "Je vois l'idée. Quoi qu'on pense, le prochain événement peut changer la lecture de la situation."]
  };
  const intent = intentOf(input);
  const body = chooseVariant(banks[intent], speaker, simulation.id + ":" + messageIndex + ":" + simulation.sequence, recentTexts);
  return message(
    "reply:" + simulation.id + ":" + messageIndex + ":" + speaker.id,
    speaker.name,
    speaker.district,
    "mentor",
    body + " " + profileSignature(speaker),
    simulation.sequence
  );
}

/** Une réaction de mentor à un événement réel, jamais émise en multijoueur. */
export function createMentorEventReaction(
  profiles: readonly MentorProfile[],
  simulation: SimulationState,
  event: SimulationEventLog,
  recentTexts: readonly string[] = []
): MentorChatMessage | null {
  if (simulation.origin === "multijoueur" || profiles.length === 0) return null;
  const people = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const eventDistrict = event.participantIds
    .map((id) => people.get(id)?.district)
    .find((district): district is number => district !== undefined);
  const speaker = profiles.find((profile) => profile.district === eventDistrict)
    ?? profiles[hashIndex(event.id, profiles.length)];
  const lines: Record<SimulationEventLog["outcome"], readonly string[]> = {
    neutre: ["Nouveau signal reçu. Je regarde si ce déplacement change les rapports de force.", "Je note l'événement. Il faudra voir ce qu'il entraîne."],
    elimination: ["Une élimination change forcément les équilibres. Je ne tirerais pas de conclusion trop vite.", "Le signal est brutal. Je regarde maintenant qui profite de ce changement."],
    alliance: ["Une alliance vient de se former. Sa solidité ne se verra qu'avec le prochain choix difficile.", "Ils se rapprochent. Reste à savoir si leurs intérêts tiendront."],
    blessure: ["Une blessure confirmée peut peser sur les prochains déplacements. Je garde ce tribut à l'œil.", "Ce signal peut changer le rythme du tribut blessé."],
    soin: ["Le soin change la situation immédiate, mais pas les risques du terrain.", "Il a récupéré de quoi continuer. Reste à voir comment il l'utilise."],
    ressource: ["Une ressource vient d'être trouvée. Son utilité dépendra du besoin réel.", "Je note cette récupération. Ce n'est pas encore une garantie de sécurité."],
    cadeau_sponsor: ["Le parachute est arrivé. Il faudra voir si le cadeau répond au bon besoin.", "Le soutien sponsor est confirmé ; l'effet se jugera sur la suite."]
  };
  const body = chooseVariant(lines[event.outcome] ?? lines.neutre, speaker, event.id, recentTexts);
  return message("event:" + event.id + ":" + speaker.id, speaker.name, speaker.district, "mentor", body, event.sequence);
}
