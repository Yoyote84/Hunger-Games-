## 12 décembre 2026 — Migration du moteur d'interface vers PixiJS

- Ajout de PixiJS 8, @pixi/react et @pixi/layout pour dessiner les rubriques de L'Expiation dans un Canvas WebGL.
- Remplacement du rendu HTML principal des pages par des scènes PixiJS : bureau personnel, modes, règlement, tributs, dossiers, guides districts/arènes/sponsors, atelier créatif, édition en cours, archives, commémoration et préférences.
- Création d'une composition Android portrait distincte de la scène PC 4:3, avec navigation compacte et sélection des fiches par commandes précédent/suivant.
- Conservation de React DOM pour les formulaires, recadrage des portraits, salle multijoueur et séquences de préparation/compte à rebours qui nécessitent les contrôles natifs.
- Panem est explicitement présenté comme ordinateur personnel ; l'identité Capitol rétro 1970–1989 appartient à l'application L'Expiation.
- Suppression de la feuille générale d'anciennes pages et retrait des imports des feuilles historiques non utilisées. Les feuilles restantes concernent la base technique, le matériel Panem, les périphériques conservés et les fenêtres React du nouveau moteur.
- Les guides utilisent les données existantes de l'encyclopédie des districts, de la bibliothèque de biomes et du catalogue de sponsors.
- Les préférences du moteur sont reliées aux états réels de progression automatique, d'intervalle et de météo.
- Aucun HUD physiologique artificiel ajouté. Les données affichées à l'écran de partie sont limitées aux transmissions et observations connues du mentor.
- Les vidéos, sons, animations, séquences de démarrage/verrouillage et le compte à rebours sont conservés.
- CI : vérification PixiJS, TypeScript, tests du moteur et build Next.js. Les validations tactiles visuelles sur appareil PC/Android restent à effectuer avant de déclarer l'interface finalisée.

## 12 décembre 2026 — Station Panem · refonte matérielle

- Nouvelle identité de la Station Panem : écran CRT central, console sponsors physique et rack mentor E-08, façades métal, ivoire technique, laiton et rouge Capitol.
- Menu d'accueil de station, plaques et autocollants Panem originaux, commutateur ON/OFF physique accessible.
- Suppression du transfert inter-districts ; fonds sponsors et envoi de parachutes conservés.
- Au chargement de l'édition PC, les anciennes données locales dont la clé commence par hunger-games- sont effacées avant restauration. Les identifiants Supabase (sb-*) et les salons distants restent intacts. L'édition mobile n'est pas réinitialisée.
- Séquences d'introduction, démarrage, vidéos, animations et effets sonores existants conservés à leurs emplacements ; aucun média déplacé.
- Recherche et licences : DESIGN_REFERENCES.md.

## 2026-12-12 — Couche narrative contextuelle et mémoire sociale

- Ajout d'une mémoire persistante par paire de tributs : confiance, tension, familiarité, nombre d'interactions et dernier changement.
- Les relations enregistrées dans les fiches initialisent cette mémoire ; les événements peuvent ensuite créer confiance, solidarité, trahison, agression et réconciliation.
- Les liens sociaux modifient réellement le choix des partenaires et la probabilité de certains événements, sans imposer d'action au tribut.
- Les traits et les besoins persistants (faim, soif, fatigue, santé, moral, exposition, blessures) influencent les candidats et les scènes proposées.
- Ajout d'une bibliothèque de variantes narratives préécrites, conditionnées par le jour, les traits, les besoins, les blessures et la relation entre les participants.
- Ajout de scènes conditionnelles : épuisement, moral bas, exposition, disputes pour les vivres, rancunes, réconciliation et entraide après blessure.
- Les événements personnalisés acceptent de nouvelles bornes pour les besoins et peuvent porter une conséquence ou une condition relationnelle.
- Les journaux du district et les chroniques archivées affichent et conservent les variations sociales associées aux événements.
- Correction du curseur pseudo-aléatoire après les tirages de météo ; une reprise sauvegardée conserve le même déroulement.
- Aucun modèle d'IA, service externe d'IA ou génération libre n'est utilisé.

## 2026-12-12 — Périphérique externe du PC Panem
- Remplacement du bouton EXT. et de son menu flottant par une unité d'extension E-08 autonome, placée à droite du PC Panem et reliée visuellement par un bus.
- Les huit sélecteurs physiques pilotent les huit vues dans le CRT ; les commandes d'origine du PC Panem restent inchangées.

## 2026-12-11 — Version 0.8.0 en préparation : moteur persistant de L’Expiation

