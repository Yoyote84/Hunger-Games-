# Etat du projet — Hunger Games Multiplayer

Derniere mise a jour : 8 decembre 2026

## 1. Etape actuelle

**Etape actuelle : 3/6 — moteur narratif avec progression automatique et groupes configurables ; validation navigateur restante. Les étapes 1/6 et 2/6 restent en validation.**

Le depot etait vide au debut de cette session. Une base Next.js et une premiere interface francaise ont ete ajoutees directement sur la branche main.

## 2. Etapes terminees

Aucune etape n'est officiellement declaree terminee.

## 3. Travail restant

### Etape 1 — Fondation du site
- [x] Structure Next.js App Router et TypeScript
- [x] Interface francaise responsive
- [x] Navigation separee entre accueil, fondation de l'etape 1, tributs et configuration
- [x] Page Fondation autonome avec architecture technique, reglages initiaux, principes et feuille de route
- [x] Configuration initiale : 12 tributs par défaut, arène aléatoire, mortalité normale et météo activée
- [x] Taille de partie configurable de 2 à 48 tributs
- [x] 12 districts fixes, sélectionnables individuellement sur chaque fiche de tribut
- [x] Plusieurs tributs peuvent être affectés au même district
- [x] Personnages non sélectionnés conservés en réserve, sans suppression
- [x] Executer une installation propre des dependances (GitHub Actions)
- [x] Reussir le build de production Next.js (GitHub Actions)
- [ ] Verifier le site sur mobile et ordinateur apres deploiement
- [x] Relier le projet Vercel au depot GitHub et verifier un deploiement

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

### Etape 3 — Moteur narratif
- [x] Bibliothèque de 25 événements rédigés à l'avance
- [x] Tirage pondéré par phase et aptitudes des tributs
- [x] Phases : bain de sang, journée, nuit, ravitaillement périodique et finale
- [x] Effets de jeu : éliminations, blessures, soins et alliances
- [x] Défilement automatique par défaut, 15 secondes par événement (réglable de 8 à 60 secondes)
- [x] Pause, reprise et passage manuel immédiat d'un événement
- [x] Historique, survivants, vainqueur et état de partie sauvegardés localement
- [x] Sept tests automatisés du moteur
- [ ] Tester le parcours complet dans un vrai navigateur, notamment sur Android
- [ ] Ajuster l'équilibrage des probabilités après des parties de test

### Etapes 4 a 6
- [ ] Etape 4 : generation des arenes, biomes, meteo, ressources et dangers
- [ ] Etape 5 : comptes ou invites, codes de partie, organisateur, spectateurs et Supabase Realtime
- [ ] Etape 6 : sauvegardes serveur, historique, statistiques, securite, tests et deploiement final

## 4. Derniere verification effectuee

