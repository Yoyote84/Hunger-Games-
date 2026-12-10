import type { DistrictProfile } from "./districts";
import type { Tribute } from "./model";

type StatKey = keyof Tribute["stats"];

const STAT_LABELS: Record<StatKey, string> = {
  force: "force",
  agilite: "agilité",
  intelligence: "intelligence",
  survie: "survie",
  charisme: "charisme",
  discretion: "discrétion"
};

const DISTRICT_SCENES: Record<number, readonly string[]> = {
  1: ["Les ateliers de prestige ont appris à ce personnage à remarquer les détails que les autres négligent.", "Les vitrines et les cérémonies font partie de son décor quotidien, mais les coulisses l'intéressent davantage."],
  2: ["Les carrières et les ouvrages de pierre ont transmis le goût de l'effort et des gestes précis.", "Dans les rues de pierre, on apprend vite à mesurer ses forces avant de prendre un risque."],
  3: ["Les ateliers électroniques ont donné le réflexe de démonter les objets pour comprendre comment ils fonctionnent.", "Les signaux, les circuits et les mécanismes ont nourri très tôt une grande curiosité."],
  4: ["Le rythme des marées a appris à patienter et à lire les changements de l'environnement.", "Les quais et les halles marines sont familiers ; ici, rien ne reste immobile longtemps."],
  5: ["Les centrales et les lignes de transmission ont appris à respecter les systèmes qui peuvent se dérégler.", "Les variations de lumière et les bruits des installations rythment les journées."],
  6: ["Les gares et les ateliers ferroviaires ont donné l'habitude de repérer les itinéraires et les issues.", "Les départs et les retards font partie du quotidien ; l'adaptation aux changements est devenue naturelle."],
  7: ["Les scieries et les forêts ont appris à reconnaître les sons et les traces dans un paysage vivant.", "L'odeur du bois frais et le rythme régulier des ateliers font partie des souvenirs les plus anciens."],
  8: ["Les filatures ont transmis la patience, la précision et l'attention aux gestes répétitifs.", "Les étoffes, les couleurs et les matières sont familières ; on sait travailler avec peu."],
  9: ["Les silos et les plaines ont appris à économiser les réserves et à respecter les saisons.", "Les récoltes ont longtemps rythmé les journées ; rien n'est gaspillé dans le foyer."],
  10: ["Les fermes ont appris à observer les animaux avant de s'approcher et à reconnaître les signes d'inquiétude.", "Le travail quotidien auprès du bétail a développé une patience que peu de gens remarquent au premier abord."],
  11: ["Les champs et les vergers ont appris à reconnaître les plantes utiles et les changements de saison.", "Les récoltes dépendent autant de l'attention que de la force."],
  12: ["Les galeries minières ont appris à économiser son souffle et à garder son sang-froid dans les espaces étroits.", "La vie au milieu des mines donne une connaissance concrète de l'effort, du silence et de la solidarité."]
};

const BEHAVIOUR_BY_STAT: Record<StatKey, readonly string[]> = {
  force: ["Quand la pression monte, le personnage préfère agir franchement plutôt que rester immobile.", "Dans un groupe, cette personne peut aider à tenir une position ou à protéger un passage."],
  agilite: ["Face au danger, le personnage privilégie le mouvement, les détours et les changements de rythme.", "Les issues et les passages discrets sont souvent repérés avant les autres."],
  intelligence: ["Le personnage observe longtemps avant de décider et cherche les détails qui échappent aux autres.", "Comprendre les règles d'une situation avant de s'y engager devient un réflexe."],
  survie: ["La priorité va à l'eau, au repos et aux ressources qui permettront de tenir dans la durée.", "Le personnage sait transformer un environnement difficile en une suite de petits problèmes concrets à résoudre."],
  charisme: ["Trouver les mots pour calmer une dispute ou convaincre quelqu'un de coopérer fait partie de ses points forts.", "Le personnage lit assez bien les réactions des autres et comprend quand parler ou se taire."],
  discretion: ["Le personnage préfère passer inaperçu, écouter et ne laisser aucune trace inutile.", "Les déplacements sont prudents et les véritables intentions restent souvent cachées."]
};

const WEAKNESS_BY_STAT: Record<StatKey, readonly string[]> = {
  force: ["Les efforts physiques prolongés restent un point de vigilance.", "Une confrontation avec une personne plus puissante peut devenir difficile."],
  agilite: ["Les déplacements rapides et les terrains instables demandent davantage d'énergie.", "Les réactions immédiates sont parfois difficiles sans un court temps de réflexion."],
  intelligence: ["Les situations imprévisibles peuvent déstabiliser le personnage lorsqu'aucun repère n'est disponible.", "Le doute peut parfois retarder une décision."],
  survie: ["Le manque de ressources reste une préoccupation importante.", "Toutes les conditions que l'arène pourrait imposer ne sont pas encore familières."],
  charisme: ["Les groupes demandent un effort particulier et la confiance ne vient pas facilement.", "Expliquer ses intentions aux autres peut parfois être difficile."],
  discretion: ["Le fait d'être observé peut devenir pesant, surtout lorsqu'il faut répondre à des questions.", "Une occasion peut parfois être laissée de côté pour éviter d'attirer l'attention."]
};

