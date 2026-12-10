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
  1: [
    "Les ateliers de prestige ont appris à remarquer les coutures invisibles et les détails que les autres négligent.",
    "Les vitrines et les cérémonies font partie du décor quotidien, mais les coulisses intéressent davantage.",
    "Les étoffes rares, les vitrines surveillées et les commandes urgentes ont longtemps rythmé les journées.",
    "Les gestes précis des artisans du quartier sont devenus une sorte de langage familial.",
    "Les rues du secteur changent d'allure au rythme des défilés, des livraisons et des grandes réceptions.",
    "Les objets précieux sont omniprésents, mais leur fabrication demande surtout patience et minutie.",
    "Les ateliers ferment tard ; les lumières des vitrines restent un repère familier.",
    "Les apparences ont beaucoup d'importance dans le district, ce qui a appris à distinguer le décor de la réalité."
  ],
  2: [
    "Les carrières et les ouvrages de pierre ont transmis le goût de l'effort et des gestes précis.",
    "Dans les rues de pierre, on apprend vite à mesurer ses forces avant de prendre un risque.",
    "Les chantiers résonnent dès l'aube et les outils sont rangés avec une rigueur presque cérémonielle.",
    "Les escaliers taillés dans la roche ont servi de terrain de jeu et de raccourci pendant l'enfance.",
    "Les murs portent les marques de générations d'ouvriers ; chaque famille connaît une histoire liée à la carrière.",
    "La poussière s'invite partout et les habitants reconnaissent les pierres à leur couleur.",
    "Les ateliers de taille ont appris à reprendre un geste jusqu'à ce qu'il soit parfaitement maîtrisé.",
    "La solidité des ouvrages est une fierté locale, même lorsque le travail laisse peu de repos."
  ],
  3: [
    "Les ateliers électroniques ont donné le réflexe de démonter les objets pour comprendre leur fonctionnement.",
    "Les signaux, les circuits et les mécanismes ont nourri très tôt une grande curiosité.",
    "Les pannes des machines ont parfois obligé le voisinage à improviser des réparations avec presque rien.",
    "Les écrans de contrôle éclairent les ateliers même lorsque le reste du quartier est déjà endormi.",
    "Les composants récupérés sont conservés dans de petites boîtes soigneusement étiquetées.",
    "Les bruits des chaînes d'assemblage sont si familiers qu'un changement de cadence se remarque immédiatement.",
    "Une vieille radio démontée a souvent plus de valeur sentimentale qu'un appareil neuf.",
    "Les habitants savent qu'une petite pièce oubliée peut arrêter une installation entière."
  ],
  4: [
    "Le rythme des marées a appris à patienter et à lire les changements de l'environnement.",
    "Les quais et les halles marines sont familiers ; ici, rien ne reste immobile longtemps.",
    "Les filets à réparer occupent les soirées et les nœuds se transmettent de génération en génération.",
    "Les jours de tempête, les conversations tournent autour des amarres, des courants et des bateaux absents.",
    "Les habitants reconnaissent la météo à l'odeur de l'air avant même de regarder le ciel.",
    "Les marchés du port commencent tôt et les meilleures informations circulent avant l'ouverture des étals.",
    "Les jetées sont devenues des lieux de rendez-vous où chacun sait attendre sans parler.",
    "Les réserves de poisson sont comptées avec soin lorsque la mer se montre imprévisible."
  ],
  5: [
    "Les centrales et les lignes de transmission ont appris à respecter les systèmes qui peuvent se dérégler.",
    "Les variations de lumière et les bruits des installations rythment les journées.",
    "Les équipes de maintenance passent parfois avant le lever du soleil pour vérifier les transformateurs.",
    "Les habitants repèrent les coupures de courant à la réaction des rues et non aux annonces officielles.",
    "Les plans de câblage et les carnets de relevés font partie du paysage des maisons proches des centrales.",
    "Un voyant qui clignote différemment peut attirer l'attention de tout un atelier.",
    "Les pannes ont appris aux familles à garder une lampe et quelques outils à portée de main.",
    "Les lignes qui traversent les collines servent de repère lorsque le brouillard tombe."
  ],
  6: [
    "Les gares et les ateliers ferroviaires ont donné l'habitude de repérer les itinéraires et les issues.",
    "Les départs et les retards font partie du quotidien ; l'adaptation aux changements est devenue naturelle.",
    "Les horaires sont affichés partout, mais les cheminots savent qu'un imprévu peut tout bouleverser.",
    "Les quais vides après le dernier départ sont un endroit où les pensées prennent facilement de la place.",
    "Les familles gardent parfois de vieux billets comme souvenirs de personnes parties travailler ailleurs.",
    "Le bruit d'un convoi annonce souvent la météo, la fatigue du réseau ou le travail de nuit.",
    "Les cartes ferroviaires sont étudiées comme d'autres apprennent les rues de leur quartier.",
    "Les ateliers de réparation ont transmis le goût des mécanismes simples et fiables."
  ],
  7: [
    "Les scieries et les forêts ont appris à reconnaître les sons et les traces dans un paysage vivant.",
    "L'odeur du bois frais et le rythme régulier des ateliers font partie des souvenirs les plus anciens.",
    "Les sentiers changent avec les saisons et les habitants connaissent les endroits où le sol reste humide.",
    "Les copeaux s'accrochent aux vêtements ; il faut parfois secouer une veste avant de rentrer.",
    "Les arbres abattus sont comptés et chaque planche est utilisée autant que possible.",
    "Les oiseaux signalent souvent un mouvement avant que les humains ne l'aperçoivent.",
    "Les cabanes construites dans les clairières ont servi de refuge lors des longues journées de travail.",
    "Les artisans du bois savent qu'une belle pièce commence par le choix du bon tronc."
  ],
  8: [
    "Les filatures ont transmis la patience, la précision et l'attention aux gestes répétitifs.",
    "Les étoffes, les couleurs et les matières sont familières ; on sait travailler avec peu.",
    "Les métiers à tisser imposent un rythme auquel les habitants finissent par accorder leurs propres habitudes.",
    "Les chutes de tissu sont gardées pour repriser, doubler ou transformer un vêtement trop usé.",
    "La poussière des fibres flotte dans les rayons de lumière des ateliers.",
    "Les coutures irrégulières racontent parfois mieux l'histoire d'un vêtement que son motif.",
    "Les commandes urgentes font partie de la vie des ateliers et exigent une concentration constante.",
    "Les familles se transmettent des patrons et des astuces pour réparer presque n'importe quelle pièce."
  ],
  9: [
    "Les silos et les plaines ont appris à économiser les réserves et à respecter les saisons.",
    "Les récoltes ont longtemps rythmé les journées ; rien n'est gaspillé dans le foyer.",
    "Les machines agricoles sont entretenues avant que la poussière ne recouvre les engrenages.",
    "Les habitants savent distinguer une bonne récolte d'une saison trompeuse en observant les premières pousses.",
    "Les sacs de grain sont empilés avec une précision qui évite les pertes pendant les longs transports.",
    "Les champs ouverts donnent peu d'abris, mais permettent de voir arriver les changements de temps.",
    "Les greniers conservent l'odeur du blé, de la toile et du bois sec.",
    "Les tâches se répartissent selon la saison, et chacun apprend très tôt à ne pas ralentir l'équipe."
  ],
  10: [
    "Les fermes ont appris à observer les animaux avant de s'approcher et à reconnaître les signes d'inquiétude.",
    "Le travail quotidien auprès du bétail a développé une patience que peu de gens remarquent au premier abord.",
    "Les clôtures sont inspectées régulièrement, car une attache mal posée peut provoquer une longue journée.",
    "Les habitants connaissent les chemins les plus sûrs pour déplacer les troupeaux sans les effrayer.",
    "Les marchés aux bestiaux sont des lieux de négociation où le silence compte parfois autant que les mots.",
    "Les bottes sont rarement propres et les matins commencent souvent dans la fraîcheur des étables.",
    "Les saisons de naissance et de soin des animaux donnent un rythme particulier aux familles.",
    "Les vieux outils sont réparés plusieurs fois avant d'être remplacés."
  ],
  11: [
    "Les champs et les vergers ont appris à reconnaître les plantes utiles et les changements de saison.",
    "Les récoltes dépendent autant de l'attention que de la force.",
    "Les rangées de fruits demandent une surveillance constante, car une journée de négligence peut tout changer.",
    "Les habitants gardent des graines dans de petits sachets annotés pour les prochaines plantations.",
    "Les chemins entre les vergers sont connus par cœur, y compris les raccourcis que les cartes ignorent.",
    "Les marchés de récolte sont animés, mais les tâches les plus importantes se déroulent souvent avant l'aube.",
    "La couleur des feuilles est observée avec autant d'attention que les annonces du Capitole.",
    "Les familles apprennent à conserver les fruits pour les périodes où les arbres ne donnent plus."
  ],
  12: [
    "Les galeries minières ont appris à économiser son souffle et à garder son sang-froid dans les espaces étroits.",
    "La vie au milieu des mines donne une connaissance concrète de l'effort, du silence et de la solidarité.",
    "Les lampes de sécurité sont vérifiées plusieurs fois ; une pile faible peut devenir un problème sérieux.",
    "Les familles connaissent les horaires des équipes et les bruits qui annoncent leur retour.",
    "La poussière s'infiltre dans les plis des vêtements et l'odeur du charbon reste longtemps sur les mains.",
    "Les galeries abandonnées éveillent la curiosité, mais les anciens rappellent toujours les risques.",
    "Les repas partagés après le travail ont souvent plus de valeur que les fêtes officielles.",
    "Les mineurs apprennent à ne jamais confondre silence et absence de danger."
  ]
};