- Ajout d'un générateur pseudo-aléatoire à graine/cursor persistés (Mulberry32/FNV-1a adapté d'un projet MIT, attribution conservée dans `THIRD_PARTY_NOTICES.md`).
- Remplacement des listes de ressources simples par un inventaire individuel structuré : objet, quantité, provenance, poids unitaire et capacité de portage calculée pour chaque tribut.
- La collecte n'est pas bloquée par un plafond arbitraire et la surcharge ne supprime jamais les objets ; elle pénalise la fatigue, l'agilité et la discrétion.
- Ajout de besoins persistants (faim, soif, fatigue, santé, moral, exposition), blessures localisées, gravité, douleur et récupération nocturne.
- Traits et état physique influencent les statistiques effectives ; relations et alliances modifient les probabilités et les cibles.
- Les colis sponsors sont réellement reçus dans l'inventaire, mais ne sont pas utilisés à la livraison ; seuls les objets équipés apportent leurs bonus. La politique de contrôle des districts reste inchangée.
- Ajout de six événements conditionnels supplémentaires et d'un format d'événements personnalisés JSON validé, importable et exportable sans code exécutable ni IA.
- Ajout de commandes moteur permettant au mentor de consommer ou équiper volontairement un objet, avec vérification de district.
- Ajout d'archives locales immuables par édition et de chroniques jour par jour ; les archives serveur multijoueurs existantes restent en place.
- Migration des anciennes sauvegardes vers les nouveaux états sans supprimer les objets historiques.
- Ajout d'une suite de tests avancés et intégration dans GitHub Actions.
- PC Panem préservé : aucun fichier de son interface, de ses composants ni de ses styles n'est modifié.
- Statut : PR #17 fusionnée dans main ; CI #48854225367 intégralement verte ; Cloudflare Pages déploiement 8fb5c248 réussi. Les essais navigateur et appareils réels restent à effectuer.

## 2026-12-09 — Palmarès et vérifications finales de l'étape 6

- Ajout des statistiques cumulées et du classement des vainqueurs sur les 30 dernières éditions du salon.
- GitHub Actions #101 et #102 réussies : TypeScript, tests narratifs, contrats SQL et build Next.js.
- Les deux migrations de finalisation sont versionnées dans le dépôt et appliquées dans Supabase.
- La version de production précédente reste disponible ; le commit avec palmarès attendait une nouvelle publication.

## 2026-12-09 — Renforcement de l'exposition des RPC

- Déplacement des huit implémentations `SECURITY DEFINER` dans le schéma privé `private`.
- Conservation des signatures RPC publiques comme relais `SECURITY INVOKER`, afin de ne pas modifier le client.
- Exécution des implémentations privées accordée à `authenticated` uniquement ; accès refusé à `anon` et `PUBLIC`.
- Test transactionnel de bout en bout de la création d'un salon et de l'enregistrement d'une fiche complète via le relais public, avec rollback.
- L'audit Supabase ne remonte plus d'avertissement SECURITY DEFINER dans le schéma public.

## 2026-12-09 — Étape 6/6 : finalisation technique (première livraison)

- Ajout d'une archive serveur immuable des simulations terminées, avec snapshot complet, vainqueur, statistiques de partie et date.
- L'archive est créée une seule fois par simulation et disponible uniquement pour les membres du salon via RLS.
- Ajout de l'affichage de l'historique des Jeux dans le salon, avec mise à jour en temps réel.
- Correction de la fonction d'inscription : les fiches joueurs conservent le portrait, les pronoms, la description, les six statistiques, les traits et les relations.
- Validation serveur des tailles de fiches, âges, districts, statistiques, traits et relations.
- Resserrement des privilèges SQL et ajout d'index de clés étrangères.
- Ajout de tests de contrat sur la migration et l'archive SQL.
- La CI vérifie désormais également les contrats de finalisation.
- Les sauvegardes complètes hors site et les essais navigateur / deux appareils restent à effectuer.

# Journal des modifications

## 2026-12-09 — Séparation des modes solo et multijoueur

- Ajout de deux parcours distincts accessibles depuis la navigation : Partie solo et Multijoueur.
- La partie solo conserve ses personnages et sa sauvegarde locale ; chaque salon multijoueur possède son propre état partagé.
- La création d'un salon repart des réglages par défaut avec deux places et aucun tribut précréé.
- Le passage au mode solo restaure la sauvegarde locale et détache l'appareil sans supprimer la salle ni son historique.
- Les écrans tributs, simulation et configuration ne sont plus accessibles depuis le parcours multijoueur tant qu'aucun salon n'est rejoint.
- GitHub Actions #95 : TypeScript, 40/40 tests et build Next.js réussis ; première publication Production READY.


## 2026-12-09 — Sortie locale de l'organisateur

