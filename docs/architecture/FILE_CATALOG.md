# Inventaire des fichiers du dépôt

Ce catalogue décrit la responsabilité de chaque fichier suivi par Git. Les noms de chemins sont ceux de l'arborescence réorganisée. Les fichiers binaires sont décrits selon leur rôle de ressource ; les façades sont explicitement signalées pour ne pas être confondues avec des implémentations dupliquées.

## Racine

| Fichier | Fonction |
|---|---|
| `.env.example` | Modèle des variables d'environnement publiques/privées attendues ; aucune clé réelle ne doit y être ajoutée. |
| `.gitignore` | Exclut les dépendances, sorties de build, secrets locaux et fichiers générés. |
| `AGENTS.md` | Règles de travail, frontières de modification et non-régression pour les agents et contributeurs. |
| `README.md` | Présentation du jeu, principes, lancement local, architecture fonctionnelle et hébergement. |
| `THIRD_PARTY_NOTICES.md` | Attributions et notices des ressources ou dépendances tierces. |
| `next-env.d.ts` | Déclarations générées par Next.js pour le typage de l'application. |
| `next.config.ts` | Configuration Next.js, notamment export statique pour Cloudflare Pages et traitement des images. |
| `package-lock.json` | Verrouille les versions exactes des dépendances npm. |
| `package.json` | Métadonnées du projet, dépendances et commandes dev, build, typecheck et tests. |
| `tsconfig.json` | Options TypeScript strictes, résolution des modules et alias `@/*`. |

## GitHub et application

| Fichier | Fonction |
|---|---|
| `.github/pull_request_template.md` | Modèle obligatoire des PR : objectif, fichiers autorisés, éléments préservés et tests. |
| `.github/workflows/ci.yml` | Pipeline de validation : installation, TypeScript, tests ciblés, build et vérification des assets publiés. |
| `.github/workflows/import-panem-media.yml` | Workflow d'import/actualisation contrôlée des médias Panem. |
| `app/AGENTS.md` | Règles propres aux routes Next.js et aux styles globaux. |
| `app/globals.css` | Reset CSS, variables de thème, police et règles universelles de base. |
| `app/layout.tsx` | Layout racine, métadonnées PWA et chargement des feuilles globales Panem/Pixi. |
| `app/manifest.ts` | Manifeste PWA servi par Next.js. |
| `app/page.tsx` | Route d'entrée du site et sélection de la composition principale. |
| `app/mobile/layout.tsx` | Layout de la route mobile dédiée. |
| `app/mobile/page.tsx` | Route Android/mobile du jeu. |
| `app/pc/layout.tsx` | Layout de la route PC dédiée. |
| `app/pc/page.tsx` | Route PC de la station et du jeu. |
| `app/styles/panem/dossier-editor.css` | Styles globaux strictement préfixés du formulaire de dossier de tribut dans Panem. |
| `app/styles/panem/hardware.css` | Habillage du boîtier, de l'écran CRT, de la base et des commandes physiques Panem. |
| `app/styles/panem/peripherals.css` | Styles des périphériques et éléments matériels annexes de la station. |
| `app/styles/pixi/game-overlays.css` | Overlays DOM superposés au bureau PixiJS ; ne contient pas les règles métier des scènes. |

## Composants React