const BEHAVIOUR_BY_STAT: Record<StatKey, readonly string[]> = {
  force: [
    "Quand la pression monte, le personnage préfère agir franchement plutôt que rester immobile.",
    "Dans un groupe, cette personne peut aider à tenir une position ou à protéger un passage.",
    "Les tâches exigeantes sont souvent abordées sans attendre qu'on le demande.",
    "Le personnage accepte plus facilement les efforts physiques que les longues discussions.",
    "Une difficulté concrète donne parfois davantage de confiance qu'une promesse.",
    "Le personnage préfère tester ses capacités sur le terrain plutôt que les annoncer.",
    "La résistance à l'effort est devenue une manière de rassurer les proches.",
    "Face à un obstacle matériel, le premier réflexe est de chercher une prise ou un appui."
  ],
  agilite: [
    "Face au danger, le personnage privilégie le mouvement, les détours et les changements de rythme.",
    "Les issues et les passages discrets sont souvent repérés avant les autres.",
    "Les gestes rapides sont précis, surtout lorsque l'espace disponible est réduit.",
    "Le personnage préfère contourner un obstacle plutôt que perdre du temps à le forcer.",
    "Les terrains irréguliers sont abordés avec une attention instinctive.",
    "Les changements de direction ne demandent que peu de préparation.",
    "Le personnage remarque les endroits où il serait possible de se faufiler.",
    "Les déplacements sont fluides et économes, même lorsque la fatigue commence à se faire sentir."
  ],
  intelligence: [
    "Le personnage observe longtemps avant de décider et cherche les détails qui échappent aux autres.",
    "Comprendre les règles d'une situation avant de s'y engager devient un réflexe.",
    "Une question inhabituelle suffit souvent à faire apparaître une piste négligée.",
    "Le personnage mémorise les séquences et remarque les incohérences.",
    "Les problèmes complexes sont découpés en étapes plus faciles à examiner.",
    "Une explication n'est jamais acceptée sans en vérifier les détails.",
    "Le personnage aime comparer plusieurs hypothèses avant de retenir la plus solide.",
    "Les objets inconnus sont observés sous plusieurs angles avant toute manipulation."
  ],
  survie: [
    "La priorité va à l'eau, au repos et aux ressources qui permettront de tenir dans la durée.",
    "Le personnage sait transformer un environnement difficile en une suite de petits problèmes concrets à résoudre.",
    "Les réserves sont réparties avec prudence et les objets utiles rarement abandonnés.",
    "La météo et l'état du terrain sont observés avant de choisir un itinéraire.",
    "Le personnage sait qu'une petite économie aujourd'hui peut éviter une grande difficulté demain.",
    "Les signes de fatigue sont pris au sérieux, même lorsqu'ils ne sont pas visibles.",
    "Une ressource modeste peut être conservée longtemps grâce à une bonne organisation.",
    "Les priorités changent rapidement lorsque l'eau ou la chaleur deviennent un problème."
  ],
  charisme: [
    "Trouver les mots pour calmer une dispute ou convaincre quelqu'un de coopérer fait partie de ses points forts.",
    "Le personnage lit assez bien les réactions des autres et comprend quand parler ou se taire.",
    "Les personnes hésitantes se sentent parfois écoutées en sa présence.",
    "Une conversation difficile peut être reprise plusieurs fois jusqu'à trouver le bon ton.",
    "Le personnage sait présenter une idée sans donner l'impression de l'imposer.",
    "Les tensions sont souvent repérées avant qu'elles ne deviennent visibles.",
    "Une parole donnée est considérée comme un engagement sérieux.",
    "Le personnage peut réunir des personnes qui n'auraient pas choisi de se parler."
  ],
  discretion: [
    "Le personnage préfère passer inaperçu, écouter et ne laisser aucune trace inutile.",
    "Les déplacements sont prudents et les véritables intentions restent souvent cachées.",
    "Une présence discrète permet parfois d'apprendre davantage qu'une longue conversation.",
    "Le personnage remarque les habitudes des autres sans attirer l'attention.",
    "Les objets sont rangés de manière à ne pas produire de bruit inutile.",
    "Le silence n'est pas vécu comme un malaise, mais comme un espace d'observation.",
    "Le personnage choisit volontiers un endroit en retrait pour réfléchir.",
    "Les gestes sont mesurés et les informations personnelles rarement confiées d'un seul coup."
  ]
};

