# Hunger Games Multiplayer

Site web francophone de simulation multijoueur inspire des mecanismes generiques des simulateurs de Hunger Games.

## Principes du projet
- 12 tributs au depart.
- Personnages personnalisables.
- Arenes aleatoires et meteo activee.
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