const TEMPERAMENTS = [
  "Cette personne garde beaucoup de choses pour elle et accorde sa confiance avec prudence.",
  "Le personnage se montre plus attentif aux actes qu'aux promesses.",
  "Le tempérament paraît calme, mais les injustices sont prises très à cœur.",
  "L'aide est souvent apportée discrètement, sans réclamer de reconnaissance.",
  "Une décision jugée juste peut susciter une grande obstination."
];

const MOTIVATIONS = [
  "Le désir le plus fort reste de retrouver les personnes qui comptent.",
  "La perspective de prouver que l'on ne se résume pas à son district nourrit sa détermination.",
  "La liberté de choisir sa propre vie représente une motivation profonde.",
  "La priorité est de ne pas laisser les autres décider de son destin.",
  "Un avenir où les plus jeunes échapperaient à cette épreuve reste un espoir important."
];

function createSeededRandom(seedText: string): () => number {
  let seed = 2166136261;
  for (let index = 0; index < seedText.length; index += 1) {
    seed = Math.imul(seed ^ seedText.charCodeAt(index), 16777619);
  }
  if (seed === 0) seed = 0x6d2b79f5;
  return () => {
    seed += 0x6d2b79f5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(items: readonly T[], random: () => number): T {
  return items[Math.floor(random() * items.length)] ?? items[0];
}

/** Biographie fictive composée localement, sans service distant ni intelligence artificielle. */
export function generateTributeBiography(tribute: Tribute, district: DistrictProfile): string[] {
  const statEntries = Object.entries(tribute.stats) as Array<[StatKey, number]>;
  const seedText = [
    tribute.id, tribute.name, tribute.age, tribute.district, tribute.pronouns,
    tribute.description, ...tribute.traits, ...statEntries.flatMap(([key, value]) => [key, value]),
    ...tribute.relations.map((relation) => relation.type), district.industry, district.landscape
  ].join("|");
  const random = createSeededRandom(seedText);
  const orderedStats = [...statEntries].sort((left, right) => right[1] - left[1]);
  const strongest = orderedStats[0]?.[0] ?? "survie";
  const weakest = orderedStats[orderedStats.length - 1]?.[0] ?? "force";
  const scene = pick(DISTRICT_SCENES[district.district] ?? [district.description], random);
  const ageContext = tribute.age <= 13
    ? "Encore très jeune, le personnage a dû apprendre tôt à observer les adultes et à comprendre les règles de son environnement."
    : tribute.age <= 17
      ? "À cet âge, le personnage cherche encore sa place, entre les attentes de son district et ses propres envies."
      : tribute.age <= 25
        ? "L'entrée dans l'âge adulte s'accompagne d'habitudes déjà solides, mais plusieurs choix restent à faire."
        : "Avec les années, le personnage a appris à mesurer les conséquences avant de s'engager.";
  const traits = tribute.traits.map((trait) => trait.trim()).filter(Boolean).slice(0, 3);
  const temperament = traits.length
    ? "L'entourage décrit ce personnage comme " + traits.join(", ") + "."
    : pick(TEMPERAMENTS, random);
  const pronouns = tribute.pronouns.trim();
  const pronounNote = pronouns ? "Les pronoms déclarés dans le dossier sont « " + pronouns + " »." : "";
  const strengths = orderedStats.slice(0, 2).map(([key, value]) => STAT_LABELS[key] + " (" + value + "/10)");
  const weakness = pick(WEAKNESS_BY_STAT[weakest], random);
  const paragraphs = [
    tribute.name + " a " + tribute.age + " ans et vit dans le District " + String(tribute.district).padStart(2, "0") + ", un territoire façonné par " + district.industry.toLocaleLowerCase("fr") + ". " + scene,
    ageContext + " " + pick([
      "Dans son quartier, l'entourage remarque sa mémoire des petits détails.",
      "Le quotidien est fait de tâches précises, d'habitudes et de quelques moments volés au travail.",
      "Cette personne a appris à reconnaître les personnes sur qui l'on peut compter, même quand les temps sont difficiles.",
      "Un attachement particulier la lie aux lieux familiers de son district."
    ], random) + " " + pronounNote,
    temperament + " Les aptitudes les plus marquées sont " + strengths.join(" et ") + ". " + pick(BEHAVIOUR_BY_STAT[strongest], random),
    weakness + " " + pick([
      "Pourtant, le personnage n'abandonne pas facilement lorsqu'une personne dépend de lui.",
      "Cette difficulté est souvent compensée par une préparation attentive des décisions.",
      "Cette fragilité reste rarement montrée, même aux proches.",
      "C'est souvent dans ces moments qu'un choix entre prudence et confiance s'impose."
    ], random) + " " + pick(MOTIVATIONS, random)
  ];
  if (tribute.relations.length > 0) {
    paragraphs.push("Le registre mentionne " + tribute.relations.length + " lien(s) personnel(s) : ces relations pourront peser sur les choix et les alliances.");
  }
  if (tribute.description.trim()) paragraphs.push("Note personnelle du dossier : " + tribute.description.trim());
  return paragraphs;
}
