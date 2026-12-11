# Etat du projet — Hunger Games Multiplayer

Dernière mise à jour : 11 décembre 2026

Version applicative proposée : 0.8.0 (PR #17, en attente de validation CI et déploiement). Étape actuelle : **6/6 — Finalisation en cours**. Le socle multijoueur est déployé et le projet Supabase est actif. La migration de finalisation `step6_finalization_full_tribute_history_security` a été appliquée : archive serveur des simulations terminées, conservation complète des fiches joueurs, validation des données, droits RLS resserrés et indexation des clés étrangères. L'historique est intégré à l'interface du salon dans le commit applicatif `4ed648a`. Les validations navigateur et multi-appareils restent obligatoires ; aucune étape n'est encore officiellement déclarée terminée.

## 1. Etape actuelle

**Étape actuelle : 6/6 — Finalisation.** Les étapes 1 à 5 sont implémentées à différents degrés, mais les validations réelles sur navigateur et à deux appareils restent à effectuer. L'étape 5 ne sera pas déclarée terminée avant ce test.

La branche de travail est `main` du dépôt `Yoyote84/Hunger-Games-`. Dernier commit vérifié : `69774ac55293ce2764790b7c4fc5f3952b3a3729`. GitHub Actions de la PR et post-fusion : TypeScript, contrôles d'interface, tests narratifs, Solo, districts, rosters, multijoueur, finalisation/SQL, build Next.js et contrôle des assets Cloudflare réussis. Cloudflare Pages confirme la publication en production de ce commit. Les tests visuels et fonctionnels sur appareils réels restent à effectuer.

## 2. Étapes validées

**Aucune étape n'est officiellement déclarée terminée.** Les étapes 1 à 3 disposent de fonctionnalités intégrées, mais la validation complète dans un navigateur mobile et ordinateur n'est pas encore enregistrée. L'étape 4 reste en cours jusqu'à la réussite des tests et à une partie réelle de contrôle.

## 3. État fonctionnel et travail restant

### Étape 1 — Fondation du site
- [x] Structure Next.js App Router et TypeScript
- [x] Interface française et navigation séparant accueil, fondation, tributs, simulation et configuration
- [x] Page Fondation autonome, configuration initiale et feuille de route
- [x] Configuration initiale : 12 tributs par défaut, arène aléatoire, mortalité normale et météo activée
- [x] Taille de partie configurable de 2 à 48 tributs
- [x] 12 districts fixes ; chaque tribut choisit librement un district et plusieurs tributs peuvent partager un district
- [x] Personnages non sélectionnés conservés en réserve
- [x] CI avec vérification TypeScript et build de production
- [x] Site publié sur Cloudflare Pages ; aucune autre plateforme n'est utilisée pour les déploiements du dépôt.
- [ ] Validation du parcours réel sur mobile et ordinateur

### Étape 2 — Créateur de personnages
- [x] Création, modification, suppression et duplication de fiches
- [x] Portraits compressés dans le navigateur, âge, district, pronoms et description
- [x] Six statistiques, trois traits maximum et relations
- [x] Recherche, filtre et import/export JSON
- [x] Sauvegarde locale
- [ ] Validation navigateur complète et tests dédiés des imports/règles

### Étape 3 — Moteur narratif
- [x] Bibliothèque de 69 définitions d'événements et prologue préécrits, sélection pondérée par phase et état des tributs
- [x] Graine et curseur pseudo-aléatoires sauvegardés pour reprendre/reproduire une édition
- [x] Besoins persistants : faim, soif, fatigue, santé, moral et exposition
- [x] Blessures localisées, gravité, douleur, pénalités sur les aptitudes et récupération
- [x] Traits appliqués aux statistiques et relations utilisées dans les choix d'événements/cibles
- [x] Inventaire individuel structuré (quantité, poids, provenance), capacité de portage individualisée et surcharge sans suppression d'objets
- [x] Cadeaux sponsors reçus dans l'inventaire sans utilisation automatique ; bonus seulement si équipement actif
- [x] Événements personnalisés importables/exportables en JSON avec conditions validées
- [x] Commandes moteur du mentor pour utiliser/équiper volontairement un objet, avec contrôle du district
- [x] Archives locales de simulations terminées, snapshot complet et chronique par jour
- [x] Progression automatique (15 secondes par défaut, réglable de 8 à 60), pause, reprise et avance manuelle
- [x] Historique, survivants, vainqueur et état local sauvegardés
- [x] Son du canon configuré avec le fichier présent dans le dépôt
- [ ] Intégration de l'inventaire et des actions d'utilisation dans l'interface de jeu existante (à faire sans modifier le PC Panem)
- [ ] Validation d'une partie complète dans un navigateur et équilibrage après essais

### Étape 4 — Générateur d'arènes
- [x] Catalogue de 12 biomes avec noms d'arène, descriptions et climats distincts
- [x] Tirage aléatoire pondéré du biome et de son nom à chaque nouvelle partie
- [x] Ressources et dangers propres au biome, avec rareté/abondance et sévérité tirées au sort
- [x] Météo initiale adaptée au biome, températures et évolution au changement de jour
- [x] Événements environnementaux préécrits filtrés par biome, météo et dangers
- [x] Découverte de ressources et inventaire individuel des tributs
- [x] Présentation de l'arène, de la météo, des ressources, des dangers et des inventaires dans la console
- [x] Migration des anciennes sauvegardes sans arène ni inventaire, sans supprimer leur historique
- [x] Vérifier CI : TypeScript, 17 tests automatisés sur 17 et build de production (run GitHub Actions #46)
- [ ] Tester plusieurs parties réelles sur mobile et ordinateur, et équilibrer la fréquence des événements de biome/météo

### Étape 5 — Multijoueur (étape actuelle)
- [x] Accès invités anonymes via Supabase Auth ; aucune clé privée dans le navigateur.
- [x] Création de salon avec code à six caractères et accès par code.
- [x] Rôles organisateur, joueur/mentor et spectateur.
- [x] Salon partagé avec liste des participants et présence des rôles.
- [x] Chaque joueur ouvre le créateur de personnages complet : nom, âge, district, pronoms, portrait, description, six statistiques, traits et relations.
- [x] Le joueur ne peut modifier que sa propre fiche ; son inscription complète est envoyée au serveur avant le lancement.
- [x] L'organisateur reçoit la fiche dans le roster commun ; les modifications d'un même joueur remplacent la fiche existante sans doublon.
- [x] Les premiers personnages remplissent automatiquement les emplacements vides des 12 tributs par défaut.
- [x] Lorsque le roster est plein, un nouveau personnage joueur augmente automatiquement la limite de participants jusqu'à 48 au lieu d'être caché en réserve.
- [x] Publication de l'état complet par l'organisateur et réception en direct via Supabase Realtime.
- [x] Contrôle de la progression réservé à l'organisateur ; joueurs et spectateurs consultent la même simulation.
- [x] Choix de district mentor enregistré sur le serveur et verrouillé pour le membre dans la partie.
- [x] Demandes de parachutage et de transfert des mentors transmises en temps réel à l'organisateur ; le moteur existant valide fonds, prix, district et survivants avant application.
- [x] Migration SQL avec tables, fonctions RPC, RLS et publication Realtime ; guide de configuration ajouté dans supabase/README.md.
- [x] Projet Supabase existant identifié et actif (région eu-west-2).
- [x] Migration `hunger_games_multiplayer` appliquée ; trois tables créées avec RLS activée.
- [x] Trois tables ajoutées à la publication `supabase_realtime`.
- [x] Huit fonctions RPC installées avec droits `authenticated` uniquement ; helper RLS déplacé dans le schéma privé.
- [x] Anonymous Sign-Ins confirmé activé par l'utilisateur.
- [x] `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` configurées dans les variables de build de production Cloudflare Pages.
- [ ] Vérifier une création de salon, deux connexions, l'inscription d'un tribut, la progression partagée et un parachutage réel sur deux appareils.
- [ ] Afficher aux mentors le statut final de leur demande sponsor et renforcer les contrôles serveur à l'étape 6.
- [ ] Tester les cas de déconnexion/reconnexion, départ d'un joueur et fermeture de l'organisateur.

### Étape 6 — Finalisation (en cours)
- [x] Sauvegarde de l'état courant du salon dans `hg_rooms.state` ; restauration de la salle et de la simulation au retour de l'organisateur avec le même accès invité.
- [x] Archive serveur à la première transition d'une simulation vers `finished` ; snapshot complet, vainqueur, jour, événements, nombre de tributs et date.
- [x] Historique réservé aux membres du salon, filtré par RLS et publié dans Supabase Realtime.
- [x] Enregistrement serveur complet des fiches joueurs : portrait, pronoms, description, six statistiques, traits et relations, avec limites vérifiées.
- [x] Droits SQL : lecture directe limitée aux membres authentifiés via RLS ; aucune écriture directe sur les tables applicatives ; fonctions RPC refusées à `anon` et chemin SQL explicitement fixé.
- [x] Index ajoutés pour les clés étrangères signalées par l'audit.
- [ ] Éliminer ou documenter les avertissements Supabase restants : les accès invités sont intentionnels ; la protection des mots de passe compromis est sans effet tant que l'authentification reste anonyme ; les RPC `SECURITY DEFINER` sont nécessaires au modèle d'écriture mais restent à réauditer.
- [ ] Export/sauvegarde externe périodique de la base complète ; la table d'historique ne remplace pas une sauvegarde de la base Supabase.
- [ ] Tests navigateur complets sur Android/ordinateur et essai réel à deux appareils.
- [ ] Validation finale de l'historique, du rétablissement après déconnexion, du son du canon et des vidéos d'introduction.

## 4. Dernière vérification effectuée

- PR #17 : `refonte/moteur-expiation-deterministe`, dernière révision en cours de validation CI.
- Fichiers modifiés : `.github/workflows/ci.yml`, `components/HungerGamesApp.tsx` (raccordements de données uniquement), six modules moteur et modèles, documentation/package et tests.
- La liste GitHub des fichiers modifiés confirme qu'aucun fichier `PC/`, `app/pc/`, `components/panem/` ou `app/interfaces/` n'est touché.
- Les premiers contrôles TypeScript ont révélé des erreurs ; elles ont été corrigées dans les commits suivants. La validation finale de la dernière révision reste attendue.


- Dépôt examiné avant modification ; branche main, puis mise à jour du créateur de personnage multijoueur.
- Commit e143c6745e5caa39a94562d42320f3217adc38eb : GitHub Actions #83 avec TypeScript, 32/32 tests narratifs et build Next.js réussis ; première publication prête.
- Commit 9b9f91ad2057dec9d15381938ba26fe79356aa4b : ajout du test de conservation des données du personnage ; GitHub Actions #84 réussie.
- Commit 3e539f6c6e8b5cbcf401455a9a182bde0e46c122 : GitHub Actions #85 avec TypeScript, 36/36 tests narratifs et build Next.js réussis ; première publication prête.
- Le joueur accède au créateur complet et enregistre son tribut via submit_hg_tribute ; le panneau multijoueur remonte sa fiche au propriétaire du salon.
- L'organisateur synchronise les mises à jour du même tribut par identifiant, sans ajout en double.
- Les emplacements vides des 12 tributs initiaux sont remplacés automatiquement ; en l'absence de place vide, la limite monte jusqu'à 48 pour inclure le nouvel inscrit.
- L'extraction automatisée de la page publique a renvoyé login_required ; aucun test navigateur à deux appareils n'est revendiqué.
- 9 décembre 2026 : projet Supabase `jdmfsognudrxdfwekfbr` ACTIVE_HEALTHY ; migration `hunger_games_multiplayer` appliquée et vérifiée ; 3 tables RLS actives, 3 tables dans Realtime, 8 RPC avec ACL authentifié, helper privé.
- Anonymous Sign-Ins : activé, confirmé par l'utilisateur le 9 décembre 2026.
- L'ancien hébergement disposait des deux variables publiques ; aucune clé `service_role` n'a été utilisée.
- Aucun test multi-appareils n'est revendiqué.

## 5. Prochaine action concrète

Terminer la CI de la PR #17, fusionner uniquement si tous les tests sont verts, vérifier la publication de la branche main sur Cloudflare Pages, puis effectuer les essais navigateur sur mobile/ordinateur. Vérifier aussi l'intégration visuelle de l'inventaire et des commandes du mentor dans les interfaces de jeu sans altérer l'ordinateur Panem.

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
- [x] Conserver la video dans `public/media/Intro/Intro_HungerGames.mp4`
- [ ] Verifier la lecture video et le son sur Android apres mise en ligne

**Important :** le fichier `public/media/Intro/Intro_HungerGames.mp4` est present dans le depot (1 532 090 octets). La lecture effective sur Android reste a tester apres deploiement.


## Verification de la version avec introduction — 8 decembre 2026

- GitHub Actions : installation, verification TypeScript et build Next.js reussis.
- Ancien statut de publication : réussi.
- L'ecran d'introduction est pret a lire `/media/Intro_HungerGames.mp4`.
- Le fichier `Intro_HungerGames.mp4` est present dans `public/media` sur la branche `main`.
- Le doublon `hunger-games-intro.mp4` a ete supprime du depot.
- Prochaine action concrète : vérifier la lecture, le son et le bouton d'entrée sur Android après la publication Cloudflare Pages.


## Personnalisation de l'apparence — 8 decembre 2026

- [x] Choix de trois ambiances : Capitole, District 12 et Arene florale
- [x] Choix d'une couleur d'accent
- [x] Modification du nom et du sous-titre visibles du site
- [x] Activation ou desactivation de l'ecran video de lancement
- [x] Preferences sauvegardees dans le navigateur local
- [ ] Centraliser ces preferences pour tous les visiteurs avec une configuration serveur et les droits organisateur lors de l'etape multijoueur

Ces reglages ne changent pour l'instant que le navigateur de l'appareil utilise. Ils ne sont pas encore synchronises entre visiteurs.


## Renommage definitif du media — 8 decembre 2026

- [x] Fichier conserve : `public/media/Intro/Intro_HungerGames.mp4` (1 532 090 octets)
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
- Publication initiale du commit de correction `da7432b7a4a4f51036a512944dfce07e0d021e62` : **success**.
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


## Tirage aléatoire des introductions vidéo — 8 décembre 2026

- [x] Les sept MP4 de `public/media/Intro` sont inclus dans le tirage : `Intro_HungerGames.mp4` et `Panem.mp4` à `Panem6.mp4`.
- [x] Une sélection aléatoire est faite dans le navigateur à chaque chargement du site ; chaque appareil effectue son propre tirage.
- [x] Le lecteur vidéo charge le fichier sélectionné, conserve les commandes de son et de passage, et retente `Intro_HungerGames.mp4` si une autre archive ne peut pas être lue.
- [ ] Vérifier la lecture des sept fichiers sur Android et ordinateur après déploiement.
- La sélection est indépendante par appareil : deux joueurs peuvent recevoir la même vidéo. L'attribution coordonnée et éventuellement sans doublon nécessite l'étape 5 (multijoueur).


## Mécénat et cadeaux sponsors — 8 décembre 2026

- [x] Nouvel espace « Sponsors » accessible dans la navigation.
- [x] Portefeuille fictif de 15 000 crédits par profil de sponsor et par navigateur ; le nom et le solde sont conservés localement.
- [x] Un joueur choisit un tribut vivant et verse une partie de ses crédits à son fonds personnel.
- [x] Les dons, fonds disponibles, mentors et livraisons sont conservés dans l'état de la simulation.
- [x] Les douze districts disposent chacun d'un mentor modifiable ; le District 12 utilise Haymitch Abernathy par défaut.
- [x] Catalogue initial de 26 cadeaux et provisions documentés ou inspirés des catégories de dons de plusieurs éditions.
- [x] Le prix augmente de 28 % par jour composé.
- [x] Le mentor choisit le tribut, le cadeau et le moment de livraison ; le fonds est débité au prix du jour.
- [x] La livraison ajoute un événement à la chronologie, un article à l'inventaire du tribut et un son synthétique de cloche de parachute.
- [x] Les médicaments peuvent soigner un tribut blessé ; les outils, armes et provisions ajoutent des bonus aux aptitudes du moteur.
- [ ] Vérifier les interactions et les sons dans le navigateur mobile et ordinateur.
- [ ] Étape 5 : remplacer les portefeuilles locaux par des comptes sponsor individuels, synchroniser les dons et faire appliquer les rôles de mentor via Supabase Realtime.

**Limite actuelle :** ce système fonctionne dans la sauvegarde locale de l'appareil. Il ne permet pas encore à plusieurs joueurs connectés depuis des appareils différents de partager leurs dons ou de piloter ensemble les mentors. Aucun paiement réel n'est effectué.


## Correction du mécénat — envoi direct depuis la carte — 8 décembre 2026

- [x] Suppression du portefeuille personnel, des crédits à verser et des dons à administrer.
- [x] Suppression de la sélection manuelle d'un district, du mentor et d'une cagnotte.
- [x] Retrait de l'onglet Sponsors séparé : les commandes sont intégrées à la simulation.
- [x] Le joueur choisit un cadeau dans le catalogue puis touche directement le tribut vivant sur la carte interactive ; le parachute part immédiatement.
- [x] Le prix augmente automatiquement de 28 % par jour et reste une valeur du système de parrainage, sans débit dans le portefeuille du joueur.
- [x] Le mentor du district est attribué automatiquement dans la narration ; Haymitch Abernathy est associé au District 12.
- [x] Les livraisons déjà réalisées sont conservées lors de la migration des anciennes sauvegardes ; les anciens fonds et dons ne sont plus utilisés.
- [ ] Vérification visuelle et tactile dans le navigateur mobile et ordinateur.
- [ ] Synchronisation des choix et livraisons entre joueurs via Supabase Realtime à l'étape 5.

## Mise à jour des fonds des mentors — 8 décembre 2026

- [x] Réserve de 2 000 crédits visible dès le début de la simulation locale.
- [x] Chaque envoi débite réellement la réserve et actualise les totaux reçus/dépensés.
- [x] Le sélecteur n'affiche que les cadeaux dont le prix du jour est couvert par le solde.
- [x] Le moteur revérifie le montant au moment du largage afin qu'un cadeau non finançable ne puisse pas partir.
- [x] Un soutien sponsor automatique est versé une seule fois à chaque nouveau jour ; son montant dépend du charisme moyen des tributs vivants et de leurs éliminations.
- [x] Les sauvegardes existantes conservent les livraisons historiques ; les parties sans nouveau solde reçoivent le capital initial de 2 000 crédits.
- [ ] Validation visuelle et tactile sur Android et ordinateur.
- [ ] Étape 5 : attribuer un fonds à chaque compte de mentor et synchroniser les soldes, dépenses et parachutes avec Supabase Realtime.

**Équilibrage :** les 2 000 crédits initiaux et le calcul du soutien quotidien sont des règles propres au simulateur, pas des montants officiels indiqués par les romans ou les films. Ils devront être ajustés après plusieurs parties.

## Mentors attachés à un district — version 0.6.3 — 8 décembre 2026

- [x] Au premier accès au panneau de parachutage, le joueur choisit un district parmi ceux présents dans la partie.
- [x] Le choix est verrouillé pour toute la simulation et conservé sur l'appareil par identifiant de partie.
- [x] Chaque district représenté possède une réserve propre ; les fonds et dépenses ne sont plus partagés entre tous les districts.
- [x] Le catalogue n'affiche que les cadeaux finançables par la réserve du district choisi.
- [x] Tant qu'au moins un tribut du district choisi est vivant, la carte de sponsor ne présente que les tributs de ce district.
- [x] L'accès aux autres districts est débloqué seulement après l'élimination de tous les tributs du district du mentor.
- [x] Après cette élimination, le mentor peut envoyer directement un cadeau à un autre survivant avec son solde restant.
- [x] Il peut également transférer une somme vers la réserve d'un autre district encore représenté dans la partie.
- [x] Les transferts entrants/sortants et les montants sont conservés dans l'historique de la simulation.
- [x] Les anciennes réserves uniques sont conservées jusqu'au choix du district, y compris après un rechargement de la sauvegarde.
- [x] Tests de règles ajoutés : 31/31 réussis ; TypeScript et build Next.js réussis sur GitHub Actions #63.
- [ ] Essai réel du choix verrouillé, des livraisons par district et du transfert sur Android/ordinateur.
- [ ] Étape 5 : attacher le district et les fonds à l'identité de chaque mentor côté serveur et synchroniser toutes les opérations en temps réel.

**Limite actuelle :** la sélection du district est mémorisée dans le navigateur, et les réserves sont conservées dans la sauvegarde locale de simulation. Plusieurs appareils ne partagent pas encore la même partie ; le verrouillage d'identité et la circulation réelle des crédits entre mentors ne seront effectifs qu'avec les comptes/invitations et Supabase Realtime de l'étape 5.

## Vérification finale des transferts entre mentors — 8 décembre 2026

- [x] Un mentor dont tous les tributs sont éliminés peut transférer ses crédits à tout autre mentor représenté dans la partie.
- [x] Le mentor destinataire peut recevoir le transfert même si son propre district a déjà été éliminé ; il pourra employer cette réserve pour aider d'autres survivants.
- [x] GitHub Actions #65 sur le commit c58f6a6464e859e43ba3f5bf865f53db2ef10b02 : TypeScript réussi, 32/32 tests réussis, build Next.js réussi.
- [x] Publication initiale : statut success sur ce même commit.
- [ ] Essai tactile réel sur Android et ordinateur ; le statut des tests navigateur reste en attente.


## Correction du roster en ligne — 9 décembre 2026

Le défaut venait de la création de salon : l'application transmettait à Supabase tout le jeu local de l'organisateur, y compris d'anciens personnages. Une nouvelle salle démarre maintenant avec une liste vide, deux tributs minimum, puis uniquement les fiches explicitement créées pour cette partie. Le nombre d'emplacements augmente avec les inscriptions. La sauvegarde hors ligne reste dans sa propre clé locale ; l'état de chaque salle utilise une clé distincte. Le salon affiche séparément les membres enregistrés dans la salle et les tributs inscrits. Le nombre de membres n'est pas une mesure de présence réseau instantanée.

Deux tests ont été ajoutés : isolation d'une sauvegarde locale de 13 personnages, puis lancement d'une simulation à exactement deux tributs en ligne. L'exécution CI et le déploiement restent à confirmer.

**Attention aux salons déjà créés :** leur état enregistré n'est pas modifié automatiquement, afin de ne pas effacer une partie ou son historique. Pour bénéficier de cette correction, il faudra créer une nouvelle salle après le déploiement.


### Vérification du correctif — 9 décembre 2026

- Commit applicatif : 4efb27bce3f26ff478e5b316d501d2003fbad105.
- GitHub Actions #88 : TypeScript réussi, 38 tests réussis, build Next.js réussi.
- Première publication : statut READY sur ce même commit.
- Test réel à deux appareils : non encore effectué.
- Pour cette correction, créer un nouveau salon. Les salons antérieurs conservent leur état stocké afin de préserver les parties et leur historique.


### Sortie de salon de l'organisateur — 9 décembre 2026

Un organisateur peut maintenant mettre le salon de côté sur son appareil sans supprimer la salle, son code, les membres enregistrés ni son historique. Son adhésion serveur est conservée afin qu'il puisse revenir avec le même code et retrouver son rôle d'organisateur. Après cette action, le formulaire de création d'une nouvelle salle est accessible. Cette sortie locale et la création d'un nouveau salon doivent encore passer les vérifications CI et un test réel.


## Séparation des modes solo et multijoueur — 9 décembre 2026

Deux parcours explicites sont ajoutés : **Partie solo** et **Multijoueur**. Le mode solo conserve ses fiches et sa sauvegarde locale sous la clé historique. Le mode multijoueur n'écrit plus dans cette sauvegarde ; il utilise une clé distincte par salon et ne permet pas de consulter les personnages solo lorsqu'aucun salon n'est rejoint. Un nouveau salon part des réglages par défaut, de deux places minimum et d'un roster vide.

Le passage du multijoueur au solo restaure immédiatement la sauvegarde solo et détache cet appareil du salon sans supprimer le membre, le code, la salle ou son historique. Le joueur pourra revenir dans le salon en entrant de nouveau son code. Les parcours existants de création, inscription et simulation sont conservés.

Tests ajoutés pour les clés de stockage séparées et l'absence d'héritage des personnages/réglages. TypeScript, tests, build et essai réel multi-appareils à vérifier.


### Vérification des modes solo / multijoueur — 9 décembre 2026

- Commit applicatif : a59c1af4be6e70c16d927c5c90fe143f7f28258c.
- GitHub Actions #95 : TypeScript réussi, **40/40 tests réussis**, build Next.js réussi.
- Première publication : statut READY pour ce commit.
- Vérification navigateur Android et parcours réel à deux appareils : à effectuer ; aucune validation physique n'est revendiquée.


## Étape 6/6 — première livraison technique — 9 décembre 2026

- Migration Supabase `20261209010838_step6_finalization_full_tribute_history_security` appliquée et visible dans l'historique des migrations.
- Test transactionnel de l'archive : passage de test à terminé, calcul du vainqueur et des compteurs, puis absence de doublon après mise à jour supplémentaire. Les données de test ont été annulées dans la même transaction.
- Vérification SQL : les quatre tables `hg_rooms`, `hg_room_members`, `hg_sponsor_requests` et `hg_room_history` ont RLS activée ; le rôle `anon` ne peut pas lire ces tables ; le rôle `authenticated` conserve uniquement la lecture directe.
- Les huit fonctions RPC conservent leur exécution pour `authenticated`, refusent `anon` et fixent explicitement leur `search_path`. Elles restent des fonctions privilégiées et leurs contrôles internes doivent être maintenus.
- Le test d'archive n'a pas créé de fausse partie persistante. L'état existant des salons et des membres a été conservé.
- L'organisation Supabase reliée est sur l'offre Free ; aucune sauvegarde automatique quotidienne n'est revendiquée. Un export hors site reste à configurer.
- GitHub Actions #98 est en cours pour le commit `4ed648a` ; TypeScript, tests narratifs, tests de contrats SQL et build de production attendent le résultat CI.
- Aucun test multi-appareils ni test navigateur réel n'est revendiqué.


## Renforcement complémentaire des RPC — 9 décembre 2026

- Migration `20261209012307_move_privileged_hg_rpc_implementations_private` appliquée.
- Les huit implémentations `SECURITY DEFINER` ont été déplacées dans le schéma non exposé `private`.
- Les huit signatures publiques utilisées par le client sont désormais des relais `SECURITY INVOKER`, accessibles seulement au rôle `authenticated`.
- Contrôle SQL : aucune des huit fonctions publiques n'est `SECURITY DEFINER` ; les fonctions internes restent en `private`, avec `search_path` fixé et exécution réservée à `authenticated`.
- Test transactionnel du relais de création et d'inscription : portrait, pronoms, description, statistiques, traits et relations conservés ; la transaction a été annulée après vérification.
- Le contrôle Supabase ne remonte plus d'avertissement de fonction `SECURITY DEFINER` exécutable dans `public`. Restent l'avertissement relatif aux sessions anonymes (choix du projet) et la protection des mots de passe compromis (non pertinente tant que seul l'accès invité anonyme est utilisé).


## Bilan de vérification le plus récent — 9 décembre 2026

- Branche `main` : commit `d3e6277` ; dernier commit applicatif avec statistiques et palmarès : `51df6e6`.
- GitHub Actions #101 : succès — TypeScript, tests narratifs, tests de contrats SQL et build Next.js.
- GitHub Actions #102 : succès — mêmes contrôles sur le commit qui versionne les deux migrations de l'étape 6.
- Supabase : migrations `hunger_games_multiplayer`, `step6_finalization_full_tribute_history_security` et `move_privileged_hg_rpc_implementations_private` présentes.
- Audit Supabase : aucune fonction `SECURITY DEFINER` exécutable dans `public`. Restent deux avertissements : politiques adaptées aux sessions anonymes activées volontairement, et protection des mots de passe compromis désactivée tant que le projet ne propose pas de connexion par mot de passe.
- Vérification ACL : RLS activée sur les quatre tables multijoueurs ; `anon SELECT = false` ; seules les lectures des membres authentifiés sont autorisées directement.
- Vérification transactionnelle : archive de simulation unique testée, statistiques et vainqueur calculés ; création du salon et enregistrement des champs du personnage testés via les RPC relais ; les deux transactions ont été annulées après contrôle.
- Dernière publication initiale alors connue : commit `4ed648a`. La version publiée contenait l'archive et la liste d'historique ; le palmarès ajouté dans `51df6e6` attendait encore sa publication.
- Le déploiement manuel du commit `51df6e6` avait été refusé par la limite de fréquence de la plateforme d'hébergement initiale. Le code était dans GitHub et la CI était verte, mais sa publication n'était pas confirmée à cette date.
- La page de production a répondu HTTP 200 et affiche les choix Partie solo / Multijoueur. La création effective d'un salon, l'archive d'une vraie partie et le parcours à deux appareils restent à tester.

### Travail restant pour clore l'étape 6

1. Publier la version avec palmarès après validation du build et des tests sur la cible d'hébergement retenue.
2. Configurer un export complet régulier hors site ; l'archive des simulations ne remplace pas le backup de la base.
3. Effectuer un parcours réel mobile/ordinateur et deux appareils, puis vérifier une vraie partie terminée et son archive.
4. Valider le rétablissement après déconnexion, les sponsors, le canon et les vidéos d'introduction.


## Identité visuelle — arrière-plan de l'introduction — 9 décembre 2026

- L'image personnelle `public/media/Images fond.jpg` est conservée à son emplacement et utilisée comme arrière-plan plein écran de l'écran d'introduction.
- Un voile sombre en dégradé est superposé pour préserver la lisibilité du titre, des commandes et des informations sur la vidéo.
- La vidéo d'introduction, les commandes d'entrée/passage, le son et les choix d'ambiance restent inchangés.
- Modification CSS isolée dans `app/globals.css` ; aucun changement du moteur narratif, des personnages, des sauvegardes ou du multijoueur.
- Travail réalisé sur `design/intro-background-jpg` à partir de la branche `main` au commit `cc0d1e790cc10855509b39c5a8ef06b26ea10925`.
- Vérifications de compilation et tests de CI à effectuer avant intégration ; l'affichage réel sur Android reste à contrôler après publication.


## Correction du fond d'introduction selon le thème — 9 décembre 2026

- Diagnostic : les règles CSS propres aux thèmes Capitole, District 12 et Arène remplaçaient la propriété `background` générale de `.intro-screen`, masquant l'image personnelle.
- Correction : les trois variantes réutilisent maintenant `/media/Images%20fond.jpg` avec leur teinte respective et un dégradé translucide.
- L'image source reste `public/media/Images fond.jpg` ; aucun déplacement ni renommage du fichier.
- Le code HTML/React de la vidéo et des commandes d'introduction n'est pas modifié.
- Test visuel navigateur et publication restent à confirmer à cette étape historique.


## Alternative d'hébergement — 9 décembre 2026

- L'hébergement initial était encore relié à GitHub, mais sa limite de déploiement avait bloqué la publication du correctif CSS.
- Préparation d'une alternative sur Cloudflare Pages en export statique Next.js dans la branche `hosting/cloudflare-pages-static-export`.
- Le projet utilise une page client et Supabase directement depuis le navigateur ; aucun dossier `app/api` ni route API Next.js n'a été trouvé lors de l'inspection.
- Configuration `output: export` ajoutée sur la branche de test ; aucune modification du moteur, des données ou des migrations Supabase.
- Le forfait Cloudflare Pages Free annonce des requêtes et une bande passante statiques gratuites et illimitées, mais limite les builds à 500/mois (un simultané), 20 000 fichiers/site et 25 MiB par fichier.
- À cette étape historique, le site de production précédent demeurait en place dans l'attente de la réussite du build statique et d'un test réel multijoueur à deux appareils.


## 2026-12-09 — Correction de l'hébergement Cloudflare (en cours)

- Le compte Cloudflare contient le Worker `hunger-games` relié au dépôt GitHub ; aucun projet Pages n'était créé.
- Cause de l'échec 10143 : l'autoconfiguration Next.js/OpenNext demandait le service `hunger-games-multiplayer`, absent du compte, alors que le Worker réel s'appelle `hunger-games`.
- Correction préparée sur la branche dédiée : `wrangler.jsonc` déclare le Worker `hunger-games` et sert uniquement `./out` avec Workers Static Assets, sans script serveur ni binding autoréférent.
- Le build statique Next.js `output: export` est conservé ; le multijoueur continue d'appeler Supabase côté navigateur.
- La CI vérifie désormais la présence des médias, le plafond de 20 000 fichiers, la taille maximale de 25 MiB par asset et la configuration Wrangler en dry-run.
- Variables publiques Supabase retrouvées via le projet existant ; elles doivent être injectées uniquement au moment du build Cloudflare. Aucune clé `service_role` ne doit être publiée.
- Limites gratuites vérifiées : assets statiques Cloudflare gratuits/illimités en requêtes et bande passante ; Workers Builds 3 000 minutes/mois ; Supabase Free reste limité (notamment 200 connexions Realtime simultanées et 2 millions de messages/mois).
- État : la publication statique est validée ; le test réel à deux appareils, la reconnexion, les sponsors et l'archive de fin de partie restent à vérifier. L'étape 6/6 reste ouverte.


## 2026-12-09 — Cible de publication confirmée : Cloudflare Pages

- Le projet Cloudflare Pages `hunger-games-multiplayer` a été créé via l'API Cloudflare et relié au dépôt GitHub `Yoyote84/Hunger-Games-`.
- Branche de production provisoire : `hosting/cloudflare-pages-static-export`; build `npm run build`; sortie `out`; dossier racine `/`.
- Variables publiques Supabase de production configurées dans les variables du projet Pages. Aucune clé `service_role` n'a été fournie.
- Les previews Pages sont désactivées pour ne pas consommer les 500 builds mensuels avec des branches de test.
- Le Worker `hunger-games` initial est préservé mais écarté du déploiement du site ; sa branche de build est remise sur `main`, previews désactivées. Son ancien jeton Workers Builds est périmé et n'est pas utilisé par Pages.
- CI ajustée pour vérifier l'export, le nombre de fichiers et la taille des assets sans Wrangler.
- Publication Pages réussie sur le sous-domaine public ; la branche `main` est maintenant la branche de production. Les essais multijoueurs sur deux appareils restent à effectuer.
- L'étape 6/6 reste ouverte jusqu'aux tests réels.


## 2026-12-09 — Publication Cloudflare Pages validée

- Le PR #3 a été fusionné dans `main` (commit `246f9738f2e1e5f0ff1db14f8b3c5d33a2551eef`).
- Cloudflare Pages `hunger-games-multiplayer` est configuré sur la branche de production `main`, avec `npm run build` et le dossier de sortie `out`.
- Le sous-domaine public `https://hunger-games-multiplayer.pages.dev` répond et affiche l'interface française ; le déploiement de la branche de correction a réussi.
- Cloudflare confirme `uses_functions: false` : aucun code Pages Functions n'est exécuté pour les visites ordinaires.
- GitHub Actions : vérification TypeScript, 40 tests narratifs, 5 tests de finalisation et build statique réussis sur la branche de correction.
- Le Worker `hunger-games` initial est conservé en secours et n'est pas utilisé pour héberger le site.
- Supabase reste actif sur le forfait Free. Les quatre tables multijoueurs publiques ont RLS activé ; les politiques de lecture des salons appliquent `private.is_hg_room_member`. L'audit indique des avertissements de configuration Auth liés aux utilisateurs invités, sans politique de lecture ouverte à tous.
- La validation réelle sur deux appareils (inscription, synchronisation Realtime, contrôles organisateur, sponsors, reconnexion, archive) reste obligatoire. L'étape 6/6 n'est pas déclarée terminée.


## 2026-12-09 — Ajustement du texte d'accueil

- Correction de l'interpolation du nombre de tributs dans la phrase de préparation affichée sur l'accueil. Le nombre configuré est maintenant affiché au lieu du texte de variable littéral.
- Aucun changement au moteur de simulation, aux règles ou aux données multijoueurs.


## 2026-12-09 — Aperçu de l'image dans la page GitHub

- Le README de la branche `main` affiche désormais directement l'image `public/media/Images fond.jpg` avec un chemin Markdown relatif au dépôt.
- Le README distingue explicitement le dépôt GitHub (source du code et des médias) de Cloudflare Pages (exécution du site publié depuis ce même dépôt).
- Vérification GitHub : `public/media/Images fond.jpg` est bien versionné, taille 825 882 octets ; le README contient le lien d'image relatif attendu.
- Le CSS utilise ce fichier pour l'écran d'introduction. Le tableau de bord principal conserve actuellement son fond CSS sombre ; GitHub ne rend pas les styles de l'application, il affiche seulement le README et les fichiers.


## Dernière intervention — identité visuelle de L’Expiation (9 décembre 2026)

- Étape actuelle : **6/6 — Finalisation**.
- Étapes intégrées : fondation, créateur, moteur narratif préécrit, arènes aléatoires et socle multijoueur ; leur validation réelle reste soumise aux essais décrits ci-dessus.
- Nom public du jeu : **L’Expiation** (titre, métadonnées navigateur et introduction).
- Lecteur d'introduction conservé et intégré dans un boîtier de téléviseur cathodique stylisé ; lecture vidéo, tirage aléatoire, bouton de son et solution de secours conservés.
- Image d'introduction : le Chromebook conserve le cadrage plein écran existant ; les écrans étroits affichent l'image à largeur complète, sans recadrage horizontal ni déformation, avec fondu vers un fond sombre.
- Nouvelle version d'interface : 0.7.1.
- Vérification en attente au moment de ce commit : TypeScript, tests, build et affichage réel Android/Chromebook.
- Prochaine action : contrôler les résultats CI puis vérifier visuellement l'introduction sur un téléphone Android et un Chromebook.


### Vérifications après publication — 9 décembre 2026

- GitHub Actions #124 sur le commit `2169da42f6f610ed037f798d459fcb8ca3d938ad` : réussite de TypeScript, des 40 tests narratifs, des 5 tests de finalisation, du build Next.js et du contrôle des assets Cloudflare.
- Cloudflare Pages : déploiement de production réussi, identifiant `1f0ac4d4-4751-49af-b940-be132f8d609f`, sur le même commit.
- Vérification du site public : le titre navigateur et le texte de l'introduction affichent bien **L’Expiation**.
- Reste à vérifier physiquement : cadrage sur le Samsung Galaxy Z Flip6, rendu sur le Chromebook, proportions du téléviseur et lecture réelle des vidéos.
- Prochaine action : effectuer le contrôle visuel sur Android et Chromebook, puis terminer les essais multijoueurs à deux appareils.


## Correction de périmètre — 9 décembre 2026

- Retrait de la refonte de l'introduction en salle de contrôle (24 écrans et grand pupitre), qui ne correspondait pas à la demande.
- Restauration de la composition précédente de l'introduction, en conservant le titre **L’Expiation**, le fond, les vidéos, les commandes et le téléviseur cathodique autour du lecteur.
- Cette correction est limitée à l'apparence de l'introduction ; aucun écran du jeu, menu, règle, système solo/multijoueur ou comportement n'est volontairement modifié.
- Vérifications de compilation et tests à effectuer sur ce commit correctif ; affichage réel Android/Chromebook toujours à valider.


## Téléviseur de l'introduction — 9 décembre 2026

- Retouche exclusivement CSS du boîtier de télévision dans l'introduction : coque bois ambré, face avant plus bombée, tube 4:3 aux angles courbes, reflets de verre, grille de haut-parleur et boutons analogiques.
- Direction inspirée de l'esthétique télévisuelle des années 1970 de *Sunrise on the Reaping* et des téléviseurs rétro de *The Ballad of Songbirds and Snakes*.
- Composition de l'introduction, position du lecteur, textes, image de fond, vidéos, commandes, écrans du jeu et moteur multijoueur inchangés.
- Adaptation mobile limitée aux proportions du boîtier et de ses commandes.
- Tests CI et publication à vérifier après ce commit.


## Télévision sans cadre de présentation — 9 décembre 2026

- Suppression du panneau translucide qui entourait le téléviseur, ainsi que des mentions décoratives placées à l'extérieur de l'appareil.
- Le téléviseur est désormais directement posé dans la scène d'introduction ; seule sa coque rétro forme un cadre autour de l'écran.
- La commande du son est intégrée à une molette de la façade et reste accessible au clavier et aux lecteurs d'écran.
- Les vidéos, leur sélection aléatoire, les commandes de lecture, le fond, le texte d'accueil et le jeu ne sont pas modifiés.
- Vérification CI, publication et contrôle visuel mobile à effectuer sur ce commit.


## Téléviseur encastré dans le décor — 9 décembre 2026

- Intégration visuelle du téléviseur dans la partie murale vert patiné de la photo d'arrière-plan, à droite du portrait.
- Réduction du voile sombre sur cette zone pour retrouver la texture du mur autour du poste.
- Coque traitée comme un appareil ancien encastré : métal bronze/olive, rebords affinés, ombre de profondeur et suppression de l'effet de pied/support.
- Téléviseur légèrement remonté sans changer sa colonne ni déplacer les textes de l'introduction ; ajustement mobile proportionnel.
- Vidéo, sélection aléatoire, commande sonore, portrait et parcours d'entrée inchangés.
- CI GitHub : succès (workflow run #140). Déploiement Cloudflare Pages : succès (commit cb10584). Contrôle du domaine public : HTML/CSS confirmés et observation visuelle réussie — télé affleurante, sans trou ni boîtier saillant, marge supérieure visible.


## Encastrement réel dans une niche murale — 9 décembre 2026

- Distinction appliquée entre un appareil en saillie et un appareil encastré : la télévision n'est plus simplement posée devant le fond.
- Création d'une ouverture en retrait autour du poste, avec quatre retours de mur visibles (dessus, dessous et côtés), une cavité sombre et un léger rebord de mur qui passe devant la façade.
- Les plans de la niche reprennent les tons de la peinture vert olive patinée de la photo d'arrière-plan.
- La télévision conserve son emplacement général et sa légère remontée ; sa commande sonore, la vidéo et la sélection de transmission restent inchangées.
- Aucun changement au portrait, aux textes d'accueil, aux autres pages ni au moteur du jeu.
- CI, publication et contrôle visuel après déploiement à vérifier.


## Renforcement visuel de la profondeur de niche — 9 décembre 2026

- Le premier rendu encastré était trop discret en affichage réel : les retours de mur n'étaient pas suffisamment perceptibles.
- Géométrie corrigée : le téléviseur est maintenant contenu dans une ouverture plus large, avec quatre plans d'intrados clairement visibles et un rebord qui chevauche visuellement la façade.
- Ajustement proportionnel sur mobile ; position générale et remontée verticale conservées.
- Les éléments du jeu et les médias restent inchangés.
- CI, publication et nouveau contrôle visuel à vérifier.


## Retour au fond original et télévision affleurante — 9 décembre 2026

- Conservation du fichier source exact `public/media/Images fond.jpg` ; son blob Git reste inchangé.
- Suppression des quatre parois, du trou et du rebord de niche ajoutés lors des versions précédentes.
- Télévision redesignée comme un appareil affleurant à la surface du mur vert : boîtier olive patiné, bord fin, écran vidéo intégré, sans cavité ni projection visuelle.
- La télévision garde la même zone à droite du portrait et remonte légèrement ; le haut du poste conserve une marge visuelle avec le bord supérieur de la scène.
- Fond d'origine réaffiché avec un voile de contraste réduit afin de préserver ses couleurs et sa texture.
- Texte, portrait, sélection des vidéos et commande sonore conservés.
- CI, publication et contrôle visuel après déploiement à vérifier.



## Téléviseur cathodique orange — restauration — 9 décembre 2026

- Le cadre PNG externe et ses superpositions sont abandonnés.
- Retour au téléviseur cathodique rétro orange/bois, construit en CSS, avec façade arrondie, encadrement du tube 4:3, panneau latéral, haut-parleur, molettes et voyant.
- La deuxième molette est un vrai bouton interactif : elle active/coupe le son de la vidéo et expose son état via `aria-pressed`.
- Aucun bandeau, cadre de carte, texte d'archive ou contrôle extérieur au téléviseur n'est ajouté.
- Le fond `public/media/Images fond.jpg`, le portrait, les mains, le bouquet, les textes d'accueil et le moteur du jeu ne sont pas modifiés.
- La source vidéo et le mécanisme de sélection restent ceux du projet.


## 2026-12-11 — Publication Cloudflare Pages et retrait de l'ancien hébergement

- Cloudflare Pages est la seule cible de publication du dépôt ; le projet `hunger-games-multiplayer` suit `main`.
- Après fusion du nettoyage dans `main`, Cloudflare Pages a publié avec succès le commit `76304ed907222aeab732c06845b4fc3b451cb195` ; commande `npm run build`, sortie `out/`, manifeste statique présent.
- La configuration Workers Builds de l'ancien script `hunger-games` a été supprimée. Le script sans route reste présent mais n'est plus relié à un déclencheur de build.
- Les tests physiques PC et Android portrait/paysage restent à faire ; le contrôle CI responsive ne les remplace pas.
