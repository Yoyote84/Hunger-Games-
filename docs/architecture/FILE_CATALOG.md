# Inventaire exhaustif des fichiers du dépôt

Cet inventaire énumère individuellement les **259 fichiers** actuellement suivis par Git dans cette branche. Le test `test:structure` compare chaque chemin à `git ls-files` et échoue si un fichier manque ou si un chemin n’est plus suivi. Chaque chemin figure sur sa propre ligne, y compris les ressources binaires, les migrations SQL, les tests et les fichiers de configuration.

Les descriptions distinguent les implémentations canoniques des façades de compatibilité. Les ressources sous `public/` sont servies par URL : leur chemin de fichier est conservé comme contrat d'exécution.

| Chemin exact | Rôle du fichier |
|---|---|
| `.env.example` | Modèle des variables d'environnement nécessaires, sans secret réel. |
| `.github/pull_request_template.md` | Modèle de PR avec objectif, périmètre, éléments préservés et tests. |
| `.github/workflows/ci.yml` | Pipeline CI des tests, types, isolation des écrans et build. |
| `.github/workflows/import-panem-media.yml` | Automatisation de l'import contrôlé des ressources médias Panem. |
| `.gitignore` | Liste des fichiers générés, secrets et dépendances exclus du suivi Git. |
| `AGENTS.md` | Règles globales de contribution, limites de modification et non-régression. |
| `README.md` | Présentation du jeu, principes, installation, architecture et hébergement. |
| `THIRD_PARTY_NOTICES.md` | Mentions légales et attributions des composants tiers. |
| `app/AGENTS.md` | Règles dédiées aux routes Next.js et aux feuilles de style globales. |
| `app/globals.css` | Variables visuelles communes, reset et règles CSS universelles. |
| `app/layout.tsx` | Layout racine, métadonnées et import des styles globaux. |
| `app/manifest.ts` | Manifeste PWA produit par la route Next.js. |
| `app/mobile/layout.tsx` | Layout de la route mobile. |
| `app/mobile/page.tsx` | Route de l'expérience mobile/Android. |
| `app/page.tsx` | Route principale qui affiche l'application. |
| `app/pc/layout.tsx` | Layout de la route PC. |
| `app/pc/page.tsx` | Route de l'expérience PC. |
| `app/styles/panem/dossier-editor.css` | Styles du dossier personnel des tributs dans Panem. |
| `app/styles/panem/hardware.css` | Styles du boîtier, du CRT, de la base et des commandes physiques Panem. |
| `app/styles/panem/peripherals.css` | Styles des périphériques Panem, des panneaux et de leurs interfaces. |
| `app/styles/pixi/game-overlays.css` | Styles des formulaires et overlays DOM associés au bureau PixiJS. |
| `components/AGENTS.md` | Règles de propriété des composants React, styles locaux et isolation. |
| `components/HungerGamesApp.tsx` | Orchestrateur central du jeu, navigation, états globaux, modes et raccordements. |
| `components/MultiplayerPanel.tsx` | Façade de compatibilité qui réexporte le panneau multijoueur spécialisé. |
| `components/TributePortraitCropper.tsx` | Façade de compatibilité qui réexporte le recadreur de portrait spécialisé. |
| `components/audio/usePanemAudio.ts` | Hook de lecture, volume, déverrouillage et synchronisation des sons. |
| `components/input/useGamepadNavigation.ts` | Navigation clavier/manette et gestion des entrées de contrôleur. |
| `components/intro/IntroOverlay.tsx` | Séquences d'introduction, de démarrage et diffusion vidéo dans la vitre CRT. |
| `components/mentors/useMentorDistrict.ts` | Hook de réconciliation du district détenu par le mentor. |
| `components/multiplayer/MultiplayerPanel.tsx` | Salons multijoueurs, membres, rôles, chat et synchronisation des joueurs. |
| `components/navigation/usePanemNavigation.ts` | Navigation entre les rubriques du bureau Panem et historique du parcours. |
| `components/panem/ArenaBroadcast.tsx` | Affichage de la diffusion des événements de l'arène. |
| `components/panem/ArenaLaunchTerminal.tsx` | Écran de préparation, choix des tributs et lancement d'une édition. |
| `components/panem/PanemCommandModules.tsx` | Modules et commandes fonctionnels du bureau personnel Panem. |
| `components/panem/PanemGameMonitor.tsx` | Moniteur de suivi des tributs, événements et état des Jeux. |
| `components/panem/PanemMentorExpansion.tsx` | Extension matérielle et fonctionnelle dédiée au poste de mentor. |
| `components/panem/PanemPixiWorkspace.tsx` | Adaptateur de l’interface native PANEM OS vers les scènes PixiJS ; transmet propriétés et actions. |
| `components/panem/PanemTerminalShell.tsx` | Châssis physique de la Station Panem : CRT, commandes, audio et périphériques. |
| `components/panem/os/OsContext.tsx` | Contexte partagé de l'environnement PANEM OS et de ses états. |
| `components/panem/os/OsDesktop.tsx` | Surface de travail et environnement natif de PANEM OS. |
| `components/panem/os/OsEngine.ts` | Moteur de gestion des fenêtres, applications et commandes du système. |
| `components/panem/os/OsIcon.tsx` | Icône interactive d'application ou de dossier du bureau. |
| `components/panem/os/OsNotificationList.tsx` | Liste des notifications et messages système du bureau. |
| `components/panem/os/OsStartMenu.tsx` | Menu de démarrage et accès aux applications du système. |
| `components/panem/os/OsTaskbar.tsx` | Barre des tâches et accès aux fenêtres ouvertes. |
| `components/panem/os/OsWallpaper.tsx` | Fond d'écran du bureau PANEM OS. |
| `components/panem/os/OsWindow.tsx` | Fenêtre applicative, déplacement, réduction et fermeture. |
| `components/panem/os/os.module.css` | Mise en page responsive du bureau, des fenêtres et du canvas PixiJS de PANEM OS. |
| `components/panem/os/PanemOsDesktop.tsx` | Point d'entrée de PANEM OS intégré à la Station Panem. |
| `components/panem/os/PanemCommandCenter.tsx` | Centre de commandement principal de PANEM OS et accès direct aux modules natifs. |
| `components/panem/os/PanemOsVisuals.tsx` | Primitives graphiques partagées : plaques de commande, panneaux, cadre et interactions accessibles. |
| `components/panem/os/PanemEditionOffice.tsx` | Bureau natif de sélection des éditions Solo, Multijoueur et Créative. |
| `components/panem/os/PanemDistrictAdministration.tsx` | Écran d’administration des douze districts et création des dossiers de tributs. |
| `components/panem/os/PanemTributeRegistry.tsx` | Registre paginé des tributs avec ouverture de leurs dossiers existants. |
| `components/panem/os/PanemMentorDesk.tsx` | Poste natif du mentor : transmissions associées à son district, inventaire et commandes limitées par rôle. |
| `components/panem/os/PanemArenaControlRoom.tsx` | Régie native du direct : progression, météo, événements publics et commandes réservées aux rôles autorisés. |
| `components/panem/os/PanemArenaAtlas.tsx` | Atlas natif des biomes, conditions, ressources et dangers des arènes. |
| `components/panem/os/PanemSponsorOffice.tsx` | Bureau natif des sponsors : fonds du district, catalogue tarifé et historique des livraisons. |
| `components/panem/os/PanemArchiveOffice.tsx` | Archives nationales des éditions clôturées, vainqueurs, arènes et chronologies. |
| `components/panem/os/PanemCreativeWorkshop.tsx` | Atelier des personnages et éditions personnalisées, avec réserve et sélection des tributs. |
| `components/panem/os/PanemDistrictAtlas.tsx` | Atlas documentaire natif des douze districts : territoires, sociétés, histoire, figures et sources. |
| `components/panem/os/PanemMemorialOffice.tsx` | Mémorial natif : notices des tributs, événements, jours et archives associées. |
| `components/panem/os/PanemRulesLibrary.tsx` | Bibliothèque réglementaire native des protocoles de préparation, direct, mentorat, sponsors et archives. |
| `components/panem/os/PanemSystemAdministration.tsx` | Administration native de la station : audio, volume, progression automatique, intervalle et météo. |
| `components/panem/os/PanemMentorNetwork.tsx` | Réseau natif des mentors : console de salon, rôles, synchronisation et présence réelle via la session active. |
| `components/panem/os/PanemArenaPreparation.tsx` | Préparation native d’une arène : roster, mentorat, biome, sponsors, audio et compte à rebours. |
| `components/panem/os/apps/Archives.tsx` | Application du système pour consulter les archives des éditions. |
| `components/panem/os/apps/Explorer.tsx` | Explorateur des dossiers et ressources virtuelles. |
| `components/panem/os/OsGameWorkspace.tsx` | Pont du moteur métier vers l’espace natif PixiJS de PANEM OS. |
| `components/panem/os/apps/Media.tsx` | Application de consultation et lecture des médias. |
| `components/panem/os/apps/Settings.tsx` | Application des réglages et préférences du système. |
| `components/panem/os/apps/Terminal.tsx` | Terminal de commandes et console de diagnostic du système. |
| `components/panem/os/apps/registry.ts` | Registre et déclaration des applications disponibles dans PANEM OS. |
| `components/panem/os/types.ts` | Types et contrats partagés des fenêtres, applications et événements OS. |
| `components/panem/SponsorHardwareConsole.tsx` | Console de gestion des périphériques et opérations de sponsoring. |
| `components/panem/TributeDossierEditor.tsx` | Éditeur DOM accessible du dossier d'un tribut. |
| `components/panem/useArenaCountdown.ts` | Hook du compte à rebours, du signal audio et du lancement de l'arène. |
| `components/panem/useArenaPreparation.ts` | Hook de préparation, validation et orchestration du lancement des arènes. |
| `components/panem/usePanemComputer.ts` | Hook d'alimentation, allumage, extinction et séquences du PC Panem. |
| `components/persistence/useGamePersistence.ts` | Hook de chargement, normalisation et sauvegarde des états du jeu. |
| `components/pixi/PixiWorkspaceCanvas.tsx` | Canvas PixiJS React, charge Yoga et installe le renderer et la scène. |
| `components/pixi/scenes/PixiMobileWorkspaceScene.tsx` | Scènes des modules PANEM OS adaptées à Android portrait et aux interactions tactiles. |
| `components/pixi/scenes/PixiWorkspaceScene.tsx` | Orchestration PixiJS des modules natifs PANEM OS et de leurs interactions. |
| `components/pixi/scenes/PixiWorkspaceShared.tsx` | Contrats, palette, navigation et primitives graphiques partagées des modules PANEM OS. |
| `components/platform/mobile/Game.tsx` | Composition de l'écran du jeu pour mobile et Android. |
| `components/platform/mobile/mobile.module.css` | Styles propres à l'écran mobile et à l'ergonomie tactile. |
| `components/platform/pc/Game.tsx` | Composition de l'écran PC et mise à l'échelle uniforme du châssis complet selon la fenêtre. |
| `components/platform/pc/pc-layout.ts` | Dimensions de référence 1600 × 900 et calcul d'un facteur unique pour adapter tout le PC sans déformer ses composants. |
| `components/platform/pc/pc.module.css` | Styles propres à l'expérience PC et à la vitre CRT 4:3. |
| `components/simulation/useGameProgression.ts` | Hook des horloges et de la progression automatique Solo/créative. |
| `components/tributes/TributePortraitCropper.tsx` | Outil de cadrage et recadrage des portraits. |
| `components/tributes/useTributeEditor.ts` | Hook de gestion des fiches, brouillons, traits et relations des tributs. |
| `config/media-sources.json` | Catalogue structuré des sources et métadonnées des médias. |
| `config/pages-manifest.json` | Manifeste de publication Cloudflare Pages copié à la compilation. |
| `docs/architecture/CHANGE_BOUNDARIES.md` | Contrat de changement ciblé et règles de non-régression. |
| `docs/architecture/FILE_CATALOG.md` | Catalogue fichier par fichier du dépôt, mis à jour avec cette réorganisation. |
| `docs/architecture/REPOSITORY_STRUCTURE.md` | Vue d'ensemble des domaines et règles d'organisation du dépôt. |
| `docs/architecture/TECHNICAL_SPEC.md` | Spécification des systèmes techniques, contrats et contraintes du jeu. |
| `docs/design/DESIGN-GUIDELINES-PANEM-PC.md` | Charte graphique et matérielle du poste Panem PC. |
| `docs/design/DESIGN_REFERENCES.md` | Références visuelles générales du projet. |
| `docs/design/GAME_UI_REDESIGN_REFERENCES.md` | Références de jeux et interfaces rétro pour la direction artistique. |
| `docs/design/INTERFACE_DESIGN.md` | Principes, règles et architecture de conception des interfaces. |
| `docs/design/STATION_PANEM_BLUEPRINT.md` | Plan fonctionnel et visuel de la Station Panem personnelle. |
| `docs/design/PANEM_OS_NATIVE_REDESIGN.md` | Cahier des charges canonique de la refonte intégrale de PANEM OS et matrice de migration des fonctions existantes. |
| `docs/design/PANEM_OS_VISUAL_REFERENCE_MATRIX.md` | Traduction des neuf références visuelles utilisateur en règles et familles d'interfaces PANEM OS. |
| `docs/guides/modifications-manuelles-fr/01_FICHIERS_MODIFIABLES.md` | Guide des fichiers modifiables sans toucher au moteur. |
| `docs/guides/modifications-manuelles-fr/02_COULEURS_ET_AMBIANCES.md` | Guide de personnalisation des couleurs et ambiances. |
| `docs/guides/modifications-manuelles-fr/03_TEXTES_VISIBLES.md` | Guide de modification des textes affichés. |
| `docs/guides/modifications-manuelles-fr/04_IMAGES_VIDEOS_SONS.md` | Guide des images, vidéos et sons. |
| `docs/guides/modifications-manuelles-fr/05_AJOUTER_UN_BLOC_VISUEL.md` | Procédure pour ajouter un bloc visuel à l'interface. |
| `docs/guides/modifications-manuelles-fr/06_PALETTE_DES_DISTRICTS.md` | Palette graphique des douze districts. |
| `docs/guides/modifications-manuelles-fr/07_TESTER_ET_PUBLIER.md` | Étapes de test et de publication d'une modification. |
| `docs/guides/modifications-manuelles-fr/08_MODELE_DE_DEMANDE.md` | Modèle de demande pour une modification ciblée. |
| `docs/guides/modifications-manuelles-fr/09_FOND_INTRO_LUMINEUX.md` | Guide du fond lumineux d'introduction. |
| `docs/guides/modifications-manuelles-fr/EXEMPLES/ajouts-visuels.css` | Exemple de règles CSS de personnalisation visuelle. |
| `docs/guides/modifications-manuelles-fr/EXEMPLES/bloc-visuel.jsx.txt` | Exemple textuel JSX d'un bloc visuel. |
| `docs/guides/modifications-manuelles-fr/README.md` | Index du guide manuel en français. |
| `docs/media/MEDIA_GUIDE.md` | Règles de provenance, de format, de chemin et d'utilisation des médias. |
| `docs/operations/DEPLOY_CLOUDFLARE.md` | Procédure et paramètres d'exploitation Cloudflare Pages. |
| `docs/project/CHANGELOG.md` | Historique chronologique des modifications du projet. |
| `docs/project/PROJECT_STATUS.md` | État fonctionnel et technique connu du projet. |
| `docs/project/ROADMAP.md` | Feuille de route des étapes et objectifs à venir. |
| `docs/superpowers/plans/2026-12-10-solo-creative-rosters.md` | Plan d'implémentation des rosters Solo et créatifs. |
| `docs/superpowers/specs/2026-12-10-solo-creative-rosters-design.md` | Spécification de conception des rosters Solo et créatifs. |
| `lib/AGENTS.md` | Règles de séparation des domaines et d'isolation des modules métier. |
| `lib/README.md` | Carte des modules métier canoniques et des façades de compatibilité. |
| `lib/archives/edition-archive.ts` | Instantanés des éditions terminées et construction de leurs chroniques. |
| `lib/arena.ts` | Façade de compatibilité vers la génération d'arènes dans lib/arenas/arena.ts. |
| `lib/arenas/arena.ts` | Biomes, génération des arènes, météo, ressources et dangers. |
| `lib/computer-power.ts` | Façade de compatibilité vers l'état électrique de Panem. |
| `lib/custom-events.ts` | Façade de compatibilité vers la validation des événements personnalisés. |
| `lib/district-encyclopedia.ts` | Façade de compatibilité vers l'encyclopédie des districts. |
| `lib/districts.ts` | Façade de compatibilité vers les profils des douze districts. |
| `lib/edition-archive.ts` | Façade de compatibilité vers les archives d'éditions. |
| `lib/image.ts` | Façade de compatibilité vers les utilitaires d'image partagés. |
| `lib/intro.ts` | Façade de compatibilité vers les vidéos et séquences d'introduction Panem. |
| `lib/memorial.ts` | Façade de compatibilité vers le mémorial des éliminations. |
| `lib/mentor-commands.ts` | Façade de compatibilité vers les commandes de mentor. |
| `lib/mentors/mentor-commands.ts` | Commandes du mentor, validation du district et équipement/inventaire. |
| `lib/model.ts` | Façade de compatibilité vers le modèle métier du jeu et des tributs. |
| `lib/narrative-library.ts` | Façade de compatibilité vers la bibliothèque de narration. |
| `lib/narrative.ts` | Façade de compatibilité vers le moteur narratif de simulation. |
| `lib/offline-simulation.ts` | Façade de compatibilité vers le rattrapage des simulations hors ligne. |
| `lib/panem/computer-power.ts` | État électrique et disponibilité de l'ordinateur personnel. |
| `lib/panem/intro.ts` | Choix des vidéos d'introduction et de verrouillage de l'ordinateur. |
| `lib/panem/memorial.ts` | Registre des éliminations et informations du mémorial Panem. |
| `lib/persistence/personal-tribute-storage.ts` | Stockage local des fiches et données personnelles des tributs. |
| `lib/persistence/supabase.ts` | Accès, configuration et appels du backend Supabase. |
| `lib/random.ts` | Façade de compatibilité vers le générateur pseudo-aléatoire déterministe. |
| `lib/relationships.ts` | Façade de compatibilité vers les relations des tributs. |
| `lib/shared/image.ts` | Normalisation et manipulation d'images communes. |
| `lib/simulation/custom-events.ts` | Import, export, normalisation et validation des événements personnalisés JSON. |
| `lib/simulation/narrative-library.ts` | Bibliothèque de textes et variantes d'événements préécrits. |
| `lib/simulation/narrative.ts` | Moteur de simulation : tirage, acteur, cible, conséquences et journal d'événements. |
| `lib/simulation/offline-simulation.ts` | Rattrapage du temps et des événements Solo après arrêt de l'application. |
| `lib/simulation/random.ts` | Génération pseudo-aléatoire reproductible, graines et identifiants stables. |
| `lib/simulation/sponsorship.ts` | Catalogue de cadeaux, fonds des districts et livraisons des sponsors. |
| `lib/sponsorship.ts` | Façade de compatibilité vers le système de sponsoring. |
| `lib/supabase.ts` | Façade de compatibilité vers le client Supabase. |
| `lib/tribute-biography.ts` | Façade de compatibilité vers les biographies des tributs. |
| `lib/tribute-roster.ts` | Façade de compatibilité vers la génération des rosters. |
| `lib/tribute-state.ts` | Façade de compatibilité vers les états, besoins et inventaires des tributs. |
| `lib/tributes/district-encyclopedia.ts` | Encyclopédie et guide des douze districts. |
| `lib/tributes/districts.ts` | Profils, identités et fonctions des douze districts. |
| `lib/tributes/model.ts` | Modèles et types structurés des tributs, du jeu, des simulations et inventaires. |
| `lib/tributes/relationships.ts` | Modélisation, affinités et évolution des relations entre tributs. |
| `lib/tributes/tribute-biography.ts` | Construction de biographies de tributs selon leur origine et leurs traits. |
| `lib/tributes/tribute-roster.ts` | Génération et sélection des groupes/rosters de tributs. |
| `lib/tributes/tribute-state.ts` | Besoins, blessures, charge, objets, équipements et aptitudes effectives. |
| `next-env.d.ts` | Déclarations de types générées par Next.js. |
| `next.config.ts` | Configuration Next.js et export statique Cloudflare Pages. |
| `package-lock.json` | Verrouillage reproductible des versions npm. |
| `package.json` | Dépendances et commandes de développement, compilation, typage et tests. |
| `public/audio/arena/hunger-games-countdown.mp3` | Son du compte à rebours de cérémonie/arène. |
| `public/audio/canon/README.md` | Instructions et contexte de la ressource audio. |
| `public/audio/canon/The_Hunger_Games_Canon.mp3` | Piste musicale de canon utilisée lors d'une élimination. |
| `public/icons/ATTRIBUTION.md` | Notice d'attribution des icônes. |
| `public/icons/panem-192.png` | Icône PWA Panem au format 192 × 192. |
| `public/icons/panem-512.png` | Icône PWA Panem au format 512 × 512. |
| `public/manifest-mobile.webmanifest` | Manifeste PWA de l'expérience mobile. |
| `public/manifest-pc.webmanifest` | Manifeste PWA de l'expérience PC. |
| `public/media/.gitkeep` | Fichier sentinelle qui maintient ce répertoire dans Git. |
| `public/media/Images fond.jpg` | Image de fond de l'écran d'introduction. |
| `public/media/Intro/Intro_HungerGames.mp4` | Vidéo d'ouverture générale de L'Expiation. |
| `public/media/Intro/Panem.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Intro/Panem2.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Intro/Panem3.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Intro/Panem4.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Intro/Panem5.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Intro/Panem6.mp4` | Séquence vidéo de l'introduction et de la diffusion Panem. |
| `public/media/Pc verrouillage/Mort.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Pc verrouillage/Mort1.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Pc verrouillage/Mort2.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Pc verrouillage/Mort3.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Pc verrouillage/Mort4.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Pc verrouillage/Mort5.mp4` | Variante vidéo de verrouillage/extinction de l'ordinateur Panem PC. |
| `public/media/Rue-fond.mp4` | Vidéo d'ambiance de rue utilisée par une séquence de l'interface. |
| `public/media/panem/SOURCES.md` | Sources et provenance des médias Panem. |
| `public/media/panem/arena-forest.mp4` | Vidéo d'ambiance de l'arène forestière. |
| `public/media/panem/capitol-tv/intro-screen.jpg` | Visuel de l'écran d'introduction Capitol TV. |
| `public/media/panem/capitol-tv/peace-is-preserved-desktop.jpg` | Fond de bureau Capitol TV, visuel « Peace is Preserved ». |
| `public/media/panem/crt-static.mp4` | Texture vidéo de parasites CRT pour l'écran cathodique. |
| `public/media/panem/district-01.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-02.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-03.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-04.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-05.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-06.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-07.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-08.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-09.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-10.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-11.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/district-12-ruins.mp4` | Vidéo d'ambiance des ruines du district 12. |
| `public/media/panem/district-12.webp` | Illustration du district correspondant pour les écrans Panem. |
| `public/media/panem/emblems/district-01-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-02-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-03-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-04-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-05-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-06-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-07-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-08-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-09-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-10-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-11-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `public/media/panem/emblems/district-12-poster.jpg` | Affiche/emblème graphique du district correspondant. |
| `scripts/change-scope-utils.mjs` | Correspondance des chemins avec les fichiers autorisés d'une PR. |
| `scripts/check-change-scope.mjs` | Vérifie les champs de la PR et interdit les modifications hors périmètre déclaré. |
| `scripts/check-interface-design.mjs` | Audit des invariants visuels, de l'interface PixiJS et de l'intégration PC/Android. |
| `scripts/copy-pages-manifest.mjs` | Copie le manifeste Pages dans out/ après l'export statique. |
| `supabase/README.md` | Instructions de configuration et d'utilisation du projet Supabase. |
| `supabase/migrations/20261208230735_hunger_games_multiplayer.sql` | Schéma initial des salons, membres, états et droits multijoueurs. |
| `supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql` | Finalisation des éditions et conservation sécurisée de l'historique des tributs. |
| `supabase/migrations/20261209012307_move_privileged_hg_rpc_implementations_private.sql` | Déplacement des fonctions RPC privilégiées dans un schéma privé. |
| `supabase/migrations/20261211053715_multiplayer_shared_district_sponsorship.sql` | Fonds et sponsoring partagés entre les membres d'un district. |
| `supabase/migrations/20261211054420_create_all_twelve_district_wallets.sql` | Création des douze portefeuilles de districts. |
| `supabase/migrations/20261211061300_multiplayer_district_representatives.sql` | Représentation et responsables de district en multijoueur. |
| `supabase/migrations/20261211143948_multiplayer_human_chat.sql` | Tables, messages et politiques de sécurité du chat joueur à joueur. |
| `supabase/migrations/20261211235710_panem_mentor_action_requests.sql` | File sécurisée des demandes de commandes de mentor. |
| `supabase/migrations/20261212010255_panem_mentor_strategy_control.sql` | Persistance et sécurité des stratégies des mentors. |
| `tests/README.md` | Carte des tests rangés par domaine et description des responsabilités vérifiées. |
| `tests/architecture/repository-structure.test.mjs` | Vérifie les dossiers spécialisés, les façades, les anciens chemins retirés et les scripts de tests. |
| `tests/architecture/change-scope.test.mjs` | Tests unitaires du contrôle des chemins autorisés dans une PR. |
| `tests/arenas/arena-countdown-contract.test.mjs` | Vérifie l'isolation du compte à rebours d'arène. |
| `tests/arenas/arena-preparation-contract.test.mjs` | Vérifie l'isolation des opérations de préparation d'arène. |
| `tests/mentors/mentor-district-contract.test.mjs` | Vérifie la priorité du district mentor selon session multijoueur ou mode Solo. |
| `tests/multiplayer/finalization.test.mjs` | Vérifie les migrations SQL et les contrats de finalisation et d'archives. |
| `tests/multiplayer/multiplayer.test.mjs` | Vérifie les rôles, salons, synchronisation, chat, RPC et contrats multijoueur. |
| `tests/panem/panem-computer-contract.test.mjs` | Vérifie l'alimentation, le démarrage et les transitions de l'ordinateur Panem. |
| `tests/panem/panem-pc-chassis.test.mjs` | Vérifie la structure matérielle desktop de PANEM PC et la présence des commandes physiques. |
| `tests/pixi/pixi-workspace-contract.test.mjs` | Vérifie le découpage des scènes, le canvas Pixi et les interactions PC/mobile. |
| `tests/simulation/advanced-simulation.test.mjs` | Tests avancés de la graine, de l'inventaire, des blessures, événements, relations et archives. |
| `tests/simulation/game-progression-contract.test.mjs` | Vérifie la séparation des horloges Solo et créatives. |
| `tests/simulation/narrative.test.mjs` | Tests narratifs, événements, météo, sponsoring et progression déterministe. |
| `tests/simulation/offline-simulation.test.mjs` | Tests de reprise de la simulation Solo après arrêt ou mise en veille. |
| `tests/tributes/districts.test.mjs` | Vérifie les districts et la génération des biographies. |
| `tests/tributes/roster-modes.test.mjs` | Vérifie les modes de génération, sélection et réserve des rosters. |
| `tsconfig.json` | Configuration TypeScript stricte, alias et résolution des modules. |

## Règles à respecter

- Les `lib/*.ts` à la racine qui indiquent « Façade de compatibilité » réexportent les implémentations canoniques ; elles ne sont pas des doublons de logique et restent pour préserver les anciens imports.
- Les deux fichiers racine `components/MultiplayerPanel.tsx` et `components/TributePortraitCropper.tsx` sont aussi des façades de compatibilité.
- Les chemins dans `public/audio/`, `public/media/`, `public/icons/` et les manifestes restent inchangés afin de préserver les URL consommées par les composants et le navigateur.
- Les migrations Supabase restent dans leur ordre chronologique et ne sont ni fusionnées ni renommées.
- Les fichiers de configuration requis par Next.js, TypeScript, npm et GitHub restent dans leurs emplacements conventionnels.
