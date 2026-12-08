# Media du lancement

Le site utilise le fichier suivant au lancement :

`public/media/hunger-games-intro.mp4`

Le composant d'ouverture lit le fichier automatiquement, en muet (restriction habituelle des navigateurs mobiles). Le visiteur peut activer le son puis entrer dans le site ou passer l'introduction.

## Ajouter la video depuis GitHub sur Android

1. Ouvrir le depot `Yoyote84/Hunger-Games-`.
2. Ouvrir le dossier `public/media`.
3. Choisir **Add file** puis **Upload files**.
4. Selectionner la video fournie dans la conversation et la nommer exactement `hunger-games-intro.mp4`.
5. Committer le fichier sur la branche `main`.

Le depot doit alors contenir `public/media/hunger-games-intro.mp4`. Vercel lancera automatiquement un nouveau deploiement.

## Etat actuel

L'ecran d'ouverture et son ecran de repli sont integres. Le fichier MP4 n'est pas encore dans GitHub ; le repli est affiche tant que le fichier n'est pas present. Le statut du projet ne devra etre mis a jour qu'apres verification de lecture sur le site.
