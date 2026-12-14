import { safeRandom, type RandomSource } from "../arenas/arena.ts";
import type { DistrictProfile } from "./districts.ts";
import type { Tribute } from "./model.ts";

type StatKey = keyof Tribute["stats"];
const STAT_LABELS: Record<StatKey, string> = {
  force: "force", agilite: "agilité", intelligence: "intelligence",
  survie: "survie", charisme: "charisme", discretion: "discrétion"
};

const DISTRICT_SCENES: Record<number, readonly string[]> = {
  1: [
    "Les ateliers de prestige et les vitrines impeccables ont longtemps constitué le décor de ses journées.",
    "Les cérémonies publiques contrastent avec les ateliers plus discrets où se transmettent les vrais savoir-faire.",
    "Les quartiers résidentiels vivent au rythme des commandes, des concours et des apparences.",
    "Dans les galeries marchandes du secteur, les gestes sont précis et chaque détail peut être remarqué.",
    "Les vitrines du centre sont familières, mais les coulisses intéressent davantage le personnage."
  ],
  2: [
    "Les carrières et les ouvrages de pierre ont transmis le goût de l'effort et des gestes mesurés.",
    "Les rues bâties dans la roche gardent la mémoire des chantiers et des générations d'artisans.",
    "Les habitants savent qu'une construction solide dépend autant de la patience que de la force.",
    "La poussière de pierre s'invite jusque dans les maisons proches des ateliers.",
    "Les anciens racontent comment les premiers ouvriers ont taillé les galeries du secteur."
  ],
  3: [
    "Les ateliers électroniques ont donné le réflexe de démonter les objets pour comprendre leur fonctionnement.",
    "Les signaux, les circuits et les mécanismes ont nourri une curiosité difficile à calmer.",
    "Les quartiers techniques vivent au rythme des réparations, des essais et des inventions modestes.",
    "Une panne est souvent considérée comme un problème à résoudre plutôt qu'une raison d'abandonner.",
    "Les écoles du secteur encouragent les élèves à comprendre les machines avant de les utiliser."
  ],
  4: [
    "Le rythme des marées a appris à patienter et à lire les changements de l'environnement.",
    "Les quais et les halles marines sont familiers ; ici, rien ne reste immobile longtemps.",
    "L'air salé, les filets qui sèchent et les départs avant l'aube font partie des souvenirs les plus anciens.",
    "Les familles du littoral savent reconnaître les jours favorables à la simple couleur de l'eau.",
    "Le personnage connaît le bruit des cordages, le cri des oiseaux et les heures où les quais se vident."
  ],
  5: [
    "Les centrales et les lignes de transmission ont appris à respecter les systèmes qui peuvent se dérégler.",
    "Les variations de lumière et les bruits des installations rythment les journées du secteur.",
    "Les habitants apprennent à repérer les anomalies avant qu'elles ne deviennent des incidents.",
    "Les quartiers ouvriers ont grandi à proximité des postes électriques et de leurs longues clôtures.",
    "Les coupures d'énergie ont laissé des souvenirs précis dans plusieurs familles du district."
  ],
  6: [
    "Les gares et les ateliers ferroviaires ont donné l'habitude de repérer les itinéraires et les issues.",
    "Les départs, les retards et les changements de voie font partie du quotidien.",
    "Les voies ferrées traversent les quartiers comme des frontières que tout le monde connaît.",
    "Les habitants savent qu'un trajet se prépare et qu'il faut toujours garder une solution de rechange.",
    "Les annonces des gares composent une bande-son familière depuis l'enfance."
  ],
  7: [
    "Les scieries et les forêts ont appris à reconnaître les sons et les traces dans un paysage vivant.",
    "L'odeur du bois frais et le rythme régulier des ateliers font partie des souvenirs les plus anciens.",
    "Les chemins forestiers changent avec les saisons et les travailleurs savent lire les signes du terrain.",
    "Les maisons gardent souvent des objets fabriqués dans les chutes de bois plutôt que jetés.",
    "Le personnage sait distinguer plusieurs essences au toucher et à leur odeur."
  ],
  8: [
    "Les filatures ont transmis la patience, la précision et l'attention aux gestes répétitifs.",
    "Les étoffes, les couleurs et les matières sont familières ; on sait travailler avec peu.",
    "Les ateliers textiles tournent longtemps et les familles s'organisent autour des horaires de production.",
    "Les chutes de tissu sont rarement perdues : elles deviennent des vêtements, des rideaux ou des souvenirs.",
    "Les métiers à tisser ont accompagné plusieurs générations de la famille."
  ],
  9: [
    "Les silos et les plaines ont appris à économiser les réserves et à respecter les saisons.",
    "Les récoltes ont longtemps rythmé les journées ; rien n'est gaspillé dans le foyer.",
    "Les routes traversent des champs où l'on voit arriver les orages bien avant qu'ils n'atteignent les maisons.",
    "Les réserves familiales sont comptées avec soin et chaque récolte a son importance.",
    "Le vent des plaines apporte parfois l'odeur de la terre retournée jusque dans les rues."
  ],
  10: [
    "Les fermes ont appris à observer les animaux avant de s'approcher et à reconnaître les signes d'inquiétude.",
    "Le travail quotidien auprès du bétail a développé une patience que peu de gens remarquent au premier abord.",
    "Les enclos, les pâturages et les chemins de terre composent un paysage connu jusque dans ses moindres détails.",
    "Les journées commencent souvent avant le lever du soleil, quand les animaux réclament déjà de l'attention.",
    "Le personnage connaît les gestes nécessaires pour calmer une bête agitée."
  ],
  11: [
    "Les champs et les vergers ont appris à reconnaître les plantes utiles et les changements de saison.",
    "Les récoltes dépendent autant de l'attention que de la force.",
    "Les vergers sont des lieux de travail, mais aussi les rares endroits où les familles prennent le temps de se retrouver.",
    "Les habitants savent qu'une plante fragile peut survivre si l'on comprend ses besoins.",
    "Les chemins entre les arbres changent à mesure que les saisons font mûrir les fruits."
  ],
  12: [
    "Les galeries minières ont appris à économiser son souffle et à garder son sang-froid dans les espaces étroits.",
    "La vie au milieu des mines donne une connaissance concrète de l'effort, du silence et de la solidarité.",
    "Les maisons portent parfois la poussière du travail jusque sur les rebords des fenêtres.",
    "Les habitants savent reconnaître les bruits d'une galerie et le moment où il faut s'éloigner.",
    "Les sirènes de la mine font partie des sons que le personnage reconnaîtrait entre mille."
  ]
};