| Fichier | Fonction |
|---|---|
| `components/AGENTS.md` | Règles de propriété des composants, isolation des états et styles et prudence sur les extractions. |
| `components/HungerGamesApp.tsx` | Orchestrateur principal : état du jeu, navigation, composition des écrans, modes solo/multijoueur et raccordement des systèmes. |
| `components/MultiplayerPanel.tsx` | Façade de compatibilité vers le vrai panneau multijoueur ; ne pas dupliquer son code ici. |
| `components/TributePortraitCropper.tsx` | Façade de compatibilité vers le recadreur de portrait spécialisé. |
| `components/audio/usePanemAudio.ts` | Hook de lecture et de contrôle audio associé à la station et au jeu. |
| `components/input/useGamepadNavigation.ts` | Navigation au clavier/manette et traduction des entrées en déplacements dans l'interface. |
| `components/intro/IntroOverlay.tsx` | Séquences d'introduction et transitions vidéo/visuelles du jeu. |
| `components/multiplayer/MultiplayerPanel.tsx` | Interface des salons multijoueurs : membres, accès, rôles, chat et interactions de session. |
| `components/navigation/usePanemNavigation.ts` | État, types et transitions de navigation entre les rubriques du bureau Panem. |
| `components/panem/ArenaBroadcast.tsx` | Présentation de la diffusion des événements et du direct de l'arène. |
| `components/panem/ArenaLaunchTerminal.tsx` | Écran/terminal de préparation et de lancement d'une édition et de son arène. |
| `components/panem/PanemCommandModules.tsx` | Modules et panneaux fonctionnels accessibles depuis le bureau personnel Panem. |
| `components/panem/PanemGameMonitor.tsx` | Moniteur de suivi des Jeux et de l'état de la simulation. |
| `components/panem/PanemMentorExpansion.tsx` | Extension d'interface consacrée aux outils et informations du mentor. |
| `components/panem/PanemPixiWorkspace.tsx` | Adaptateur Panem qui transmet les données et actions au bureau PixiJS, sans porter le moteur de rendu. |
| `components/panem/PanemTerminalShell.tsx` | Coque de l'ordinateur personnel : cadre, fenêtres, terminal et surface de travail. |
| `components/panem/SponsorHardwareConsole.tsx` | Console des commandes matérielles de sponsoring et de leurs interactions Panem. |
| `components/panem/TributeDossierEditor.tsx` | Formulaire accessible d'édition d'un dossier de tribut. |
| `components/panem/useArenaCountdown.ts` | Hook d'état et de synchronisation du compte à rebours de l'arène. |
| `components/panem/useArenaPreparation.ts` | Hook de préparation, validation et orchestration des étapes précédant le lancement. |
| `components/panem/usePanemComputer.ts` | Hook d'alimentation, démarrage, extinction et transitions de l'ordinateur Panem. |
| `components/pixi/PixiWorkspaceCanvas.tsx` | Canvas React-Pixi, initialisation PixiJS/Yoga et montage de la scène de travail. |
| `components/pixi/scenes/PixiMobileWorkspaceScene.tsx` | Composition et navigation tactile de la scène PixiJS mobile. |
| `components/pixi/scenes/PixiWorkspaceScene.tsx` | Scène principale PixiJS et rendu des panneaux, écrans et interactions du bureau. |
| `components/pixi/scenes/PixiWorkspaceShared.tsx` | Propriétés, palette, libellés, géométrie et composants Pixi réutilisés par les scènes. |
| `components/persistence/useGamePersistence.ts` | Hook de chargement, normalisation et sauvegarde persistante de l'état de jeu. |
| `components/platform/mobile/Game.tsx` | Composition de la surface de jeu pour écran mobile. |
| `components/platform/mobile/mobile.module.css` | Styles isolés de la composition mobile. |
| `components/platform/pc/Game.tsx` | Composition de la surface de jeu pour PC. |
| `components/platform/pc/pc.module.css` | Styles isolés de la composition PC. |
| `components/simulation/useGameProgression.ts` | Hook d'horloges et de progression automatique des simulations solo/créatives. |
| `components/mentors/useMentorDistrict.ts` | Réconciliation du district contrôlé par le mentor selon le mode, la session et le tribut personnel. |
| `components/tributes/TributePortraitCropper.tsx` | Outil visuel de cadrage et de recadrage du portrait d'un tribut. |
| `components/tributes/useTributeEditor.ts` | État et opérations de l'éditeur de fiches de tributs. |

## Configuration et documentation

