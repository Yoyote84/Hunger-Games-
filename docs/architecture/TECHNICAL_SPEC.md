# Specification technique — Hunger Games Multiplayer

## Vision
Un site web multijoueur en francais pour creer des personnages et suivre ensemble une simulation de Hunger Games. Le projet est independant : il reprend des mecanismes generiques de simulation, sans copier le code ou les ressources d'un autre site.

## Contraintes absolues
- Aucune IA dans le moteur narratif.
- Aucun appel a une API d'IA.
- Textes narratifs preecrits et stockes dans une bibliotheque.
- Selection des evenements par regles, conditions, poids et hasard.
- Meme etat de partie et meme chronologie pour tous les participants.
- Ne pas supprimer les fonctions validees.

## Configuration initiale
- 12 tributs par défaut ; quantité configurable de 2 à 48.
- 12 districts fixes (Districts 1 à 12), sélectionnables individuellement pour chaque tribut.
- Plusieurs tributs peuvent venir du même district ; le nombre de tributs reste indépendant, de 2 à 48.
- Arène aléatoire.
- Mortalite normale.
- Progression automatique des événements par défaut, avec pause, reprise et passage manuel.
- Intervalle de lecture réglable de 8 à 60 secondes (15 secondes par défaut).
- Son du canon facultatif : `public/audio/canon/The_Hunger_Games_Canon.mp3`, joué à chaque élimination après activation explicite par l'utilisateur.
- Meteo activee.
- Narration preecrite.
- Sauvegarde des parties prevue.

## Technologies ciblees
- Next.js App Router
- TypeScript
- Supabase Auth
- PostgreSQL via Supabase
- Supabase Realtime

## Architecture actuelle
- app/ : interface Next.js et styles globaux.
- lib/model.ts : modeles, configuration initiale, normalisation des donnees.
- lib/image.ts : compression locale des portraits.
- localStorage : persistence provisoire du createur sur l'appareil actuel.
- .env.example : noms des variables Supabase a renseigner plus tard, sans aucune cle reelle.

## Architecture cible

### Domaine
- Game : partie, parametres, statut et version de l'etat.
- Tribute : identite, district, portrait, statistiques et traits.
- Relationship : liens explicites entre deux tributs.
- Arena : biome, carte, meteo, ressources et dangers.
- EventDefinition : modele d'evenement preecrit, conditions et poids.
- GameEvent : evenement tire et conserve dans l'historique.

### Moteur narratif
Le serveur choisit un evenement dans la bibliotheque selon :
1. La phase de jeu.
2. Les tributs vivants et leur etat.
3. Le biome, la meteo et les dangers actifs.
4. Les conditions de l'evenement.
5. Les poids/probabilites configures.

Le texte affiche est un texte ecrit a l'avance avec des variables controlees (noms, pronoms, lieux). Il n'est jamais genere par un modele de langage.

### Multijoueur
Supabase Auth gere les comptes ou sessions invitees. PostgreSQL conserve les parties et leurs evenements. Supabase Realtime diffuse les changements autorises. L'organisateur est seul autorise a avancer la simulation, sauf regle explicite future.

## Etat et limites
La base 0.2.1 contient une premiere interface et un createur avec sauvegarde locale. Elle n'est pas encore un jeu multijoueur : aucune table Supabase, fonction serveur, authentification ou diffusion Realtime n'est activee.


## Personnalisation de l'apparence

L'interface propose trois ambiances predefinies (Capitole, District 12, Arene florale), une couleur d'accent, un nom et un sous-titre editables, et l'activation/desactivation de l'ecran d'introduction. Les preferences sont conservees localement dans le navigateur. Leur synchronisation pour tous les visiteurs necessitera une configuration serveur controlee par le proprietaire, prevue avec l'etape multijoueur.


## Implémentation du moteur narratif — version 0.3.0

