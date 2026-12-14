# 09 — Fond d'introduction de L'Expiation

Le fond actif de l'introduction est désormais **`public/media/fond-intro-expiation.webp`**.

## Direction visuelle

- Illustration fournie pour L'Expiation : jeune femme et bouquet floral sur la partie gauche.
- Espace plus dégagé à droite, conservé pour la télévision et les éléments de l'introduction.
- Image optimisée en WebP à **768 × 576** (environ 33 Ko) pour préserver le rendu artistique tout en limitant le poids téléchargé sur mobile.
- Le visuel est utilisé sur ordinateur et mobile ; les filtres des thèmes Capitole, District et Arène restent légers afin de préserver la luminosité de l'œuvre.

## Remplacer le fond ultérieurement

1. Dépose la nouvelle image dans `public/media/`.
2. Mets à jour le chemin `/media/fond-intro-expiation.webp` dans les règles `.intro-screen` de `app/globals.css`, y compris les variantes de thème et mobile.
3. Vérifie le cadrage sur ordinateur et téléphone.

## Éléments à préserver

- Ne modifie pas `lib/intro.ts` : les vidéos restent sélectionnées aléatoirement pour chaque joueur/visiteur.
- Les commandes de la télévision et le contrôle du son restent inchangés.
- Ne modifie pas les règles du jeu, la simulation, les sponsors ni le multijoueur.
- Les anciens fonds `Images fond.jpg` et `fond-intro-lumineux.svg` restent dans le dépôt comme archives, mais ne sont plus utilisés par l'introduction.