| Fichier | Fonction |
|---|---|
| `config/media-sources.json` | Catalogue structuré des sources, provenances et métadonnées des médias. |
| `config/pages-manifest.json` | Manifeste de publication Cloudflare Pages copié dans le répertoire exporté. |
| `docs/architecture/CHANGE_BOUNDARIES.md` | Contrat de changement ciblé et prévention des effets de bord. |
| `docs/architecture/REPOSITORY_STRUCTURE.md` | Guide de l'arborescence et des règles de placement des fichiers. |
| `docs/architecture/TECHNICAL_SPEC.md` | Spécification technique du jeu, de ses systèmes et de ses contraintes. |
| `docs/architecture/FILE_CATALOG.md` | Inventaire fichier par fichier du dépôt. |
| `docs/design/DESIGN-GUIDELINES-PANEM-PC.md` | Charte graphique et matérielle de la station Panem PC. |
| `docs/design/DESIGN_REFERENCES.md` | Références visuelles et direction artistique générale. |
| `docs/design/GAME_UI_REDESIGN_REFERENCES.md` | Références de jeux et interfaces rétro étudiées pour la refonte. |
| `docs/design/INTERFACE_DESIGN.md` | Principes et contrats de conception des interfaces du jeu. |
| `docs/design/STATION_PANEM_BLUEPRINT.md` | Plan fonctionnel et visuel de la station Panem personnelle. |
| `docs/guides/modifications-manuelles-fr/01_FICHIERS_MODIFIABLES.md` | Liste des fichiers pouvant être personnalisés manuellement. |
| `docs/guides/modifications-manuelles-fr/02_COULEURS_ET_AMBIANCES.md` | Guide de changement des couleurs et ambiances. |
| `docs/guides/modifications-manuelles-fr/03_TEXTES_VISIBLES.md` | Guide des textes visibles et libellés de l'interface. |
| `docs/guides/modifications-manuelles-fr/04_IMAGES_VIDEOS_SONS.md` | Guide d'ajout ou de remplacement des images, vidéos et sons. |
| `docs/guides/modifications-manuelles-fr/05_AJOUTER_UN_BLOC_VISUEL.md` | Guide pour ajouter un bloc visuel sans modifier le moteur. |
| `docs/guides/modifications-manuelles-fr/06_PALETTE_DES_DISTRICTS.md` | Palette visuelle dédiée aux districts. |
| `docs/guides/modifications-manuelles-fr/07_TESTER_ET_PUBLIER.md` | Procédure de test et publication après modification manuelle. |
| `docs/guides/modifications-manuelles-fr/08_MODELE_DE_DEMANDE.md` | Modèle pour formuler une demande de modification cadrée. |
| `docs/guides/modifications-manuelles-fr/09_FOND_INTRO_LUMINEUX.md` | Exemple/guide de personnalisation du fond lumineux d'introduction. |
| `docs/guides/modifications-manuelles-fr/README.md` | Sommaire du guide de personnalisation manuelle français. |
| `docs/guides/modifications-manuelles-fr/EXEMPLES/ajouts-visuels.css` | Exemple de règles CSS de personnalisation visuelle. |
| `docs/guides/modifications-manuelles-fr/EXEMPLES/bloc-visuel.jsx.txt` | Exemple textuel de structure JSX pour un bloc visuel. |
| `docs/media/MEDIA_GUIDE.md` | Guide de provenance, format, chemins et bonnes pratiques médias. |
| `docs/operations/DEPLOY_CLOUDFLARE.md` | Configuration, publication et exploitation de Cloudflare Pages. |
| `docs/project/CHANGELOG.md` | Historique chronologique des évolutions du projet. |
| `docs/project/PROJECT_STATUS.md` | État fonctionnel/technique connu et points à valider. |
| `docs/project/ROADMAP.md` | Étapes et objectifs à venir du projet. |
| `docs/superpowers/plans/2026-12-10-solo-creative-rosters.md` | Plan de travail du système de rosters solo/créatifs. |
| `docs/superpowers/specs/2026-12-10-solo-creative-rosters-design.md` | Spécification de conception du système de rosters solo/créatifs. |

## Bibliothèque métier (`lib/`)

### Façades historiques à la racine de lib

Ces fichiers exportent l'implémentation canonique correspondante. Ils sont conservés pour ne pas casser les imports existants et ne doivent pas contenir de logique métier dupliquée.

