# Références de la refonte de l'interface de jeu

Date de recherche : 12 décembre 2026.

Cette refonte sépare clairement deux couches :

- **Le PC Panem** : matériel, châssis, tube CRT, façade, commandes physiques, écrans périphériques et animations de démarrage. Cette couche n'est pas remplacée par une interface web.
- **L'interface du jeu** : tout ce qui s'affiche dans la vitre pendant l'utilisation des rubriques, la préparation, la partie, les dossiers, les archives, le Créatif et le Multijoueur. C'est cette couche qui reçoit sa propre composition et sa direction artistique capitoline.

Aucun code, image, son ou logo tiré d'un jeu commercial n'est copié dans cette refonte. Les projets ci-dessous sont des références de conception ou des candidats d'étude. Les licences doivent être vérifiées au niveau du fichier avant toute reprise effective de code ou d'assets.

## Bibliothèques web et composants réutilisables

| Projet | Licence annoncée | Usage étudié / candidat |
|---|---|---|
| [threejsassets/game-hud](https://github.com/threejsassets/game-hud) | MIT | Compositions de HUD, panneaux contextuels, journal d'événements et organisation des informations. Les jauges RPG ne sont pas adaptées à l'expérience de mentor et ne sont pas reprises. |
| [zq52xy/crystal-menu-ui](https://github.com/zq52xy/crystal-menu-ui) | MIT | Architecture React de menus, fiches, inventaires, dialogues et composants réutilisables. Vérifier la compatibilité des dépendances avant installation. |
| [dnd-kit](https://github.com/clauderic/dnd-kit) | MIT | Candidat pour le glisser-déposer des objets entre emplacements, lorsque cette action est réellement permise au mentor. |
| [xyflow / React Flow](https://github.com/xyflow/xyflow) | MIT | Candidat pour une visualisation des relations connues entre tributs, sans inventer des liens ni dévoiler les informations privées. |
| [react-calendar-timeline](https://github.com/namespace-ee/react-calendar-timeline) | MIT | Candidat pour l'exploration chronologique des archives ; vérifier la version et la compatibilité exacte avec React 19. |
| [RPGUI](https://github.com/RonenNess/RPGUI) | zlib | Référence d'éléments de cadre, de boutons et de panneaux rétro ; seulement des principes de composition. |
| [Kenney UI Pack](https://kenney.nl/assets/ui-pack) | CC0 | Candidat pour des éléments UI originaux et génériques, après vérification du pack choisi. |
| [Game-icons.net](https://game-icons.net/) | CC BY 3.0 | Candidat pour des pictogrammes de matériel, environnement et ressources avec attribution de l'auteur concerné. |

## Inspirations de jeux classiques et projets libres

| Projet | Jeu / licence | Ce qui inspire l'interface |
|---|---|---|
| [OpenXcom](https://github.com/OpenXcom/OpenXcom) | X-COM: UFO Defense / GPL-3.0 | Dossiers tactiques, lecture des événements, panneaux de décision et rythme d'une stratégie au tour par tour. |
| [OpenTTD](https://github.com/OpenTTD/OpenTTD) | Transport Tycoon Deluxe / GPL-2.0 | Densité d'informations d'un jeu de gestion, registres, fenêtres secondaires, filtres et suivi durable. |
| [OpenRA](https://github.com/OpenRA/OpenRA) | Command & Conquer / GPL-3.0 | Organisation de commandes, hiérarchie visuelle d'une interface de stratégie et retours d'action. |
| [Freeciv](https://github.com/freeciv/freeciv) | Civilization / GPL-2.0 | Tableaux de décisions, listes structurées et informations de gestion à long terme. |

Les licences GPL de ces projets sont à copyleft. Ils servent ici d'inspiration de conception ; leur code et leurs assets ne sont pas incorporés dans L'Expiation. Une reprise future exigerait une étude juridique de la licence, des fichiers concernés et des obligations de redistribution.

## Principes de présentation propres à L'Expiation

1. **Le joueur est un mentor.** Chaque écran de partie donne priorité au district dont il a la charge, à ses tributs et aux décisions qui lui appartiennent.
2. **Pas de HUD physiologique omniscient.** Aucun cœur, barre de vie, jauge de faim, jauge de soif ou pourcentage de santé fictif n'est affiché au mentor.
3. **Séparer faits et inconnues.** Une blessure n'apparaît dans l'interface du mentor que si elle a été observée ou transmise par un événement public. L'interface n'invente pas de diagnostic, de douleur, d'inventaire porté ou de position.
4. **Pas de carte tactique ni de coordonnées inventées.** Les lieux, déplacements et informations d'observation restent limités à ce que le moteur et les transmissions permettent réellement de connaître.
5. **Une rubrique = une composition adaptée.** Les archives, le dossier des tributs, l'arène, les paramètres, le multijoueur, le Créatif et les guides ne doivent pas être des copies les uns des autres.
6. **Le PC Panem reste intact.** Les règles de style de cette refonte sont scindées dans app/interfaces/game-interface-redesign.css, qui ne cible que les contenus de la vitre.
7. **Médias préservés.** Les vidéos, effets sonores, sons de l'arène, compte à rebours, transitions et animations existants sont conservés ; la refonte ne remplace pas leurs sources.

## Ce qui a été intégré dans cette mise à jour

- Une nouvelle couche CSS dédiée à l'ensemble des rubriques du jeu, chargée après les feuilles historiques pour redessiner le contenu de la vitre.
- Une cellule de mentor pour l'écran de partie, avec une fiche du district, les statuts publics des tributs, les faits connus, la météo et le journal des événements.
- Le même moteur, les mêmes états, les mêmes commandes de progression et les mêmes flux audio restent utilisés.
- Aucun nouveau paquet externe n'est ajouté au projet dans cette mise à jour : les inspirations sont utilisées pour guider l'architecture et le rendu, sans importer de dépendances non nécessaires.

## Contrôles de licence

Les noms et liens des projets cités permettent de retrouver leur dépôt et leur licence. Avant une future copie de code, d'icône ou d'asset, vérifier la licence du dépôt, les licences des sous-dossiers, les notices de tiers et les conditions propres aux médias. Une licence globale de dépôt ne remplace pas cette vérification fichier par fichier.
