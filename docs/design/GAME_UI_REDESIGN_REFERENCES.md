# Références de la reconstruction graphique de L'Expiation

> **STATUT : DOCUMENT HISTORIQUE REMPLACÉ.** Les sections ci-dessous décrivent une ancienne séparation entre Panem PC et l'application « L'Expiation ». Cette architecture n'est plus la cible du projet. Pour toute conception ou modification actuelle, appliquer exclusivement [PANEM OS — refonte native intégrale](./PANEM_OS_NATIVE_REDESIGN.md) : le système est le jeu, ses modules sont natifs, et il n'existe pas d'application Hunger Games séparée. Les éléments matériels, visuels ou techniques anciens ne sont conservés que lorsqu'ils ne contredisent pas ce document canonique.


La direction retenue est **Capitole rétro 1970–1989**, sans futurisme, cyberpunk, néons ni hologrammes. Panem est l'ordinateur personnel du propriétaire ; le Capitole n'est que l'identité visuelle de l'application L'Expiation.

## Technologie du rendu

| Projet | Licence / rôle | Usage dans le projet |
|---|---|---|
| [PixiJS](https://pixijs.com/) | MIT | Moteur graphique 2D/WebGL pour les scènes de l'application. |
| [@pixi/react](https://github.com/pixijs/pixi-react) | MIT | Intégration de PixiJS avec React 19. |
| [@pixi/layout](https://github.com/pixijs/layout) | MIT | Disposition des éléments et panneaux du Canvas. |
| [PixiJS Accessibility](https://pixijs.com/8.x/guides/components/accessibility) | Composant PixiJS | Pont d'accessibilité pour les interactions Canvas. |

Les versions actuellement épinglées dans package.json sont pixi.js 8.23.0, @pixi/react 8.0.5 et @pixi/layout 3.2.1. Le projet reste basé sur Next.js 16 et React 19.

## Jeux et systèmes historiques à étudier

| Référence | Année / domaine | Principe retenu |
|---|---|---|
| [Colossal Cave Adventure](https://github.com/troglobit/adventure) | 1970s, aventure textuelle | Descriptions, événements, commandes contextuelles et conséquences. Le dépôt étudié annonce Unlicense ; examiner les fichiers avant copie. |
| Oregon Trail | 1971 puis versions 1980s | Ressources, événements, décisions et conséquences successives. Le jeu commercial sert de référence de conception, pas de source de code à copier. |
| Zork / Infocom | 1977, aventure textuelle | Narration conditionnelle, descriptions et journal d'actions. Le contenu commercial est étudié comme référence, sans copier les textes. |
| Wizardry | 1981, RPG sur micro-ordinateur | Organisation des dossiers de personnages, des groupes et des commandes. Inspiration de structure, sans reprendre les règles de combat. |
| [GEOS](https://github.com/mist64/geos) | 1986–1988, interface Commodore | Bureau personnel, fenêtres, icônes et ergonomie de logiciel. Le code historique propriétaire/rétro-ingénierie n'est pas copié sans vérification de droits. |
| [UMoria](https://github.com/dungeons-of-moria/umoria) | Réimplémentation de Moria (1983) | Gestion des objets et interactions. Licence GPL-3.0-or-later annoncée ; inspiration uniquement tant que les obligations ne sont pas étudiées. |
| [NetHack](https://github.com/NetHack/NetHack) | Débuté en 1987 | Profondeur des interactions objets/environnement/conséquences. Licence spécifique NetHack, audit nécessaire avant reprise. |
| [cc65](https://github.com/cc65/cc65) | Outils 6502 | Contraintes et organisation des logiciels des machines 8 bits. Licence zlib annoncée ; utile comme étude historique et technique. |

## Inspirations de stratégie et de gestion

| Projet | Licence annoncée | Usage de conception |
|---|---|---|
| [OpenTTD](https://github.com/OpenTTD/OpenTTD) | GPL-2.0 | Registres, gestion sur la durée, informations denses et chronologie. |
| [OpenXcom](https://github.com/OpenXcom/OpenXcom) | GPL-3.0 | Dossiers, préparation d'une mission, décisions et compte rendu. |
| [OpenRA](https://github.com/OpenRA/OpenRA) | GPL-3.0 | Hiérarchie des commandes et retours d'action. |
| [Freeciv](https://github.com/freeciv/freeciv) | GPL-2.0 | Gestion à long terme et consultation d'informations stratégiques. |

Ces projets GPL servent ici d'inspiration. Aucun code GPL n'est intégré au jeu dans cette mise à jour.

## Architecture de L'Expiation

- PixiJS dessine les écrans et scènes de l'application.
- React conserve la logique, la navigation et les données, et gère les formulaires, saisies, salle multijoueur et fenêtres complexes.
- React DOM natif reste utilisé lorsque le clavier, le tactile, l'accessibilité ou un contrôle de formulaire le rendent préférable.
- PC : vitre CRT 4:3, panneau latéral et bureau personnel.
- Android : composition portrait propre à la taille réelle de la vitre, navigation tactile et listes paginées.
- Le PC Panem, ses boutons, son boîtier, le rack, le moniteur mentor, les sons et les vidéos restent indépendants du moteur graphique du jeu.

## Réalisme et information

Le joueur est un mentor. Il ne voit que ce que les transmissions et les observations lui permettent de savoir. Pas de barre de vie, de jauge de faim/soif/énergie, de coordonnées privées ni d'inventaire secret affiché sans source. Le moteur peut continuer à simuler les besoins, les blessures et leurs conséquences ; l'interface ne transforme pas ces états internes en HUD omniscient.

## Licences

Les références commerciales historiques sont étudiées comme sources d'inspiration. Aucun contenu propriétaire (code, musique, image, texte ou logo) ne doit être copié sans droit établi. Avant toute réutilisation d'un dépôt libre, vérifier la licence au niveau des fichiers, les dépendances, les notices de tiers et les conditions des assets.
