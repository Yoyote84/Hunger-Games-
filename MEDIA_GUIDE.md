# Organisation des médias vidéo

Les vidéos du lancement et de l'écran cathodique sont rangées dans des dossiers dédiés sous `public/media`.

## Écran cathodique — titre et verrouillage

Les six vidéos de verrouillage sont rangées dans `public/media/Pc verrouillage/` :

- `Mort.mp4`
- `Mort1.mp4`
- `Mort2.mp4`
- `Mort3.mp4`
- `Mort4.mp4`
- `Mort5.mp4`

Au démarrage du PC, le jeu en choisit une au hasard. Elle se lance automatiquement derrière le titre et tourne en boucle jusqu'à la fermeture de l'introduction ou au prochain arrêt du PC. À chaque nouvel allumage, un nouveau tirage est effectué.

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
2. Vérifier la présence des six vidéos `Mort.mp4` à `Mort5.mp4` dans `public/media/Pc verrouillage/`.
3. Le workflow GitHub Actions contrôle ces chemins pendant la construction.
4. Après le déploiement Cloudflare Pages, tester la lecture réelle sur ordinateur et Android, en portrait et en paysage.

La présence des fichiers dans le dépôt et la réussite du build ne remplacent pas un test de lecture dans un navigateur mobile réel.