const WEAKNESS_BY_STAT: Record<StatKey, readonly string[]> = {
  force: [
    "Les efforts physiques prolongés restent un point de vigilance.",
    "Une confrontation avec une personne plus puissante peut devenir difficile.",
    "Porter une charge lourde sur une longue distance demande une préparation particulière.",
    "Le personnage doit parfois compenser la force brute par une meilleure organisation.",
    "Les mouvements qui demandent de pousser ou de tirer longtemps deviennent vite épuisants.",
    "Une blessure mineure peut limiter certaines actions plus longtemps que prévu.",
    "Le corps ne suit pas toujours le rythme que l'esprit voudrait imposer.",
    "Les tâches de puissance pure sont abordées avec davantage de prudence."
  ],
  agilite: [
    "Les déplacements rapides et les terrains instables demandent davantage d'énergie.",
    "Les réactions immédiates sont parfois difficiles sans un court temps de réflexion.",
    "Les changements de rythme brusques peuvent provoquer des erreurs.",
    "Les passages étroits sont moins confortables lorsque le temps presse.",
    "Une course longue peut coûter plus d'énergie qu'un effort bref et intense.",
    "Les mouvements imprévus sont parfois anticipés trop tard.",
    "Le personnage préfère connaître le terrain avant de s'y engager rapidement.",
    "Les gestes de précision deviennent plus difficiles sous une forte fatigue."
  ],
  intelligence: [
    "Les situations imprévisibles peuvent déstabiliser le personnage lorsqu'aucun repère n'est disponible.",
    "Le doute peut parfois retarder une décision.",
    "Une information incomplète peut entraîner de longues hésitations.",
    "Le personnage risque parfois de chercher une explication là où il faut simplement agir.",
    "Les consignes contradictoires sont difficiles à accepter sans clarification.",
    "Une solution compliquée peut être privilégiée alors qu'une réponse simple suffirait.",
    "Le besoin de comprendre peut retarder un mouvement nécessaire.",
    "Les décisions prises sans recul demandent un effort particulier."
  ],
  survie: [
    "Le manque de ressources reste une préoccupation importante.",
    "Toutes les conditions que l'arène pourrait imposer ne sont pas encore familières.",
    "Une mauvaise nuit de repos peut peser sur les décisions du lendemain.",
    "Les ressources rares sont parfois conservées trop longtemps par peur d'en manquer.",
    "Le personnage peut sous-estimer l'effet cumulatif de petites blessures.",
    "Les environnements très différents du district demandent un temps d'adaptation.",
    "La fatigue modifie parfois le jugement avant même d'être remarquée.",
    "L'équilibre entre prudence et prise de risque n'est pas toujours facile à trouver."
  ],
  charisme: [
    "Les groupes demandent un effort particulier et la confiance ne vient pas facilement.",
    "Expliquer ses intentions aux autres peut parfois être difficile.",
    "Une remarque mal comprise peut rester longtemps dans les pensées.",
    "Le personnage peut accorder trop d'importance à l'opinion d'une personne.",
    "La peur de décevoir rend parfois les choix plus compliqués.",
    "Les confrontations verbales peuvent être plus éprouvantes que les efforts physiques.",
    "Une promesse difficile à tenir peut devenir un poids.",
    "Les personnes très directes ne sont pas toujours faciles à comprendre."
  ],
  discretion: [
    "Le fait d'être observé peut devenir pesant, surtout lorsqu'il faut répondre à des questions.",
    "Une occasion peut parfois être laissée de côté pour éviter d'attirer l'attention.",
    "Le personnage partage rarement ses inquiétudes, même lorsqu'un soutien serait utile.",
    "Un groupe peut interpréter le silence comme un manque de confiance.",
    "Les intentions sont parfois si bien gardées qu'elles deviennent difficiles à expliquer.",
    "Demander de l'aide n'est pas un réflexe naturel.",
    "Le personnage peut rester en retrait au moment où une décision collective se prend.",
    "Une présence trop visible demande un effort d'adaptation."
  ]
};

