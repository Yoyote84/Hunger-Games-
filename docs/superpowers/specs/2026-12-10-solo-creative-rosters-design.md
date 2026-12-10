# Organisation des tributs Solo, Créatif et Commémoration

## Intention

Clarifier trois usages qui ne doivent jamais partager le même registre : le personnage personnel du joueur en Solo, les personnages enregistrés pour le mode Créatif et les personnages personnels tombés pendant une partie Solo classique. Le but est de lancer rapidement une partie complète sans transformer les adversaires générés en fiches personnelles persistantes.

## Décisions fonctionnelles

- Le Solo classique possède un seul personnage personnel actif, affecté à un seul district.
- Dans **Districts**, deux sous-onglets sont séparés : **Dossier des tributs** (personnage Solo affecté) et **Tributs enregistrés** (fiches préparées mais non affectées). Une fiche de réserve peut être affectée plus tard ; l'affectation remplace l'éventuel personnage Solo actif en le renvoyant dans la réserve.
- Le lancement Solo propose **23 tributs générés** ou **47 tributs générés**. Le personnage du joueur est ajouté au groupe, ce qui donne respectivement 24 participants (2 par district) ou 48 participants (4 par district). Le personnage du joueur compte dans son district.
- Les adversaires générés sont créés localement, sans IA. Ils disposent d'un nom, d'un âge, d'un district, d'un portrait facultatif, d'une description, de statistiques, de traits et d'une biographie aléatoires cohérentes. Ils sont conservés dans l'instantané de la simulation pour que la partie survive à une actualisation, mais ne rejoignent jamais les registres personnels.
- **Commémoration** ne reçoit que le personnage personnel du joueur du Solo classique lorsqu'il est éliminé. Son portrait, sa biographie et les informations de l'élimination sont conservés par district ; sa fiche disparaît alors du registre actif.
- Les adversaires générés ne vont jamais dans Commémoration. Les morts du mode Créatif n'y vont jamais non plus.
- **Créatif**, depuis le menu `C:\> HUNGER GAMES`, dispose de son propre registre persistant. Le joueur peut y créer, modifier, dupliquer, sélectionner et lancer plusieurs personnages. Les personnages morts restent dans ce registre Créatif et ne sont pas ajoutés à Commémoration.
- Les simulations Solo et Créatif gardent des instantanés de leurs participants propres à la simulation ; les parties multijoueur conservent leur contrat existant.
- Le moteur narratif et la génération des biographies restent hors ligne et préécrits/aléatoires ; aucune API d'IA n'est ajoutée.

## Approches envisagées

1. Mélanger les tributs générés et créés dans `GameState.tributes`, puis tenter de filtrer les morts au moment de l'affichage. Rejetée : les adversaires risqueraient d'être sauvegardés comme personnages et les décès de contaminer les registres.
2. Stocker les adversaires générés uniquement en mémoire React. Rejetée : une actualisation ferait perdre une simulation en cours.
3. Séparer les collections personnelles, la réserve et le registre Créatif, et intégrer un instantané des participants à chaque simulation. **Approche retenue** : les adversaires sont sauvegardés uniquement avec la simulation en cours, les fiches du mode Créatif restent isolées, et la Commémoration a une règle d'éligibilité explicite.

## Contraintes et limites

- Le maximum d'une simulation reste de 48 participants.
- Les 12 districts sont toujours présents et une répartition automatique 2 ou 4 participants par district est garantie pour le Solo rapide.
- Une partie Créative sélectionne de 2 à 48 fiches enregistrées.
- La compatibilité avec les anciennes sauvegardes doit être conservée ; les anciennes fiches Solo supplémentaires passent en réserve plutôt que d'être supprimées.
- Aucun changement de direction artistique : les nouveaux écrans réutilisent l'interface bleue/CRT existante et restent adaptés PC, Android portrait et paysage.
- Aucun changement au protocole réseau multijoueur.

## Hors périmètre

- Génération par IA, appels réseau ou dépendance externe.
- Archivage des décès des adversaires générés ou des personnages Créatifs dans Commémoration.
- Modification des règles de combat ou de la bibliothèque d'événements.

## Vérification attendue

- Tests unitaires de la répartition 24/48, des données aléatoires complètes et uniques, de la séparation Créatif/Solo et de l'éligibilité Commémoration.
- TypeScript, contrôle de cohérence des interfaces, tests narratifs, tests multijoueur, tests de finalisation et build Next.js.
- Revue des changements pour les vues PC, Android portrait et paysage. Les vérifications automatisées ne remplacent pas un test visuel réel sur appareil.