const FAMILY = [
  "Dans son foyer, chacun a appris à partager les tâches sans toujours avoir besoin de se le demander.",
  "La famille a connu des périodes où il fallait compter chaque ration et trouver des solutions avec presque rien.",
  "Une personne de son entourage lui a transmis un savoir que l'école n'enseigne pas.",
  "Les repas sont souvent le moment où les histoires familiales reprennent leur place.",
  "Le personnage a longtemps joué le rôle de médiateur lorsque les tensions montaient à la maison.",
  "Les liens familiaux sont solides, mais les non-dits occupent parfois autant de place que les conversations.",
  "Une absence dans la famille a laissé une place vide que personne ne cherche vraiment à commenter.",
  "Les adultes ont transmis des habitudes strictes, surtout lorsqu'il s'agissait de sécurité.",
  "Les générations se croisent souvent dans la même maison et les souvenirs des anciens restent présents.",
  "Le personnage s'est construit en observant les compromis que les adultes faisaient pour protéger les plus jeunes.",
  "Un proche a changé sa manière de voir le monde en lui apprenant à ne pas confondre obéissance et loyauté.",
  "L'enfance s'est déroulée dans un foyer animé où l'on se protège sans forcément se dire les choses.",
  "Un membre de la famille a toujours encouragé les questions, même lorsque les réponses dérangeaient.",
  "Les responsabilités sont arrivées tôt et ont changé la manière dont le personnage regarde les autres."
];