const AGE_CONTEXTS = [
  { max: 13, text: "Encore très jeune, le personnage a dû apprendre tôt à observer les adultes et à comprendre les règles de son environnement." },
  { max: 16, text: "L'adolescence a apporté des changements rapides, des responsabilités nouvelles et des questions encore sans réponse." },
  { max: 19, text: "À cet âge, le personnage cherche encore sa place entre les attentes du district et ses propres envies." },
  { max: 25, text: "L'entrée dans l'âge adulte s'accompagne d'habitudes déjà solides, mais plusieurs choix restent à faire." },
  { max: 35, text: "Les années récentes ont donné au personnage une expérience concrète des compromis et des responsabilités." },
  { max: 99, text: "Avec les années, le personnage a appris à mesurer les conséquences avant de s'engager." }
];

const TEMPERAMENTS = [
  "Cette personne garde beaucoup de choses pour elle et accorde sa confiance avec prudence.",
  "Le personnage se montre plus attentif aux actes qu'aux promesses.",
  "Le tempérament paraît calme, mais les injustices sont prises très à cœur.",
  "L'aide est souvent apportée discrètement, sans réclamer de reconnaissance.",
  "Une décision jugée juste peut susciter une grande obstination.",
  "L'humour apparaît surtout lorsque la situation devient trop sérieuse.",
  "Le personnage préfère les conversations à deux aux groupes bruyants.",
  "La curiosité prend parfois le dessus sur la prudence.",
  "Les changements de programme ne sont pas appréciés, même si l'adaptation reste possible.",
  "Une critique peut d'abord provoquer le silence, puis une réponse très réfléchie.",
  "Le personnage se montre réservé au début, mais fidèle une fois la confiance établie.",
  "Les promesses sont rarement faites à la légère.",
  "Une contrariété est souvent transformée en tâche à accomplir.",
  "Le personnage peut se montrer impatient face aux abus de pouvoir.",
  "Les habitudes rassurent, mais une découverte inattendue peut tout changer.",
  "L'indépendance est importante, même lorsque l'entraide reste nécessaire.",
  "Le personnage observe les réactions avant de dévoiler son propre avis.",
  "Les détails oubliés par les autres peuvent prendre une grande importance.",
  "Une personne en difficulté reçoit parfois plus d'attention qu'un proche ne l'imagine.",
  "Le personnage préfère reconnaître une erreur plutôt que défendre une mauvaise décision.",
  "Les silences sont souvent remplis de pensées plutôt que de méfiance.",
  "La détermination est réelle, mais elle se manifeste rarement de manière spectaculaire.",
  "La spontanéité et la prudence se disputent souvent la première place.",
  "Le personnage aime savoir où se trouvent les personnes importantes.",
  "La patience a des limites, surtout lorsque quelqu'un est traité injustement.",
  "Les petites habitudes quotidiennes donnent un sentiment de stabilité."
];

