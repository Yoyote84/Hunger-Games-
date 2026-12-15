# Charte canonique — Panem PC et L'Expiation

> **STATUT : DOCUMENT HISTORIQUE REMPLACÉ.** Les sections ci-dessous décrivent une ancienne séparation entre Panem PC et l'application « L'Expiation ». Cette architecture n'est plus la cible du projet. Pour toute conception ou modification actuelle, appliquer exclusivement [PANEM OS — refonte native intégrale](./PANEM_OS_NATIVE_REDESIGN.md) : le système est le jeu, ses modules sont natifs, et il n'existe pas d'application Hunger Games séparée. Les éléments matériels, visuels ou techniques anciens ne sont conservés que lorsqu'ils ne contredisent pas ce document canonique.


## Deux identités distinctes

**Panem est notre ordinateur personnel.** Le boîtier, son bureau local, son stockage, ses réglages et ses extensions appartiennent à son propriétaire. L'ordinateur n'est pas un terminal du Capitole.

**L'Expiation est l'application de jeu installée sur Panem.** Son univers visuel est celui du Capitole rétro des années 1970–1989 : papier, dossiers, tampons, bois, laiton vieilli, vert olive, ivoire et bordeaux, typographie éditoriale et machine à écrire, signalétique imprimée et matériel analogique.

## Identité visuelle de l'application

- Palette : vert olive, ivoire papier, bordeaux, brun tabac, laiton vieilli, charbon.
- Matériaux : papier, carton de dossier, bois, métal patiné, verre CRT et cadrans analogiques.
- Éclairage : ampoules chaudes et voyants physiques.
- Typographie : titres sérif éditoriaux, textes de lecture confortables, monospaces pour codes et références.
- Les années 70–80 doivent être crédibles, pas caricaturales : pas de néons, cyberpunk, hologrammes, interface spatiale ou effets futuristes.
- Chaque rubrique a sa propre composition et son propre usage. Une simple recoloration d'anciens composants ne constitue pas une refonte.

## Moteur d'interface

- PixiJS 8 + @pixi/react dessinent les scènes et les écrans de l'application.
- @pixi/layout organise les panneaux.
- React gère les données, la navigation et les interactions.
- Les formulaires, le recadrage, la messagerie et la salle multijoueur peuvent rester des éléments DOM accessibles, mais doivent adopter le même design rétro.
- CSS reste limité à la coque matérielle, aux règles globales, aux fenêtres DOM et au dimensionnement ; ne pas empiler d'anciennes feuilles de pages.

## PC et Android

- PC : conserver la vitre 4:3, le bureau latéral, les panneaux et une densité d'information confortable.
- Android : portrait, composition propre à la taille de la vitre, navigation tactile et boutons accessibles. Ne pas réduire simplement le bureau PC.
- Les listes se parcourent par pages ou fiches sélectionnées. Les descriptions ne sont pas tronquées sans possibilité de lecture.
- Les fenêtres et formulaires défilent au toucher et restent accessibles au clavier.

## Réalisme du mentor

Le joueur est le mentor de son district et cherche à faire gagner son tribut. Il ne reçoit pas de barre de vie, jauge de faim, soif ou énergie artificielle. Il ne voit que les blessures, soins, actions, ressources ou positions qui sont réellement observés ou transmis. Les valeurs internes du moteur ne sont pas transformées en jauges magiques accessibles au mentor.

## Préservation fonctionnelle

La reconstruction visuelle ne supprime pas le moteur déterministe, les besoins, blessures, relations, inventaires, événements, archives, règles Solo/Créatif/Multijoueur, synchronisation Supabase, médias, vidéos, sons, animations et commandes physiques. Une fonction n'est retirée qu'après migration et tests de son remplacement.

## Vérification

TypeScript, contrôle de l'interface PixiJS, tests narratifs et avancés, Solo/hors ligne, districts, rosters, Multijoueur, finalisation et build sont obligatoires. Les écrans PC et Android doivent être vérifiés. Ne jamais prétendre à un test visuel réel sans navigateur ou appareil effectivement utilisé.