const CHILDHOOD = [
  "Un souvenir revient souvent : une journée entière passée à réparer un objet que tout le monde croyait inutilisable.",
  "Le premier sentiment de fierté est né d'une tâche accomplie seul, sans demander d'aide.",
  "Une vieille habitude consiste à compter les fenêtres éclairées sur le chemin du retour.",
  "Pendant longtemps, le personnage a gardé un petit carnet rempli de dessins, de listes et de phrases entendues.",
  "Un jour de pluie, une rencontre inattendue a transformé un trajet ordinaire en souvenir précieux.",
  "Les premières amitiés se sont nouées dans un endroit où les adultes ne prêtaient jamais attention.",
  "Un bruit particulier suffit encore à rappeler les premières années passées dans le quartier.",
  "L'un des souvenirs les plus heureux est lié à une fête modeste organisée avec les moyens du bord.",
  "Une erreur commise très jeune lui a appris à reconnaître le moment où il faut demander pardon.",
  "Le personnage se souvient surtout des jeux inventés pour oublier les difficultés du quotidien.",
  "Un voisin lui a appris à observer les gens avant de décider s'ils étaient dignes de confiance.",
  "Une promesse faite pendant l'enfance continue d'influencer ses décisions.",
  "Un endroit oublié du quartier a servi de refuge lors des journées les plus difficiles.",
  "Une personne âgée lui a transmis une recette ou un geste que le personnage reproduit encore."
];

const TURNING_POINTS = [
  "Une panne générale a obligé le quartier à s'organiser sans attendre les consignes officielles.",
  "Après une dispute qui a duré plusieurs jours, le personnage a compris qu'avoir raison ne suffisait pas toujours.",
  "Une personne inconnue lui a rendu un service sans rien demander en échange ; ce geste n'a jamais été oublié.",
  "Un incident sur son lieu d'apprentissage l'a rendu beaucoup plus prudent face aux risques inutiles.",
  "Une journée passée à aider un voisin a révélé une aptitude que personne n'avait remarquée auparavant.",
  "Une rumeur injuste a circulé à son sujet et lui a appris à distinguer réputation et vérité.",
  "La perte d'un objet important a déclenché une longue période de remise en question.",
  "Une décision prise contre l'avis du groupe a finalement évité un problème plus grave.",
  "Un engagement pris devant un proche est devenu un repère dans les moments de doute.",
  "La découverte d'un lieu interdit a éveillé une curiosité que le personnage tente encore de maîtriser.",
  "Une erreur de jugement a coûté une amitié ; depuis, les réactions sont moins immédiates.",
  "Un geste de courage discret a changé la confiance que le voisinage lui accordait.",
  "Une occasion manquée continue de revenir dans ses pensées lorsqu'un choix se présente.",
  "Un désaccord avec une personne respectée a obligé le personnage à défendre ses propres convictions."
];

const DAILY = [
  "Avant de sortir, le personnage vérifie toujours deux fois que rien d'important n'a été oublié.",
  "Les trajets sont souvent choisis pour éviter les rues trop fréquentées.",
  "Une partie du temps libre est consacrée à observer les habitudes du voisinage.",
  "Les petits travaux sont préférés aux longues discussions lorsque quelque chose doit être réglé.",
  "Les objets sont rangés à des endroits précis, même dans les journées les plus désordonnées.",
  "Le personnage conserve les choses réparables et se méfie du gaspillage.",
  "Un détour régulier permet de passer devant un lieu auquel tient toute la famille.",
  "Les moments de calme sont rares, mais ils sont protégés avec beaucoup de soin.",
  "Une habitude consiste à écouter les conversations sans chercher à y prendre part.",
  "Les changements de météo influencent les décisions plus qu'on ne pourrait le croire.",
  "Le personnage a appris à faire beaucoup avec peu de matériel.",
  "Les horaires sont mémorisés plutôt que notés, sauf lorsqu'une tâche est particulièrement importante.",
  "Une promenade courte permet de remettre de l'ordre dans les idées avant une décision.",
  "Les petites réparations sont souvent terminées avant même que quelqu'un ait demandé de l'aide."
];