const MOTIVATIONS = [
  "Le désir le plus fort reste de retrouver les personnes qui comptent.",
  "La perspective de prouver que l'on ne se résume pas à son district nourrit sa détermination.",
  "La liberté de choisir sa propre vie représente une motivation profonde.",
  "La priorité est de ne pas laisser les autres décider de son destin.",
  "Un avenir où les plus jeunes échapperaient à cette épreuve reste un espoir important.",
  "Le personnage voudrait que les efforts de sa famille ne soient pas oubliés.",
  "La possibilité de revenir auprès d'une personne précise donne un sens aux décisions difficiles.",
  "Une promesse ancienne continue d'influencer les choix présents.",
  "La volonté de protéger un lieu familier reste plus forte que le désir de reconnaissance.",
  "Le personnage cherche surtout à ne pas reproduire les erreurs observées autour de lui.",
  "L'espoir de découvrir ce qui se trouve au-delà des frontières du district demeure intact.",
  "La possibilité de réparer une relation brisée reste une pensée persistante.",
  "Le personnage voudrait conserver au moins un souvenir heureux de cette période.",
  "Le besoin de comprendre les règles du Capitole nourrit une détermination silencieuse.",
  "Une personne disparue reste présente dans les décisions du quotidien.",
  "La perspective d'offrir une vie plus stable à ses proches donne du courage.",
  "Le personnage veut pouvoir décider un jour de ce qui mérite d'être transmis.",
  "L'envie de ne pas être réduit à une fiche ou à un numéro reste essentielle.",
  "Un projet abandonné attend encore une occasion de reprendre vie.",
  "La volonté de rester fidèle à ses valeurs guide les choix les plus difficiles.",
  "Le personnage espère qu'une autre personne n'aura pas à porter le même fardeau.",
  "Retrouver une forme de paix compte davantage que recevoir des applaudissements.",
  "Le désir de comprendre sa propre histoire accompagne chaque nouvelle étape.",
  "La perspective de choisir librement son avenir reste une idée presque impossible à abandonner."
];

