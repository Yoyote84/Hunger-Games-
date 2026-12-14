# Références de conception — Panem PC et l'application L'Expiation

> **STATUT : DOCUMENT HISTORIQUE REMPLACÉ.** Les sections ci-dessous décrivent une ancienne séparation entre Panem PC et l'application « L'Expiation ». Cette architecture n'est plus la cible du projet. Pour toute conception ou modification actuelle, appliquer exclusivement [PANEM OS — refonte native intégrale](./PANEM_OS_NATIVE_REDESIGN.md) : le système est le jeu, ses modules sont natifs, et il n'existe pas d'application Hunger Games séparée. Les éléments matériels, visuels ou techniques anciens ne sont conservés que lorsqu'ils ne contredisent pas ce document canonique.


Recherche et clarification de l'architecture : 12 décembre 2026.

## Deux identités visuelles distinctes

**Panem PC est l'ordinateur personnel du propriétaire.** Son boîtier beige-gris, ses commandes physiques, son écran CRT 4:3, son bureau local, sa mémoire et ses extensions forment un ordinateur personnel rétro. Il n'est pas un terminal propriété du Capitole.

**L'Expiation est l'application de jeu installée sur Panem.** Son identité visuelle est celle d'une administration du Capitole des années 1970–1989 : dossiers, registres, tampons, papier ivoire, vert olive, bordeaux, bois, laiton vieilli, typographie éditoriale et machine à écrire, ampoules chaudes et matériel analogique. Pas de néon, cyberpunk, hologramme ou futurisme.

## Références Open Source matérielles

| Projet | Licence annoncée | Usage de référence |
|---|---|---|
| [markusenglund/react-switch](https://github.com/markusenglund/react-switch) | MIT | Comportement d'interrupteur accessible, état ON/OFF et interaction souris/tactile. |
| [DulanDev/frontpanel](https://github.com/DulanDev/frontpanel) | MIT | Panneaux de façade, bevels métalliques, boutons physiques, afficheurs et témoins lumineux. |
| [cc65](https://github.com/cc65/cc65) | zlib | Étude des contraintes des ordinateurs 8 bits historiques ; ne remplace pas le moteur d'interface de L'Expiation. |

Les licences indiquées sont celles annoncées dans les dépôts consultés. Aucun composant ni fichier source de ces projets n'a été copié dans Panem PC dans cette mise à jour. Ils servent de références pour des commandes et une ergonomie matérielles originales.

## Références de matériaux et de fabrication

- [Architectural Digest — Sunrise on the Reaping, décors inspirés des années 1970](https://www.architecturaldigest.com/story/the-hunger-games-sunrise-on-the-reaping-inside-the-psychedelic-1970s-inspired-dystopian-sets) : mobilier opulent, matières, couleurs et accessoires historiques pour la direction artistique de l'application L'Expiation, pas pour l'identité de l'ordinateur personnel.
- [Art Directors Guild — The Ballad of Songbirds & Snakes, Control Room](https://assets.adg.org/media/submissions/2023-10-26_08-10-59/Hungergames_Art_Directors_Guild_18.10..pdf#page=15) : disposition d'une console à écran CRT et de petits moniteurs périphériques. Référence d'agencement matériel à adapter au PC personnel Panem.
- [Wallpaper* — Inside the design of Panem](https://www.wallpaper.com/art/film/inside-the-design-of-panem-the-dystopian-world-of-the-hunger-games) : contraste districts/Capitole et choix de matières pour l'application du jeu ; l'esthétique futuriste éventuelle n'est pas retenue.

## Choix retenus pour Panem PC

- Châssis beige-gris personnel, écran CRT 4:3, commandes physiques et extensions présentes en permanence.
- Témoins analogiques, interrupteur accessible, boutons et étiquettes d'origine créés spécialement pour le projet.
- Les autocollants et plaques d'identification sont ceux d'un ordinateur personnel Panem, jamais des insignes du gouvernement du Capitole.
- L'écran d'accueil de Panem est un bureau personnel et un lanceur de programmes ; il ne se confond pas avec le menu de L'Expiation.
- Vidéos, sons, séquences d'allumage/verrouillage et commandes physiques restent des propriétés de l'ordinateur et ne sont pas remplacés par le moteur graphique de l'application.

## Moteur graphique de L'Expiation

Le rendu des rubriques de l'application est construit avec **PixiJS 8 + React 19** :

- PixiJS dessine les scènes, panneaux, menus, commandes, listes, cadres, illustrations et transitions de l'application.
- @pixi/react relie PixiJS aux états et composants React.
- @pixi/layout organise les dispositions du Canvas.
- React DOM reste disponible pour les saisies, formulaires accessibles, recadrages, messagerie, salle multijoueur et parcours complexes.
- Le PC conserve la vitre 4:3 ; Android dispose d'une composition portrait adaptée aux dimensions réelles de la vitre.
- CSS reste réservé à la base technique, à la coque matérielle et aux fenêtres DOM. Il ne constitue plus le moteur principal des scènes de l'application.

Les références de jeux et de logiciels 1970–1989, les licences et les principes narratifs sont documentés dans [GAME_UI_REDESIGN_REFERENCES.md](./GAME_UI_REDESIGN_REFERENCES.md). La charte canonique est dans [DESIGN-GUIDELINES-PANEM-PC.md](./DESIGN-GUIDELINES-PANEM-PC.md).