const TEMPERAMENTS = [
  "La confiance se gagne lentement ; les actes comptent davantage que les déclarations.",
  "Le calme apparent masque une grande sensibilité aux injustices.",
  "L'aide est souvent apportée discrètement, sans réclamer de reconnaissance.",
  "L'humour surgit surtout lorsque la situation devient trop tendue.",
  "Les promesses sont prises au sérieux et les oublis sont rarement considérés comme anodins.",
  "La curiosité est forte, mais elle s'accompagne d'une prudence presque instinctive.",
  "Le personnage préfère écouter plusieurs versions avant de se faire une opinion.",
  "Une décision jugée juste peut susciter une obstination difficile à faire reculer.",
  "Les émotions sont rarement exposées en public ; elles apparaissent plutôt dans les gestes.",
  "La patience est réelle jusqu'au moment où une limite morale est franchie.",
  "Les groupes rassurent autant qu'ils fatiguent ; il faut du temps pour trouver sa place.",
  "L'indépendance est précieuse, même lorsque la solitude devient pesante.",
  "La loyauté est forte, mais elle n'est jamais accordée aveuglément.",
  "Le personnage remarque souvent les détails que les autres considèrent comme insignifiants.",
  "Les décisions sont parfois impulsives, mais les regrets sont examinés avec sérieux.",
  "Une certaine méfiance protège le personnage, mais complique les premières rencontres."
];

const MOTIVATIONS = [
  "Le désir le plus fort reste de retrouver les personnes qui comptent et de leur offrir une vie moins fragile.",
  "La perspective de prouver que l'on ne se résume pas à son district nourrit sa détermination.",
  "La liberté de choisir sa propre vie représente une motivation profonde.",
  "La priorité est de ne pas laisser les autres décider du destin de ses proches.",
  "Un avenir où les plus jeunes échapperaient à cette épreuve reste un espoir important.",
  "Le personnage voudrait réparer une injustice ancienne, même si personne ne lui a demandé de le faire.",
  "L'envie de découvrir ce qui existe au-delà des frontières du district demeure intacte.",
  "La perspective de retrouver une personne perdue donne un sens aux efforts du quotidien.",
  "Il ne s'agit pas de devenir célèbre, mais de pouvoir enfin vivre sans avoir peur du lendemain.",
  "Le personnage souhaite laisser derrière lui autre chose qu'un dossier et un numéro de moisson.",
  "Une promesse familiale continue de guider les choix, même lorsqu'elle devient difficile à tenir.",
  "L'espoir de protéger quelqu'un de plus vulnérable reste plus fort que la peur.",
  "La volonté de comprendre un événement passé guide de nombreux choix.",
  "Un rêve modeste, comme posséder un foyer tranquille, compte davantage que la reconnaissance."
];

const FEARS = [
  "La peur de prendre une mauvaise décision au mauvais moment reste difficile à faire taire.",
  "Le personnage redoute davantage de perdre la confiance d'un proche que de subir une humiliation.",
  "Les lieux inconnus provoquent une méfiance qui peut ralentir les premiers gestes.",
  "La perspective d'être responsable d'un échec collectif pèse lourdement.",
  "Le silence des autres peut être interprété comme un reproche, même lorsqu'il ne l'est pas.",
  "La peur de manquer d'eau ou de nourriture rappelle trop de souvenirs du district.",
  "Une situation injuste peut provoquer une réaction avant que toutes les conséquences aient été évaluées.",
  "La solitude prolongée est plus difficile à supporter qu'il n'y paraît.",
  "Le personnage craint de ne plus reconnaître ses propres limites sous la pression.",
  "La difficulté principale est parfois d'accepter qu'une personne ne puisse pas être sauvée.",
  "La peur de décevoir ceux qui ont placé leur confiance en lui est rarement exprimée.",
  "L'incertitude est parfois plus éprouvante que le danger clairement identifié."
];

