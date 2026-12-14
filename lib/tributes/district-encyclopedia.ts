export type DistrictGuideSectionId = "identity" | "territory" | "society" | "games" | "history" | "figures" | "sources";

export const DISTRICT_GUIDE_SECTIONS: readonly { id: DistrictGuideSectionId; label: string }[] = [
  { id: "identity", label: "Identité" },
  { id: "territory", label: "Territoire" },
  { id: "society", label: "Vie quotidienne" },
  { id: "games", label: "Jeux" },
  { id: "history", label: "Histoire" },
  { id: "figures", label: "Personnalités" },
  { id: "sources", label: "Sources" }
];

export interface DistrictWikiSection {
  title: string;
  paragraphs: string[];
  facts?: string[];
  reliability?: string;
}

export interface DistrictWikiEntry {
  district: number;
  title: string;
  specialty: string;
  summary: string;
  territory: DistrictWikiSection;
  society: DistrictWikiSection;
  games: DistrictWikiSection;
  history: DistrictWikiSection;
  figures: DistrictWikiSection;
  sources: { label: string; url: string; nature: string }[];
}

const scholastic = {
  label: "Scholastic — guide officiel des districts",
  url: "https://www.scholastic.com/content/dam/scholastic/kids/pdf/SOTR_Digital%20Activities.pdf#page=2",
  nature: "Source éditoriale officielle : spécialité et présentation de chaque secteur."
};

