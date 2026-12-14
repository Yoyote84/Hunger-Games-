# 08 — Modèle pour demander une modification ciblée

Utilise ce modèle lorsque tu souhaites ajouter ou modifier un élément du jeu. Il sert surtout à éviter qu'une demande limitée entraîne des changements ailleurs.

## Demande de modification

**Écran concerné :**  
Accueil / Introduction / Fondation / Tributs / Simulation / Multijoueur / Station Panem / Configuration / autre.

**Élément exact à modifier :**  
Exemple : le bouton « Démarrer », uniquement.

**Résultat attendu :**  
Décris précisément ce qui doit changer.

**Ce qui doit rester strictement identique :**  
Exemple : les autres boutons, menus, animations, sons, vidéos, navigation, sauvegardes, règles de simulation et affichage mobile.

**Portée des appareils :**  
PC / Android / les deux.

**Fichier concerné si tu le connais :**  
Laisse vide si tu ne sais pas.

## Règle d'intervention

- Identifier le composant qui possède l'élément avant de coder.
- Autoriser uniquement les fichiers nécessaires à cet élément.
- Ne pas modifier un composant voisin, un style global ou un état partagé pour une retouche locale.
- Ne pas faire de refactor ou de nettoyage sans rapport avec la demande.
- Justifier tout débordement indispensable et tester les éléments qui partagent le code modifié.

## Vérifications attendues

- Comparer la liste des fichiers modifiés au périmètre annoncé.
- Vérifier le comportement demandé et les éléments explicitement préservés.
- Exécuter les tests ciblés, TypeScript et le build adapté.
- Indiquer clairement les éventuels effets de bord impossibles à éviter.

Tu peux joindre une capture d'écran et entourer l'endroit exact à modifier.
