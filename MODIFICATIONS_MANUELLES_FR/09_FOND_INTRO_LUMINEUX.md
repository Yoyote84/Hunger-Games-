# 09 — Fond d'introduction lumineux

Le fond actif est le fichier `public/media/fond-intro-lumineux.svg`.

## Ce qui est prévu dans cette version

- Une jeune fille aux yeux fermés, installée sur la partie gauche.
- Des cheveux bruns, une robe claire et un bouquet de fleurs blanches.
- Un fond sauge et ivoire lumineux, avec de l'espace libre à droite.
- Un rendu illustré original, créé spécialement pour le dépôt, sans reprendre la photographie précédente.

## Modifier l'image plus tard

1. Ouvre le fichier `public/media/fond-intro-lumineux.svg`.
2. Pour remplacer totalement le visuel, dépose une nouvelle image dans `public/media/`.
3. Ouvre `app/globals.css`.
4. Dans la section « Fond d'introduction lumineux », remplace uniquement le chemin `/media/fond-intro-lumineux.svg` par le nouveau chemin.
5. Conserve les règles de luminosité et les couleurs de texte tant que le nouveau fond reste clair.

## Ce qui ne doit pas être modifié ici

- Ne touche pas à `lib/intro.ts` : il conserve le tirage aléatoire des vidéos pour chaque visiteur.
- Ne modifie pas les fonctions de simulation, les tributs, les sponsors ou le multijoueur.
- Le fichier précédent `Images fond.jpg` est conservé comme archive, mais n'est plus chargé pour l'introduction.
