# PANEM OS — cahier des charges de la refonte intégrale de l'interface

> **Document canonique.** Ce document remplace les anciennes consignes qui séparaient « Panem, l'ordinateur » et « L'Expiation, l'application de jeu ». Cette séparation n'est plus valable. PANEM OS est le système dédié aux Hunger Games ; il n'existe aucune application Hunger Games à lancer à l'intérieur de PANEM OS.

## 1. Intention produit

PANEM OS est l'environnement complet dans lequel les Hunger Games se préparent, se déroulent, se suivent et s'archivent. L'interface du jeu **est** l'interface de PANEM OS.

Il ne faut donc pas :
- afficher un bureau générique puis une tuile « Hunger Games » ou « L'Expiation » ;
- conserver les anciens écrans de jeu en les recolorant simplement ;
- juxtaposer un habillage de système d'exploitation et l'ancienne interface du jeu ;
- transformer les fonctions du jeu en une collection de fenêtres d'applications sans cohérence.

Après le démarrage, l'utilisateur arrive dans le centre de commandement de PANEM OS. Les modules de jeu sont des fonctions natives du système : ils ne sont ni des applications tierces, ni un jeu séparé.

## 2. Ce qui doit être refait et ce qui doit être conservé

### À reconstruire intégralement

- La hiérarchie des écrans et le parcours de navigation.
- Le centre de commandement et l'accueil après démarrage.
- Les écrans de sélection et de préparation d'une édition.
- Les interfaces des tributs, districts et mentors.
- Les interfaces de création et de gestion des personnages.
- La régie de l'arène, le direct, les observations et les commandes de simulation.
- Le bureau des sponsors et l'envoi des colis.
- Le réseau et les salles multijoueurs.
- Les archives, chroniques, commémorations, encyclopédies et réglages.
- Les menus, panneaux, contrôles, cartes, listes, formulaires, transitions, retours visuels et états vides.
- Les compositions PC et Android : même identité, mais dispositions adaptées à chaque écran.

Une simple modification de couleurs, de polices, de bordures ou de libellés n'est pas une refonte.

### À préserver intégralement

La reconstruction porte sur la présentation et l'organisation. Elle ne doit pas détruire le travail fonctionnel déjà réalisé :

- moteur de simulation, règles, événements, déterminisme, graine et reproductibilité ;
- tributs, fiches, portraits, attributs, relations, blessures, besoins, inventaires et conséquences ;
- districts, profils, ressources et encyclopédie ;
- mentors, droits par district, décisions et stratégie ;
- arènes, biomes, météo, dangers, ressources et événements personnalisés ;
- sponsors, fonds séparés, catalogues, prix, colis, envois et livraisons ;
- modes solo, créatif et multijoueur, rôles, salons, votes et synchronisation ;
- persistance, sauvegardes, reprises, historiques, archives et commémorations ;
- Supabase, authentification, autorisations, schémas SQL et temps réel ;
- PixiJS, médias, portraits, sons, musiques, vidéos, animations, intro et compte à rebours ;
- châssis et commandes physiques de la Station Panem, ainsi que leurs liaisons ;
- comportement PC et Android.

Les composants actuels peuvent servir d'adaptateurs temporaires vers les données et actions. Leur apparence historique n'est pas une contrainte à conserver. Un composant ancien n'est supprimé qu'après migration de toutes ses interactions et vérification de non-régression.

## 3. Direction artistique — références visuelles de l'utilisateur

Les neuf images de référence envoyées le 15 décembre 2026 constituent la source de vérité visuelle de cette refonte. La capture de l'ancien écran olive/beige avec ses tuiles d'application est explicitement rejetée comme modèle. Il ne faut ni la reproduire ni simplement la recolorer.

PANEM OS doit évoquer une station informatique spécialisée du Capitole, mélangeant logiciels des années 1980, systèmes de surveillance, terminaux classifiés et infographie technique rétrofuturiste.

### Langage graphique commun

- **Fonds :** noir profond, graphite et bleu-noir très sombre ; éviter les grandes surfaces crème ou papier.
- **Couleurs de signal :** vert phosphore, ambre/jaune terminal, cyan et turquoise, avec corail/rose pour alertes et états critiques. Les accents restent lumineux, mais leur usage est hiérarchisé.
- **Typographie :** monospace lisible pour la majorité des interfaces, codes, horodatages et journaux ; titres condensés ou pixelisés selon le module. Les textes français restent parfaitement lisibles.
- **Structure :** fenêtres rétro superposées, bandeaux d'état, cadres rectangulaires fins, séparateurs techniques, listes de fichiers, barres de commandes, boutons physiques stylisés et icônes pixel-art.
- **Effets CRT :** balayage horizontal discret, léger phosphore, grain maîtrisé, halo lumineux localisé et petites imperfections d'écran. Aucun filtre ne doit réduire le contraste ou la lisibilité.
- **Infographie :** grilles de perspective, trajectoires, radar, graphiques, jauges, formes géométriques, signaux, cartes tactiques et reliefs filaires 3D.
- **Matérialité Capitole :** plaques signalétiques, identifiants de terminal, références de dossiers, cachets administratifs et quelques détails laiton/papier peuvent compléter l'ensemble. Ils ne doivent pas ramener l'interface à un bureau beige ou à des cartes de bibliothèque.

