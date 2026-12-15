# Panem PC — ordinateur personnel et extensions

> **STATUT : DOCUMENT HISTORIQUE REMPLACÉ.** Les sections ci-dessous décrivent une ancienne séparation entre Panem PC et l'application « L'Expiation ». Cette architecture n'est plus la cible du projet. Pour toute conception ou modification actuelle, appliquer exclusivement [PANEM OS — refonte native intégrale](./PANEM_OS_NATIVE_REDESIGN.md) : le système est le jeu, ses modules sont natifs, et il n'existe pas d'application Hunger Games séparée. Les éléments matériels, visuels ou techniques anciens ne sont conservés que lorsqu'ils ne contredisent pas ce document canonique.


## Identité

Panem est l'ordinateur personnel du propriétaire : son boîtier, son bureau local, ses préférences, son stockage et ses périphériques lui appartiennent. Il n'est pas la propriété du Capitole et ne doit pas être présenté comme un terminal gouvernemental. L'Expiation est une application installée sur cet ordinateur ; c'est cette application qui adopte l'identité visuelle du Capitole rétro 1970–1989. Le jeu reste réaliste et le joueur agit comme mentor de son district.

## Matériel présent dès l'ouverture

Le matériel est monté et raccordé dès l'écran initial. Il ne se crée pas à la demande et ne surgit pas en animation.

- **Tube cathodique central 4:3** : bureau personnel Panem, lanceur d'applications et contenu de L'Expiation lorsque le programme est ouvert.
- **Bandeau de l'ordinateur personnel** : alimentation, mémoire, extensions raccordées et état du système local.
- **Console sponsors à huit voies** : huit canaux physiques toujours visibles ; sélection des colis, destinataires et transferts selon les règles de la partie.
- **Rack E-08** : huit commandes physiques installées en permanence :
  1. Observation — uniquement les faits publiquement retransmis.
  2. Santé — état du tribut du mentor et informations disponibles au mentor.
  3. Équipe — colis sponsor et équipement transmis.
  4. Stratégie — doctrine facultative ; elle influe sur les probabilités sans imposer les gestes du tribut.
  5. Arène — biome, météo, ressources et dangers.
  6. Événements — bibliothèque et conditions d'événements.
  7. Journal — chronologie réelle de l'édition.
  8. Archives — éditions achevées et leur histoire.
- **Base de commandes** : SON, VOL, TRIBUT, LIN et ALIMENTATION restent des commandes physiques permanentes.

Les commandes E-08 sont utilisables dès le démarrage du poste. Sans édition active, elles ouvrent un écran de veille explicatif ; elles ne sont pas cachées ou désactivées en attendant le lancement d'une partie. Éteindre le PC désactive les commandes qui nécessitent son alimentation.

## Règles d'interface

- Aucun menu volant, popover ou panneau qui semble apparaître dans les airs pour représenter du matériel.
- Le matériel a un emplacement, un châssis, des témoins, un bus et une liaison visible.
- Le bureau personnel affiche les applications et préférences locales. Lorsque L'Expiation est ouverte, ses modules de jeu affichent leur contenu dans le tube central.
- Les commandes existantes du PC Panem restent en place.
- LIN reste exclusivement une messagerie Global (multijoueur) et District ; aucun journal, fil d'actualité ou faux mentor ne doit être ajouté à LIN.
- En multijoueur, les mentors sont les joueurs humains présents. Aucun faux participant ou mentor simulé.
- Le mentor ne commande que son district et ses tributs.
- L'édition Mobile conserve son interface portrait distincte.

## Extensions de jeu à privilégier

Ces familles constituent le plan d'extension fonctionnel ; elles ne sont pas déclarées implémentées simplement parce qu'elles sont documentées.

