# Organisation des médias vidéo

Les vidéos du lancement et de l'écran cathodique sont rangées dans des dossiers dédiés sous `public/media`.

## Écran cathodique — titre et verrouillage

Fichier actif :

```text
public/media/Pc verrouillage/Rue-fond2.mp4
```

Le lecteur du titre utilise le chemin public `/media/Pc%20verrouillage/Rue-fond2.mp4`.

## Introduction — vidéos de Panem

Les sept vidéos candidates au tirage aléatoire sont regroupées dans :

```text
public/media/Intro/
```

Contenu attendu :

- `Intro_HungerGames.mp4`
- `Panem.mp4`
- `Panem2.mp4`
- `Panem3.mp4`
- `Panem4.mp4`
- `Panem5.mp4`
- `Panem6.mp4`

La liste utilisée par le tirage aléatoire se trouve dans `lib/intro.ts`. Chaque chemin doit rester cohérent avec le nom et l'emplacement du fichier. Le lecteur retente `Intro_HungerGames.mp4` si une autre vidéo ne peut pas être lue.

## Déploiement et vérification

1. Vérifier la présence des sept vidéos dans `public/media/Intro/`.
2. Vérifier la présence de `Rue-fond2.mp4` dans `public/media/Pc verrouillage/`.
3. Le workflow GitHub Actions contrôle ces chemins pendant la construction.
4. Après le déploiement Cloudflare Pages, tester la lecture réelle sur ordinateur et Android, en portrait et en paysage.

La présence des fichiers dans le dépôt et la réussite du build ne remplacent pas un test de lecture dans un navigateur mobile réel.
