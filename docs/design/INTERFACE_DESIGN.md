# Architecture canonique — Panem PC et L'Expiation

> **STATUT : DOCUMENT HISTORIQUE REMPLACÉ.** Les sections ci-dessous décrivent une ancienne séparation entre Panem PC et l'application « L'Expiation ». Cette architecture n'est plus la cible du projet. Pour toute conception ou modification actuelle, appliquer exclusivement [PANEM OS — refonte native intégrale](./PANEM_OS_NATIVE_REDESIGN.md) : le système est le jeu, ses modules sont natifs, et il n'existe pas d'application Hunger Games séparée. Les éléments matériels, visuels ou techniques anciens ne sont conservés que lorsqu'ils ne contredisent pas ce document canonique.


## Deux identités qui ne doivent jamais être confondues

**Panem est l'ordinateur personnel du propriétaire.** C'est un ordinateur rétro des années 1970–1980, avec son propre bureau, son système local, ses préférences, son stockage, son écran cathodique et ses périphériques physiques. Il n'appartient pas au Capitole et son système personnel ne doit pas être déguisé en terminal gouvernemental.

**L'Expiation est une application installée sur Panem.** C'est à l'intérieur de cette application que l'on retrouve l'univers des Hunger Games et la direction artistique du Capitole rétro 1970–1989 : dossiers imprimés, papier ivoire, vert olive, bordeaux, bois, laiton vieilli, typographie éditoriale et machine à écrire, ampoules chaudes, affiches d'époque, tampons, registres et panneaux analogiques. Aucun futurisme, cyberpunk, néon, hologramme ou interface spatiale.

## Matériel Panem — à préserver

- Boîtier beige-gris patiné et écran CRT 4:3.
- Façade, base, commandes physiques, interrupteur, volume, alimentation.
- Extensions périphériques installées en permanence : moniteur mentor, rack E-08, console sponsors et leurs commandes physiques.
- Vidéos et animations d'allumage/verrouillage, transitions, sons, effets, compte à rebours et médias existants.
- Comportement distinct PC et Android portrait.

Les changements d'interface de L'Expiation ne doivent pas redessiner le matériel. L'identité de l'ordinateur personnel est distincte de l'habillage du jeu qui tourne dessus.

## Moteur graphique de l'application

Le rendu des rubriques de L'Expiation est reconstruit avec PixiJS 8 + React 19 :

- PixiJS dessine les scènes, panneaux, menus, commandes, listes, cadres, illustrations et transitions de l'application.
- @pixi/react relie les scènes PixiJS à l'arbre React.
- @pixi/layout organise les dispositions du Canvas.
- React DOM reste disponible pour les éléments qui nécessitent du texte saisi, des formulaires accessibles, un recadrage de portrait, une messagerie, une salle multijoueur ou un parcours de préparation complexe.
- Les fenêtres React doivent reprendre le langage visuel de l'application. Elles ne doivent pas faire réapparaître une ancienne page web générique.
- WebGL est le renderer de production privilégié ; le système doit offrir un comportement de repli approprié quand il n'est pas disponible.

CSS reste utilisé pour le matériel physique, la base globale, les fenêtres DOM et les contraintes de layout. Il n'est plus le moteur principal de présentation des pages du jeu. Il est interdit de réintroduire des couches de CSS historiques pour simuler une refonte.

## Écrans de l'application

Chaque rubrique possède une composition et une hiérarchie spécifiques dans PixiJS : bureau personnel Panem et lanceur d'applications, modes Solo/Multijoueur/Créatif, règlement et guides, encyclopédie des districts, dossiers des tributs, atelier créatif et réserves, sélection du district mentor, présentation des sponsors, partie en cours, salle multijoueur, archives, commémorations et préférences.

Un écran ne doit pas être déclaré reconstruit simplement parce que sa couleur ou sa police a changé. Sa composition, ses informations, ses commandes et son comportement doivent être repris.

## Adaptation PC et Android

**PC :** l'écran de jeu reste strictement dans la vitre CRT 4:3, avec panneaux latéraux, fenêtres et listes denses mais lisibles.

**Android :** l'édition mobile reste en portrait et utilise une composition PixiJS adaptée à la taille réelle de la vitre. La navigation est compacte sans devenir microscopique ; les cibles tactiles sont d'au moins 44 px lorsque l'espace le permet ; les listes volumineuses se parcourent par pages ou fiches sélectionnées ; les fenêtres défilent et restent utilisables au toucher. Il ne faut pas simplement réduire la mise en page PC.

## Réalisme et rôle du mentor

Le joueur est un mentor et cherche à faire gagner le tribut de son district. L'interface donne priorité à ses tributs, aux événements connus, aux observations publiques, aux sponsors, aux ressources effectivement transmises et aux décisions de mentor.

Il ne faut pas afficher de barre de vie, de jauge de faim, de soif, d'énergie ou de santé artificielle. Les blessures, les soins, les conditions et les besoins internes peuvent continuer d'évoluer dans le moteur, mais le mentor ne voit que ce qui lui est effectivement observable ou transmis. L'absence de signal n'est pas un diagnostic.

Les mentors multijoueurs sont les joueurs humains présents dans la salle. Les décisions et votes restent associés au district et aux droits du mentor.

## Préservation fonctionnelle

La reconstruction du rendu ne réécrit pas le moteur sans demande distincte. Préserver simulation déterministe/reproductible, événements conditionnels, blessures, besoins, inventaires et conséquences ; états, sauvegardes, journaux et archives ; Solo, Créatif et Multijoueur ; Supabase, authentification, rôles, salons et synchronisation ; actions de mentor, choix de représentant, sponsors, fonds et livraisons ; médias, sons, vidéos, animations, intro, verrouillage et compte à rebours ; commandes du PC et extensions physiques.

Un composant historique ne peut être retiré qu'après migration effective de ses fonctions vers le nouveau rendu. Après migration, les composants graphiques et feuilles de style devenus inutiles doivent être supprimés, pas conservés en parallèle.

## Vérification obligatoire

Vérifier la présence de chaque écran dans les scènes PixiJS et les fenêtres React natives ; les interactions réelles ; les permissions ; le PC 4:3 et Android portrait ; les tailles de texte, le défilement, les cibles tactiles et l'accessibilité ; l'identité de Panem comme ordinateur personnel ; TypeScript, contrôle d'interface, tests narratifs/avancés, Solo/hors ligne, districts, rosters, Multijoueur, finalisation et build. Ne jamais déclarer une vérification visuelle réelle sans avoir utilisé un navigateur ou appareil réel.