const DAILY_DETAILS = [
  "Dans le quartier, une fenêtre reste allumée plus tard que les autres.",
  "Un trajet familier est parfois prolongé de quelques rues pour éviter une place trop fréquentée.",
  "Un objet banal est conservé depuis l'enfance sans que sa valeur soit facile à expliquer.",
  "Les repas sont souvent préparés à l'avance lorsque la journée promet d'être longue.",
  "Un bruit régulier permet de reconnaître l'heure sans regarder une horloge.",
  "Les vêtements sont réparés avant d'être remplacés, même lorsque la couture reste visible.",
  "Une liste de choses à faire est parfois écrite puis recommencée sur un autre papier.",
  "Les journées difficiles se terminent souvent par quelques minutes de silence.",
  "Une place précise est choisie dans les lieux fréquentés afin de pouvoir observer les alentours.",
  "Un petit détour permet parfois de prendre des nouvelles d'une personne du voisinage.",
  "Le personnage garde en mémoire des itinéraires que les cartes officielles ne montrent pas.",
  "Les objets prêtés sont rendus avec un soin particulier.",
  "Une chanson entendue autrefois revient parfois sans prévenir.",
  "Les jours de pluie changent l'organisation de presque toutes les tâches.",
  "Un carnet recueille des détails que personne n'a demandé de noter.",
  "Les habitudes des voisins sont connues sans que les conversations soient nombreuses.",
  "Le personnage préfère terminer une tâche avant d'en commencer une autre.",
  "Une odeur familière suffit parfois à faire revenir un souvenir entier.",
  "Les soirées sont souvent consacrées à réparer quelque chose ou à préparer le lendemain.",
  "Une personne du quartier sait toujours où trouver le personnage en cas de problème.",
  "Les objets importants sont rangés dans un endroit différent de ceux que tout le monde utilise.",
  "Les jours de marché, le personnage observe plus qu'il ne parle.",
  "Un vieux vêtement est conservé pour les moments où le travail devient salissant.",
  "Les conversations importantes commencent rarement au moment prévu.",
  "Le personnage prend parfois quelques notes après une rencontre inhabituelle.",
  "Une fenêtre donne sur un lieu que le personnage connaît par cœur.",
  "Les petits services rendus sont rarement mentionnés par la suite.",
  "Une habitude du matin a résisté à plusieurs changements de logement.",
  "Le personnage garde une réserve d'objets utiles que les autres jugent sans importance.",
  "Un chemin calme est préféré aux rues les plus rapides.",
  "Les décisions difficiles sont parfois prises pendant une tâche répétitive.",
  "Un souvenir revient souvent lorsque les lumières du quartier s'éteignent."
];

const CHILDHOOD_MEMORIES = [
  "Un souvenir ancien commence par une course sous la pluie et se termine par un rire partagé.",
  "La première grande fierté du personnage fut une réparation que personne ne croyait possible.",
  "Une personne du voisinage a appris au personnage à reconnaître les signes d'un changement de temps.",
  "Un après-midi passé à attendre quelqu'un a laissé une impression plus forte que prévu.",
  "Une petite promesse faite pendant l'enfance n'a jamais été complètement oubliée.",
  "Le personnage se rappelle surtout une fête modeste où tout le monde avait apporté quelque chose.",
  "Un objet perdu puis retrouvé a longtemps servi de porte-bonheur.",
  "Une dispute ancienne s'est terminée par un geste inattendu de réconciliation.",
  "Une journée de travail partagée a changé la manière de voir une personne de la famille.",
  "Un animal recueilli pendant quelques jours a laissé un souvenir tenace.",
  "Le premier trajet effectué seul a donné un sentiment d'indépendance difficile à oublier.",
  "Une panne générale a transformé une soirée ordinaire en aventure collective.",
  "Un voisin a transmis une recette, un outil ou un savoir-faire devenu précieux.",
  "Le personnage garde le souvenir d'une porte qui grinçait et que personne ne voulait réparer.",
  "Un jour de marché a marqué le début d'une amitié inattendue.",
  "Une erreur commise devant tout le quartier a appris à relativiser les moqueries.",
  "Un proche a montré comment reconnaître un mensonge sans provoquer de dispute.",
  "Un cadeau fabriqué à la main reste associé à une personne importante.",
  "Le personnage se souvient d'un trajet silencieux qui a pourtant tout changé.",
  "Une conversation entendue par hasard a révélé une facette inattendue d'un adulte admiré.",
  "Un hiver difficile a rapproché plusieurs familles du même immeuble.",
  "Un lieu interdit aux enfants est devenu un point de repère dans les jeux.",
  "Une vieille photographie a provoqué une longue discussion sur le passé du district.",
  "Un premier échec a été suivi d'une seconde tentative beaucoup mieux préparée."
];

