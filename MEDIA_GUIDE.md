# Media du lancement

Le site attend la video a cet emplacement exact :

`public/media/Intro_HungerGames.mp4`

Le nom respecte les majuscules et le soulignement. L'ancien nom `hunger-games-intro.mp4` n'est plus utilise.

Le composant d'ouverture lit le fichier automatiquement, en muet (restriction habituelle des navigateurs mobiles). Le visiteur peut activer le son puis entrer dans le site ou passer l'introduction.

## Ajouter la video depuis GitHub sur Android

1. Telecharger le fichier `Intro_HungerGames.mp4` fourni dans cette conversation.
2. Ouvrir le depot `Yoyote84/Hunger-Games-`.
3. Ouvrir le dossier `public/media`.
4. Choisir **Add file** puis **Upload files**.
5. Selectionner `Intro_HungerGames.mp4` sans renommer le fichier.
6. Committer sur la branche `main`.

Le depot doit alors contenir `public/media/Intro_HungerGames.mp4`. Vercel lancera automatiquement un nouveau deploiement.

## Etat actuel

L'ecran d'ouverture et son ecran de repli sont integres. Le chemin du composant est maintenant `/media/Intro_HungerGames.mp4`. Le MP4 n'est pas encore dans GitHub ; le repli est affiche tant que le fichier n'est pas present. Le statut du projet ne devra etre mis a jour qu'apres verification de lecture sur le site.