export const DISTRICT_ENCYCLOPEDIA: readonly DistrictWikiEntry[] = [
  {
    district: 1, title: "District 1 — Les produits de luxe", specialty: "Luxe, joaillerie et objets de prestige",
    summary: "Le District 1 fabrique les biens raffinés qui embellissent le Capitole. Sa proximité économique avec le pouvoir en fait l'un des secteurs les plus favorisés de Panem.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Le territoire exact n'est pas cartographié avec précision dans les romans. Des cartes complémentaires associées à l'univers le placent dans l'Ouest montagneux de l'ancienne Amérique du Nord.",
        "Les compilations de cartes de fans proposent une zone couvrant notamment des parties des Rocheuses du Nord et des États voisins. Ces contours ne doivent pas être pris pour des frontières canoniques établies par les romans."
      ],
      facts: ["Pays enclavé, éloigné des côtes.", "La richesse du secteur est liée à sa production destinée au Capitole."],
      reliability: "Localisation indicative issue de cartes complémentaires ; limites territoriales non confirmées par les romans."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Les ateliers du district produisent des bijoux, des objets décoratifs, des articles de beauté et d'autres biens de luxe recherchés par les habitants du Capitole.",
        "Cette relation privilégiée avec le pouvoir distingue le District 1 de la plupart des secteurs. Les personnages connus portent souvent des noms associés au prestige et à l'élégance.",
        "La prospérité relative du district ne signifie pas que tous ses habitants disposent du même pouvoir : sa production reste destinée en priorité au Capitole."
      ],
      facts: ["Production : biens de luxe et artisanat haut de gamme.", "Le guide Scholastic cite les bijoux, les parures et les articles qui décorent le Capitole."],
      reliability: "Spécialité confirmée par le guide officiel ; détails sociaux complétés par les récits et les sources secondaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Avec les Districts 2 et 4 dans la continuité des romans, le District 1 est associé aux tributs dits de Carrière. Certains jeunes s'entraînent dès l'enfance dans l'espoir de participer aux Jeux et d'obtenir une victoire.",
        "Marvel et Glimmer, dans la 74e édition, illustrent cette préparation. Les tributs de Carrière attirent souvent l'attention des sponsors, mais leur confiance peut devenir un défaut stratégique.",
        "Les adaptations cinématographiques ne montrent pas toujours le statut de Carrière du District 4 de la même façon : les détails peuvent varier entre les livres et les films."
      ],
      facts: ["Tributs connus : Marvel, Glimmer, Gloss et Cashmere.", "Vainqueurs connus : Gloss (63e), Cashmere (64e), Augustus Braun (67e) et Palladium Barker (46e, selon les références secondaires)."],
      reliability: "Les tributs et vainqueurs nommés sont issus des récits et de compilations secondaires ; la notion de Carrière est principalement explicitée dans les romans."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Avant la Seconde Rébellion, le District 1 semble être l'un des secteurs qui bénéficient le plus de la relation avec le Capitole. Cette dépendance n'empêche pas une partie de sa population de se retourner contre le pouvoir.",
        "Les sources secondaires consacrées à la chronologie de la guerre indiquent que le District 1 rejoint la révolte pendant la Seconde Rébellion, avant le District 2. Les vainqueurs du district ne survivent pas tous au conflit et aux purges qui suivent."
      ],
      facts: ["Position sociale : secteur riche et proche du Capitole.", "Seconde Rébellion : le district finit par rejoindre l'insurrection."],
      reliability: "Chronologie détaillée compilée par le wiki de fans ; à distinguer du récit principal des romans."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Les personnages identifiés du District 1 sont surtout connus à travers les Jeux, les récits des vainqueurs et les événements de la 74e édition."],
      facts: ["Gloss et Cashmere : frère et sœur, tous deux vainqueurs.", "Marvel : tribut masculin de la 74e édition.", "Glimmer : tribut féminin de la 74e édition.", "Augustus Braun et Palladium Barker : vainqueurs mentionnés dans les références complémentaires."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 1", url: "https://thehungergames.fandom.com/wiki/District_1", nature: "Compilation secondaire : personnages, histoire et détails de l'industrie." }
    ]
  },
  {
    district: 2, title: "District 2 — La pierre et la défense", specialty: "Maçonnerie, armement et forces de maintien de l'ordre",
    summary: "Officiellement fournisseur de pierre et de constructions, le District 2 est aussi le principal centre de recrutement et de formation des Pacificateurs, ainsi qu'un pôle de fabrication d'armes.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Le District 2 se trouve dans les Rocheuses, au sud du Capitole dans les cartes complémentaires de l'univers. C'est un grand secteur montagneux, proche du centre politique de Panem.",
        "Les descriptions secondaires évoquent une ville principale entourée de villages installés près des carrières et des mines. Une ligne ferroviaire relie notamment la zone de la Noix au centre urbain.",
        "La Noix est une installation militaire souterraine construite dans une montagne. Elle abrite une partie importante de l'arsenal du Capitole et devient un point stratégique de la Seconde Rébellion."
      ],
      facts: ["Région montagneuse et enclavée.", "La Noix : complexe fortifié intégré à la montagne.", "Des villages se développent autour des carrières."],
      reliability: "Les Rocheuses et la Noix sont établies dans l'univers ; les détails des cartes et des implantations proviennent surtout de sources complémentaires."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "La maçonnerie est la spécialité publique du district : extraction et taille de la pierre, construction et fortification des villes.",
        "Le secteur possède aussi une fonction militaire majeure. Il fournit une grande partie des Pacificateurs et fabrique des armes pour le régime. Cette activité explique ses liens étroits avec le Capitole et son niveau de vie relativement favorisé.",
        "La société du district n'est toutefois pas uniforme : les ouvriers des carrières et de la pierre ne partagent pas nécessairement les intérêts des institutions militaires."
      ],
      facts: ["Production officielle : pierre, maçonnerie et fortifications.", "Activités stratégiques : armes, recrutement et formation des Pacificateurs.", "L'un des districts les plus riches et les plus proches du Capitole."],
      reliability: "Spécialité confirmée par Scholastic ; fonctions militaires et organisation détaillée développées dans les sources de l'univers et les wikis."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Le District 2 est l'un des principaux districts de Carrière. Les jeunes tributs sont entraînés avant leur sélection et peuvent se porter volontaires pour les Jeux.",
        "Cato et Clove représentent le district lors de la 74e édition. Brutus et Enobaria sont des vainqueurs connus et participent à la 75e édition.",
        "La préparation physique, la maîtrise des armes et la confiance acquise par l'entraînement donnent souvent un avantage initial aux tributs du district."
      ],
      facts: ["Personnages connus : Cato, Clove, Brutus, Enobaria et Lyme.", "Enobaria est associée à la 62e édition.", "Lyme devient une figure de la résistance pendant la Seconde Rébellion."]
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Le District 2 conserve longtemps une forte fidélité au Capitole. Après la défaite des Jours Sombres, il devient un centre de pouvoir militaire encore plus important.",
        "Pendant la Seconde Rébellion, il constitue le principal bastion loyaliste. Mais les ouvriers de la pierre et certains vainqueurs rejoignent la résistance. La prise de la Noix devient un enjeu stratégique majeur.",
        "La population du district est donc divisée entre loyauté au régime, intérêts militaires et opposition au pouvoir."
      ],
      facts: ["Après les Jours Sombres : transfert d'une partie de l'appareil militaire du Capitole au District 2.", "Seconde Rébellion : affrontement autour de la Noix.", "Lyme et Enobaria illustrent des positions différentes au sein du district."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 2 fournit plusieurs tributs célèbres et des figures militaires de premier plan."],
      facts: ["Cato et Clove : tributs de la 74e édition.", "Brutus et Enobaria : vainqueurs et tributs de la 75e édition.", "Lyme : commandante rebelle.", "Vick Flemming : premier gouverneur mentionné dans les références complémentaires."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 2", url: "https://thehungergames.fandom.com/wiki/District_2", nature: "Compilation secondaire : La Noix, géographie, appareil militaire et rébellions." }
    ]
  },
  {
    district: 3, title: "District 3 — La technologie", specialty: "Électronique, informatique et appareils",
    summary: "Le District 3 fabrique les ordinateurs, les téléviseurs et les appareils électroniques qui connectent et divertissent Panem.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les cartes complémentaires placent le District 3 dans une large zone industrielle du centre-nord de l'ancienne Amérique du Nord, autour de secteurs associés aujourd'hui au Midwest.",
        "Les textes décrivent un environnement fortement marqué par les usines. Certaines représentations évoquent une urbanisation dense et des nuisances industrielles."
      ],
      facts: ["Territoire intérieur, sans façade maritime importante dans les cartes usuelles.", "L'implantation est associée à un grand bassin industriel et technologique."],
      reliability: "La spécialité est officielle ; la localisation précise et les limites sont des reconstitutions cartographiques."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le district produit les téléviseurs, les ordinateurs et les gadgets électroniques utilisés à travers Panem. Il contribue directement aux communications et aux loisirs du Capitole.",
        "Les compétences pratiques en électricité, câblage, programmation et électronique sont particulièrement utiles aux habitants. Les sources secondaires décrivent aussi des usines nombreuses et un environnement parfois pollué.",
        "Le pain traditionnel du district est décrit comme de petits pains carrés."
      ],
      facts: ["Production : ordinateurs, téléviseurs et gadgets électroniques.", "Compétences associées : circuits, câblage, programmation et réparation.", "Pain traditionnel : petits pains carrés."],
      reliability: "Industrie confirmée par Scholastic ; les éléments culturels et scolaires viennent de détails complémentaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Les tributs du District 3 sont souvent présentés comme ingénieux et capables de comprendre ou détourner des dispositifs techniques. Cette spécialisation peut devenir décisive dans une arène conçue par les Juges.",
        "Beetee et Wiress sont deux vainqueurs connus. Lors de la 75e édition, leur connaissance des systèmes électriques et de l'arène joue un rôle central dans le plan de fuite."
      ],
      facts: ["Vainqueurs connus : Beetee Latier (34e édition) et Wiress (49e édition).", "Beetee conçoit et détourne des systèmes électriques.", "Wiress repère le fonctionnement cyclique de l'arène de la 75e édition."]
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Après la 74e édition, le District 3 manifeste son hostilité au Capitole pendant la Tournée des vainqueurs. Une révolte éclate ensuite, provoquant notamment des pénuries d'appareils électroniques dans la capitale.",
        "Pendant la 75e édition, des tributs du District 3 participent au plan clandestin destiné à protéger Katniss et à la faire sortir de l'arène.",
        "Beetee avait auparavant travaillé à la refonte du réseau souterrain qui diffuse les programmes à travers Panem."
      ],
      facts: ["Beetee travaille sur le réseau de diffusion national.", "Le district rejoint le mouvement de contestation après la 74e édition.", "Des tributs du district participent au plan de la 75e édition."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Les figures les plus connues du district sont des spécialistes de la technologie et des vainqueurs des Jeux."],
      facts: ["Beetee Latier : inventeur, technicien et vainqueur.", "Wiress : vainqueuse et alliée de Beetee.", "Tributs de la 75e édition : Beetee et Wiress."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 3", url: "https://thehungergames.fandom.com/wiki/District_3", nature: "Compilation secondaire : culture technique, vainqueurs et rébellion." }
    ]
  },
  {
    district: 4, title: "District 4 — La pêche", specialty: "Pêche, fruits de mer et ressources marines",
    summary: "Le District 4 fournit à Panem les produits de la mer. Ses habitants sont réputés pour leur aisance dans l'eau et leur maîtrise des filets et des tridents.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Le District 4 est représenté comme un secteur côtier de l'ouest de Panem dans les cartes complémentaires. Sa spécialisation suppose un accès durable aux ressources marines.",
        "Les romans ne définissent pas de frontières détaillées pour ce secteur. Les emplacements précis visibles sur les cartes de fans ou les supports dérivés doivent donc être considérés comme indicatifs."
      ],
      facts: ["District côtier dans les représentations généralement utilisées.", "Littoral, ports et zones de pêche structurent son activité."],
      reliability: "La pêche et les compétences marines sont confirmées par les supports officiels ; le positionnement exact est complémentaire."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le District 4 fournit poissons, crevettes, crabes et autres produits de la mer au reste de Panem. Les habitants maîtrisent les filets, les nœuds, les hameçons, les lances et les tridents.",
        "La natation et la connaissance des espèces comestibles sont des savoir-faire associés au district. Les récits évoquent également un pain traditionnel salé, en forme de poisson et teinté de vert par les algues.",
        "Le district fait partie des secteurs relativement favorisés. Les métiers de la pêche peuvent procurer des compétences utiles à la survie dans l'arène."
      ],
      facts: ["Production : poissons et fruits de mer.", "Savoir-faire : nœuds, filets, hameçons, nage et tridents.", "Tradition culinaire : pain salé teinté aux algues."],
      reliability: "Spécialité officielle ; les traditions et compétences détaillées sont issues des descriptions complémentaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Dans les romans, le District 4 est associé aux tributs de Carrière avec les Districts 1 et 2. Les compétences de pêche et de maniement du trident leur donnent une préparation physique et technique particulière.",
        "Les versions cinématographiques ne représentent pas toujours le statut de Carrière du District 4 comme les romans : il convient de distinguer les deux continuités."
      ],
      facts: ["Vainqueurs connus : Mags Flanagan (11e), Finnick Odair (65e) et Annie Cresta (70e).", "Mags est l'une des plus anciennes participantes de la 75e édition.", "Finnick est réputé pour sa maîtrise du trident."],
      reliability: "Les personnages et leurs éditions sont établis dans les récits ; la présentation du statut de Carrière varie selon les adaptations."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Les vainqueurs Mags, Finnick et Annie jouent un rôle majeur dans la résistance. Le District 4 est l'un des rares districts favorisés à contribuer au plan visant à protéger Katniss et à briser l'arène de la 75e édition.",
        "Finnick et Annie rejoignent ensuite la résistance contre le Capitole. Mags se sacrifie pendant la fuite dans l'arène."
      ],
      facts: ["Mags, Finnick et Annie sont associés à la résistance.", "Le district participe au plan secret de la 75e édition."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Les personnages du District 4 sont connus pour leurs compétences marines, leurs victoires et leur rôle dans la résistance."],
      facts: ["Mags Flanagan : vainqueuse de la 11e édition.", "Finnick Odair : vainqueur de la 65e édition.", "Annie Cresta : vainqueuse de la 70e édition.", "Tributs de la 75e édition : Finnick et Mags dans l'arène."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 4", url: "https://thehungergames.fandom.com/wiki/District_4", nature: "Compilation secondaire : traditions, carrière et vainqueurs." }
    ]
  },
  {
    district: 5, title: "District 5 — L'énergie", specialty: "Production et distribution d'énergie",
    summary: "Le District 5 exploite les ressources énergétiques pour alimenter Panem. Les supports officiels citent les énergies électrique, solaire et nucléaire.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les cartes dérivées situent le District 5 dans le sud-ouest de l'ancienne Amérique du Nord. Le climat et les ressources de cette vaste région permettent d'imaginer plusieurs types d'installations énergétiques.",
        "Les limites exactes ne sont pas décrites dans les romans. Les centrales, barrages et réseaux de distribution sont les éléments qui définissent surtout son paysage industriel."
      ],
      facts: ["Secteur intérieur associé aux infrastructures énergétiques.", "Les cartes complémentaires proposent une implantation dans le Sud-Ouest."],
      reliability: "Activité énergétique confirmée officiellement ; localisation précise indicative."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le District 5 fournit l'énergie nécessaire aux activités de Panem. Le guide Scholastic cite l'électricité, le solaire et le nucléaire.",
        "La maintenance des centrales et des réseaux représente une activité stratégique. Le fonctionnement de la capitale et de ses dispositifs de surveillance dépend de la continuité de la production."
      ],
      facts: ["Production : énergie électrique, solaire et nucléaire.", "Rôle national : alimenter les infrastructures et les réseaux de Panem."],
      reliability: "Présentation de la production directement confirmée par le guide officiel."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Foxface est la tribut féminine du District 5 lors de la 74e édition. Sa prudence, son sens de l'observation et sa capacité à éviter les affrontements la rendent mémorable.",
        "Porter Millicent Tripp est un vainqueur connu du district. Les sources complémentaires identifient également d'autres vainqueurs sans toujours donner leurs noms."
      ],
      facts: ["Foxface : tribut de la 74e édition.", "Porter Millicent Tripp : vainqueur de la 38e édition."],
      reliability: "Personnages confirmés par les récits ou les compilations de l'univers."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Pendant la Seconde Rébellion, des rebelles du District 5 sabotent un barrage hydroélectrique. La panne qui en résulte prive le Capitole d'une partie de son alimentation électrique et perturbe ses communications et sa propagande.",
        "Cette opération facilite une infiltration des forces rebelles dans la capitale et contribue au sauvetage de vainqueurs retenus prisonniers."
      ],
      facts: ["Sabotage d'un barrage pendant la Seconde Rébellion.", "Coupure électrique utilisée pour perturber le Capitole."],
      reliability: "Épisode de guerre décrit dans les sources de l'univers ; les détails opérationnels sont résumés par le wiki secondaire."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 5 est représenté par des vainqueurs et des tributs dont les compétences ne sont pas toujours détaillées."],
      facts: ["Foxface : tribut de la 74e édition.", "Porter Millicent Tripp : vainqueur de la 38e édition.", "Plusieurs vainqueurs restent anonymes dans les sources accessibles."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 5", url: "https://thehungergames.fandom.com/wiki/District_5", nature: "Compilation secondaire : barrage, histoire et personnages." }
    ]
  },
  {
    district: 6, title: "District 6 — Les transports", specialty: "Hovercrafts, trains rapides et trains de marchandises",
    summary: "Le District 6 construit les véhicules et les moyens de transport qui permettent de déplacer les personnes, les ressources et les marchandises à travers Panem.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les cartes complémentaires placent le District 6 autour de la région des Grands Lacs, dans le centre-nord de l'ancienne Amérique du Nord.",
        "Cette implantation est cohérente avec une activité liée aux grandes infrastructures ferroviaires et à la fabrication de véhicules, mais les frontières et la position exacte ne sont pas fixées par les romans."
      ],
      facts: ["Région intérieure autour des Grands Lacs dans les cartes dérivées.", "Secteur connecté aux grands axes de transport."],
      reliability: "La spécialité est confirmée par le guide officiel ; la localisation géographique vient de cartes complémentaires."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le District 6 fabrique les hovercrafts, les trains à grande vitesse et les trains de marchandises. Son industrie est essentielle à la mobilité de Panem et au fonctionnement de la chaîne logistique du Capitole.",
        "Le guide officiel ajoute une formule ironique : malgré leur industrie, les habitants du district n'auraient guère le goût des voyages."
      ],
      facts: ["Production : hovercrafts, trains rapides et trains de marchandises.", "Rôle stratégique : transport de personnes, de marchandises et de matériel."],
      reliability: "Présentation reprise du guide officiel Scholastic."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Les deux vainqueurs du District 6 envoyés lors de la 75e édition sont décrits comme dépendants au morphling. Leur état contraste avec la maîtrise technique généralement associée au secteur.",
        "Des tributs du District 6 participent au plan clandestin de la 75e édition destiné à protéger Katniss et à quitter l'arène."
      ],
      facts: ["Vainqueurs de la 75e édition : deux tributs désignés comme les Morphlings, dont les noms ne sont pas révélés.", "Le district est impliqué dans le plan de fuite de l'arène."],
      reliability: "Éléments issus des romans et complétés par les fiches de personnages du wiki."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Les sources secondaires indiquent que des tributs du District 6 se rapprochent de l'alliance des districts moins favorisés lors de la 50e édition.",
        "Pendant la Seconde Rébellion, les transports deviennent des infrastructures stratégiques. Le Capitole évoque notamment le sabotage d'un train et un déversement de déchets toxiques, mais le lien exact avec le District 6 reste une interprétation."
      ],
      facts: ["50e édition : les tributs rejoignent l'alliance des Nouveaux venus.", "Seconde Rébellion : un incident ferroviaire est évoqué dans la propagande du Capitole ; son attribution au District 6 n'est pas confirmée."],
      reliability: "L'incident ferroviaire est une hypothèse des sources secondaires, pas un fait démontré."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le district compte deux vainqueurs anonymes connus sous le surnom collectif de Morphlings dans le contexte de la 75e édition."],
      facts: ["Le Morphling masculin : vainqueur et tribut de la 75e édition.", "La Morphling féminine : vainqueuse et tribut de la 75e édition.", "Miles, Atread, Velo et Wellie : tributs de la 50e édition selon les sources complémentaires."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 6", url: "https://thehungergames.fandom.com/wiki/District_6", nature: "Compilation secondaire : histoire, tributs et géographie complémentaire." }
    ]
  },
  {
    district: 7, title: "District 7 — Le bois", specialty: "Exploitation forestière, bois et papier",
    summary: "Le District 7 est couvert de forêts et fournit le bois ainsi que le papier utilisés dans tout Panem.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les descriptions officielles présentent un territoire luxuriant et fortement boisé. Les cartes complémentaires le placent dans le nord-ouest de l'ancienne Amérique du Nord, jusqu'à des régions correspondant à l'ouest canadien.",
        "Les forêts, les scieries et les zones d'exploitation constituent les principaux repères du paysage."
      ],
      facts: ["Paysage forestier dense.", "Implantation septentrionale et occidentale dans les cartes dérivées."],
      reliability: "Le paysage boisé est confirmé par le guide officiel ; les frontières géographiques sont indicatives."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le district fournit le bois et le papier nécessaires au Capitole et aux autres secteurs. Le travail forestier et la transformation du bois occupent une place centrale dans son économie.",
        "Les habitants sont décrits comme travailleurs et pragmatiques. La maîtrise des haches, des outils de coupe et des matériaux ligneux constitue un savoir-faire associé au district."
      ],
      facts: ["Production : bois d'œuvre et papier.", "Compétences associées : coupe, abattage, maniement des haches et travail du bois."],
      reliability: "Présentation de l'industrie et du caractère général directement issue du guide Scholastic."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Les compétences forestières et le maniement des haches peuvent être utiles dans une arène sauvage. Le district est surtout connu à travers Johanna Mason, vainqueuse de la 71e édition.",
        "Johanna cache longtemps son opposition au Capitole derrière une attitude provocatrice. Blight, autre vainqueur, participe lui aussi à la 75e édition."
      ],
      facts: ["Johanna Mason : vainqueuse de la 71e édition.", "Blight : vainqueur et tribut de la 75e édition.", "Les sources secondaires recensent également des vainqueuses dont le nom n'est pas révélé."]
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Johanna Mason et Blight participent au mouvement de résistance. Johanna est torturée par le Capitole après la rupture de la 75e édition.",
        "Le District 7 participe au plan clandestin de protection de Katniss. Pendant la guerre, son territoire connaît également des ruptures de communication et des affrontements."
      ],
      facts: ["Johanna rejoint la résistance.", "Le district participe au plan de la 75e édition.", "Le secteur est touché par les événements de la Seconde Rébellion."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 7 est particulièrement représenté par des vainqueurs liés à la résistance."],
      facts: ["Johanna Mason : vainqueuse, opposante au Capitole.", "Blight : vainqueur et tribut de la 75e édition.", "Woody/anciens vainqueurs anonymes : les listes secondaires ne permettent pas toujours d'établir tous les noms."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 7", url: "https://thehungergames.fandom.com/wiki/District_7", nature: "Compilation secondaire : vainqueurs, personnages et rébellion." }
    ]
  },
  {
    district: 8, title: "District 8 — Les textiles", specialty: "Tissus, vêtements et uniformes",
    summary: "Le District 8 fabrique les étoffes ordinaires des districts, mais aussi les tissus raffinés et les brocarts appréciés au Capitole.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les cartes complémentaires placent le District 8 dans une zone industrielle du centre-est de l'ancienne Amérique du Nord. Les récits le décrivent comme un lieu urbain, couvert d'usines et de logements ouvriers.",
        "Katniss évoque un paysage marqué par les fumées industrielles, les immeubles dégradés et le manque d'espaces verts."
      ],
      facts: ["Territoire fortement industrialisé et urbanisé.", "Les usines textiles constituent les repères dominants."],
      reliability: "Les textiles sont confirmés par Scholastic ; l'ambiance urbaine est décrite dans le roman, tandis que les frontières sont indicatives."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le district fabrique des tissus simples destinés aux habitants des districts, ainsi que des étoffes raffinées pour le Capitole. Il produit également des vêtements et des uniformes.",
        "Les sources complémentaires évoquent plusieurs usines textiles et un environnement industriel pollué. Les conditions de vie sont décrites comme difficiles, avec des logements ouvriers délabrés."
      ],
      facts: ["Production : tissus, vêtements, brocarts et uniformes.", "Industrie organisée autour de fabriques et d'ateliers textiles.", "Paysage urbain et industriel."],
      reliability: "Production confirmée officiellement ; les conditions urbaines s'appuient sur les descriptions du roman et les sources complémentaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Le District 8 fournit plusieurs tributs et vainqueurs connus. Woof et Cecelia sont deux vainqueurs identifiés dans les sources complémentaires ; Cecelia participe à la 75e édition.",
        "Des tributs du district prennent part au plan clandestin de la 75e édition destiné à préserver Katniss."
      ],
      facts: ["Vainqueurs connus : Woof et Cecelia.", "Cecelia : tribut de la 75e édition.", "Le district participe au plan de fuite de l'arène."]
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Le District 8 est l'un des premiers secteurs à se soulever pendant la Seconde Rébellion. Une grève et des manifestations sont réprimées par les Pacificateurs ; le Capitole verrouille ensuite les usines et bombarde une fabrique liée à l'organisation de la résistance.",
        "Twill et Bonnie échappent à ce bombardement et tentent de rejoindre le District 13. Plus tard, le district est lourdement bombardé, notamment un hôpital de campagne.",
        "Après la victoire rebelle et la chute de Snow, le commandant Paylor, originaire du District 8, devient présidente de Panem."
      ],
      facts: ["Soulèvement et répression dans les usines textiles.", "Twill et Bonnie : réfugiées ayant échappé au bombardement d'une usine.", "Bombardement d'un hôpital pendant la Seconde Rébellion.", "Paylor devient présidente après la guerre."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 8 est connu pour des membres de la résistance et une dirigeante qui joue un rôle majeur dans la reconstruction de Panem."],
      facts: ["Commander Paylor : cheffe militaire rebelle puis présidente.", "Twill et Bonnie : réfugiées rencontrées par Katniss.", "Cecelia et Woof : vainqueurs des Jeux.", "Eddy et sa sœur : personnages associés à la résistance."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 8", url: "https://thehungergames.fandom.com/wiki/District_8", nature: "Compilation secondaire : usines, soulèvement, bombardements et personnalités." }
    ]
  },
  {
    district: 9, title: "District 9 — Les céréales", specialty: "Grains, blé et récoltes céréalières",
    summary: "Le District 9 est le grenier de Panem. Ses plaines fertiles produisent les grains qui alimentent la population et les stocks du Capitole.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les supports officiels évoquent des champs fertiles et des vagues de céréales. Les cartes complémentaires le placent dans les grandes plaines du centre-nord de l'ancienne Amérique du Nord.",
        "Les frontières précises ne sont pas établies par les romans ; elles varient selon les cartes reconstituées."
      ],
      facts: ["Paysage de plaines agricoles et de champs céréaliers.", "Des zones correspondant aux grandes plaines apparaissent sur les cartes dérivées."],
      reliability: "La spécialité céréalière est confirmée officiellement ; le tracé territorial est indicatif."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le District 9 produit les céréales qui servent à nourrir Panem. Le guide officiel le décrit comme le grenier du pays et évoque une récolte fertile.",
        "Les sources secondaires décrivent de longues journées de travail dans les champs et un accès limité à l'éducation. Les récits donnent cependant peu de détails sur l'organisation sociale du district."
      ],
      facts: ["Production : grains et céréales.", "Travail agricole saisonnier et récoltes à grande échelle.", "Le district est moins documenté que les secteurs centraux du récit."],
      reliability: "La production est officielle ; les conditions de travail détaillées proviennent principalement de compilations secondaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Peu de tributs du District 9 sont individualisés dans les romans principaux. Les sources complémentaires recensent Sylva Mayleaf et un vainqueur masculin dont le nom n'est pas connu.",
        "Lors de la 50e édition, les tributs du District 9 rejoignent le groupe des nouveaux venus après plusieurs tensions avec les tributs de Carrière."
      ],
      facts: ["Sylva Mayleaf : vainqueuse identifiée dans les sources secondaires.", "Un autre vainqueur est recensé sans nom connu.", "Les quatre tributs du district sont mentionnés pour la 50e édition."],
      reliability: "Informations surtout issues des références complémentaires ; peu de données détaillées dans les romans."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Le rôle du District 9 pendant les Jours Sombres est peu documenté. Comme fournisseur de céréales, sa révolte aurait pu contribuer aux pénuries alimentaires du Capitole pendant le siège, mais cette conséquence est une déduction.",
        "Les tributs du district apparaissent dans le récit complémentaire de la 50e édition. Les sources disponibles ne décrivent pas en détail sa participation à la Seconde Rébellion."
      ],
      facts: ["Jours Sombres : rôle mal documenté.", "La perte des récoltes aurait pu affecter l'approvisionnement du Capitole ; il s'agit d'une conséquence déduite.", "Seconde Rébellion : informations limitées."],
      reliability: "Les sources secondaires signalent explicitement le manque d'informations ; les effets du siège sont des déductions."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 9 est l'un des secteurs pour lesquels peu de noms de personnages sont conservés."],
      facts: ["Sylva Mayleaf : vainqueuse recensée par le wiki communautaire.", "Un vainqueur masculin anonyme est également mentionné.", "Les quatre tributs du District 9 de la 50e édition sont connus collectivement, mais peu individualisés dans les récits."],
      reliability: "Les noms et listes non détaillées proviennent de compilations secondaires et peuvent être incomplets."
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 9", url: "https://thehungergames.fandom.com/wiki/District_9", nature: "Compilation secondaire : grain, histoire et rares personnages connus." }
    ]
  },
  {
    district: 10, title: "District 10 — L'élevage", specialty: "Élevage et production de viande",
    summary: "Le District 10 élève le bétail destiné à fournir la viande consommée dans tout Panem.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les supports officiels décrivent un paysage d'élevage où les visiteurs entendent d'abord les troupeaux. Les cartes complémentaires placent le secteur dans le sud-ouest de l'ancienne Amérique du Nord, avec une extension vers le nord du Mexique.",
        "Cette région de plaines et de pâturages est cohérente avec l'activité d'élevage, mais la géographie exacte reste une reconstitution."
      ],
      facts: ["Paysage de pâturages, d'enclos et de fermes.", "Localisation cartographique indicative dans le Sud-Ouest."],
      reliability: "L'élevage est confirmé officiellement ; les contours géographiques sont issus de cartes complémentaires."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le district élève des animaux destinés à la production de viande. Le guide Scholastic insiste sur la qualité du bétail et sur sa contribution à l'alimentation de Panem.",
        "Les sources complémentaires évoquent notamment les bovins et les grands élevages. Les détails concernant la vie des travailleurs et la répartition des fermes restent peu développés dans les romans."
      ],
      facts: ["Production : bétail et viande.", "Activités associées : élevage, soins aux animaux et transformation des produits animaux."],
      reliability: "La mission alimentaire du district est officielle ; les détails des exploitations sont secondaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Le District 10 est moins présent dans le récit que les Districts 1, 2, 4 et 12. Les noms de plusieurs vainqueurs ne sont pas connus.",
        "Les tributs sont associés à une région d'élevage, mais les sources ne permettent pas de conclure que les compétences agricoles leur donnent automatiquement un avantage dans l'arène."
      ],
      facts: ["Les sources secondaires recensent une vainqueuse et un vainqueur anonymes.", "Dalton est un personnage du district associé à la résistance."],
      reliability: "Les informations sur les vainqueurs sont incomplètes ; éviter de compléter leurs identités par supposition."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Peu d'éléments sont connus sur le rôle du District 10 pendant les Jours Sombres. Sa production de viande aurait toutefois été importante pour l'approvisionnement du Capitole pendant le siège.",
        "Pendant la Seconde Rébellion, les communications du district sont interrompues. Avant la bataille du Capitole, des envois de viande du District 10 rejoignent les approvisionnements du District 13."
      ],
      facts: ["Jours Sombres : rôle mal documenté.", "Seconde Rébellion : interruption des communications et acheminement de viande vers le District 13.", "Dalton rejoint plus tard le District 13."],
      reliability: "La présence de ravitaillement est rapportée par les sources complémentaires ; les détails historiques sont limités."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le nombre de personnalités individualisées du District 10 reste réduit dans les œuvres principales."],
      facts: ["Dalton : habitant du district qui rejoint le District 13.", "Une vainqueuse et un vainqueur anonymes apparaissent dans les listes secondaires.", "Les tributs de la 50e et de la 75e édition sont peu documentés."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 10", url: "https://thehungergames.fandom.com/wiki/District_10", nature: "Compilation secondaire : élevage, ravitaillement et rébellion." }
    ]
  },
  {
    district: 11, title: "District 11 — L'agriculture", specialty: "Cultures, vergers et production agricole",
    summary: "Le District 11 est un vaste secteur agricole, connu pour ses champs, ses fermes et ses vergers. Il nourrit une grande partie de Panem, mais ses habitants subissent une forte exploitation.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Le District 11 est décrit comme très étendu, avec des zones agricoles qui couvrent de grandes distances. Les guides officiels mettent en avant ses vergers et ses exploitations.",
        "Les cartes complémentaires le placent dans le sud-est de l'ancienne Amérique du Nord. Les romans ne fixent pas de frontières exactes ni de superficie mesurée."
      ],
      facts: ["Grand territoire agricole et rural.", "Paysages de champs, vergers et fermes.", "La superficie est décrite comme très importante, sans mesure canonique publiée."],
      reliability: "Le caractère agricole et l'étendue générale sont établis dans l'univers ; le tracé géographique est indicatif."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Le District 11 produit fruits, légumes et cultures agricoles pour Panem. Le guide officiel insiste sur les vergers et les grands domaines.",
        "Dans le récit de Katniss, les travailleurs passent de longues journées dans les champs et les enfants doivent parfois grimper dans les arbres pour récolter les fruits les plus hauts. Les récoltes sont envoyées au Capitole et les habitants n'ont pas le droit de les consommer librement.",
        "La répression est sévère. Rue décrit les sanctions publiques contre ceux qui mangent ou gardent les produits récoltés. Le district est fortement surveillé par les Pacificateurs et protégé par des clôtures imposantes."
      ],
      facts: ["Production : fruits, légumes et cultures agricoles.", "Travail de l'aube au soir, parfois prolongé pendant les récoltes.", "Consommer les récoltes sans autorisation peut être sévèrement puni.", "Présence de clôtures et de tours de garde."],
      reliability: "Industrie officielle ; les conditions de travail et les sanctions sont décrites dans le premier roman et complétées par les sources secondaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Rue et Thresh sont les tributs du District 11 de la 74e édition. Rue connaît les plantes, les arbres et les ressources naturelles grâce à son travail dans les vergers.",
        "Le district possède aussi plusieurs vainqueurs connus. Seeder et Chaff sont sélectionnés pour la 75e édition et s'impliquent dans le plan de résistance."
      ],
      facts: ["Rue : tribut de la 74e édition.", "Thresh : tribut masculin de la 74e édition.", "Seeder : vainqueuse et tribut de la 75e édition.", "Chaff : vainqueur de la 45e édition et tribut de la 75e."],
      reliability: "Personnages établis dans les romans ; certaines listes de vainqueurs plus anciennes restent incomplètes."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "La relation du District 11 avec le Capitole est marquée par l'exploitation de ses récoltes et la surveillance militaire. Les gestes de solidarité autour de Rue provoquent une réaction de colère dans le district après sa mort.",
        "Pendant la Seconde Rébellion, Seeder et Chaff rejoignent la résistance. Des habitants du district prennent part au mouvement et des tributs du District 11 participent au plan de fuite de la 75e édition."
      ],
      facts: ["Après la mort de Rue : manifestation de colère pendant les Jeux.", "Seeder et Chaff deviennent des figures de la résistance.", "Le district participe au plan de la 75e édition."]
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 11 est représenté par des tributs dont les parcours illustrent les conditions agricoles et la répression du secteur."],
      facts: ["Rue : jeune tribut, spécialiste des arbres et de la récolte.", "Thresh : tribut de la 74e édition.", "Seeder : vainqueuse et résistante.", "Chaff : vainqueur de la 45e édition et résistant.", "Reaper Ash : personnage associé à la période de la 10e édition dans les sources complémentaires."]
    },
    sources: [
      scholastic,
      { label: "The Hunger Games Wiki — District 11", url: "https://thehungergames.fandom.com/wiki/District_11", nature: "Compilation secondaire : agriculture, surveillance, personnages et rébellion." }
    ]
  },
  {
    district: 12, title: "District 12 — Les mines", specialty: "Charbon (avant la Seconde Rébellion), puis médecine",
    summary: "Le District 12 est un secteur minier pauvre des Appalaches. Ses habitants extraient le charbon qui alimente Panem ; après la Seconde Rébellion, son activité est réorientée vers la médecine.",
    territory: {
      title: "Territoire et implantation",
      paragraphs: [
        "Les romans situent explicitement le District 12 dans les Appalaches. Il s'agit d'un secteur montagneux, entouré de forêts et de zones minières.",
        "La ville est organisée autour de quartiers distincts. La Veine (The Seam) est le quartier le plus pauvre, situé près des bois ; le centre marchand abrite les commerces et le marché noir connu sous le nom du Hob.",
        "Une clôture sépare le district des forêts. En théorie électrifiée pour protéger des animaux sauvages, elle est souvent hors tension en raison des coupures d'électricité."
      ],
      facts: ["Localisation : Appalaches, confirmée par le roman.", "Lieux : la Veine, le Pré, le Hob et les bois.", "Population : environ 8 000 habitants dans la trilogie ; les chiffres des adaptations et des wikis ne sont pas identiques."],
      reliability: "Localisation et lieux décrits dans le roman ; chiffres de population à considérer comme une approximation propre à la continuité."
    },
    society: {
      title: "Économie et vie quotidienne",
      paragraphs: [
        "Avant la Seconde Rébellion, le charbon est la principale ressource du district. Les mineurs travaillent dans des galeries dangereuses, exposés aux effondrements et aux gaz toxiques.",
        "La Veine concentre la pauvreté. Les familles manquent de nourriture, l'électricité n'est disponible que quelques heures par jour et les habitants dépendent souvent des tesserae. Les habitants chassent parfois illégalement dans les bois pour se nourrir.",
        "Le Hob est un marché informel où se vendent des produits difficiles à obtenir légalement. La chasse et le braconnage sont interdits, mais la survie oblige certains habitants à prendre des risques.",
        "Après la Seconde Rébellion, l'industrie du district est réorientée vers la médecine et la fabrication de médicaments."
      ],
      facts: ["Industrie avant-guerre : extraction du charbon.", "Conditions : pauvreté, coupures d'électricité et travail minier dangereux.", "Le Hob : marché noir et lieu d'échanges.", "Après la guerre : industrie médicale."],
      reliability: "Les lieux, la pauvreté, la chasse et les conditions de vie sont décrits dans le premier roman ; la réorientation industrielle après-guerre est rapportée dans les sources complémentaires."
    },
    games: {
      title: "Le district dans les Hunger Games",
      paragraphs: [
        "Avant la 74e édition, le District 12 n'a produit que très peu de vainqueurs. Ses tributs sont souvent désavantagés par la pauvreté, la malnutrition et le manque d'entraînement.",
        "Lucy Gray Baird remporte la 10e édition, Haymitch Abernathy la 50e, puis Katniss Everdeen et Peeta Mellark gagnent la 74e édition.",
        "Le district devient un symbole de résistance lorsque Katniss refuse de se soumettre au scénario du Capitole et que les événements de la 74e et de la 75e édition déclenchent une contestation nationale."
      ],
      facts: ["Lucy Gray Baird : vainqueuse de la 10e édition.", "Haymitch Abernathy : vainqueur de la 50e édition.", "Katniss Everdeen et Peeta Mellark : vainqueurs de la 74e édition.", "Katniss et Peeta sont sélectionnés pour la 75e édition."],
      reliability: "Les vainqueurs et les événements majeurs sont établis dans les romans et dans La Ballade du serpent et de l'oiseau chanteur."
    },
    history: {
      title: "Histoire et rébellions",
      paragraphs: [
        "Pendant les Jours Sombres, le District 12 fait partie des secteurs vaincus par le Capitole. La répression et les Hunger Games deviennent ensuite un rappel annuel de la défaite.",
        "La 10e édition est marquée par Lucy Gray Baird et par les tensions autour des mines. Cinquante éditions plus tard, la victoire d'Haymitch est suivie d'une punition collective qui marque durablement le district.",
        "Après la 74e édition, les gestes de Katniss deviennent un symbole de révolte. Le Capitole bombarde ensuite le district, qui est presque entièrement détruit. Les habitants survivants sont évacués et le secteur est reconstruit après la chute de Snow."
      ],
      facts: ["Jours Sombres : défaite de la rébellion des districts.", "10e édition : Lucy Gray Baird devient la première vainqueuse du district.", "50e édition : victoire d'Haymitch et répression qui suit.", "Après la 74e édition : le district devient un symbole de la révolte.", "Seconde Rébellion : bombardement, évacuation et reconstruction."],
      reliability: "Chronologie fondée sur les romans et les récits officiels de la série."
    },
    figures: {
      title: "Personnalités et tributs connus",
      paragraphs: ["Le District 12 est le lieu d'origine de plusieurs personnages centraux de la saga."],
      facts: ["Katniss Everdeen : tribut et vainqueuse de la 74e édition, symbole de la rébellion.", "Peeta Mellark : tribut et vainqueur de la 74e édition.", "Haymitch Abernathy : vainqueur de la 50e édition et mentor.", "Lucy Gray Baird : vainqueuse de la 10e édition.", "Gale Hawthorne : chasseur et résistant.", "Primrose Everdeen : sœur de Katniss.", "Greasy Sae et Madge Undersee : habitantes associées à la vie du district."]
    },
    sources: [
      scholastic,
      { label: "Suzanne Collins / Scholastic — extrait officiel du premier roman", url: "https://thehungergames.com/assets/pdf-books/HungerGames_excerpt_ch1.pdf", nature: "Source primaire : la Veine, les mines, la clôture, la chasse, l'électricité et les Appalaches." },
      { label: "The Hunger Games Wiki — District 12", url: "https://thehungergames.fandom.com/wiki/District_12", nature: "Compilation secondaire : chronologie, lieux, industrie après-guerre et personnages." }
    ]
  }
];
