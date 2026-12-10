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
  1: ["Les ateliers de prestige lui ont appris à remarquer les détails que les autres négligent.", "Les vitrines et les cérémonies font partie de son décor quotidien, mais la personne préfère observer les coulisses."],
  2: ["Les carrières et les ouvrages de pierre lui ont donné le goût de l'effort et des gestes précis.", "Dans les rues de pierre, on apprend vite à mesurer ses forces avant de prendre un risque."],
  3: ["Les ateliers électroniques lui ont appris à démonter les objets pour comprendre comment ils fonctionnent.", "Les signaux, les circuits et les mécanismes ont nourri très tôt sa curiosité."],
  4: ["Le rythme des marées lui a appris à patienter et à lire les changements de l'environnement.", "Les quais et les halles marines lui sont familiers ; la personne sait que rien ne reste immobile longtemps."],
  5: ["Les centrales et les lignes de transmission lui ont appris à respecter les systèmes qui peuvent se dérégler.", "Les variations de lumière et les bruits des installations rythment ses journées."],
  6: ["Les gares et les ateliers ferroviaires lui ont donné l'habitude de repérer les itinéraires et les issues.", "Les départs et les retards font partie de son quotidien ; la personne sait s'adapter aux changements de plan."],
  7: ["Les scieries et les forêts lui ont appris à reconnaître les sons et les traces dans un paysage vivant.", "La personne a grandi avec l'odeur du bois frais et le rythme régulier des ateliers."],
  8: ["Les filatures lui ont appris la patience, la précision et l'attention aux gestes répétitifs.", "Les étoffes, les couleurs et les matières sont familières à cette personne, qui sait travailler avec peu."],
  9: ["Les silos et les plaines lui ont appris à économiser les réserves et à respecter les saisons.", "Les récoltes ont longtemps rythmé ses journées ; rien n'est gaspillé dans son foyer."],
  10: ["Les fermes lui ont appris à observer les animaux avant de s'approcher et à reconnaître les signes d'inquiétude.", "Le travail quotidien auprès du bétail lui a donné une patience que peu de gens remarquent au premier abord."],
  11: ["Les champs et les vergers lui ont appris à reconnaître les plantes utiles et les changements de saison.", "La personne sait que les récoltes dépendent autant de l'attention que de la force."],
  12: ["Les galeries minières lui ont appris à économiser son souffle et à garder son sang-froid dans les espaces étroits.", "La vie au milieu des mines lui a donné une connaissance concrète de l'effort, du silence et de la solidarité."]
};
const BEHAVIOUR_BY_STAT: Record<StatKey, readonly string[]> = {
  force: ["Quand la pression monte, le personnage choisit d'agir franchement plutôt que de rester immobile.", "Il préfère protéger un passage ou tenir une position plutôt que multiplier les gestes inutiles."],
  agilite: ["Face au danger, le personnage privilégie le mouvement, les détours et les changements de rythme.", "Il évite autant que possible les confrontations frontales et cherche toujours une issue."],
  intelligence: ["Le personnage observe longtemps avant de décider et cherche les détails qui échappent aux autres.", "Il aime comprendre les règles d'une situation avant de s'y engager."],
  survie: ["Il pense d'abord à l'eau, au repos et aux ressources qui permettront de tenir dans la durée.", "Le personnage sait transformer un environnement difficile en une suite de petits problèmes concrets à résoudre."],
  charisme: ["Il sait trouver les mots pour calmer une dispute ou convaincre quelqu'un de coopérer.", "Le personnage lit assez bien les réactions des autres et comprend quand parler ou se taire."],
  discretion: ["Il préfère passer inaperçu, écouter et ne laisser aucune trace inutile.", "Le personnage se déplace avec prudence et garde souvent ses véritables intentions pour lui."]
};
const WEAKNESS_BY_STAT: Record<StatKey, readonly string[]> = {
  force: ["Les efforts physiques prolongés restent son principal point de fatigue.", "Un adversaire plus puissant peut le mettre en difficulté."],
  agilite: ["Les déplacements rapides et les terrains instables lui demandent davantage d'énergie.", "Les réactions immédiates sont parfois difficiles quand il n'a pas le temps de réfléchir."],
  intelligence: ["Les situations imprévisibles peuvent le déstabiliser lorsqu'aucun repère n'est disponible.", "Il a parfois tendance à douter trop longtemps avant de choisir."],
  survie: ["Le manque de ressources le préoccupe plus qu'il ne le montre.", "Il n'a pas encore l'expérience de toutes les conditions que l'arène pourrait lui imposer."],
  charisme: ["Les groupes lui demandent un effort particulier et il n'accorde pas facilement sa confiance.", "Il a parfois du mal à expliquer ses intentions aux autres."],
  discretion: ["Il supporte mal d'être observé et peut se refermer lorsqu'on l'interroge.", "Il laisse parfois passer une occasion parce qu'il préfère ne pas attirer l'attention."]
};
const TEMPERAMENTS = [
  "Le personnage garde beaucoup de choses pour lui et accorde sa confiance avec prudence.",
  "Il se montre plus attentif aux actes qu'aux promesses.",
  "Il paraît calme, mais prend les injustices très à cœur.",
  "Il préfère aider discrètement plutôt que réclamer de la reconnaissance.",
  "Il peut se montrer obstiné lorsqu'une décision lui semble juste."
];
const MOTIVATIONS = [
  "Son objectif est de retrouver les personnes qui comptent pour lui.",
  "Il espère prouver qu'il ne se résume pas à son district.",
  "Il veut gagner assez de liberté pour choisir enfin sa propre vie.",
  "Il cherche surtout à ne pas laisser les autres décider de son destin.",
  "Il rêve d'un avenir où les plus jeunes n'auront pas à vivre la même épreuve."
];
function createSeededRandom(seedText: string): () => number {
  let seed = 2166136261;
  for (let index = 0; index < seedText.length; index += 1) seed = Math.imul(seed ^ seedText.charCodeAt(index), 16777619);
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
    district.industry, district.landscape
  ].join("|");
  const random = createSeededRandom(seedText);
  const orderedStats = [...statEntries].sort((left, right) => right[1] - left[1]);
  const strongest = orderedStats[0]?.[0] ?? "survie";
  const weakest = orderedStats[orderedStats.length - 1]?.[0] ?? "force";
  const scene = pick(DISTRICT_SCENES[district.district] ?? [district.description], random);
  const ageContext = tribute.age <= 13
    ? "Encore très jeune, ce personnage a dû apprendre tôt à observer les adultes et à comprendre les règles de son environnement."
    : tribute.age <= 17
      ? "À cet âge, le personnage cherche encore sa place, entre les attentes de son district et ses propres envies."
      : tribute.age <= 25
        ? "Il entre dans l'âge adulte avec des habitudes déjà solides, mais plusieurs choix restent devant lui."
        : "Avec les années, il a appris à mesurer les conséquences avant de s'engager.";
  const traits = tribute.traits.map((trait) => trait.trim()).filter(Boolean).slice(0, 3);
  const temperament = traits.length
    ? "Les personnes qui le connaissent décrivent surtout son tempérament comme " + traits.join(", ") + "."
    : pick(TEMPERAMENTS, random);
  const pronouns = tribute.pronouns.trim();
  const pronounNote = pronouns ? "Les pronoms indiqués dans son dossier sont « " + pronouns + " »." : "";
  const strengths = orderedStats.slice(0, 2).map(([key, value]) => STAT_LABELS[key] + " (" + value + "/10)");
  const weakness = pick(WEAKNESS_BY_STAT[weakest], random);
  const paragraphs = [
    tribute.name + " a " + tribute.age + " ans et vit dans le District " + String(tribute.district).padStart(2, "0") + ", un territoire façonné par " + district.industry.toLocaleLowerCase("fr") + ". " + scene,
    ageContext + " " + pick([
      "Dans son quartier, son entourage connaît sa mémoire des petits détails.",
      "Son quotidien est fait de tâches précises, d'habitudes et de quelques moments volés au travail.",
      "Il a appris à reconnaître les personnes sur qui l'on peut compter, même quand les temps sont difficiles.",
      "Il garde un attachement particulier aux lieux familiers de son district."
    ], random) + " " + pronounNote,
    temperament + " Ses aptitudes les plus marquées sont " + strengths.join(" et ") + ". " + pick(BEHAVIOUR_BY_STAT[strongest], random),
    weakness + " " + pick([
      "Pourtant, il n'abandonne pas facilement lorsqu'une personne dépend de lui.",
      "Il essaie de compenser cette difficulté en préparant ses décisions à l'avance.",
      "Il n'aime pas montrer cette fragilité, même à ses proches.",
      "C'est souvent dans ces moments qu'il doit choisir entre prudence et confiance."
    ], random) + " " + pick(MOTIVATIONS, random)
  ];
  if (tribute.relations.length > 0) {
    paragraphs.push("Son registre mentionne " + tribute.relations.length + " lien(s) personnel(s) : ces relations pourront peser sur ses choix et ses alliances.");
  }
  if (tribute.description.trim()) paragraphs.push("Note personnelle de son dossier : " + tribute.description.trim());
  return paragraphs;
}
