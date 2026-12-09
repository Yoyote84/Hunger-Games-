# L’Expiation — modifications manuelles en français

Ce dossier est ton atelier de référence pour personnaliser toi-même l'application, directement dans le dépôt GitHub.

**Périmètre volontairement limité :**
- modifier les couleurs, les ambiances et les styles ;
- changer les textes affichés aux joueurs ;
- remplacer ou ajouter des images, vidéos et sons ;
- ajouter des blocs purement visuels dans les écrans ;
- tester puis publier tes changements.

Les exemples de code sont des modèles à copier. Les fichiers placés dans `EXEMPLES/` ne sont pas chargés par le jeu : ils ne changent rien tant que tu ne les copies pas dans le fichier indiqué.

## Commencer ici

1. [01 — Les fichiers que tu peux modifier](./01_FICHIERS_MODIFIABLES.md)
2. [02 — Couleurs et ambiances](./02_COULEURS_ET_AMBIANCES.md)
3. [03 — Textes visibles](./03_TEXTES_VISIBLES.md)
4. [04 — Images, vidéos et sons](./04_IMAGES_VIDEOS_SONS.md)
5. [05 — Ajouter un bloc visuel](./05_AJOUTER_UN_BLOC_VISUEL.md)
6. [06 — Les douze identités chromatiques](./06_PALETTE_DES_DISTRICTS.md)
7. [07 — Vérifier et publier sur Cloudflare](./07_TESTER_ET_PUBLIER.md)
8. [08 — Modèle pour demander un nouvel élément](./08_MODELE_DE_DEMANDE.md)
9. [09 — Fond d'introduction lumineux](./09_FOND_INTRO_LUMINEUX.md)
9. [Exemples de styles CSS](./EXEMPLES/ajouts-visuels.css)
10. [Exemple de bloc à intégrer](./EXEMPLES/bloc-visuel.jsx.txt)

## Important

Le jeu utilise Next.js, React, TypeScript et Supabase. Il est donc normal que certains noms techniques restent en anglais : ils doivent correspondre exactement aux noms attendus par l'application. Les explications, les commentaires et les textes d'exemple de ce dossier sont en français.

**Tu peux modifier l'apparence sans modifier les règles.** Pour éviter une panne, ne change pas les fonctions de simulation, les données des parties, les autorisations Supabase ou les fichiers de configuration technique sans consigne précise.

La sélection des vidéos d'introduction reste aléatoire pour chaque visiteur. Ne remplace pas cette sélection par une vidéo fixe.