const TURNING_POINTS = [
  "Un changement de dernière minute a obligé le personnage à revoir un projet auquel il tenait.",
  "Une rencontre inattendue a modifié la confiance accordée à une personne autrefois admirée.",
  "Un échec public a appris au personnage à préparer ses réponses avant de prendre la parole.",
  "Une responsabilité confiée trop tôt a changé les habitudes de toute la famille.",
  "Une décision prise pour aider un proche a eu des conséquences plus larges que prévu.",
  "Le départ d'un voisin a laissé une place vide que personne n'a vraiment remplacée.",
  "Un incident dans un atelier a rappelé que la prudence ne doit jamais devenir de la peur.",
  "Une dispute longtemps évitée a finalement permis de clarifier plusieurs malentendus.",
  "Un service rendu sans rien attendre en retour a créé un lien durable.",
  "Une mauvaise nouvelle est arrivée un jour où tout semblait enfin s'arranger.",
  "Une occasion rare a été refusée pour tenir une promesse plus ancienne.",
  "Une personne jugée hostile a montré un courage que le personnage n'avait pas anticipé.",
  "Une erreur de jugement a coûté du temps, mais a donné une leçon durable.",
  "Un travail collectif a révélé une aptitude que le personnage ignorait posséder.",
  "Un déménagement imposé a obligé à reconstruire des repères ailleurs.",
  "Une rumeur a séparé deux proches avant qu'une explication ne soit possible.",
  "Une aide reçue au bon moment a changé la façon de considérer la solidarité.",
  "Un objet cassé a déclenché une conversation attendue depuis des années.",
  "Une promesse oubliée a refait surface au moment le moins opportun.",
  "Un choix difficile a été fait sans demander l'avis de la personne concernée.",
  "Un trajet habituel a conduit à une découverte qui a changé les projets du personnage.",
  "Une période de silence a révélé la profondeur d'une relation.",
  "Un geste discret a évité une dispute beaucoup plus grave.",
  "Une règle injuste a poussé le personnage à s'interroger sur ce qu'il accepterait encore."
];

const INNER_CONFLICTS = [
  "Le personnage hésite parfois entre préserver la paix et dire exactement ce qu'il pense.",
  "Une grande envie de changement cohabite avec la peur de perdre les rares repères stables.",
  "La confiance est recherchée, mais le contrôle de ses propres choix reste essentiel.",
  "Le personnage voudrait aider tout le monde sans toujours savoir où s'arrêter.",
  "Une certaine fierté rend les excuses plus difficiles, même lorsqu'elles sont nécessaires.",
  "La curiosité pousse à avancer alors que la prudence recommande de patienter.",
  "Le désir de protéger les autres peut parfois empêcher de demander de l'aide.",
  "Le personnage cherche une place dans le groupe sans renoncer à son indépendance.",
  "La mémoire des erreurs passées rend les nouveaux départs plus compliqués.",
  "L'envie d'être compris se heurte parfois à la difficulté de se raconter."
];

const PRIVATE_OBJECTS = [
  "Un morceau de tissu usé est gardé dans une poche intérieure.",
  "Une petite pièce métallique est conservée pour le bruit qu'elle produit lorsqu'on la fait tourner.",
  "Un papier plié plusieurs fois contient une adresse ancienne.",
  "Une pierre lisse ramassée près d'un chemin accompagne les déplacements.",
  "Un bouton de vêtement est gardé comme souvenir d'une personne absente.",
  "Une photographie aux bords abîmés est protégée dans une enveloppe.",
  "Un crayon presque trop court est conservé parce qu'il a servi lors d'une journée importante.",
  "Une clé dont la serrure n'existe peut-être plus reste attachée à un cordon.",
  "Un petit dessin est rangé à l'abri des regards.",
  "Une étiquette d'atelier rappelle un travail accompli en famille.",
  "Un morceau de corde sert à plusieurs usages et ne quitte presque jamais le sac.",
  "Une page arrachée d'un vieux registre est gardée sans explication."
];

const RELATION_LABELS: Record<Tribute["relations"][number]["type"], string> = {
  alliance: "alliance déclarée",
  amitie: "amitié",
  rivalite: "rivalité",
  famille: "lien familial"
};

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

function pickDistinct<T>(items: readonly T[], random: () => number, count: number): T[] {
  const pool = [...items];
  const chosen: T[] = [];
  while (pool.length > 0 && chosen.length < count) {
    const index = Math.floor(random() * pool.length);
    chosen.push(pool.splice(index, 1)[0]);
  }
  return chosen;
}

/**
 * Biographie locale, sans IA ni service distant.
 * L'identifiant unique de chaque personnage participe au tirage et à la
 * référence finale : deux fiches distinctes ne peuvent pas produire le même texte.
 */