### Identité par famille de modules

| Famille | Traitement attendu |
|---|---|
| Bureau PANEM OS et explorateur | Bureau informatique 1980s, fenêtres indépendantes, icônes pixel-art, listes de fichiers, barre système et menu contextuel. |
| Centre de commandement | Dashboard multi-panneaux, informations système, état des éditions, journaux et raccourcis natifs. |
| Régie et surveillance des arènes | Bleu-noir, cyan/vert, alertes corail, radar, grilles tactiques, données de diffusion et cartes filaires. |
| Tributs et administration | Dossiers sécurisés et registres informatiques, profils, statistiques, données autorisées, journaux et indicateurs. |
| Mentors et réseau | Terminaux phosphore vert, communications, files de messages, états de connexion et journaux horodatés. |
| Archives et bibliothèque | Explorateur rétro, dossiers classés, fenêtres de consultation, listes d'événements et chronologies. |
| Sponsors et ressources | Terminaux ambre, comptes, transferts, confirmations et suivis de livraison. |

Ces familles partagent les mêmes règles de grille, typographie, bordure, interaction et animations. Il ne faut pas multiplier des thèmes arbitraires ou des palettes incohérentes.

### PC et Android

- **PC :** exploiter les surfaces larges avec des panneaux simultanés, fenêtres, listes et visualisations denses ; préserver la lisibilité et la hiérarchie. La station conserve ses contraintes matérielles déjà présentes.
- **Android :** reconstruire les compositions en portrait, en panneaux empilés ou onglets adaptés, avec des cibles tactiles confortables. Ne pas réduire la maquette PC et ne pas couper les modules hors écran.
- Les données affichées, actions et autorisations restent identiques entre plateformes ; seule leur composition change.

### À éviter

- la capture d'écran olive/beige rejetée par l'utilisateur ;
- le simple remplacement des couleurs des anciennes pages ;
- le bureau Windows générique ou les cartes SaaS standards ;
- les tuiles papier/beige comme navigation principale ;
- les néons décoratifs sans hiérarchie, le cyberpunk générique et les hologrammes sans fonction ;
- les panneaux flottants sans logique, les effets CRT excessifs et les textes minuscules.

Chaque écran doit être réellement recomposé selon sa fonction. Une refonte n'est validée que lorsque la composition, l'information, les commandes, les interactions et les états de l'écran ont été retravaillés, pas seulement sa palette.

## 4. Architecture fonctionnelle cible

La navigation principale est une navigation système persistante, pas un lanceur d'applications.

| Module natif PANEM OS | Rôle et fonctions |
|---|---|
| Centre de commandement | État de la station, édition active, reprendre ou préparer une édition, transmissions récentes, accès rapide aux opérations principales. |
| Bureau des éditions | Choisir Solo, Créatif ou Multijoueur ; créer une édition et suivre son cycle de préparation. |
| Registre des tributs | Consulter, créer, modifier, classer et sélectionner les dossiers de tributs. |
| Administration des districts | Profils, spécialités, ressources, histoire, sélection et dossiers des districts. |
| Poste du mentor | District du joueur, tribut représenté, observations autorisées, relations, stratégie, colis reçus et décisions accessibles. |
| Régie des arènes | Sélection et préparation de l'arène, paramètres, compte à rebours, direct, progression et commandes autorisées. |
| Réseau de surveillance | Événements retransmis, chronologie, informations publiques et séparation stricte entre faits visibles et états internes secrets. |
| Bureau des sponsors | Catalogue, réputation, fonds propres du district, sélection du destinataire, commande et suivi des livraisons. |
| Réseau des mentors | Création/rejointure de salon, présence des joueurs humains, rôles, choix, votes, messages et synchronisation. |
| Atelier de création | Personnages et éditions personnalisés, réserves, composition du roster et événements conditionnels. |
| Archives nationales | Éditions sauvegardées et terminées, chroniques détaillées, classements et commémorations. |
| Bibliothèque de Panem | Règlement, encyclopédie des districts, atlas des biomes et documentation des sponsors. |
| Administration système | Paramètres PANEM OS, audio, affichage, accessibilité, sauvegarde et diagnostic. |

Les outils techniques comme terminal, explorateur et lecteur de médias peuvent exister comme utilitaires natifs. Ils ne doivent jamais devenir le point d'entrée obligatoire du jeu ni remplacer les modules précédents.