- **Registre des relations** : alliances, amitiés, rivalités, famille, confiance, dettes, trahisons et évolution des liens au fil des faits vécus.
- **Dossier psychologique** : traits, habitudes, réactions au stress, mémoire des événements, limites et décisions cohérentes.
- **Logistique du mentor** : inventaire complet, poids, piles, capacité individuelle, surcharge, équipement actif, provenance, colis et consommation uniquement sur ordre autorisé.
- **Infirmerie** : blessures localisées, douleur, infection, fatigue, récupération, médicaments, besoins et conséquences différées.
- **Météorologie** : évolution cohérente avec le biome, exposition, visibilité, ressources et risques.
- **Bureau des sponsors** : réputation, intérêts, fonds, coût des colis, destinataire, délai de transmission, suivi de livraison et conséquences publiques.
- **Atelier d'événements** : événements conditionnels, conditions cumulatives, exclusions, délais, conséquences, fréquence et validation.
- **Chronique et archives** : événements, décisions du mentor, effets, blessures, changements de relations, inventaires, éliminations, vainqueur et état final.
- **Dossier du district** : ressources, profil économique, culture, historique et conséquences propres au district.
- **Régie des diffusions** : distinguer ce que les caméras voient, ce que le Capitole annonce et ce que le mentor sait réellement.

Une carte tactique avec positions exactes des tributs n'est pas ajoutée à la Station : l'observation doit respecter ce que les caméras retransmettent. Les déplacements et contraintes spatiales, s'ils sont activés dans le moteur, doivent rester cohérents avec l'arène et les obstacles, sans inventer une localisation secrète dans un panneau public.

## Simulation sans IA

- Aucun LLM, aucune API d'IA, aucun service de génération externe à l'exécution.
- Graine sauvegardée et reproductible ; flux pseudo-aléatoires séparés par domaine pour éviter qu'un tirage cosmétique change un événement de simulation.
- Les événements sont choisis selon phase, biome, météo, état, besoins, blessures, traits, relations, historique et conditions.
- Les textes sont des données structurées, pas des blocs rigides uniques : sujet, action, intention, perception, conséquence, réaction, transition et variantes sont assemblés avec des règles grammaticales.
- Les fragments doivent porter des tags de contexte et être filtrés avant tirage. La variation ne doit jamais contredire les faits du journal.
- Toute conséquence mécanique est appliquée par le moteur avant la mise en récit ; le texte décrit le résultat, il ne le décide pas.
- Les éditions sauvegardent la graine, les curseurs, les événements choisis et les effets afin de permettre la relecture exacte.


## Couche narrative et mémoire sociale — première livraison

Cette couche est maintenant intégrée au moteur. Elle n'utilise aucun modèle, aucune API ni aucun service d'IA.

- **Mémoire sociale de chaque paire** : confiance (-100 à +100), tension (0 à 100), familiarité (0 à 100), nombre d'actes partagés, numéro de la dernière interaction et nature du dernier changement.
- **Relations de départ** : les liens déjà présents sur les fiches (alliance, amitié, famille, rivalité) donnent une situation initiale. Les valeurs évoluent ensuite sans effacer le lien biographique d'origine.
- **Conséquences des scènes** : confiance, solidarité, trahison, agression et réconciliation modifient durablement les valeurs. Une trahison ne se limite donc plus au texte d'un événement : elle dégrade réellement le lien.
- **Sélection des partenaires** : les événements sociaux et les confrontations pondèrent leurs cibles en fonction de la confiance et de la tension vécues.
- **Traits et besoins** : les traits, la faim, la soif, la fatigue, la santé, le moral, l'exposition et les blessures influencent les candidats et la probabilité des scènes cohérentes.
- **Bibliothèque contextuelle** : les fragments sont rédigés à l'avance, indexés par événement et filtrés par conditions. Aucun texte n'est inventé au moment de jouer. Si aucune variante particulière ne convient, le moteur revient au texte sûr de l'événement.
- **Événements conditionnels** : la bibliothèque possède de nouvelles scènes pour le désespoir, la fatigue, l'exposition, les reproches liés aux vivres, la réconciliation et l'entraide après une blessure. Les événements personnalisés peuvent aussi porter des conditions physiques et des conséquences relationnelles.
- **Journal et archives** : les changements de confiance et de tension sont enregistrés avec l'événement, visibles dans le journal du district et conservés dans la chronique intégrale.
- **Reproductibilité** : les interactions, le choix du texte et les valeurs sociales sont déterministes. Le curseur aléatoire est également sauvegardé après l'évolution de la météo, afin que la reprise ne change pas les futurs tirages.

