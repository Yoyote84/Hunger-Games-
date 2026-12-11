# Feuille de route — Hunger Games Multiplayer

Le travail avance une etape a la fois. Une etape n'est validee qu'apres verification reelle du code et des fonctionnalites.

## Etape 1/6 — Fondation du site
Architecture, interface, navigation, configuration et base technique.
- Next.js App Router et TypeScript
- Interface responsive en francais
- Tableau de bord, navigation et regles initiales
- Préparation de la première publication web

**Statut : site publié exclusivement sur Cloudflare Pages ; validation du parcours dans un navigateur mobile/ordinateur reste requise.**

## Etape 2/6 — Createur de personnages
- Creation, modification, suppression et duplication
- Portraits personnalises
- Six statistiques modifiables
- Districts 1 a 12
- Trois traits maximum
- Relations : alliance, amitie, rivalite et famille
- Recherche, filtre, import et export JSON

**Statut : fonctionnalites integrees dans la premiere base — validation navigateur et tests requis.**

## Etape 3/6 — Moteur narratif
- Bibliotheque d'evenements rediges a la main
- Evenements compatibles avec les phases et l'etat des tributs
- Probabilites, eliminations et alliances
- Jour, nuit, bain de sang, ravitaillement, finale
- Aucune generation de texte par IA
- 69 définitions d'événements préécrits, tirés par poids selon phase, aptitudes effectives, biome, météo, conditions et état des tributs
- Graine et curseur aléatoires persistés pour un déroulement déterministe et reproductible
- Besoins individuels persistants : faim, soif, fatigue, santé, moral et exposition
- Blessures localisées, gravité, douleur, effets statistiques et récupération nocturne
- Inventaire par tribut sans plafond arbitraire de collecte, quantités empilées, poids par objet, charge et capacité individuelle, surcharge pénalisante mais sans perte d'objets
- Traits et équipements appliqués aux aptitudes effectives ; objets sponsorisés sans bonus avant équipement et sans utilisation automatique
- Événements personnalisés conditionnels importables/exportables au format JSON (aucun script arbitraire exécuté)
- Archives locales d'éditions complètes avec chronologie jour par jour, participants, classements, alliances et sponsors
- Éliminations, blessures, soins, alliances et chronologie conservée
- Progression automatique configurable, 15 secondes par défaut (8 à 60), pause/reprise et passage manuel immédiat
- Son de canon configurable, lu à chaque événement d'élimination via `public/audio/canon/The_Hunger_Games_Canon.mp3`
- Taille des parties de 2 à 48 tributs
- 12 districts fixes ; chaque tribut choisit un district de 1 à 12 et plusieurs tributs peuvent partager un district
- Réserve de personnages non sélectionnés conservée

**Statut : moteur étendu dans la branche `refonte/moteur-expiation-deterministe` ; validation CI complète de la PR #17 en cours. Les essais navigateur et l'équilibrage restent requis. La synchronisation entre appareils reste couverte par l'étape 5.**

## Etape 4/6 — Générateur d'arènes
- Catalogue de 12 biomes distincts : forêt boréale, désert rouge, toundra, marais, champ volcanique, cité en ruines, prairie florale, haute montagne, jungle, littoral rocheux, canyon aride et plaine salée.
- Tirage aléatoire du biome, du nom de l'arène, du climat, des ressources et des dangers à chaque lancement.
- Météo de départ adaptée au biome, température et évolution à chaque nouveau jour (si activée).
- Bibliothèque d'événements préécrits, filtrés par biome, danger et météo.
- Ressources que les tributs peuvent découvrir et conserver dans leur inventaire.
- Sauvegarde de l'arène et de l'historique météo dans l'état local de la simulation.
- Migration des anciennes parties sans arène ni inventaire.

**Statut : générateur intégré ; le moteur tient désormais compte des besoins, du poids des ressources et des conséquences durables. La validation CI de la refonte est en cours ; essais réels mobile/ordinateur et équilibrage restent à faire.**