## 5. Parcours de jeu cible

### Démarrage
Allumage et séquences audio/vidéo existantes, puis arrivée directe dans le centre de commandement. Aucune étape ne demande de lancer une application « Hunger Games ».

### Nouvelle édition
Le parcours accompagne le joueur sans le perdre dans des menus indépendants : choix du mode, constitution ou sélection des tributs, attribution du district mentor, sélection de l'arène, configuration autorisée, présentation des sponsors, compte à rebours, puis ouverture du direct.

### Pendant les Jeux
Le joueur reste dans PANEM OS. Il passe du direct au poste de mentor, au registre des observations, au bureau des sponsors et au réseau sans perdre la partie ni réinitialiser son contexte. Les commandes affichées dépendent du rôle et des droits effectifs.

### Fin et reprise
La fin de partie produit les archives et commémorations existantes. Une édition sauvegardée peut être reprise selon les règles actuelles, sans perte de graine, de chronologie ou de données.

## 6. Information et réalisme du mentor

L'interface ne doit pas révéler au mentor des informations que son rôle ne lui permet pas de connaître. Les données internes du simulateur ne deviennent pas automatiquement des indicateurs visibles.

- Distinguer une observation publique, une déclaration officielle, une information de district et une donnée privée du moteur.
- Ne pas exposer les coordonnées ou inventaires secrets, besoins internes, diagnostics ou statistiques cachées sans règle explicite qui les rend visibles.
- Les commandes doivent être conditionnées par le rôle, le district, l'état de la partie et les permissions.
- En multijoueur, les mentors affichés sont les joueurs humains réellement connectés ; ne pas inventer de participants.

## 7. Architecture technique de présentation

- Le moteur métier et l'état global restent dans leurs couches actuelles tant qu'une migration spécifique n'est pas nécessaire.
- React conserve orchestration, navigation, état, formulaires, accès Supabase et interactions.
- PixiJS 8 + @pixi/react + @pixi/layout restent le moteur de rendu des scènes, panneaux, contrôles, transitions et compositions principales.
- Le DOM accessible reste autorisé pour les formulaires complexes, la saisie clavier, la messagerie et les parcours où l'accessibilité native est préférable ; ces éléments doivent reprendre le design PANEM OS.
- Les anciennes vues peuvent être migrées module par module, mais aucune ancienne page générique ne doit rester le rendu final derrière une nouvelle barre de navigation.
- Les modules doivent utiliser des contrats de props et d'actions explicites. La navigation visuelle ne doit pas dupliquer la logique de simulation.
- Les états PC et Android partagent les mêmes fonctions et le même langage visuel, mais peuvent avoir des compositions distinctes.
- L'écran PC respecte la zone d'affichage prévue par la Station Panem. Android conserve une composition portrait, des zones tactiles confortables, du défilement et des listes paginées.

## 8. Matrice de migration obligatoire

Pour chaque fonction existante, tenir une correspondance vérifiable entre :
1. l'écran ou composant actuel ;
2. les données, callbacks, permissions et effets métier qu'il utilise ;
3. le nouveau module PANEM OS qui les reprend ;
4. les tests de non-régression correspondants ;
5. le statut de migration PC et Android.

Aucune fonctionnalité ne doit être déclarée migrée si seule sa présentation est dessinée sans son action réelle. Aucun ancien composant ne doit être supprimé si une interaction, une route, une commande physique ou une reprise de sauvegarde en dépend encore.

## 9. Vérifications de livraison

Obligatoire avant toute fusion :
- TypeScript, lint et build de production ;
- tests du moteur, des règles, de la narration et des événements conditionnels ;
- tests Solo et hors ligne, création/reprise de partie et sauvegardes ;
- tests des tributs, districts, mentors, arènes, sponsors et archives ;
- tests multijoueur, rôles, permissions, salons, messages et temps réel Supabase ;
- tests de toutes les commandes physiques, audio, musique, vidéos, transitions et compte à rebours ;
- contrôle des parcours de chaque module sur PC et Android portrait ;
- contrôle qu'aucun point d'entrée « application Hunger Games » ou « L'Expiation » ne subsiste ;
- contrôle visuel réel dans un navigateur/appareil lorsque cet environnement est disponible. Ne jamais prétendre qu'un test visuel matériel a été effectué sans l'avoir fait.

## 10. Critère final d'acceptation

À l'ouverture, l'utilisateur voit et utilise **PANEM OS**, pas un ordinateur générique qui héberge un jeu. Il peut administrer et jouer aux Hunger Games directement depuis les modules natifs du système. Toute l'expérience appartient à une seule identité visuelle cohérente, tout en conservant les fonctions, contenus, données et systèmes déjà développés.