- L'organisateur peut mettre un salon de côté sur son appareil sans supprimer les données distantes ni l'historique.
- Il peut ensuite créer un nouveau salon ; revenir avec l'ancien code conserve son rôle d'organisateur.


## 2026-12-09 — Isolation du roster des parties multijoueurs

- Une nouvelle salle ne reprend plus les personnages de la sauvegarde locale de l'organisateur.
- Le roster en ligne démarre vide avec deux participants minimum ; les inscriptions réelles déterminent ensuite le nombre de tributs.
- Les sauvegardes hors ligne et les états des salles sont stockés séparément sur l'appareil.
- Le salon distingue désormais le nombre de membres enregistrés du nombre de tributs réellement inscrits.
- Ajout de tests couvrant une ancienne sauvegarde locale de 13 personnages et une nouvelle partie avec exactement deux tributs.
- Vérification GitHub Actions #88 : TypeScript, 38 tests et build Next.js réussis ; première publication Production READY.


## 2026-12-08 — Initialisation du depot et base applicative 0.2.1

- Initialisation du depot GitHub Hunger-Games-.
- Ajout de la structure Next.js App Router et TypeScript.
- Ajout d'une interface francaise responsive.
- Ajout du tableau de bord et de la configuration initiale des Jeux.
- Ajout du createur de tributs : fiches, districts, statistiques, traits et relations.
- Ajout de la compression de portraits dans le navigateur.
- Ajout de l'import/export JSON et du stockage local.
- Ajout des fichiers PROJECT_STATUS.md, ROADMAP.md et TECHNICAL_SPEC.md.

### Limites connues de cette version
- Le build de production n'a pas encore ete execute.
- Les fonctionnalites doivent encore etre validees dans un navigateur.
- Les donnees restent sur l'appareil via localStorage.
- Supabase, la synchronisation multijoueur et le moteur de simulation ne sont pas encore implementes.
- Aucune fonctionnalite narrative basee sur l'IA n'est prevue.

## 2026-12-08 — Premiere verification CI reussie

- Installation des dependances reussie dans GitHub Actions.
- Verification TypeScript reussie.
- Build de production Next.js reussi.
- La publication initiale et les tests dans un vrai navigateur restent à vérifier.

## 2026-12-08 — Preservation de l'etape 1

- Retablissement d'une section Fondation autonome, distincte du createur de personnages.
- Ajout des acces Accueil, Fondation, Mes tributs et Configuration dans la navigation.
- Retablissement des reglages initiaux, de l'architecture cible, des principes non negociables et de la feuille de route depuis la page Fondation.
- Adaptation de la navigation et des cartes Fondation aux petits ecrans.
- Le createur de personnages est conserve.

## 2026-12-08 — Ecran d'ouverture et identite visuelle

- Ajout d'un ecran de lancement cinematographique.
- Preparation de la lecture automatique muette, du bouton de son et de la commande de passage.
- Ajout d'un ecran de repli si le MP4 manque.
- Refonte des couleurs vers une ambiance retrofuturiste chaude : charbon, ivoire, or, rouge profond et mauve.
- Ajout de textures et d'un traitement de l'aube et de l'arene florale.
- Le fichier MP4 reste a ajouter manuellement dans public/media/Intro_HungerGames.mp4.

## 2026-12-08 — Renommage du media et atelier de personnalisation

- Nouveau nom obligatoire du media : `public/media/Intro_HungerGames.mp4`.
- Retrait de l'ancien chemin `hunger-games-intro.mp4` dans l'application.
- Ajout des palettes Capitole, District 12 et Arene florale.
- Ajout du choix de couleur d'accent.
- Ajout de champs pour modifier le titre et le sous-titre de l'en-tete.
- Ajout d'une option pour afficher ou masquer l'introduction video.
- Les preferences sont locales au navigateur en attendant la configuration globale cote serveur.

## 2026-12-08 — Nettoyage final du media

- Conservation du fichier original `public/media/Intro_HungerGames.mp4`.
- Suppression du doublon `public/media/hunger-games-intro.mp4` du depot.
- Alignement du composant de lancement et du guide sur le nom final.


## 2026-12-08 — Étape 3/6 : moteur narratif 0.3.0

- Ajout de `lib/narrative.ts` avec une bibliothèque de 25 événements dont tous les textes sont préécrits.
- Ajout du tirage pondéré par phase et par aptitudes.
- Ajout des éliminations, blessures, soins et alliances.
- Ajout de l'enchaînement bain de sang, journées, nuits, ravitaillements périodiques et finale.
- Ajout de l'onglet Simulation : lancement, contrôle manuel, liste des survivants, alliances et chronologie.
- Ajout de la sauvegarde locale de l'état de simulation et de son historique.
- Verrouillage des fiches de tributs pendant une simulation en cours.
- Ajout de sept tests automatisés et de leur exécution dans GitHub Actions.
- Version applicative portée à 0.3.0.