const SECRETS = [
  "Un petit objet sans valeur marchande est caché dans un endroit que personne ne connaît.",
  "Une lettre jamais envoyée est conservée à l'abri des regards.",
  "Le personnage s'est inventé un rituel discret pour les jours où tout semble échapper à son contrôle.",
  "Une chanson entendue autrefois est associée à un souvenir que le personnage ne raconte jamais.",
  "Un nom est gravé sous un meuble, à un endroit que seuls les proches pourraient découvrir.",
  "Une peur ancienne a été transformée en habitude utile, presque invisible aux autres.",
  "Un projet de départ a été préparé en secret, sans certitude qu'il puisse un jour se réaliser.",
  "Une promesse faite à une personne absente continue d'influencer les choix les plus ordinaires.",
  "Un carnet rassemble des cartes, des recettes, des observations et des pensées contradictoires.",
  "Le personnage garde une petite collection de choses trouvées plutôt que d'objets achetés.",
  "Une vieille photographie a été réparée plusieurs fois et reste l'un des rares objets précieux du foyer.",
  "Un souvenir heureux est volontairement protégé de toutes les conversations.",
  "Un itinéraire secret a été mémorisé au cas où la situation deviendrait incontrôlable.",
  "Une petite boîte contient des objets sans valeur que le personnage refuse de jeter."
];

const ARENA_INSTINCTS: Record<StatKey, readonly string[]> = {
  force: [
    "Quand une personne est menacée, le personnage a tendance à intervenir plutôt qu'à rester en retrait.",
    "Les efforts physiques sont abordés de front ; le personnage préfère agir clairement plutôt que feindre l'hésitation.",
    "Dans un groupe, cette personne peut tenir une position et aider à protéger un passage.",
    "La force sert surtout à porter, déplacer et protéger plutôt qu'à intimider."
  ],
  agilite: [
    "Face au danger, les mouvements rapides et les changements de direction viennent plus naturellement que l'affrontement.",
    "Les passages étroits et les chemins irréguliers sont abordés avec une attention particulière.",
    "Le personnage préfère garder plusieurs issues possibles plutôt que s'enfermer dans une position.",
    "Les déplacements fluides permettent parfois d'éviter une confrontation inutile."
  ],
  intelligence: [
    "Le personnage observe longtemps avant de décider et cherche les détails qui échappent aux autres.",
    "Comprendre les règles d'une situation avant de s'y engager devient un réflexe.",
    "Les problèmes complexes sont souvent découpés en étapes simples avant toute action.",
    "Les objets et les situations sont examinés sous plusieurs angles avant d'être utilisés."
  ],
  survie: [
    "La priorité va à l'eau, au repos et aux ressources qui permettront de tenir dans la durée.",
    "Le personnage sait transformer un environnement difficile en une suite de problèmes concrets à résoudre.",
    "Les signes de fatigue, les changements de terrain et les réserves sont surveillés avec attention.",
    "La prudence pousse à ne jamais considérer une ressource comme acquise."
  ],
  charisme: [
    "Trouver les mots pour calmer une dispute ou convaincre quelqu'un de coopérer fait partie des points forts.",
    "Le personnage lit assez bien les réactions des autres et comprend quand parler ou se taire.",
    "Une présence rassurante peut faciliter la création d'une alliance, sans garantir qu'elle dure.",
    "La parole peut rassembler des personnes qui n'auraient pas choisi de se faire confiance."
  ],
  discretion: [
    "Le personnage préfère passer inaperçu, écouter et ne laisser aucune trace inutile.",
    "Les déplacements sont prudents et les véritables intentions restent souvent cachées.",
    "Les gestes sont économes ; attirer l'attention n'est jamais un objectif en soi.",
    "La discrétion peut permettre d'observer une situation avant que les autres ne la remarquent."
  ]
};

