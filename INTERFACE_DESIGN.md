# Charte d’interface canonique — L’Expiation / Ordinateur Panem

Cette charte est la référence unique de toute l’interface. Elle remplace les anciennes directions « Capitol TV », « télévision cathodique », « District 12 » et « Arène botanique ».

## Identité visuelle obligatoire

Le jeu se présente comme un **ordinateur cathodique du Capitole**, une machine informatique de Panem. Ce n’est ni une chaîne de télévision, ni un tableau de bord moderne, ni une collection de pages web indépendantes.

- Boîtier beige-gris patiné, écran CRT 4:3, verre sombre et commandes physiques intégrées.
- Écran : noir charbon/vert profond, phosphore vert doux et texte ivoire.
- Accents : bronze/laiton vieilli pour les titres et repères ; rouge sombre uniquement pour les alertes.
- Typographie lisible : titres sobres à empattement, textes d’interface simples et monospaces pour les données.
- Les rubriques ont chacune leur composition, mais elles appartiennent toutes au même ordinateur et partagent son cadre, sa palette et ses règles de lisibilité.
- Conserver les médias existants du dépôt. Ne pas inventer de logos, d’illustrations, de sons, de vidéos ou d’éléments matériels.

## Règles à ne jamais enfreindre

1. **Ne rien inventer.** Ne jamais ajouter un code d’unité, numéro de canal, terminal, commande, programme, compteur, badge, rôle, bouton ou fonction que le propriétaire du jeu n’a pas demandé.
2. **Pas de seconde direction artistique.** Ne pas réintroduire Capitol TV, une interface de diffusion télévisée, des thèmes colorés alternatifs, des dégradés bleus/violets ou une apparence de tableau de bord SaaS.
3. **Pas de microtexte.** Les textes courants doivent rester à 11 px ou plus sur l’écran du jeu ; les légendes et métadonnées ne descendent pas sous 10 px. Les textes importants, champs et boutons sont plus grands.
4. **Ne jamais comprimer pour faire tenir.** Si un écran est trop chargé, simplifier la présentation ou permettre le défilement vertical. Ne pas masquer des résultats, couper des descriptions ou réduire les caractères à 5–7 px.
5. **Épurer sans casser.** Retirer les doublons visuels et le code mort seulement après avoir vérifié ses usages. Ne pas modifier les règles, données, permissions, sauvegardes, états de partie, narration ou synchronisation sans demande explicite.
6. **Ne pas simuler de vrais joueurs.** En Multijoueur, les mentors sont les joueurs humains présents dans le salon. Les dialogues fictifs locaux sont réservés au Solo et au Créatif, et doivent être identifiés comme simulés.
7. **Une navigation continue.** Tous les écrans, fenêtres, formulaires, overlays et sous-écrans restent dans la même coque de l’ordinateur Panem. Entrer dans une rubrique ou lancer une partie ne doit jamais faire revenir une ancienne interface.

## Adaptations d’écran

- **PC :** conserver la vitre cathodique au ratio 4:3. Le boîtier, les commandes et les panneaux annexes restent visibles sans déformer l’écran.
- **Android portrait :** interface tactile, commandes physiques accessibles, contenu scrollable dans la vitre et panneaux latéraux utilisables.
- **Android paysage :** l’édition mobile reste verrouillée en portrait. L’édition PC conserve son propre comportement.
- Les transitions entre menu, préparation, compte à rebours, arène, TRIBUT, LIN, paramètres, archives, districts, formulaires et fenêtres doivent conserver le même habillage.

## Éléments fonctionnels déjà établis

- **TRIBUT :** dossier complet des tributs du district du mentor, état, ressources, soutiens et chronologie de chaque étape.
- **LIN :** carte de l’arène, journal du direct et conversations selon le mode. Les salons multijoueurs n’affichent que les mentors humains réels.
- **Créatif :** le choix du district et du tribut représentant est affiché comme un écran du PC Panem. La présentation des sponsors garde la même identité et reste entièrement lisible.
- **Sponsors :** les écrans de colis, le destinataire, les crédits et les transferts appartiennent au matériel de l’ordinateur ; les textes doivent rester lisibles.
- **Multijoueur :** le joueur est mentor, inscrit son propre tribut, choisit le représentant de son district avec les autres mentors, puis participe aux étapes communes de la salle.

## Vérification obligatoire avant publication

1. Rechercher les termes et composants ajoutés sans demande, les anciennes chartes et les règles de style mortes.
2. Contrôler les doublons, les textes coupés, les contrastes faibles et les tailles de caractères.
3. Tester les transitions : menu → rubrique → préparation → compte à rebours → partie → TRIBUT/LIN → retour.
4. Vérifier PC, Android portrait et le verrouillage Android paysage.
5. Exécuter TypeScript, les contrôles d’interface, les tests narratifs, Solo, districts, tributs, Multijoueur et le build.
6. Ne déclarer une vérification visuelle réelle que si un navigateur ou appareil a effectivement été utilisé.

Toute modification future doit respecter cette charte avant de créer ou changer un composant visuel.