| Fichier | Implémentation réexportée |
|---|---|
| `lib/arena.ts` | `lib/arenas/arena.ts` — génération des arènes et météo. |
| `lib/computer-power.ts` | `lib/panem/computer-power.ts` — état électrique de Panem. |
| `lib/custom-events.ts` | `lib/simulation/custom-events.ts` — validation et normalisation des événements personnalisés. |
| `lib/district-encyclopedia.ts` | `lib/tributes/district-encyclopedia.ts` — connaissances/guide des districts. |
| `lib/districts.ts` | `lib/tributes/districts.ts` — profils et identités des douze districts. |
| `lib/edition-archive.ts` | `lib/archives/edition-archive.ts` — archivage et chronique d'édition. |
| `lib/image.ts` | `lib/shared/image.ts` — utilitaires d'image partagés. |
| `lib/intro.ts` | `lib/panem/intro.ts` — séquences et choix des vidéos d'introduction/verrouillage. |
| `lib/memorial.ts` | `lib/panem/memorial.ts` — registre mémorial des éliminations. |
| `lib/mentor-commands.ts` | `lib/mentors/mentor-commands.ts` — commandes et contrôle d'autorité du mentor. |
| `lib/model.ts` | `lib/tributes/model.ts` — types et normalisation de l'état de jeu et des tributs. |
| `lib/narrative-library.ts` | `lib/simulation/narrative-library.ts` — bibliothèque narrative. |
| `lib/narrative.ts` | `lib/simulation/narrative.ts` — moteur de progression et résolution des événements. |
| `lib/offline-simulation.ts` | `lib/simulation/offline-simulation.ts` — reprise de simulation solo après interruption. |
| `lib/random.ts` | `lib/simulation/random.ts` — générateur pseudo-aléatoire déterministe et identifiants stables. |
| `lib/relationships.ts` | `lib/tributes/relationships.ts` — relations et dynamiques entre tributs. |
| `lib/sponsorship.ts` | `lib/simulation/sponsorship.ts` — financement, cadeaux et livraison sponsor. |
| `lib/supabase.ts` | `lib/persistence/supabase.ts` — accès Supabase. |
| `lib/tribute-biography.ts` | `lib/tributes/tribute-biography.ts` — biographies générées/décrites des tributs. |
| `lib/tribute-roster.ts` | `lib/tributes/tribute-roster.ts` — génération et sélection des rosters. |
| `lib/tribute-state.ts` | `lib/tributes/tribute-state.ts` — état simulé, inventaire, besoins et blessures. |
| `lib/AGENTS.md` | Règles d'isolation des modules métier. |
| `lib/README.md` | Carte des domaines canoniques et des façades. |

### Implémentations canoniques