### Vérifications
- TypeScript : réussi.
- Tests narratifs : 6/6 réussis.
- Build Next.js : réussi.
- Publication initiale : statut success sur le commit `da7432b7a4a4f51036a512944dfce07e0d021e62`.
- Le test de navigation sur Android reste à effectuer.
- Le stockage partagé Supabase et le multijoueur réel restent réservés aux étapes 5 et 6.

- Les alliances définies dans les fiches sont actives dès le lancement ; rivalités, amitiés et liens familiaux modifient les probabilités de ciblage.
- Le test de démarrage vérifie les alliances préexistantes (suite portée à 7 tests).


## 2026-12-08 — Groupes configurables et narration en direct 0.4.0

- Passage de la limite fixe de 12 tributs à une configuration de 2 à 48 participants.
- Ajout du réglage indépendant de 1 à 24 districts ; les districts peuvent contenir un nombre variable de tributs.
- Ajout de l'état « participant / réserve » pour conserver les personnages non retenus.
- Défilement automatique des événements par défaut, avec intervalle ajustable de 2 à 30 secondes.
- Ajout des commandes de pause, reprise et passage manuel immédiat.
- Mise à jour du prologue pour annoncer le nombre réel de tributs.
- Extension des tests : groupes de 2, 4, 12, 24 et 48 tributs, limites invalides et nom obligatoire.
- Toujours aucune génération narrative par IA ni aucun appel à une API d'IA.
- La synchronisation multi-appareils n'est pas encore implémentée ; elle reste prévue à l'étape 5.


## 2026-12-08 — Correction du modèle des districts

- Correction de la configuration : Panem conserve toujours ses 12 districts fixes.
- Suppression du réglage qui proposait à tort de choisir entre 1 et 24 districts.
- Chaque fiche de tribut propose toujours les Districts 1 à 12.
- Plusieurs tributs peuvent appartenir au même district ; le nombre de tributs (2 à 48) est indépendant.
- Les anciennes sauvegardes sont ramenées aux districts 1 à 12 sans supprimer les personnages.
- Ajout d'un test pour 48 tributs dans le même district et pour la normalisation des anciennes sauvegardes.


## 2026-12-08 — Tempo de lecture et son du canon 0.4.1

- Le rythme initial de la narration passe à 15 secondes par événement.
- La vitesse peut être choisie entre 8, 10, 12, 15, 20, 30, 45 et 60 secondes.
- Les sauvegardes contenant un ancien intervalle inférieur à 8 secondes sont migrées automatiquement.
- Ajout du bouton d'activation/désactivation du canon dans la console de simulation.
- Le son est déclenché à chaque nouvel événement qui élimine un tribut.
- Création du dossier `public/audio/canon/` avec consignes pour y déposer `canon.mp3`.
- Le fichier MP3 reste à fournir par l'utilisateur.
- Ajout d'un test du tempo par défaut, des anciennes sauvegardes et du réglage à 45 secondes.


## 2026-12-08 — Étape 4/6 : générateur d'arènes 0.5.0

- Ajout de lib/arena.ts et de douze biomes jouables, chacun avec ses descriptions, noms d'arène, climat, ressources, dangers et probabilités météo.
- Ajout de dix profils météo avec températures, descriptions et intensités ; la météo évolue au changement de jour et respecte le réglage marche/arrêt.
- Lancement d'une partie : le biome, le nom de l'arène, les ressources, les dangers et le temps sont tirés au sort.
- Ajout d'événements narratifs environnementaux préécrits : découvertes de ressources, dangers spécifiques aux biomes et conséquences de certains phénomènes météo.
- Les ressources obtenues sont enregistrées dans le sac de chaque tribut et dans la chronologie.
- Ajout de l'affichage de l'arène, de la météo, des ressources, des dangers, de l'historique météo et des inventaires dans la console.
- Ajout de la migration des anciennes sauvegardes de simulation ne possédant pas encore d'arène.
- Correction du chemin du son du canon pour employer le fichier déjà présent : public/audio/canon/The_Hunger_Games_Canon.mp3.
- Version applicative portée à 0.5.0.
- Tests ajoutés pour la génération des douze biomes, la météo, la désactivation météo, l'état d'arène, les événements environnementaux, les inventaires et la compatibilité des anciennes sauvegardes.

### Vérifications
- État initial inspecté : commit d6358c7bd32f565b14ae41a9d3e7157c9ca6be3b.
- GitHub Actions run #46 : installation réussie, TypeScript réussi, 17 tests sur 17 réussis et build Next.js réussi.
- Publication initiale : statut success sur le commit f38518ce127cdc97b225f0f28e5dbf14427ae198.
- Le test réel sur Android/ordinateur et l'équilibrage après plusieurs parties restent à effectuer.

