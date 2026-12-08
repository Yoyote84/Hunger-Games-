# Hunger Games Multiplayer

Site web francophone de simulation multijoueur inspire des mecanismes generiques des simulateurs de Hunger Games.

## Principes du projet
- 12 tributs par défaut, configurable de 2 à 48.
- Personnages personnalisables.
- Les 12 districts de Panem restent fixes ; chaque tribut choisit l'un des 12 districts.
- Plusieurs tributs peuvent provenir du même district.
- Personnages non sélectionnés conservés en réserve.
- Arènes aléatoires et météo activée.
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

## Deploiement Vercel
Importer le depot GitHub Yoyote84/Hunger-Games- dans Vercel. Framework preset : Next.js. Le repertoire racine est /. La branche de production est main.

Une fois le depot connecte, chaque push sur main declenche un nouveau deploiement Vercel.

## Etat reel
Consulter PROJECT_STATUS.md, ROADMAP.md et CHANGELOG.md. La version actuelle est une base applicative de travail : le build, le test navigateur, Supabase et le multijoueur doivent encore etre valides ou construits.


## Personnaliser l'apparence

Ouvrir **Configuration → Personnalisation du site** pour choisir une ambiance (Capitole, District 12 ou Arene florale), changer la couleur d'accent, le nom et le sous-titre, ou masquer la video d'ouverture. Pour le moment, ces preferences sont conservees uniquement dans le navigateur utilise. Une configuration centrale pour tous les visiteurs sera ajoutee avec le systeme de comptes et de droits organisateur.


## Étape 3 — Moteur narratif

La console **Simulation** permet de lancer une partie avec 2 à 48 tributs sélectionnés et nommés, chacun affecté à l'un des 12 districts fixes. Plusieurs tributs peuvent partager un district. Les autres fiches restent en réserve. Les événements défilent automatiquement (15 secondes par défaut, réglables de 8 à 60), avec commandes de pause, reprise et passage manuel immédiat. Le son du canon peut être ajouté dans `public/audio/canon/canon.mp3` ; il retentit à chaque élimination après activation dans la console. La bibliothèque contient 25 textes préécrits ; le moteur tire les événements selon leur phase, leur poids et les statistiques des personnages. Les effets possibles comprennent les éliminations, blessures, soins et alliances. Les rivalités, amitiés, liens familiaux et alliances déclarées dans les fiches influencent les cibles possibles. La chronologie et les états de partie sont sauvegardés localement sur l'appareil utilisé.

Pour lancer une partie :
1. Dans **Configuration**, choisir le nombre de tributs (2 à 48). Les 12 districts de Panem restent fixes.
2. Dans **Mes tributs**, choisir les personnages qui participent, compléter leurs noms et affecter chacun à l'un des 12 districts.
3. Ouvrir **Simulation** et lancer les Jeux.
4. La narration avance automatiquement ; utilise **Mettre en pause**, **Reprendre la narration** ou **Passer l'événement maintenant** selon le rythme souhaité.

La synchronisation entre plusieurs appareils n'est pas encore disponible ; elle sera construite à l'étape 5.


## Ajouter le son du canon

Dépose ton fichier MP3 dans `public/audio/canon/` et nomme-le exactement **`canon.mp3`**. Le chemin final doit être `public/audio/canon/canon.mp3`. Dans la page **Simulation**, appuie sur **Activer le son du canon** une fois : le navigateur autorisera alors le son, qui sera joué à chaque élimination. Le fichier audio n'est pas inclus dans le dépôt.