| Fichier | Fonction |
|---|---|
| `lib/arenas/arena.ts` | Définit les biomes, arènes, ressources, dangers, météo et transitions météorologiques. |
| `lib/archives/edition-archive.ts` | Crée les instantanés d'éditions terminées et construit leur chronique chronologique/classement. |
| `lib/mentors/mentor-commands.ts` | Valide les droits d'un mentor, utilise/équipe/retire des objets et applique les actions sur son propre tribut. |
| `lib/panem/computer-power.ts` | Modèle d'alimentation et de disponibilité de l'ordinateur personnel Panem. |
| `lib/panem/intro.ts` | Bibliothèque des vidéos d'intro et de verrouillage, ainsi que leur sélection. |
| `lib/panem/memorial.ts` | Ajoute et maintient les informations de mémoire/mémorial associées aux éliminations. |
| `lib/persistence/personal-tribute-storage.ts` | Persistance locale des tributs et données personnelles associées. |
| `lib/persistence/supabase.ts` | Configuration et fonctions d'accès au backend Supabase côté application. |
| `lib/shared/image.ts` | Fonctions de normalisation et d'usage des images partagées. |
| `lib/simulation/custom-events.ts` | Import, export, validation et normalisation des événements personnalisés JSON. |
| `lib/simulation/narrative-library.ts` | Textes et variantes d'événements préécrits contextualisés. |
| `lib/simulation/narrative.ts` | Boucle de simulation : tirage d'événement, acteur/cible, conséquences, relations et journal d'événements. |
| `lib/simulation/offline-simulation.ts` | Rattrape les événements solo dus pendant l'arrêt de l'application. |
| `lib/simulation/random.ts` | Fonctions de graine, de génération aléatoire et d'identifiants reproductibles. |
| `lib/simulation/sponsorship.ts` | Catalogue cadeaux, fonds, dépenses et livraisons des sponsors. |
| `lib/tributes/district-encyclopedia.ts` | Encyclopédie, profils et informations détaillées sur les districts. |
| `lib/tributes/districts.ts` | Profils stables des douze districts et fonctions de résolution. |
| `lib/tributes/model.ts` | Types partagés du jeu, paramètres, tributs, simulation, inventaire et archives de données. |
| `lib/tributes/relationships.ts` | Calcul et évolution des liens, affinités, confiance, rivalités et alliances des tributs. |
| `lib/tributes/tribute-biography.ts` | Construction de biographies cohérentes selon les identités et districts. |
| `lib/tributes/tribute-roster.ts` | Génération des groupes de tributs et des sélections solo/créatives. |
| `lib/tributes/tribute-state.ts` | État simulé du tribut : besoins, blessures, charge, objets, équipements et aptitudes effectives. |

## Médias et données statiques (`public/`)

Les chemins publics sont des contrats d'exécution utilisés par les lecteurs, les animations, les manifests et les écrans. Les ressources ci-dessous sont rangées par fonction et leurs URL sont conservées.

| Fichier ou groupe | Fonction |
|---|---|
| `public/manifest-mobile.webmanifest` | Manifeste PWA de l'expérience mobile. |
| `public/manifest-pc.webmanifest` | Manifeste PWA de l'expérience PC. |
| `public/audio/arena/hunger-games-countdown.mp3` | Son de compte à rebours de l'arène. |
| `public/audio/canon/README.md` | Instructions et contexte du fichier audio canon. |
| `public/audio/canon/The_Hunger_Games_Canon.mp3` | Musique audio déclenchée par le système lors d'une élimination après activation. |
| `public/icons/ATTRIBUTION.md` | Attribution des icônes utilisées. |
| `public/icons/panem-192.png` | Icône PWA 192 px. |
| `public/icons/panem-512.png` | Icône PWA 512 px. |
| `public/media/.gitkeep` | Maintient le dossier média parent dans Git. |
| `public/media/Images fond.jpg` | Image de fond de l'introduction. |
| `public/media/Rue-fond.mp4` | Vidéo d'ambiance/fond de rue utilisée par une séquence visuelle. |
| `public/media/Intro/Intro_HungerGames.mp4` | Vidéo d'ouverture générale du jeu. |
| `public/media/Intro/Panem.mp4` et `Panem2.mp4` à `Panem6.mp4` | Série de séquences vidéo Panem de l'introduction/diffusion. |
| `public/media/Pc verrouillage/Mort.mp4` et `Mort1.mp4` à `Mort5.mp4` | Variantes vidéo de verrouillage/extinction de l'ordinateur PC. |
| `public/media/panem/SOURCES.md` | Sources et provenance des médias Panem. |
| `public/media/panem/arena-forest.mp4` | Vidéo d'ambiance de l'arène forestière. |
| `public/media/panem/crt-static.mp4` | Texture vidéo de bruit/parasites CRT. |
| `public/media/panem/district-01.webp` à `district-12.webp` | Images individuelles représentant les douze districts. |
| `public/media/panem/district-12-ruins.mp4` | Vidéo d'ambiance des ruines du district 12. |
| `public/media/panem/capitol-tv/intro-screen.jpg` | Image de l'écran d'introduction de la chaîne Capitol TV. |
| `public/media/panem/capitol-tv/peace-is-preserved-desktop.jpg` | Visuel de bureau Capitol TV « Peace is Preserved ». |
| `public/media/panem/emblems/district-01-poster.jpg` à `district-12-poster.jpg` | Affiches/emblèmes individuels des douze districts. |