- Le fichier audio The_Hunger_Games_Canon.mp3 a été ajouté au dépôt par l'utilisateur et son chemin a été raccordé à l'application.


## 2026-12-08 — Tirage aléatoire des sept introductions MP4

- Remplacement de la vidéo d'ouverture fixe par un tirage aléatoire parmi les sept vidéos présentes dans `public/media`.
- Chaque navigateur effectue son propre tirage au chargement du site.
- Ajout d'une fonction de sélection testable et d'un test couvrant les sept choix ainsi que les limites du tirage.
- Conservation de l'écran d'introduction, de la lecture vidéo, du bouton de son et du passage de l'introduction.
- En cas d'échec de lecture d'une archive Panem, nouvelle tentative avec `Intro_HungerGames.mp4`.
- Aucune synchronisation ni garantie d'absence de doublon entre joueurs avant l'étape 5.


## 2026-12-08 — Mécénat des sponsors et livraisons par parachute

- Ajout de l'espace Sponsors et du profil local de sponsor avec 15 000 crédits fictifs au départ.
- Les joueurs peuvent soutenir un tribut vivant ; les crédits vont dans le fonds dédié à ce personnage.
- Ajout d'un mentor pour chacun des douze districts ; le mentor du District 12 est Haymitch Abernathy par défaut.
- Ajout d'un catalogue de 26 objets et provisions : eau, pommes, pains de plusieurs districts, fromages, jus de raisin, bouillon, ragoût, panier de provisions, sauce, pudding, chocolat, lait, gobelet, pommades, sirop de sommeil, spile, fil métallique, allumettes, jumelles, couteau et trident doré.
- Le mentor choisit le cadeau à acheter, le tribut à aider et le moment de l'envoi.
- Le prix augmente de 28 % chaque journée (coefficient composé).
- Chaque livraison débite le fonds du tribut, ajoute le cadeau à son inventaire, inscrit un événement dans la chronologie et joue une cloche de parachute synthétique.
- Les médicaments soignent les blessures ; les cadeaux d'équipement et de ravitaillement apportent des bonus aux aptitudes pendant les tirages narratifs.
- Ajout de tests sur le catalogue, les prix, les dons, les fonds insuffisants, les livraisons, les soins et la migration des anciennes sauvegardes.
- Les portefeuilles et actions restent locaux en attendant la synchronisation multijoueur Supabase de l'étape 5 ; aucun paiement réel.


## 2026-12-08 — Correction du mécénat : envoi direct sur la carte

- Retrait de la cagnotte sponsor, des dons en crédits, du portefeuille local et des choix de mentor.
- Retrait de l'onglet Sponsors autonome ; le panneau de largage est intégré à la page Simulation.
- Parcours direct : le joueur choisit un cadeau, puis touche le tribut vivant sur la carte de l'arène ; le parachute argenté est déclenché immédiatement avec son dédié.
- Les prix augmentent toujours de 28 % par jour, mais cette valeur est gérée et enregistrée par le moteur sans paiement ou débit demandé au joueur.
- Le mentor est attribué automatiquement selon le district et intervient dans le texte préécrit de livraison ; le District 12 est associé à Haymitch Abernathy.
- Migration compatible : les anciennes livraisons et leur chronologie sont conservées ; les vieilles cagnottes et contributions ne sont plus utilisées.
- Ajout de tests pour l'envoi direct, le refus des tributs éliminés et la migration des anciennes sauvegardes.

## 2026-12-08 — Fonds visibles des mentors et catalogue finançable 0.6.2

- Réserve de départ de 2 000 crédits affichée dans le panneau de largage.
- Déduction réelle du prix de chaque parachute et suivi des dépenses.
- Soutien sponsor automatique à chaque nouveau jour, calculé selon le charisme moyen des tributs vivants et leurs performances.
- Catalogue filtré pour ne montrer que les cadeaux que la réserve permet effectivement d'envoyer.
- Vérification du solde dans le moteur au moment du largage.
- Migration des anciennes sauvegardes sans perte de l'historique des parachutes.
- La version locale utilise un fonds commun à la partie ; la séparation des réserves par compte de mentor et la synchronisation sont prévues à l'étape 5.

## 2026-12-08 — Mentors fixes par district et transferts après élimination 0.6.3