## Etape 5/6 — Multijoueur
- Connexion invitée anonyme avec Supabase Auth ; liaison à des comptes durables à compléter si souhaitée.
- Création d'un salon, code à six caractères, accès joueur/mentor ou spectateur.
- Chaque joueur crée son propre tribut depuis le créateur complet déjà utilisé par l'organisateur : portrait, âge, district, pronoms, description, six statistiques, traits et relations.
- Chaque joueur ne peut modifier que sa propre fiche ; elle est enregistrée par RPC dans le membre du salon et importée dans le roster de l'organisateur.
- Les modifications remplacent la fiche existante du joueur et ne créent pas de doublon.
- Les places vides du roster initial sont remplies automatiquement ; si elles sont toutes occupées, la taille du roster augmente jusqu'à 48 pour accueillir le nouvel inscrit.
- Le créateur du salon est l'organisateur ; lui seul lance, fait avancer, met en pause et publie l'état de la simulation.
- Les autres appareils reçoivent la même simulation par Supabase Realtime.
- Le choix du district mentor est sauvegardé sur le serveur et verrouillé par membre.
- Les demandes de sponsors et de transferts sont envoyées à une file partagée ; l'organisateur les applique avec le moteur sponsor existant.
- Le fonds de district, les prix, les règles d'éligibilité et les transferts continuent d'être contrôlés par lib/sponsorship.ts.
- Schéma SQL, RLS, fonctions RPC et instructions de configuration dans supabase/.