- GitHub : depot Yoyote84/Hunger-Games- verifie vide avant initialisation.
- GitHub : la premiere base de fichiers est maintenant presente sur main.
- Dernière CI (run #34, commit da7432b7a4a4f51036a512944dfce07e0d021e62) : installation, TypeScript, 7 tests narratifs sur 7 et build Next.js **réussis**.
- Vercel : statut du déploiement du commit da7432b7a4a4f51036a512944dfce07e0d021e62 : **success**.
- Supabase : non configure.

## 5. Prochaine action concrete

Ouvrir le site déployé sur Android, nommer les douze tributs, lancer une partie et vérifier le déroulement des phases, les éliminations et la chronologie.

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


## Etape 3/6 — Moteur narratif intégré — 8 décembre 2026

### Fonctionnalités présentes
- 25 définitions d'événements dont les textes sont statiques et écrits à l'avance dans `lib/narrative.ts`.
- Tirages pondérés par phase. Les aptitudes des personnages influencent le choix des acteurs et la sélection des cibles.
- Phases enchaînées : bain de sang, journées, nuits, ravitaillements tous les deux jours et finale déclenchée à trois survivants ou moins.
- Résultats gérés par le moteur : élimination, blessure, soin et alliance.
- L'organisateur avance chaque événement avec une action explicite ; aucun déroulement automatique.
- La chronologie, les survivants, les états de blessure, les éliminations, les alliances et le vainqueur sont enregistrés avec l'état local de la partie.
- La liste des personnages est verrouillée pendant une simulation en cours afin de ne pas modifier les participants en cours de partie.

### Vérifications effectuées
- GitHub Actions run #34 : installation des dépendances réussie.
- TypeScript : réussi.
- Tests narratifs : **7 réussis, 0 échec**.
- Build Next.js de production : réussi.
- Vercel : statut du commit de correction da7432b7a4a4f51036a512944dfce07e0d021e62 en **success**.
- Test réel dans un navigateur Android : **non effectué**.
- Supabase et synchronisation multi-appareils : **non configurés**, prévus à l'étape 5.

**Statut de l'étape 3 : implémentation intégrée, validation fonctionnelle sur navigateur restante.**


## Mise à jour — narration automatique et groupes personnalisables — 8 décembre 2026

- Le lancement accepte désormais de 2 à 48 tributs ; 12 reste la valeur initiale.
- Les 12 districts de Panem sont fixes et restent tous sélectionnables sur chaque fiche.
- Le nombre de tributs est indépendant des districts : jusqu'à 48, avec plusieurs tributs possibles dans un même district.
- Chaque personnage peut être inclus dans la prochaine partie ou conservé en réserve. La réduction du groupe ne supprime pas les fiches.
- Les événements avancent automatiquement toutes les 4 secondes par défaut ; le rythme peut être réglé de 2 à 30 secondes.
- Pendant la simulation, l'organisateur peut mettre en pause, reprendre ou passer immédiatement l'événement.
- Les événements restent préécrits et sélectionnés par le moteur aléatoire. Aucune IA ni API d'IA n'est utilisée.
- Limite inchangée : cette lecture automatique tourne dans le navigateur local. La diffusion synchronisée en direct entre plusieurs appareils relève toujours de l'étape 5 (Supabase Realtime).

**Vérifications de cette mise à jour :** commit et CI à confirmer ; test sur navigateur Android non encore effectué.


## Correction des districts — 8 décembre 2026

- Les districts de Panem sont fixes : il y en a toujours 12 dans la configuration du site.
- Chaque tribut choisit librement un district parmi les districts 1 à 12.
- Plusieurs tributs peuvent provenir du même district ; aucune règle de deux tributs par district n'est imposée au simulateur personnalisé.
- Le nombre de tributs reste réglable indépendamment, de 2 à 48.
- Les sauvegardes créées avec l'ancien réglage expérimental de 1 à 24 districts sont normalisées sur les districts 1 à 12. Les fiches de personnages sont conservées.
- Nouvelle vérification ajoutée : 48 tributs peuvent être affectés au même district, et les anciens numéros de district supérieurs à 12 sont ramenés dans la plage valide.


## Mise à jour — lecture plus lente et son du canon — 8 décembre 2026

- Le rythme initial passe de 4 à 15 secondes par événement.
- La plage de vitesse est désormais de 8 à 60 secondes. Les anciennes sauvegardes contenant 2 à 7 secondes sont automatiquement corrigées à 8 secondes minimum.
- Un contrôle permet d'activer/désactiver le son du canon depuis la console de simulation.
- Lorsqu'un nouvel événement élimine un tribut, le fichier `/audio/canon/canon.mp3` est relancé depuis le début.
- Emplacement prévu pour le fichier utilisateur : `public/audio/canon/canon.mp3`.
- Le MP3 n'est pas fourni dans le dépôt : il doit être ajouté par l'utilisateur. Le déclenchement audio devra ensuite être testé sur Android.
- L'activation du son demande une action explicite dans le navigateur pour autoriser la lecture audio ultérieure.