- Chaque joueur choisit un district de mentor parmi les districts présents dans la partie ; le choix est verrouillé jusqu'à la fin de la simulation et mémorisé par navigateur.
- Remplacement du fonds commun par des réserves indépendantes pour chaque district représenté.
- Le mentor ne voit et ne peut aider que les tributs de son district tant qu'au moins un y est vivant.
- Une fois tous les tributs de son district éliminés, le mentor peut envoyer des cadeaux à des survivants d'autres districts avec son solde.
- Après élimination complète, le mentor peut aussi transférer des crédits à un autre fonds de district représenté.
- Les fonds par district, transferts et montants sont enregistrés dans la sauvegarde.
- Migration améliorée : les réserves des anciennes sauvegardes restent conservées après rechargement et sont attribuées au district choisi.
- Ajout de tests sur plusieurs tributs dans un même district, restrictions de ciblage, déblocage après élimination, transferts et migration.
- Version applicative portée à 0.6.3.
- GitHub Actions #63 : TypeScript réussi, 31 tests sur 31 réussis et build Next.js réussi.
- Synchronisation réelle entre appareils et comptes des mentors : toujours prévue à l'étape 5 (Supabase Realtime).

### Correctif complémentaire — transferts entre mentors après élimination

- Un mentor dont le district est éliminé peut transférer ses crédits au fonds de tout autre mentor inscrit à la partie.
- Le mentor destinataire peut recevoir des crédits même si tous ses tributs sont déjà éliminés, afin de les employer pour d'autres survivants.
- Vérification GitHub Actions #65 : 32 tests réussis, TypeScript et build Next.js réussis.
- Publication initiale du commit c58f6a6464e859e43ba3f5bf865f53db2ef10b02 : success.

## 2026-12-08 — Socle multijoueur Supabase 0.7.0

- Ajout de Supabase JS et d'un client navigateur utilisant uniquement l'URL et la clé publique anon.
- Connexion invitée anonyme, création de salons et codes à six caractères, accès joueur/mentor ou spectateur.
- Synchronisation de l'état de partie publié par l'organisateur via Supabase Realtime.
- Contrôle du déroulement des Jeux réservé à l'organisateur ; les autres rôles consultent la simulation.
- Inscription d'un tribut par joueur (nom, âge, district), avec validation et intégration à la liste de l'organisateur.
- Choix du district mentor stocké dans la base et verrouillé pour toute la partie.
- Demandes de parachutage et de transfert transmises à l'organisateur via une file Realtime ; le moteur sponsor existant applique les vérifications et les coûts.
- Affichage aux mentors du statut de chaque demande (en attente, validée ou refusée) et reprise des demandes encore en attente lorsque l'organisateur se reconnecte.
- Migration SQL : salons, membres, demandes sponsor, fonctions RPC, RLS et publication Realtime.
- Guide de configuration Supabase dans supabase/README.md.
- Version applicative portée à 0.7.0.
- Configuration Supabase, test réel à deux appareils, reprise après déconnexion et validation complète : encore à faire ; l'étape 5 reste ouverte.


## 2026-12-09 — Installation réelle de la base Supabase

- Connexion au projet existant Hunger games (`jdmfsognudrxdfwekfbr`), statut ACTIVE_HEALTHY, région eu-west-2.
- Application de la migration SQL multijoueur.
- Vérification directe : tables hg_rooms, hg_room_members et hg_sponsor_requests présentes, RLS activée sur chacune.
- Vérification de l'inscription des trois tables dans la publication supabase_realtime.
- Huit fonctions RPC contrôlées : EXECUTE accordé au rôle authenticated, retiré de PUBLIC et anon ; helper RLS déplacé dans private.
- Validation renforcée du nom, de l'âge et du district des tributs ainsi que de la taille des états de partie.
- Réglage Auth anonyme non vérifié ; variables d'environnement de l'hébergement initial non accessibles (API 403) ; essai à deux appareils non effectué. L'étape 5 reste ouverte.


## 2026-12-09 — Auth anonyme et variables de publication configurées

- L'utilisateur a confirmé que Anonymous Sign-Ins est activé dans le projet Supabase Hunger games.
- Création de NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY dans l'environnement de publication initial.
- Les deux variables sont ciblées sur Production, Preview et Development ; présence relue et confirmée dans les paramètres de l'hébergement initial.
- Seule la clé publique Supabase publishable est utilisée ; aucune clé service_role n'est exposée.
- Le redéploiement et le test réel à deux appareils restent à faire.


## 2026-12-09 — Créateur de personnage complet pour les joueurs multijoueurs