const WEAKNESS: Record<StatKey, readonly string[]> = {
  force: ["Les efforts physiques prolongés restent un point de vigilance.", "Une confrontation avec une personne plus puissante peut devenir difficile.", "Le manque de repos réduit vite l'efficacité lorsque les tâches demandent de la force."],
  agilite: ["Les terrains instables et les changements brusques de rythme demandent davantage d'énergie.", "Les réactions immédiates sont parfois difficiles sans un court temps de réflexion.", "Un espace trop encombré limite les déplacements qui constituent pourtant un avantage."],
  intelligence: ["Les situations imprévisibles peuvent déstabiliser lorsque aucun repère n'est disponible.", "Le doute peut parfois retarder une décision qui devrait être prise rapidement.", "L'analyse de plusieurs possibilités peut devenir un frein quand le temps manque."],
  survie: ["Le manque de ressources reste une préoccupation importante.", "Toutes les conditions que l'arène pourrait imposer ne sont pas encore familières.", "L'épuisement peut s'installer lorsque plusieurs difficultés se présentent en même temps."],
  charisme: ["Les groupes demandent un effort particulier et la confiance ne vient pas facilement.", "Expliquer ses intentions aux autres peut parfois devenir difficile.", "Une alliance fragile peut être vécue comme une menace plutôt que comme une aide."],
  discretion: ["Le fait d'être observé peut devenir pesant, surtout lorsqu'il faut répondre à des questions.", "Une occasion peut parfois être laissée de côté pour éviter d'attirer l'attention.", "Il est parfois difficile de réclamer de l'aide même lorsque la situation l'exige."]
};

const REAPING = [
  "À l'annonce de la moisson, le premier réflexe a été de chercher les visages familiers avant de regarder la scène.",
  "La cérémonie a été vécue comme un moment irréel : les sons semblaient lointains et chaque mouvement paraissait trop lent.",
  "Le personnage a tenté de garder une expression neutre afin de ne pas inquiéter son entourage.",
  "La nouvelle a d'abord provoqué une colère froide, puis une succession de questions très concrètes.",
  "Le souvenir le plus net de cette journée n'est pas le discours du Capitole, mais le silence des personnes présentes.",
  "Une seule pensée s'est imposée : ne pas oublier les promesses faites avant d'arriver sur l'estrade.",
  "La peur a été dissimulée derrière des gestes familiers, comme si la journée pouvait encore redevenir ordinaire.",
  "Le personnage a observé les autres candidats, cherchant à comprendre ce que chacun essayait de cacher.",
  "Une main familière a été serrée une dernière fois avant de quitter la foule.",
  "La cérémonie a laissé une impression de froid, malgré la chaleur des projecteurs."
];

const RELATIONS: Record<string, readonly string[]> = {
  alliance: ["Une alliance avec {name} existe déjà dans le dossier, mais la confiance devra encore être éprouvée.", "Le lien avec {name} repose sur un intérêt commun et une promesse dont les limites restent à définir."],
  amitie: ["Le lien avec {name} dépasse les circonstances ; cette amitié peut devenir une force autant qu'une inquiétude.", "Avec {name}, les silences sont aussi faciles à partager que les conversations."],
  rivalite: ["La rivalité avec {name} est ancienne et certains désaccords n'ont jamais été réglés.", "La présence de {name} risque de réveiller une compétition que le personnage croyait avoir laissée derrière lui."],
  famille: ["{name} appartient à la famille ou au cercle familial proche ; cette relation pèsera lourd dans les décisions.", "Le lien familial avec {name} rend chaque choix plus difficile, car la protection des proches reste prioritaire."]
};

