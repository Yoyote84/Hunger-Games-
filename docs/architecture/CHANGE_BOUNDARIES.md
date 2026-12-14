# Contrat de modification — périmètre et non-régression

## Objectif

Une demande ciblée doit produire une modification ciblée. Le fait qu'un écran soit composé de nombreux éléments ne donne pas le droit de modifier ses voisins. Le découpage en modules doit réduire les effets de bord, pas créer une raison de refaire le reste.

## Avant de coder

Créer mentalement ou dans la PR une fiche de périmètre :

| Champ | Question à résoudre |
|---|---|
| Cible | Quel bouton, panneau, texte, son, écran ou règle est explicitement demandé ? |
| Propriétaire | Quel composant ou module possède réellement cette cible ? |
| Autorisé | Quels fichiers sont nécessaires à cette modification précise ? |
| Préservé | Quels éléments doivent rester identiques ? |
| Risques | Quels styles, états, effets, événements ou contrats sont partagés ? |
| Tests | Quel test démontre le changement et quels tests protègent les voisins ? |

Ne pas commencer par modifier le composant le plus gros. Commencer par retrouver le propriétaire de l'élément.

## Choisir la bonne frontière

### Un bouton ou un contrôle
Modifier son composant propriétaire et son style local. Ne pas modifier les autres contrôles, le menu parent, la navigation, le moteur ou la feuille globale pour une simple retouche d'apparence.

### Un écran ou un panneau
Modifier le composant de cet écran. Ne toucher au layout commun que si le changement doit réellement s'appliquer à plusieurs écrans.

### Une règle de simulation
Modifier le module métier concerné dans lib/simulation/ ou lib/tributes/, et ses tests. Ne pas retoucher les composants visuels sauf si la donnée affichée doit aussi évoluer.

### Un son, une vidéo ou une animation
Modifier le contrôleur ou lecteur responsable. Préserver les fichiers médias, les chemins, les déclencheurs et le rendu visuel des médias sauf demande contraire.

### Une préférence PC ou Android
Garder les différences dans les CSS Modules et compositions de plateforme respectifs. Une demande limitée à une plateforme ne doit pas altérer l'autre.

## Prévention des effets de bord

- Ne pas utiliser un sélecteur global ou une classe générique pour atteindre un seul élément.
- Ne pas lier plusieurs éléments indépendants à un même état React uniquement pour simplifier le code.
- Ne pas déplacer un état local vers le parent sans nécessité fonctionnelle.
- Ne pas changer une valeur par défaut, un effet de montage, un événement clavier, une route, une clé de stockage ou une API qui n'est pas dans la demande.
- Ne pas faire de refactor opportuniste, de reformatage massif ou de remplacement de bibliothèque pendant une demande ciblée.
- Ne pas changer les chemins sous public/ : ils peuvent être référencés par les lecteurs, animations, scripts et manifestes.
- Si du code partagé doit être modifié, rechercher ses consommateurs et ajouter des tests de non-régression pour eux.

## Après le changement

1. Lire le diff complet, pas seulement le résumé.
2. Vérifier que chaque fichier modifié est autorisé par le périmètre écrit dans la PR.
3. Vérifier l'élément demandé dans le contexte PC/Android pertinent.
4. Tester les fonctions voisines explicitement marquées comme préservées.
5. Exécuter TypeScript, les tests du domaine et le build pour une modification structurelle.
6. Dans le résumé, lister les fichiers touchés, les fichiers volontairement laissés intacts et les contrôles réellement passés.

## Refactor progressif

Les grands composants comme HungerGamesApp.tsx et PixiWorkspaceCanvas.tsx seront extraits par responsabilités, petit à petit. Une extraction doit d'abord établir les props/événements et les états possédés. Elle doit conserver le comportement observable et ajouter un test avant de passer à la fonctionnalité suivante. Il est interdit de combiner une extraction avec une refonte visuelle non demandée.

## Contrôle automatisé

Le workflow CI lit les rubriques « Objectif exact », « Fichiers autorisés », « Ce qui doit rester inchangé » et « Tests / vérifications prévues » de la description d'une PR. Chaque chemin modifié doit correspondre à un chemin ou motif explicitement autorisé. Une PR qui élargit son diff sans mettre à jour et justifier son périmètre est refusée par le contrôle. Toute évolution de la liste des fichiers doit être inscrite dans la description de la PR avant le prochain déclenchement CI, afin que le contrôle travaille toujours sur le périmètre à jour.