- Correction du parcours d'inscription : le rôle « Joueur / mentor » peut ouvrir « Mon personnage » au lieu de voir le créateur de tributs désactivé.
- Réutilisation du créateur existant : portrait compressé, nom, âge, district, pronoms, description, six statistiques, traits et relations.
- Chaque joueur ne voit et ne modifie que sa propre fiche ; les spectateurs gardent l'accès en lecture seule.
- Enregistrement de la fiche complète par la RPC Supabase `submit_hg_tribute`, avant le lancement des Jeux.
- L'organisateur importe la fiche complète dans le roster partagé ; les modifications d'une fiche existante sont synchronisées par identifiant au lieu de créer un doublon.
- Le joueur peut ouvrir le créateur depuis le panneau du salon et depuis la navigation « Mon personnage ».
- GitHub Actions #83 : TypeScript réussi, 32/32 tests existants réussis et build Next.js réussi.
- Première publication : statut Production READY sur le commit `e143c6745e5caa39a94562d42320f3217adc38eb`.
- Test réel à deux appareils non encore effectué ; l'étape 5 reste ouverte.


## 2026-12-09 — Inscription automatique des personnages dans le roster

- Les tributs créés par les joueurs remplacent en priorité les emplacements vides des 12 places initiales.
- Si tous les emplacements sont occupés, le roster et sa limite de participants augmentent automatiquement, jusqu'à 48.
- La fiche d'un joueur déjà inscrit est actualisée sur son identifiant ; aucun doublon n'est créé.
- Trois tests ciblent le remplissage des 12 places, l'ajout du 13e personnage et la mise à jour sans doublon.
- GitHub Actions #85 : TypeScript réussi, 36/36 tests narratifs réussis, build Next.js réussi.
- Première publication : statut Production READY sur le commit `3e539f6c6e8b5cbcf401455a9a182bde0e46c122`.
- Test réel à deux appareils restant à faire ; l'étape 5 reste ouverte.


## 2026-12-09 — Image de fond personnalisée pour l'introduction

- Utilisation de `public/media/Images fond.jpg` comme image d'arrière-plan plein écran de l'intro.
- Ajout d'un voile en dégradé pour garder le texte et les commandes lisibles sur l'image.
- La vidéo d'introduction et ses commandes ne sont pas modifiées.
- Aucun code du moteur de jeu ou du multijoueur n'a été changé.


## 2026-12-09 — Correction de l'arrière-plan pour les trois thèmes

- Les styles Capitole, District 12 et Arène écrasaient chacun l'arrière-plan commun de l'introduction.
- Chaque thème réutilise maintenant l'image `/media/Images%20fond.jpg` en conservant sa teinte et son voile de lisibilité.
- La vidéo et les commandes de l'introduction restent intactes.


## 2026-12-09 — Hébergement alternatif Cloudflare Pages

- Ajout d'une configuration de test Next.js `output: export` pour générer le dossier `out/` et une version hébergeable en statique.
- Ajout de `DEPLOY_CLOUDFLARE.md` avec les étapes de connexion GitHub, les variables Supabase, les quotas et les essais de validation.
- Préparation isolée dans `hosting/cloudflare-pages-static-export` ; l'hébergement précédent est resté actif pendant la migration.
- Pas de bascule déclarée : le build statique et le test réel à deux appareils restent à réussir.


## 2026-12-09 — Correction du déploiement Cloudflare Workers

- Analyse du compte réel : Worker existant nommé `hunger-games`, relié au dépôt ; aucune ressource Pages.
- Diagnostic confirmé : le processus OpenNext généré automatiquement attendait un Worker `hunger-games-multiplayer`, d'où l'erreur 10143.
- Ajout de `wrangler.jsonc` avec le nom exact du Worker existant et le dossier statique Next.js `out/`, en mode SPA, sans code Worker serveur.
- Remplacement de la documentation Pages par le guide Workers Static Assets et ses quotas vérifiés.
- Ajout de contrôles CI pour la taille et le nombre d'assets, et validation Wrangler en dry-run.
- Aucun changement des règles du jeu, du moteur narratif, des tables, des migrations ou de la logique Supabase.
- Déploiement et tests de bout en bout restent à effectuer avant bascule publique.


## 2026-12-09 — Création du projet Cloudflare Pages statique

- Après le diagnostic du jeton Workers Builds périmé, le déploiement du site est basculé vers Cloudflare Pages Git, sans Pages Functions.
- Création du projet `hunger-games-multiplayer` relié à `Yoyote84/Hunger-Games-`.
- Build configuré : `npm run build`, sortie `out`, branche temporaire `hosting/cloudflare-pages-static-export`.
- Variables publiques Supabase configurées dans Pages ; aucun secret privilégié n'est envoyé au navigateur.
- Builds de prévisualisation désactivés pour économiser le quota mensuel.
- Worker `hunger-games` conservé, déconnecté de la branche de test ; aucun changement de gameplay ou de base de données.
- Première publication et validation navigateur/multijoueur à faire.


## 2026-12-09 — Première publication publique Cloudflare Pages

