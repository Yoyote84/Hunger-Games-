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



## Téléviseur cathodique orange — restauration — 9 décembre 2026

- Le cadre PNG externe et ses superpositions sont abandonnés.
- Retour au téléviseur cathodique rétro orange/bois, construit en CSS, avec façade arrondie, encadrement du tube 4:3, panneau latéral, haut-parleur, molettes et voyant.
- La deuxième molette est un vrai bouton interactif : elle active/coupe le son de la vidéo et expose son état via `aria-pressed`.
- Aucun bandeau, cadre de carte, texte d'archive ou contrôle extérieur au téléviseur n'est ajouté.
- Le fond `public/media/Images fond.jpg`, le portrait, les mains, le bouquet, les textes d'accueil et le moteur du jeu ne sont pas modifiés.
- La source vidéo et le mécanisme de sélection restent ceux du projet.


## Fond d'introduction lumineux — 9 décembre 2026

Le nouveau fond actif se trouve dans `public/media/fond-intro-lumineux.svg`. C'est une illustration vectorielle originale réalisée pour le projet : jeune fille aux yeux fermés placée à gauche, robe claire, fleurs blanches et grand espace sauge/ivoire dégagé à droite.

L'ancienne photographie `public/media/Images fond.jpg` est conservée dans le dépôt comme archive, mais elle n'est plus utilisée par l'écran d'introduction. Les filtres très sombres de l'introduction ont été remplacés par des voiles clairs et légers ; les textes ont été passés en tons bruns pour rester lisibles.

La sélection des vidéos aléatoires dans `lib/intro.ts` n'a pas été modifiée. Les règles, les tributs, les simulations, les sponsors et le multijoueur ne sont pas concernés.
