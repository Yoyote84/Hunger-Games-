# L’Expiation

Site web francophone de simulation multijoueur : **L’Expiation**, une édition de Panem où les joueurs créent leurs propres tributs.

![Image de fond officielle de l'introduction](public/media/Images%20fond.jpg)

> **Cette image est stockée dans ce dépôt**, dans `public/media/Images fond.jpg`. GitHub l'affiche ici comme aperçu du fichier. Dans le site, elle est utilisée comme fond de l'écran d'introduction des Jeux.

## Principes du projet
- 12 tributs par défaut, configurable de 2 à 48.
- Personnages personnalisables.
- Les 12 districts de Panem restent fixes ; chaque tribut choisit l'un des 12 districts.
- Plusieurs tributs peuvent provenir du même district.
- Personnages non sélectionnés conservés en réserve.
- Arènes aléatoires et météo activée.
- Moteur pseudo-aléatoire déterministe avec graine et curseur sauvegardés : une édition peut être reprise et reproduite.
- Besoins persistants par tribut : faim, soif, fatigue, santé, moral et exposition.
- Blessures localisées, gravité, douleur, effets sur les aptitudes et récupération progressive.
- Inventaire individuel illimité en quantité, avec objets empilés, poids unitaire, charge totale, capacité propre au tribut et surcharge sans suppression d'objets.
- Traits, statistiques, relations, alliances, météo et équipement influencent réellement les décisions et risques.
- Cadeaux reçus conservés dans le sac ; aucun consommable n'est utilisé automatiquement. Les bonus d'équipement sont actifs une fois l'objet équipé.
- Mentor : décisions explicites pour son propre district ; les cadeaux automatiques restent réservés aux autres districts en solo/créatif et sont absents en multijoueur.
- Événements conditionnels et événements personnalisés au format JSON, validés avant leur ajout au moteur.
- Archives d'éditions complètes avec chronologie par jour, participants, résultats, classement, alliances et livraisons sponsors.
- Mortalite normale et progression controlee par l'organisateur.
- Narration entierement preecrite.
- Aucune IA narrative et aucun appel a une API d'IA.
- Synchronisation multijoueur reelle prevue avec Supabase Realtime.

## Lancer le projet en local
Prerequis : Node.js 20.9 ou superieur.

1. Installer les dependances : npm install
2. Lancer le serveur : npm run dev
3. Ouvrir http://localhost:3000
4. Verifier les types : npm run typecheck
5. Construire la version de production : npm run build

## Dépôt principal et version en ligne

**Le dépôt GitHub reste la source principale du projet** : tout le code, les images, les vidéos, les sons et les migrations Supabase sont versionnés ici.

GitHub affiche les fichiers et ce README, mais n'exécute pas l'application Next.js. Pour jouer, Cloudflare Pages publie automatiquement une copie compilée de ce même dépôt depuis la branche `main` :

https://hunger-games-multiplayer.pages.dev

Ce lien est l'adresse du site en fonctionnement, pas un autre dépôt. Les modifications du jeu doivent toujours être faites et conservées dans ce dépôt GitHub.

## Prévisualisation en direct des modifications

Pour vérifier les changements non fusionnés sur la branche PANEM PC (PR #70), ouvre la [prévisualisation de PANEM PC](https://refonte-panem-pc-structure-a.hunger-games-multiplayer.pages.dev). Cette adresse suit les derniers commits de cette branche et se met à jour après chaque déploiement réussi. Elle est distincte du site public de production indiqué ci-dessus, qui continue de suivre `main`.

Pour les autres branches, Cloudflare publie automatiquement l'adresse de prévisualisation dans le commentaire de leur pull request GitHub.

## État réel
Consulter `docs/project/PROJECT_STATUS.md`, `docs/project/ROADMAP.md` et `docs/project/CHANGELOG.md`. La version applicative de travail est 0.8.0 ; le nom du jeu affiché est **L’Expiation**. Les modes solo et multijoueur sont séparés. Les salons utilisent Supabase Auth anonyme, Realtime et une sauvegarde serveur de leur état. Les simulations multijoueurs terminées sont archivées côté serveur ; les éditions locales terminées sont également conservées avec leur chronique complète. Les six étapes restent en attente de validation finale tant que les parcours navigateur et l'essai réel à deux appareils ne sont pas validés.

## Guide de modification manuelle

Un dossier dédié explique comment personnaliser ou ajouter manuellement des éléments visuels, des textes et des médias sans modifier les règles du jeu :

[Ouvrir le guide des modifications manuelles en français](./docs/guides/modifications-manuelles-fr/README.md)

## Architecture du dépôt

L'arborescence détaillée et l'inventaire des fonctions de chaque fichier sont documentés dans [docs/architecture/REPOSITORY_STRUCTURE.md](./docs/architecture/REPOSITORY_STRUCTURE.md) et [docs/architecture/FILE_CATALOG.md](./docs/architecture/FILE_CATALOG.md).

## Architecture de l'interface

**Panem PC est l'ordinateur personnel du propriétaire** : bureau local, boîtier beige-gris, écran CRT 4:3, commandes et extensions physiques. Il n'appartient pas au Capitole.

**L'Expiation est l'application de jeu installée sur Panem.** Ses écrans adoptent une direction artistique Capitol rétro 1970–1989 — dossiers, papier, tampons, bois, laiton, vert olive, ivoire et bordeaux — sans esthétique futuriste, cyberpunk, néon ou hologramme.

L'interface des rubriques est dessinée par PixiJS 8 avec React 19 et @pixi/layout. React DOM reste utilisé pour les formulaires accessibles, le recadrage des portraits, la salle multijoueur et certaines séquences interactives. Le PC conserve une composition 4:3 ; Android dispose d'une composition portrait tactile distincte. Le moteur de simulation, les sauvegardes, les médias et les commandes matérielles de Panem restent séparés de cette couche graphique.

La charte complète est définie dans [docs/design/INTERFACE_DESIGN.md](./docs/design/INTERFACE_DESIGN.md) et [docs/design/DESIGN-GUIDELINES-PANEM-PC.md](./docs/design/DESIGN-GUIDELINES-PANEM-PC.md). Les jeux rétro et projets ouverts étudiés sont listés dans [docs/design/GAME_UI_REDESIGN_REFERENCES.md](./docs/design/GAME_UI_REDESIGN_REFERENCES.md).


## Étape 3 — Moteur narratif

La console **Simulation** permet de lancer une partie avec 2 à 48 tributs sélectionnés et nommés, chacun affecté à l'un des 12 districts fixes. Plusieurs tributs peuvent partager un district. Les autres fiches restent en réserve. Les événements défilent automatiquement (15 secondes par défaut, réglables de 8 à 60), avec commandes de pause, reprise et passage manuel immédiat. Le fichier `public/audio/canon/The_Hunger_Games_Canon.mp3` est présent dans le dépôt ; le lecteur le relance à chaque élimination après activation dans la console. La bibliothèque contient désormais 69 définitions d'événements préécrits. Le moteur tire les événements selon leur phase, leur poids, les aptitudes effectives, les relations, la météo, le biome, les besoins et les blessures. La graine et le curseur du générateur sont sauvegardés : reprendre une édition ne relance pas une nouvelle séquence aléatoire. Les objets trouvés et reçus sont conservés dans l'inventaire personnel du tribut avec quantité, provenance et poids ; une surcharge pénalise ses aptitudes et sa fatigue, mais ne supprime jamais les objets. Les besoins et blessures évoluent à chaque événement et la récupération peut se produire au repos. Les colis sponsors sont reçus, journalisés et ne sont pas utilisés automatiquement. Les éditions locales terminées sont archivées sous forme d'instantanés complets ; les salons multijoueurs disposent en plus de leurs archives serveur. Les événements personnalisés sont validés, importables et exportables dans le format JSON du moteur.

Pour lancer une partie :
1. Dans **Configuration**, choisir le nombre de tributs (2 à 48). Les 12 districts de Panem restent fixes.
2. Dans **Mes tributs**, choisir les personnages qui participent, compléter leurs noms et affecter chacun à l'un des 12 districts.
3. Ouvrir **Simulation** et lancer les Jeux.
4. La narration avance automatiquement ; utilise **Mettre en pause**, **Reprendre la narration** ou **Passer l'événement maintenant** selon le rythme souhaité.

La synchronisation entre plusieurs appareils n'est pas encore disponible ; elle sera construite à l'étape 5.

## Ajouter le son du canon

Le fichier `The_Hunger_Games_Canon.mp3` est déjà présent dans `public/audio/canon/`. Pour le remplacer, conserve exactement ce nom de fichier. Dans la page **Simulation**, appuie sur **Activer le son du canon** une fois : le navigateur autorisera alors le son, qui sera joué à chaque élimination. Le fichier audio The_Hunger_Games_Canon.mp3 est déjà présent dans le dépôt ; tu peux le remplacer en conservant exactement ce nom.

## Étape 4 — Générateur d'arènes

Chaque nouvelle partie tire au sort un biome parmi douze : forêt boréale, désert rouge, toundra, marais, champ volcanique, cité en ruines, prairie florale, haute montagne, jungle, littoral rocheux, canyon aride et plaine salée. Chaque biome définit un climat, un nom d'arène, des ressources, des dangers et une météo possible. La météo peut changer au fil des jours si elle est activée dans Configuration.

Des événements préécrits tiennent compte du biome, de la météo et des dangers. Les tributs peuvent découvrir des ressources qui rejoignent leur inventaire personnel, avec poids et quantités empilées. L'état de l'arène, les besoins, les blessures et l'historique sont enregistrés avec la simulation locale. Cette sauvegarde reste propre à l'appareil actuel jusqu'à l'implémentation du multijoueur à l'étape 5.

## Sauvegarde et historique multijoueur

L'état de la simulation du salon est publié par l'organisateur dans Supabase et rechargé lorsqu'un membre rejoint à nouveau le salon avec le même accès invité. À la fin des Jeux, une archive complète est créée côté serveur, une seule fois par identifiant de simulation. Les membres du salon peuvent consulter les 30 dernières éditions depuis le panneau Multijoueur.

Cette archive de partie ne constitue pas une sauvegarde de secours de toute la base Supabase. L'export régulier hors site de la base complète doit être configuré séparément.

## Hébergement Cloudflare Pages

Le projet Cloudflare Pages `hunger-games-multiplayer` est relié à GitHub et suit la branche `main`. Le site public est accessible à https://hunger-games-multiplayer.pages.dev. La version Next.js exportée dans `out/` est servie comme site statique. Les requêtes et la bande passante des assets statiques sont gratuites et illimitées ; les builds sont limités à 500 par mois sur le forfait Free. Le multijoueur continue d'utiliser Supabase dans le navigateur, avec les quotas propres à Supabase. Voir `docs/operations/DEPLOY_CLOUDFLARE.md` pour la configuration et les limites exactes.