- PR #3 fusionné dans `main` pour activer l'export statique Next.js et préserver l'ensemble du jeu.
- Projet Cloudflare Pages `hunger-games-multiplayer` relié au dépôt et configuré pour suivre `main`.
- Première publication réussie : 31 assets statiques, dont HTML, image de fond, vidéos et MP3 du canon.
- Page publique vérifiée sur `https://hunger-games-multiplayer.pages.dev`.
- Déploiements de prévisualisation désactivés et aucun dossier Pages Functions : les visites ne consomment pas le quota de requêtes Workers.
- Les fonctionnalités du jeu, le moteur narratif, les règles de district/sponsors, les migrations SQL et les données Supabase n'ont pas été modifiés.
- La phase finale reste ouverte jusqu'aux tests réels multijoueurs sur deux appareils.


## 2026-12-09 — Correction du texte d'accueil

- Affichage dynamique du nombre de tributs dans la phrase de préparation ; correction d'une variable qui apparaissait littéralement dans le texte.
- Aucun changement de fonctionnalité ou de données.


## 2026-12-09 — Aperçu de l'image de fond dans GitHub

- Ajout de l'image de fond au début du README avec un chemin relatif `public/media/Images%20fond.jpg`, de façon à la voir directement sur la page principale du dépôt GitHub.
- Clarification du rôle du dépôt GitHub comme source principale et du site Cloudflare comme version compilée/exécutable.
- Aucun changement au moteur de jeu ou au rendu de l'application.


## 2026-12-09 — L’Expiation : téléviseur cathodique et fond mobile 0.7.1

- Changement du nom public de l'application en **L’Expiation** : introduction, en-tête, métadonnées et README.
- Migration des anciennes préférences d'apparence qui contenaient encore le nom par défaut « HUNGER GAMES » ; les noms personnalisés sont conservés.
- Habillage du lecteur vidéo dans un téléviseur cathodique rétro : écran bombé simulé, lignes de balayage, vignettage, haut-parleur, molettes et voyant.
- Conservation de la vidéo sélectionnée au hasard, du mode muet initial, de la lecture intégrée, du bouton de son et de la vidéo de secours.
- Adaptation mobile de l'image de fond : image affichée sur toute la largeur, sans zoom ni déformation, avec fondu sombre ; le cadrage des écrans larges est conservé.
- Aucun changement du moteur narratif, des probabilités, des règles de jeu, de Supabase ou des fonctionnalités multijoueur.
- Version applicative portée à 0.7.1.
- Vérifications techniques et tests d'affichage à consigner après la CI.


### Vérifications — L’Expiation 0.7.1

- GitHub Actions #124 : TypeScript réussi, 40 tests narratifs et 5 tests de finalisation réussis, build Next.js et vérification des assets Cloudflare réussis.
- Déploiement Cloudflare Pages Production réussi sur le commit `2169da42f6f610ed037f798d459fcb8ca3d938ad` (déploiement `1f0ac4d4-4751-49af-b940-be132f8d609f`).
- Le site public a été relu : titre navigateur et textes d'introduction de L’Expiation présents.
- L'affichage réel sur le Z Flip6 et le Chromebook, ainsi que la lecture effective des vidéos, restent à valider.


## 2026-12-09 — Correction ciblée de l'introduction

- Annulation de la composition de salle de contrôle ajoutée par erreur (mur de 24 mini-écrans, console et pupitre).
- Retour à la mise en page de l'introduction antérieure, en gardant uniquement le téléviseur cathodique autour du lecteur vidéo.
- Conservation du nom **L’Expiation**, de l'image de fond, des vidéos, du tirage aléatoire, des commandes sonores et des autres fonctionnalités.
- Aucun changement au jeu, à ses menus, à ses règles ou au multijoueur.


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


## 2026-12-11 — Suppression du pipeline Workers secondaire

- Diagnostic du build Workers `8335187c-6cd2-4033-aba0-d9a1649e8ee4` : `npm run build` produit correctement l'export statique `out/`, puis `wrangler deploy` détectait Next.js, lançait l'assistant OpenNext et échouait car `.next/standalone/.next/server/pages-manifest.json` n'existe pas dans cette configuration `output: export`.
- Suppression de la configuration Workers Builds liée au script `hunger-games` : aucun nouveau build Worker secondaire ne sera déclenché par les commits du dépôt.
- Le script Worker historique reste distinct et sans route active ; il n'est pas utilisé pour servir le site.
- Cloudflare Pages a publié avec succès le commit `76304ed907222aeab732c06845b4fc3b451cb195`, avec le build `npm run build`, le dossier `out/` et les assets statiques.
- Le déploiement du site repose désormais uniquement sur Cloudflare Pages.
