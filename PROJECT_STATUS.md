# Etat du projet — Hunger Games Multiplayer

Derniere mise a jour : 8 decembre 2026

## 1. Etape actuelle

**Etapes 1/6 et 2/6 : en cours de construction et de validation.**

Le depot etait vide au debut de cette session. Une base Next.js et une premiere interface francaise ont ete ajoutees directement sur la branche main.

## 2. Etapes terminees

Aucune etape n'est officiellement declaree terminee.

## 3. Travail restant

### Etape 1 — Fondation du site
- [x] Structure Next.js App Router et TypeScript
- [x] Interface francaise responsive
- [x] Navigation separee entre accueil, fondation de l'etape 1, tributs et configuration
- [x] Page Fondation autonome avec architecture technique, reglages initiaux, principes et feuille de route
- [x] Configuration initiale : 12 tributs, arene aleatoire, mortalite normale, controle organisateur, meteo activee
- [x] Executer une installation propre des dependances (GitHub Actions)
- [x] Reussir le build de production Next.js (GitHub Actions)
- [ ] Verifier le site sur mobile et ordinateur apres deploiement
- [ ] Relier le projet Vercel au depot GitHub et verifier un deploiement

### Etape 2 — Createur de personnages
- [x] 12 emplacements initiaux de tributs
- [x] Creation, modification, suppression et duplication de fiches
- [x] Portraits avec redimensionnement et compression dans le navigateur
- [x] Age, district, pronoms et description
- [x] Six statistiques de 0 a 10
- [x] Trois traits de caractere maximum
- [x] Relations : alliance, amitie, rivalite et famille
- [x] Recherche et filtre par district
- [x] Import et export JSON avec verification de la structure
- [x] Sauvegarde locale dans le navigateur
- [ ] Verifier le fonctionnement complet dans un vrai navigateur
- [ ] Ajouter des tests automatises pour les regles et les imports
- [ ] Preparer le stockage distant Supabase (sans activer le multijoueur avant l'etape 5)

### Etapes 3 a 6
- [ ] Etape 3 : moteur narratif aleatoire avec textes exclusivement preecrits
- [ ] Etape 4 : generation des arenes, biomes, meteo, ressources et dangers
- [ ] Etape 5 : comptes ou invites, codes de partie, organisateur, spectateurs et Supabase Realtime
- [ ] Etape 6 : sauvegardes serveur, historique, statistiques, securite, tests et deploiement final

## 4. Derniere verification effectuee

- GitHub : depot Yoyote84/Hunger-Games- verifie vide avant initialisation.
- GitHub : la premiere base de fichiers est maintenant presente sur main.
- Installation npm, verification TypeScript et build Next.js : **reussis** dans GitHub Actions (run #2). Test navigateur et deploiement Vercel : pas encore verifies.
- Vercel : statut du deploiement de la derniere version verifie reussi.
- Supabase : non configure.

## 5. Prochaine action concrete

Connecter le depot GitHub au projet Vercel existant, verifier le deploiement et tester le site dans un navigateur mobile.

## Principes non negociables

- Aucune IA dans le moteur narratif.
- Aucune API d'IA.
- Evenements narratifs ecrits a l'avance.
- Tirages aleatoires et regles explicites.
- Interface entierement en francais.
- Ne pas supprimer une fonctionnalite validee.
- Ne pas declarer une etape terminee sans verification reelle.


## Correction de preservation des etapes — 8 decembre 2026

La page Fondation de l'etape 1 est maintenant separee du createur de tributs. La navigation offre Accueil, Fondation, Mes tributs et Configuration. Le createur n'est plus l'unique section de travail. Cette reconstruction restaure les informations de fondation documentees ; elle ne pretend pas restaurer a l'identique une ancienne interface dont les sources ne sont pas presentes dans le depot.


## Identite visuelle et ouverture — 8 decembre 2026

- [x] Ecran d'introduction plein ecran au lancement
- [x] Lecture video automatique muette avec commande d'activation du son
- [x] Commande pour entrer dans le site ou passer l'introduction
- [x] Ecran de repli visuel si le fichier video n'est pas encore present
- [x] Direction visuelle retrofuturiste, inspirée de Panem, des tons d'aube, du Capitole et de l'arene florale
- [x] Conserver la video dans `public/media/Intro_HungerGames.mp4`
- [ ] Verifier la lecture video et le son sur Android apres mise en ligne

**Important :** le fichier `public/media/Intro_HungerGames.mp4` est present dans le depot (1 532 090 octets). La lecture effective sur Android reste a tester apres deploiement.


## Verification de la version avec introduction — 8 decembre 2026

- GitHub Actions : installation, verification TypeScript et build Next.js reussis.
- Vercel : dernier statut de commit reussi.
- L'ecran d'introduction est pret a lire `/media/Intro_HungerGames.mp4`.
- Le fichier `Intro_HungerGames.mp4` est present dans `public/media` sur la branche `main`.
- Le doublon `hunger-games-intro.mp4` a ete supprime du depot.
- Prochaine action concrete : verifier la lecture, le son et le bouton d'entree sur Android apres le deploiement Vercel.


## Personnalisation de l'apparence — 8 decembre 2026

- [x] Choix de trois ambiances : Capitole, District 12 et Arene florale
- [x] Choix d'une couleur d'accent
- [x] Modification du nom et du sous-titre visibles du site
- [x] Activation ou desactivation de l'ecran video de lancement
- [x] Preferences sauvegardees dans le navigateur local
- [ ] Centraliser ces preferences pour tous les visiteurs avec une configuration serveur et les droits organisateur lors de l'etape multijoueur

Ces reglages ne changent pour l'instant que le navigateur de l'appareil utilise. Ils ne sont pas encore synchronises entre visiteurs.


## Renommage definitif du media — 8 decembre 2026

- [x] Fichier conserve : `public/media/Intro_HungerGames.mp4` (1 532 090 octets)
- [x] Ancien doublon `public/media/hunger-games-intro.mp4` supprime du depot.
- [x] Composant d'ouverture configure sur le nom exact `/media/Intro_HungerGames.mp4`.
- [ ] Lecture video/audio et entree du site a tester dans le navigateur Android.