## Scripts, backend et tests

| Fichier | Fonction |
|---|---|
| `scripts/change-scope-utils.mjs` | Utilitaire de correspondance des chemins avec les fichiers autorisés d'une PR. |
| `scripts/check-change-scope.mjs` | Lit la description de PR et bloque le CI si des fichiers sortent du périmètre déclaré. |
| `scripts/check-interface-design.mjs` | Vérifie les frontières structurelles et les contrats essentiels de l'interface. |
| `scripts/copy-pages-manifest.mjs` | Copie le manifeste Pages dans le dossier `out/` après l'export Next. |
| `supabase/README.md` | Guide de configuration, migrations et usage du backend Supabase. |
| `supabase/migrations/20261208230735_hunger_games_multiplayer.sql` | Schéma initial du multijoueur : salons, membres, état et droits de base. |
| `supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql` | Contrats de finalisation et conservation sécurisée de l'historique complet des tributs. |
| `supabase/migrations/20261209012307_move_privileged_hg_rpc_implementations_private.sql` | Déplace les fonctions privilégiées dans un schéma privé et contrôle les accès RPC. |
| `supabase/migrations/20261211053715_multiplayer_shared_district_sponsorship.sql` | Fonds et sponsoring partagés entre les membres d'un district en multijoueur. |
| `supabase/migrations/20261211054420_create_all_twelve_district_wallets.sql` | Crée les portefeuilles des douze districts. |
| `supabase/migrations/20261211061300_multiplayer_district_representatives.sql` | Représentation et attribution des responsables de district. |
| `supabase/migrations/20261211143948_multiplayer_human_chat.sql` | Tables et politiques du chat entre joueurs. |
| `supabase/migrations/20261211235710_panem_mentor_action_requests.sql` | File sécurisée des demandes d'actions de mentor côté multijoueur. |
| `supabase/migrations/20261212010255_panem_mentor_strategy_control.sql` | Persistance et sécurité des stratégies contrôlées par les mentors. |
| `tests/README.md` | Plan de classement des tests et explication des domaines vérifiés. |
| `tests/simulation/advanced-simulation.test.mjs` | Tests avancés de graine, inventaire, blessures, outils, relations, événements et archives. |
| `tests/simulation/narrative.test.mjs` | Tests du moteur narratif, des événements, de la météo, du sponsoring et de la progression. |
| `tests/simulation/offline-simulation.test.mjs` | Tests de reprise de la simulation solo après arrêt/veille. |
| `tests/simulation/game-progression-contract.test.mjs` | Vérifie l'isolation des horloges solo et créatives dans leur hook. |
| `tests/arenas/arena-countdown-contract.test.mjs` | Vérifie le contrat d'isolement du compte à rebours de l'arène. |
| `tests/arenas/arena-preparation-contract.test.mjs` | Vérifie l'isolation de la préparation de l'arène. |
| `tests/architecture/change-scope.test.mjs` | Vérifie la fonction qui valide les motifs de périmètre de PR. |
| `tests/tributes/districts.test.mjs` | Vérifie les profils des douze districts et la génération biographique. |
| `tests/tributes/roster-modes.test.mjs` | Vérifie les modes de génération, de sélection et de réserve des tributs. |
| `tests/multiplayer/multiplayer.test.mjs` | Vérifie les rôles, salons, synchronisation, RPC, chat et contrats multijoueurs. |
| `tests/multiplayer/finalization.test.mjs` | Vérifie les migrations SQL et les contrats d'archivage/finalisation. |
| `tests/mentors/mentor-district-contract.test.mjs` | Vérifie la sélection du district du mentor et la priorité des sessions multijoueur/solo. |
| `tests/panem/panem-computer-contract.test.mjs` | Vérifie l'alimentation, l'introduction et l'extinction du PC Panem. |
| `tests/pixi/pixi-workspace-contract.test.mjs` | Vérifie le découpage des scènes, les dimensions Pixi et les interactions PC/mobile. |