### Modules
- `lib/narrative.ts` : bibliothèque d'événements statiques, tirage pondéré, choix des participants, effets et transitions de phases.
- `lib/model.ts` : modèles persistables de simulation, états des tributs, alliances et entrées d'historique.
- `app/page.tsx` : console de simulation et commandes de progression de l'organisateur.
- `tests/narrative.test.mjs` : tests du démarrage, du nombre de tributs, de la bibliothèque, des transitions, de la fin de partie et de la reproductibilité avec un générateur aléatoire fourni.

### Règles actuelles du moteur
1. Le lancement exige le nombre configuré (2 à 48) de personnages retenus et nommés.
2. Le prologue est un texte fixe qui annonce le nombre réel de participants.
3. Les événements s'enchaînent automatiquement selon l'intervalle choisi ; pause, reprise et passage immédiat restent disponibles.
4. Chaque définition possède une phase, un poids, un effet et un texte préécrit.
5. Les statistiques influencent les tirages des acteurs et des cibles.
6. Le bain de sang comporte trois événements ; une journée et une nuit comportent chacune deux événements.
7. Un ravitaillement survient après la nuit du deuxième jour, puis tous les deux jours.
8. La finale commence lorsqu'il reste trois tributs ou moins et se poursuit jusqu'à ce qu'un seul vainqueur subsiste.
9. Une simulation en cours est sauvegardée sur l'appareil actuel. Les personnages sont verrouillés pendant son déroulement.

### Limites connues
- Le défilement automatique fonctionne dans le navigateur qui exécute la partie ; il ne synchronise pas encore les autres appareils.
- À la version 0.3.0, aucun biome ni effet météorologique n'était encore fourni ; le générateur correspondant est ajouté en version 0.5.0 (étape 4).
- L'état n'est pas partagé entre navigateurs : Supabase et Realtime relèvent de l'étape 5.
- L'équilibrage des probabilités doit être confirmé par des essais de jeu dans le navigateur.
- Aucune génération de texte, aucun modèle de langage et aucune API d'IA ne sont utilisés.

### Relations et ciblage
- Les relations de type alliance définies dans les fiches deviennent des alliances actives dès le lancement.
- Les rivalités augmentent le poids de ciblage entre les deux personnages.
- Les alliances, amitiés et liens familiaux réduisent ce poids sans rendre une trahison impossible.
- Les événements peuvent aussi créer de nouvelles alliances pendant la partie.


## Taille du groupe et lecture automatique — version 0.4.0

- `GameSettings.tributeLimit` est compris entre 2 et 48 (12 par défaut).
- `DISTRICT_COUNT` fixe à 12 le nombre de districts disponibles.
- `Tribute.district` est toujours compris entre 1 et 12, sans unicité requise entre les tributs.
- `Tribute.selectedForGame` distingue les participants actifs des personnages en réserve. Les personnages non retenus restent dans la bibliothèque locale.
- `GameSettings.automaticProgression` active la progression périodique ; `eventIntervalSeconds` règle l'intervalle de 2 à 30 secondes.
- La console permet de mettre en pause, reprendre ou avancer immédiatement d'un événement.
- La simulation demeure stockée localement. Le contrôle unique de l'organisateur et la diffusion Realtime entre joueurs devront être réalisés à l'étape 5.


## Lecture, tempo et effets sonores — version 0.4.1

- `eventIntervalSeconds` : valeur initiale 15, borne minimale 8, borne maximale 60.
- Les sauvegardes locales plus anciennes sont normalisées à 8 secondes minimum pour éviter de conserver un rythme trop rapide.
- L'interface charge le fichier `/audio/canon/The_Hunger_Games_Canon.mp3`.
- Un événement dont `outcome === "elimination"` et qui possède `eliminatedTributeId` déclenche le son une fois.
- Le contrôle « Activer le son du canon » déverrouille d'abord la lecture audio depuis une action utilisateur, pour respecter les restrictions des navigateurs mobiles.
Le fichier public/audio/canon/The_Hunger_Games_Canon.mp3 est déjà présent dans le dépôt. Pour le remplacer, conserve exactement ce nom de fichier et ce chemin.