const RELATIONS_GENERIC: Record<string, readonly string[]> = {
  alliance: ["Le dossier mentionne une alliance dont la solidité devra être vérifiée par les actes."],
  amitie: ["Une amitié importante est consignée dans le dossier et pourra influencer les choix."],
  rivalite: ["Une rivalité personnelle pourrait compliquer les décisions prises sous pression."],
  famille: ["Un lien familial figure dans le dossier et donne un poids particulier aux décisions."]
};

function pick<T>(items: readonly T[], random: RandomSource): T {
  return items[Math.floor(safeRandom(random) * items.length)] ?? items[0];
}

function ageStory(age: number, random: RandomSource): string {
  if (age <= 13) return pick([
    "Encore très jeune, le personnage a dû apprendre tôt à observer les adultes et à comprendre les règles de son environnement.",
    "L'enfance n'est pas encore loin ; certaines réactions restent spontanées, mais les responsabilités sont déjà bien réelles.",
    "À cet âge, les attentes des adultes peuvent sembler lourdes et les choix personnels commencent à prendre de l'importance."
  ], random);
  if (age <= 17) return pick([
    "L'adolescence se déroule entre les attentes du district, les amitiés qui changent et le désir de décider par soi-même.",
    "À cet âge, le personnage cherche encore sa place et tente de distinguer ses envies de celles que l'on projette sur lui.",
    "Les premières décisions importantes ont déjà laissé des traces, même si plusieurs choix restent à faire."
  ], random);
  if (age <= 25) return pick([
    "L'entrée dans l'âge adulte s'accompagne d'habitudes solides, mais plusieurs chemins restent encore ouverts.",
    "Le personnage connaît assez bien les contraintes du quotidien pour mesurer le prix de chaque décision.",
    "Les projets personnels commencent à se préciser, même si les circonstances du district les rendent difficiles."
  ], random);
  return pick([
    "Avec les années, le personnage a appris à mesurer les conséquences avant de s'engager.",
    "L'expérience a apporté des repères, mais aussi des habitudes qu'il devient difficile de remettre en question.",
    "Les souvenirs accumulés donnent au personnage une manière particulière de lire les intentions des autres."
  ], random);
}