Les valeurs sociales ne créent pas de nouvelles commandes pour le mentor et ne prennent pas le contrôle d'un tribut. Elles décrivent l'évolution de liens qui influencent les comportements autonomes du moteur. Les décisions de sponsor et les commandes de chaque district restent sous le contrôle de son mentor.

## Références de code et licences à respecter

| Projet | Inspiration utile | Licence / décision |
| --- | --- | --- |
| [inkle/ink](https://github.com/inkle/ink) | Dialogues ramifiés, variables, nœuds narratifs | MIT ; candidat pour reprendre des idées ou des composants après audit de version |
| [sogh/narrative-engine](https://github.com/sogh/narrative-engine) | Grammaires stochastiques, génération structurée et contexte | MIT annoncé par le dépôt ; auditer les fichiers avant copie |
| [dialogic-godot/dialogic](https://github.com/dialogic-godot/dialogic) | Organisation des dialogues, timelines et tests | MIT ; architecture Godot, pas un ajout direct à React |
| [JavierIslas/terrain-forge](https://github.com/JavierIslas/terrain-forge) | Étapes de génération procédurale et RNG séparé | AGPL-3.0 ; inspiration seulement tant que la compatibilité juridique n'est pas décidée |
| [JavierIslas/hex-strategy-map-free](https://github.com/JavierIslas/hex-strategy-map-free) | Pathfinding, visibilité et logique sérialisable | Vérifier précisément la licence du code ciblé avant toute reprise |
| [Cataclysm-DDA](https://github.com/CleverRaven/Cataclysm-DDA) | Besoins, blessures, inventaire, conditions, conséquences | CC BY-SA 3.0 ; toute reprise doit respecter attribution et partage à l'identique |
| [OpenTTD](https://github.com/OpenTTD/OpenTTD) | Simulation déterministe, économie, sauvegardes et multijoueur | GPL-2.0 ; étude d'architecture seulement à ce stade |
| [Twine](https://twinery.org/) | Structure de récits conditionnels | Outil de création ; les contenus et bibliothèques doivent garder leurs licences propres |
| [OffGridComm](https://github.com/GeorgeCottrell/OffGridComm) | Messages asynchrones, BBS et réseau à faible bande passante | Licence à contrôler avant réutilisation |
| [StationNet](https://github.com/thexant/StationNet) | Bibliothèques, bulletins et services d'une station | Licence à contrôler avant réutilisation |

Aucun code externe n'est copié sans vérification de la licence du dépôt et des fichiers concernés, des dépendances transitives et des obligations d'attribution. Les inspirations d'architecture ne valent pas autorisation de copier.

## État de cette livraison

Cette livraison introduit la façade matérielle Station Panem, son bandeau permanent et l'accès aux huit modules E-08 dès le démarrage. Elle conserve le CRT, le rack sponsors, les commandes SON/VOL/TRIBUT/LIN/ALIMENTATION et les vues existantes. Les extensions fonctionnelles listées plus haut constituent le plan de développement, pas une affirmation de fonctionnalités déjà livrées.


## Révision Station Panem — 12 décembre 2026

La version PC est une unité matérielle privée de mentor, non un menu informatique générique. Sa façade réunit un écran cathodique 4:3, le rack sponsors à huit voies et le périphérique E-08 à huit commandes, avec un commutateur mécanique ON/OFF. Les inscriptions décoratives sont des créations originales propres à cette station.

Le transfert de crédits entre districts est retiré des commandes et du moteur d'interface. Les fonds restent séparés ; les mentors dépensent leur propre fonds pour leurs tributs en envoyant des parachutes. Les anciens champs de transfert du parseur sont conservés uniquement pour lire d'anciens instantanés distants.

À chaque chargement de l'édition PC, les anciennes données locales dont la clé commence par hunger-games- sont effacées avant restauration. Les données d'authentification Supabase (sb-*) et les salons hébergés ne sont pas touchés. L'édition mobile n'est pas soumise à cette remise à zéro.

Les séquences visuelles et audio existantes restent attachées à leurs écrans et événements d'origine.
