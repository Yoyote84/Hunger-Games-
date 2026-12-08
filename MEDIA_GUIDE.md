# Media du lancement

Le fichier video est deja present dans le depot a cet emplacement exact :

`public/media/Intro_HungerGames.mp4`

Le doublon `hunger-games-intro.mp4` a ete supprime. Ne pas reintroduire cet ancien nom.

Le composant d'ouverture lit le fichier automatiquement, en muet (restriction habituelle des navigateurs mobiles). Le visiteur peut activer le son puis entrer dans le site ou passer l'introduction.

## Verifier le media

1. Ouvrir le depot `Yoyote84/Hunger-Games-`.
2. Aller dans le dossier `public/media`.
3. Verifier que seul `Intro_HungerGames.mp4` est conserve (en plus du fichier technique `.gitkeep`).
4. Une fois Vercel redeploye, ouvrir le site sur Android.
5. Verifier la lecture muette, le bouton d'activation du son et le bouton « Entrer dans Panem ».

## Etat actuel

Le fichier existe dans GitHub sur la branche `main` (1 532 090 octets). Le code de lancement utilise `/media/Intro_HungerGames.mp4`. La lecture sur un vrai navigateur mobile reste a confirmer.