/** Histoire locale hors ligne, avec le même flux aléatoire que l'arène. */
export function generateTributeBiography(
  tribute: Tribute,
  district: DistrictProfile,
  random: RandomSource = Math.random,
  roster: readonly Tribute[] = []
): string[] {
  const statEntries = Object.entries(tribute.stats) as Array<[StatKey, number]>;
  const maxScore = Math.max(...statEntries.map(([, value]) => value));
  const minScore = Math.min(...statEntries.map(([, value]) => value));
  const strongest = pick(statEntries.filter(([, value]) => value === maxScore).map(([key]) => key), random);
  const weakest = pick(statEntries.filter(([, value]) => value === minScore).map(([key]) => key), random);
  const traits = tribute.traits.map((trait) => trait.trim()).filter(Boolean);
  const relationParagraphs = tribute.relations.map((relation) => {
    const target = roster.find((entry) => entry.id === relation.targetId);
    const bank = target ? (RELATIONS[relation.type] ?? RELATIONS_GENERIC[relation.type] ?? RELATIONS_GENERIC.alliance)
      : (RELATIONS_GENERIC[relation.type] ?? RELATIONS_GENERIC.alliance);
    return pick(bank, random).replaceAll("{name}", target?.name || "cette personne");
  });
  const pronounNote = tribute.pronouns.trim()
    ? "Les pronoms déclarés dans le dossier sont « " + tribute.pronouns.trim() + " »."
    : "Aucun pronom particulier n'a été renseigné dans le dossier.";
  const strengths = statEntries.filter(([key]) => key !== weakest)
    .sort((a, b) => b[1] - a[1]).slice(0, 2)
    .map(([key, value]) => STAT_LABELS[key] + " (" + value + "/10)");
  const personalMark = tribute.id.replace(/[^a-z0-9]/gi, "").toUpperCase() || tribute.name.toUpperCase();
  const keepsakes = [
    "un ticket de rationnement marqué « " + personalMark + " », gardé depuis un jour que le quartier préfère oublier",
    "une petite étiquette portant la référence « " + personalMark + " », cousue dans la doublure d'un vêtement",
    "un morceau de papier plié où apparaît le signe « " + personalMark + " », conservé malgré plusieurs déménagements",
    "un vieux jeton gravé « " + personalMark + " », dont la véritable histoire n'est connue que du personnage"
  ];

  const paragraphs = [
    pick([
      tribute.name + " a " + tribute.age + " ans et vit dans le District " + String(tribute.district).padStart(2, "0") + ", un territoire façonné par " + district.industry.toLocaleLowerCase("fr") + ".",
      "Le dossier de " + tribute.name + " indique " + tribute.age + " ans et une vie construite dans le District " + String(tribute.district).padStart(2, "0") + ", au milieu de " + district.industry.toLocaleLowerCase("fr") + ".",
      "À " + tribute.age + " ans, " + tribute.name + " connaît les habitudes du District " + String(tribute.district).padStart(2, "0") + ", dont le quotidien dépend de " + district.industry.toLocaleLowerCase("fr") + "."
    ], random),
    pick(DISTRICT_SCENES[district.district] ?? [district.description], random) + " " + ageStory(tribute.age, random),
    pick(FAMILY, random) + " " + pick(CHILDHOOD, random),
    pick(TURNING_POINTS, random) + " " + pick(DAILY, random),
    traits.length
      ? "Dans le voisinage, le personnage est souvent décrit comme " + traits.join(", ") + ". " + pick(TEMPERAMENTS, random)
      : pick(TEMPERAMENTS, random) + " " + pick(DAILY, random),
    "Les aptitudes les plus marquées sont " + strengths.join(" et ") + ", avec " + STAT_LABELS[strongest] + " à " + tribute.stats[strongest] + "/10. " + pick(ARENA_INSTINCTS[strongest], random),
    "Le point le moins développé est la " + STAT_LABELS[weakest] + " (" + tribute.stats[weakest] + "/10). " + pick(WEAKNESS[weakest], random) + " " + pick(FEARS, random),
    pronounNote + " " + pick([
      "Cette information est conservée dans le registre civil du district.",
      "Le détail appartient à l'identité déclarée du personnage.",
      "Les archives locales reprennent cette mention sans en tirer de conclusion sur le tempérament."
    ], random),
    pick(MOTIVATIONS, random) + " " + pick(SECRETS, random),
    pick(REAPING, random),
    pick([
      "Les premières impressions ne racontent jamais toute l'histoire ; certaines décisions ne se comprennent qu'en connaissant le passé.",
      "Ce portrait public reste incomplet : les choix à venir révéleront des facettes que le district ne connaît pas encore.",
      "Le personnage n'est ni un symbole ni une simple statistique ; plusieurs contradictions coexistent dans ce dossier.",
      "Sous la pression, les habitudes peuvent changer, mais les souvenirs qui ont construit cette personne ne disparaissent pas."
    ], random),
    "Dans un tiroir que personne ne fouille, le personnage conserve " + pick(keepsakes, random) + ". Ce souvenir porte une marque propre à ce dossier et ne se retrouve dans aucune autre histoire."
  ];
  if (relationParagraphs.length) paragraphs.splice(9, 0, ...relationParagraphs);
  if (tribute.description.trim()) paragraphs.push("ÉLÉMENT PERSONNEL AJOUTÉ AU DOSSIER : " + tribute.description.trim());
  return paragraphs;
}