export function generateTributeBiography(
  tribute: Tribute,
  district: DistrictProfile,
  allTributes: readonly Tribute[] = []
): string[] {
  const statEntries = Object.entries(tribute.stats) as Array<[StatKey, number]>;
  const seedText = [
    tribute.id, tribute.name, tribute.age, tribute.district, tribute.pronouns,
    tribute.description, ...tribute.traits,
    ...statEntries.flatMap(([key, value]) => [key, value]),
    ...tribute.relations.flatMap((relation) => [relation.targetId, relation.type]),
    district.industry, district.landscape
  ].join("|");
  const random = createSeededRandom(seedText);
  const maxStat = Math.max(...statEntries.map((entry) => entry[1]));
  const minStat = Math.min(...statEntries.map((entry) => entry[1]));
  const strongest = pick(statEntries.filter((entry) => entry[1] === maxStat), random)?.[0] ?? "survie";
  const weakest = pick(statEntries.filter((entry) => entry[1] === minStat), random)?.[0] ?? "force";
  const ageContext = pick(AGE_CONTEXTS.filter((entry) => tribute.age <= entry.max), random)?.text
    ?? AGE_CONTEXTS[AGE_CONTEXTS.length - 1].text;
  const scenes = pickDistinct(DISTRICT_SCENES[district.district] ?? [district.description], random, 2);
  const dailyDetails = pickDistinct(DAILY_DETAILS, random, 3);
  const memories = pickDistinct(CHILDHOOD_MEMORIES, random, 2);
  const turningPoints = pickDistinct(TURNING_POINTS, random, 2);
  const privateObject = pick(PRIVATE_OBJECTS, random);
  const traits = tribute.traits.map((trait) => trait.trim()).filter(Boolean).slice(0, 3);
  const temperament = pick(TEMPERAMENTS, random);
  const motivation = pick(MOTIVATIONS, random);
  const conflict = pick(INNER_CONFLICTS, random);
  const strengths = statEntries
    .filter((entry) => entry[1] >= maxStat - 1)
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([key, value]) => STAT_LABELS[key] + " (" + value + "/10)");
  const pronounNote = tribute.pronouns.trim()
    ? "Le dossier personnel indique les pronoms « " + tribute.pronouns.trim() + " »."
    : "Aucun pronom n'a été précisé dans le dossier personnel.";
  const knownRelations = tribute.relations.map((relation) => {
    const target = allTributes.find((entry) => entry.id === relation.targetId);
    return target
      ? RELATION_LABELS[relation.type] + " avec " + target.name + " (District " + String(target.district).padStart(2, "0") + ")"
      : RELATION_LABELS[relation.type];
  });
  const identityCode = tribute.id.trim() || "personnage-sans-identifiant";
  const paragraphs = [
    tribute.name + " a " + tribute.age + " ans et vit dans le District " +
      String(tribute.district).padStart(2, "0") + ", un territoire façonné par " +
      district.industry.toLocaleLowerCase("fr") + ". " + pick(scenes, random),
    ageContext + " " + pick(scenes, random) + " " + pronounNote,
    pick(memories, random) + " " + dailyDetails[0],
    temperament + " " + conflict + (traits.length ? " Les personnes proches emploient les mots « " + traits.join(", ") + " » pour le décrire." : ""),
    "Les aptitudes les plus marquées sont " + strengths.join(", ") + ". " +
      pick(BEHAVIOUR_BY_STAT[strongest], random) + " " + pick(DAILY_DETAILS, random),
    pick(WEAKNESS_BY_STAT[weakest], random) + " " + pick(INNER_CONFLICTS, random),
    motivation + " " + pick(turningPoints, random),
    pick(memories, random) + " " + dailyDetails[1] + " " + pick(PRIVATE_OBJECTS, random),
    "Dans son quotidien, " + dailyDetails[2].charAt(0).toLocaleLowerCase("fr") +
      dailyDetails[2].slice(1) + " " + pick(TEMPERAMENTS, random),
    "Un autre épisode a laissé une trace durable : " + pick(turningPoints, random) +
      " " + pick(MOTIVATIONS, random),
    "Un objet chargé de souvenirs accompagne ce personnage : " + privateObject,
    "Une annotation personnelle est conservée dans le registre sous la référence « " +
      identityCode + " ». Elle renvoie à une histoire qui n'est attribuée à aucune autre fiche."
  ];

  if (tribute.relations.length > 0) {
    paragraphs.push(
      "Les liens déclarés dans le registre sont : " + knownRelations.join(" ; ") +
      ". Ces relations peuvent modifier les choix, les alliances et les hésitations pendant les Jeux."
    );
  }
  if (tribute.description.trim()) {
    paragraphs.push("Note personnelle du dossier : " + tribute.description.trim());
  }
  return paragraphs;
}
