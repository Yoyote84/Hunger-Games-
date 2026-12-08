# Feuille de route — Hunger Games Multiplayer

Le travail avance une etape a la fois. Une etape n'est validee qu'apres verification reelle du code et des fonctionnalites.

## Etape 1/6 — Fondation du site
Architecture, interface, navigation, configuration et base technique.
- Next.js App Router et TypeScript
- Interface responsive en francais
- Tableau de bord, navigation et regles initiales
- Preparation du deploiement Vercel

**Statut : dépôt relié à Vercel et déploiement vérifié ; validation du parcours dans un navigateur mobile/ordinateur reste requise.**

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
- 25 événements fixes, tirés par poids selon la phase et les aptitudes
- Éliminations, blessures, soins, alliances et chronologie conservée
- Progression automatique configurable, 15 secondes par défaut (8 à 60), pause/reprise et passage manuel immédiat
- Son de canon configurable, lu à chaque événement d'élimination via `public/audio/canon/canon.mp3`
- Taille des parties de 2 à 48 tributs
- 12 districts fixes ; chaque tribut choisit un district de 1 à 12 et plusieurs tributs peuvent partager un district
- Réserve de personnages non sélectionnés conservée

**Statut : moteur intégré avec défilement automatique et groupes configurables ; tests CI et validation dans un navigateur réel à confirmer pour cette mise à jour. La synchronisation entre appareils reste à l'étape 5.**

## Etape 4/6 — Generateur d'arenes
- Tirage aleatoire d'un biome
- Biomes et cartes propres a chaque partie
- Meteo, ressources, dangers et evenements specifiques

**Statut : a venir.**

## Etape 5/6 — Multijoueur
- Comptes ou acces invites
- Codes de partie et inscriptions
- Organisateur, joueurs et spectateurs
- Synchronisation de la timeline avec Supabase Realtime
- Meme evenement visible pour tous les participants

**Statut : a venir.**

## Etape 6/6 — Finalisation
- Sauvegardes serveur et reprise de partie
- Historique, statistiques et classement
- Securite, controle d'acces et validation des actions
- Tests complets, deploiement et documentation

**Statut : a venir.**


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
- Un MP3 de canon peut être ajouté dans `public/audio/canon/canon.mp3` et est joué à chaque élimination.
