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


## Téléviseur de l'introduction — PNG détouré — 9 décembre 2026

- Le téléviseur dessiné en CSS est remplacé par un cadre PNG transparent trouvé sur le Web : « Old Tv Frame Png, Transparent Png ».
- Source de l'image : https://www.vhv.rs/viewpic/iiwiR_old-tv-frame-png-transparent-png/
- Fichier utilisé : https://www.vhv.rs/dpng/d/1-13269_old-tv-frame-png-transparent-png.png
- Métadonnées indiquées par la source : 1020 × 608 px, contributeur « St Augustine Record », licence « Personal Use Only ».
- La vidéo est placée sous le PNG et apparaît à travers l'ouverture transparente de l'écran. La commande sonore reste cliquable sur le panneau de la télévision.
- Le fichier original `public/media/Images fond.jpg` n'est pas modifié : portrait, mains, bouquet, couleurs et texture du décor sont conservés.
- Aucun cadre de carte, texte ou décoration extérieure n'est ajouté autour de la télévision. La position reste dans la zone de droite, avec une légère remontée.
- L'image reste hébergée par VHV ; le rendu dépend donc de la disponibilité de cette source externe.


## Remplacement du cadre TV après contrôle visuel — 9 décembre 2026

- Le premier PNG VHV était incorrect : le damier de prévisualisation apparaissait dans la page et la vidéo était masquée. Cette source est abandonnée.
- Nouveau cadre PNG trouvé sur PNGAAA : https://www.pngaaa.com/detail/462555 ; image directe : https://image.pngaaa.com/555/462555-middle.png
- La fiche PNGAAA annonce une image PNG 631 × 424 avec arrière-plan transparent et une licence « Non-commercial Use ».
- Les proportions du cadre et la zone vidéo ont été ajustées à cette nouvelle source.
- Le fond `public/media/Images fond.jpg` reste inchangé. Aucun pixel du portrait, des mains, du bouquet ou du mur n'est retouché.
- Vérification visuelle de la transparence et de la vidéo nécessaire avant de déclarer ce rendu définitif.


## Calage de la vidéo sur le téléviseur PNG — 9 décembre 2026

- Le PNG TV retenu a un fond transparent autour du boîtier, mais sa vitre contient un damier de remplacement opaque.
- La vidéo est donc placée au-dessus de cette zone de vitre et sous la façade du téléviseur, pour masquer le damier sans recouvrir le cadre.
- Le bouton de son reste au-dessus du poste et garde son comportement.
- Ombre du téléviseur renforcée légèrement, sans carte ni encadrement rectangulaire autour de la composition.
- Le fond original et tous les éléments du portrait restent inchangés.
- Contrôle visuel après publication requis : vidéo dans la vitre, aucun damier apparent.