**Statut : schéma installé et vérifié sur Supabase ; Anonymous Sign-Ins et variables de build configurées. Créateur complet joueur et inscription automatique dans le roster déployés ; TypeScript, 36 tests et build réussis (GitHub Actions #85) ; première publication prête. L'essai réel à deux appareils reste obligatoire : étape 5 non validée.

## Etape 6/6 — Finalisation
- Sauvegardes serveur et reprise de partie
- Historique, statistiques et classement
- Securite, controle d'acces et validation des actions
- Tests complets, deploiement et documentation

**Statut : en cours — sauvegarde serveur de la partie active, archive automatique des simulations terminées, historique du salon, validation complète des fiches joueurs et resserrement des droits SQL intégrés. Les tests de navigateur, multi-appareils et l'export hors site restent à effectuer.**


## Version 0.8.0 — moteur persistant de L’Expiation

Cette mise à jour conserve entièrement l'interface, le boîtier, l'écran CRT et les styles de l'ordinateur Panem. Seul le moteur et sa structure de données évoluent. Elle ne modifie aucun fichier du PC Panem.

- Générateur pseudo-aléatoire à graine et curseur sauvegardés.
- Inventaire personnel structuré par objet, provenance, poids et quantité, sans plafond artificiel de collecte ; surcharge conservant tous les objets.
- Besoins, blessures, gravité, douleur, récupération et effets sur les statistiques.
- Traits et relations pris en compte dans les choix et les risques.
- Événements conditionnels et définitions personnalisables en JSON.
- Commandes moteur de mentor qui contrôlent les objets consommés ou équipés ; chaque action vérifie le district autorisé.
- Cadeaux automatiques uniquement pour les autres districts en Solo/Créatif, aucun en Multijoueur ; réception sans soin ou bonus automatiques.
- Archives locales des parties complètes, en complément des archives serveur du multijoueur.
- Code adapté sous licence MIT pour Mulberry32/FNV-1a, avec attribution dans THIRD_PARTY_NOTICES.md.

**Statut : PR #17 en validation CI ; aucune publication de production n'est déclarée avant fusion et vérification Cloudflare.**

## Direction artistique — interface globale

La direction retenue s'inspire de l'esthetique retrofuturiste des annees 1970, du Capitole monumental et du contraste entre l'aube doree, les compositions florales colorees et la menace de l'arene. L'interface utilise une palette de charbon chaud, ivoire, or patine, rouge profond et mauve floral. L'ecran d'ouverture accueille la video fournie par l'utilisateur.

**Statut :** styles et ecran d'ouverture integres ; fichier video et verification mobile restent a faire.

- Les relations créées dans les fiches influencent également les choix du moteur : rivalité, amitié, famille et alliances préexistantes.
- Les alliances déclarées avant le lancement sont importées dans l'état initial de la simulation.



## Ajustements de jouabilité — 8 décembre 2026

- Le moteur ne force plus un groupe de douze : minimum 2, maximum 48.
- Les 12 districts restent fixes et chaque tribut peut appartenir à l'un d'eux.
- Le nombre de tributs (2 à 48) est indépendant du nombre de districts ; les doublons de district sont autorisés.
- Les fiches qui ne participent pas restent en réserve et peuvent être réintégrées plus tard.
- La narration avance seule, 15 secondes par événement par défaut (8 à 60 réglables) ; pause, reprise et passage manuel restent possibles.
- Un MP3 de canon peut être ajouté dans `public/audio/canon/The_Hunger_Games_Canon.mp3` et est joué à chaque élimination.


## Mise à jour du suivi — 8 décembre 2026

Le travail est passé à l'étape 4/6. Les étapes 1 à 3 restent intégrées mais en attente de validation complète en navigateur. L'étape 5 (multijoueur Supabase) et l'étape 6 (finalisation) n'ont pas commencé.


## Tirage des vidéos d'ouverture — 8 décembre 2026

- Les sept MP4 de `public/media` sont candidates au tirage aléatoire à chaque chargement : `Intro_HungerGames.mp4`, `Panem.mp4`, `Panem2.mp4`, `Panem3.mp4`, `Panem4.mp4`, `Panem5.mp4` et `Panem6.mp4`.
- Le tirage est local et indépendant sur chaque navigateur. Il ne garantit pas des vidéos différentes entre les joueurs ; une coordination serveur appartiendra à l'étape 5.
- Vérification de lecture réelle des sept vidéos sur mobile et ordinateur encore requise.


## Historique — première extension de mécénat des sponsors (remplacée)

- Catalogue de 26 cadeaux documentés/inspirés des différentes éditions : nourriture, eau, médicaments, outils et armes.
- Chaque profil de sponsor possède un portefeuille fictif local ; il choisit un tribut vivant et verse des crédits à son fonds.
- Les douze mentors de district peuvent être nommés ; le mentor choisit le cadeau et le moment de la livraison.
- Hausse du coût des cadeaux de 28 % par jour composé.
- Livraison événementielle par parachute argenté, avec son dédié, ajout à l'inventaire et effet sur l'état ou les aptitudes du tribut.
- **État : moteur et interface locale intégrés ; vérification navigateur encore requise.**
- La synchronisation réelle des comptes, portefeuilles, dons, permissions de mentor et livraisons relève de l'étape 5 avec Supabase Realtime.


## Correction du mécénat — envoi direct depuis la carte

Le joueur ne gère plus de cagnotte et ne verse plus de crédits. Depuis la simulation, il choisit simplement un cadeau, puis touche le tribut sur la carte interactive pour déclencher immédiatement le parachute. La hausse de prix reste calculée par le moteur et inscrite dans l'historique ; elle n'est pas débitée à l'utilisateur. Le mentor est affecté automatiquement par district et intervient uniquement dans la narration. Les anciennes livraisons sont préservées.

## Mise à jour — réserve et décisions du mentor

Le parcours direct reste inchangé : le joueur choisit un cadeau puis touche un tribut vivant sur la carte. La réserve du mentor est maintenant visible, le coût de chaque livraison est réellement débité et le catalogue ne présente que les cadeaux finançables au prix du jour. Un soutien supplémentaire arrive automatiquement à chaque nouveau jour selon le charisme et les performances des tributs. En version locale, le fonds est commun à la simulation ; l'étape 5 devra l'individualiser par compte de mentor et le synchroniser en direct.

## Règles des mentors par district — version 0.6.3

La version locale implémente déjà le choix unique d'un district par navigateur et par simulation, les fonds séparés, le ciblage limité à son district et le déblocage après élimination totale. Elle gère aussi les transferts vers les fonds d'autres districts représentés. L'étape 5 devra remplacer le verrouillage local par une affectation liée au compte du joueur, empêcher les changements en cours de partie et synchroniser les soldes et transferts sur tous les appareils. La version actuelle ne revendique pas encore ce multijoueur synchronisé.

## Précision sur les transferts de crédits — 0.6.3

Après élimination complète de son district, un mentor peut transférer des crédits à n'importe quel autre mentor représenté dans la partie, même si le district du destinataire est déjà éliminé. Le destinataire conserve ce fonds et peut l'utiliser pour soutenir des tributs encore vivants d'autres districts. Cette règle est couverte par un test dédié.


## Correctif multijoueur — 9 décembre 2026

- Une nouvelle salle commence avec un roster vide ; les anciennes fiches locales ne sont plus importées dans la partie.
- Deux tributs minimum ; le nombre s'ajuste lorsque les personnages de cette salle sont inscrits.
- Sauvegarde hors ligne séparée de la sauvegarde propre à chaque salle.
- Le salon différencie les membres enregistrés des tributs présents dans l'arène ; le suivi de présence réseau instantanée reste à développer.
- Tests ajoutés ; validation CI, déploiement et test réel à deux appareils encore requis.


### Vérification du correctif roster — 9 décembre 2026

Le commit 4efb27bce3f26ff478e5b316d501d2003fbad105 est vérifié : GitHub Actions #88 réussie (TypeScript, 38 tests, build Next.js) et première publication prête. Le test réel à deux appareils reste à effectuer ; un nouveau salon est requis pour profiter du roster vierge.


### Reprise et remplacement de salon

L'organisateur peut détacher sa session locale tout en conservant la salle distante et son historique. Il peut ainsi créer une nouvelle salle propre sans supprimer l'ancienne. Le retour dans l'ancienne salle avec son code doit restaurer son rôle d'organisateur. Vérification CI et essai réel à deux appareils en attente.


## Organisation des modes de partie — 9 décembre 2026

- [x] Parcours Partie solo accessible séparément.
- [x] Parcours Multijoueur accessible séparément.
- [x] Sauvegardes séparées : solo sur l'appareil, multijoueur par identifiant de salon.
- [x] Le nouveau salon ne reprend ni tributs ni réglages spécifiques du solo.
- [x] Passage au solo sans supprimer la salle ou l'historique en ligne.
- [ ] Vérifier les parcours sur navigateur mobile et avec deux appareils.


### Vérification de la séparation des modes

Le commit a59c1af4be6e70c16d927c5c90fe143f7f28258c est déployé en Production. GitHub Actions #95 : TypeScript, 40 tests et build Next.js réussis. Il reste à effectuer l'essai visuel sur Android et le parcours multijoueur à deux appareils.


## Avancement de l'étape 6/6 — 9 décembre 2026

- La partie active est persistée dans `hg_rooms.state` et rechargée à la reconnexion du membre qui possède encore le même accès invité.
- Une simulation terminée déclenche une archive serveur unique par identifiant de simulation ; les archives sont lisibles seulement par les membres de la salle.
- Le salon affiche l'historique des 30 dernières éditions, avec vainqueur, date, jours, événements et tributs.
- La fiche joueur complète est validée et enregistrée côté SQL ; l'ancienne fonction qui ne gardait que nom/âge/district est corrigée.
- Les droits directs sur les tables ne permettent plus les écritures client ; les opérations passent par les RPC. Les fonctions RPC restent disponibles aux utilisateurs `authenticated` (y compris les connexions invitées) et doivent continuer à vérifier l'identité, le rôle et la propriété.
- Reste à réaliser : contrôles réels multi-appareils, tests d'interface mobile/ordinateur, export périodique de la base complète et revue des avertissements d'audit Supabase.


### Sécurité RPC — correction complémentaire

Les huit fonctions privilégiées d'écriture ont été déplacées dans le schéma non exposé `private`. Les noms RPC publics gardent les mêmes paramètres et types de retour, mais sont maintenant des relais `SECURITY INVOKER`. Le moteur du site ne change pas d'API ; l'audit ne signale plus de fonction privilégiée exécutable dans `public`.


## Dernière vérification — 9 décembre 2026

L'étape 6 dispose désormais de l'archive serveur, de l'historique en direct, de statistiques cumulées et d'un palmarès des vainqueurs sur les 30 dernières éditions. Les huit fonctions privilégiées sont privées ; le client conserve les RPC publiques sous forme de relais invoker. CI #101 et #102 sont réussies.

À cette date, la publication du dernier palmarès était bloquée par la limite de fréquence de l'hébergement initial. Cette attente a depuis été dépassée par la migration vers Cloudflare Pages ; la disponibilité du palmarès doit être confirmée dans la version courante. La finalisation reste ouverte jusqu'aux essais réels. L'export complet hors site de la base Supabase reste également à configurer.


## 2026-12-09 — Chantier d'identité visuelle

- L'écran d'introduction utilise désormais l'image `public/media/Images fond.jpg` comme décor plein écran, avec un voile de contraste.
- Le chantier est limité à la présentation : il ne remplace aucune fonctionnalité du jeu.
- À valider après intégration : CI, affichage responsive sur téléphone/ordinateur, contraste sur l'image réelle et lecture de la vidéo.


## 2026-12-09 — Correction CSS de l'introduction

- Correction du conflit de spécificité : les règles d'arrière-plan des trois thèmes ne doivent plus masquer l'image personnelle.
- L'image `public/media/Images fond.jpg` est maintenant définie dans chaque thème, avec un filtre adapté.
- Validation navigateur et déploiement toujours requis avant de déclarer ce correctif terminé.


## 2026-12-09 — Mise en place de Cloudflare Pages

- Préparation d'une cible d'hébergement supplémentaire Cloudflare Pages avec Next.js en export statique.
- Documentation des paramètres de build, variables Supabase, limites gratuites et critères de bascule dans `DEPLOY_CLOUDFLARE.md`.
- À cette étape historique, le site de production précédent reste actif pendant la validation du build statique et des tests réels sur deux appareils.
- Vérification requise : build statique complet puis tests mobiles et multijoueur à deux appareils.


## 2026-12-09 — Hébergement Cloudflare Workers Static Assets

- La cible Pages envisagée initialement est remplacée par le Worker `hunger-games` déjà présent sur le compte.
- Export Next.js statique vers `out/` et fichier `wrangler.jsonc` sans entrée Worker serveur ; le site doit être servi comme assets statiques, sans consommer le quota journalier des invocations Worker.
- La branche `hosting/cloudflare-pages-static-export` est aussi configurée comme branche de production Cloudflare temporaire pour valider la publication sans modifier `main`.
- CI à valider après ajout du contrôle `wrangler deploy --dry-run` et des limites d'assets.
- Reste obligatoire : première publication, test du site et de tous les médias, test multijoueur réel à deux appareils, reconnexion et archive de fin.
- Ne pas déclarer l'étape 6/6 achevée avant ces tests.


## 2026-12-09 — Publication Cloudflare Pages en cours

- Le projet Pages `hunger-games-multiplayer` est créé, connecté au dépôt et configuré pour l'export Next.js statique.
- Le PR de déploiement a été fusionné dans `main` ; `main` est maintenant la branche de production Pages. Les déploiements de prévisualisation restent désactivés.
- Le Worker créé lors du mauvais parcours Workers est conservé en secours et ne surveille plus la branche de test.
- CI : vérification TypeScript, tests narratifs/finalisation, build, médias et limites Pages (20 000 fichiers, 25 MiB par fichier).
- Publication statique réussie et page publique vérifiée ; médias principaux présents. Restent les tests multijoueurs réels à deux appareils : Realtime, organisateur, sponsors, reconnexion et archive de fin.


## 2026-12-09 — Site public Cloudflare Pages

- Déploiement statique confirmé sur `https://hunger-games-multiplayer.pages.dev`.
- Configuration de production alignée sur la branche `main`, fusion du correctif Cloudflare dans le dépôt principal.
- Aucune Pages Function ; les interactions multijoueurs continuent à passer directement par Supabase depuis le navigateur.
- Vérification GitHub réussie : TypeScript, 40 tests narratifs, 5 tests de finalisation et export HTML/media.
- La gratuité illimitée concerne les requêtes et la bande passante des fichiers statiques ; les builds Cloudflare et le backend Supabase ont leurs quotas propres.
- Restent à réaliser sur appareils réels : deux joueurs distincts, synchronisation en direct, progression de l'organisateur, sponsors, reconnexion et archives.
- Ne pas déclarer l'étape 6/6 achevée avant ces tests.


## Identité visuelle — L’Expiation (9 décembre 2026)

- Le titre public du jeu est désormais **L’Expiation**.
- Le lecteur vidéo d'introduction conserve les mêmes sources, le tirage aléatoire, les commandes sonores et le secours ; seul son habillage devient un téléviseur CRT rétro.
- Les écrans larges gardent l'arrière-plan en plein écran ; les écrans étroits utilisent un cadrage pleine largeur sans déformation ni coupe horizontale.
- La validation visuelle sur appareils physiques reste nécessaire.


## Correction de l'introduction — 9 décembre 2026

- La salle de contrôle ajoutée dans la version 0.7.2 est retirée.
- L'introduction reprend sa composition précédente ; seul le boîtier du lecteur vidéo conserve l'habillage de téléviseur cathodique.
- Toutes les autres parties de l'interface et du jeu sont conservées.
- Vérifier la compilation et le rendu sur Android et Chromebook après publication.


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


## 2026-12-11 — Cloudflare Pages comme hébergement unique

- Cloudflare Pages (`hunger-games-multiplayer`) est la seule cible de publication du site ; la branche de production est `main`.
- Le dépôt conserve un export Next.js statique vers `out/`, sans configuration ni dépendance propre à une autre plateforme d'hébergement.
- La CI vérifie le build statique, les tests du jeu et les médias nécessaires à Cloudflare Pages.
- La validation réelle sur PC et appareils Android, en portrait et paysage, reste à effectuer avant de déclarer la finalisation terminée.
