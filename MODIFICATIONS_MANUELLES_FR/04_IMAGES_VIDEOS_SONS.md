# 04 — Ajouter ou remplacer des images, vidéos et sons

Les médias sont rangés dans le dossier `public/`. Tout fichier placé là peut être appelé dans l'application avec un chemin commençant par `/`.

## Images et fonds

Emplacement : `public/media/`

Exemple de chemin pour une image ajoutée :

```text
public/media/fond-capitole.jpg
```

Dans une feuille CSS, le chemin correspondant est :

```css
/* Fond visuel de l'écran d'accueil */
.fond-capitole-personnalise {
  background-image: url("/media/fond-capitole.jpg");
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
}
```

Garde une copie de l'image d'origine avant de la remplacer. Évite les noms compliqués, les accents et les caractères spéciaux dans les noms de fichiers.

## Vidéos d'introduction

Les vidéos d'introduction se trouvent dans `public/media/Intro/`. La vidéo de l'écran cathodique est rangée dans `public/media/Pc verrouillage/`. La liste utilisée pour le tirage aléatoire est dans `lib/intro.ts`.

Le fichier contient actuellement une liste qui ressemble à ceci :

```ts
export const INTRO_VIDEO_PATHS = [
  "/media/Intro/Intro_HungerGames.mp4",
  "/media/Intro/Panem.mp4",
  "/media/Intro/Panem2.mp4",
  "/media/Intro/Panem3.mp4",
  "/media/Intro/Panem4.mp4",
  "/media/Intro/Panem5.mp4",
  "/media/Intro/Panem6.mp4"
] as const;
```

Pour ajouter une vidéo d'introduction :
1. Dépose le fichier MP4 dans `public/media/Intro/`.
2. Ajoute son chemin dans la liste `INTRO_VIDEO_PATHS`.
3. Respecte les virgules et les guillemets.
4. Ne supprime pas la fonction `chooseIntroVideo`.
5. Teste le chargement sur téléphone et ordinateur.

**Règle importante :** ne fixe jamais `introVideoSrc` sur une vidéo précise et ne remplace pas le tirage aléatoire. Chaque joueur doit continuer à recevoir une sélection indépendante au chargement de sa page.

## Vidéos de l'écran de verrouillage du PC

Les six clips sont placés dans `public/media/Pc verrouillage/` :

```text
Mort.mp4
Mort1.mp4
Mort2.mp4
Mort3.mp4
Mort4.mp4
Mort5.mp4
```

Le jeu utilise `choosePcLockVideo()` pour en choisir un au hasard à chaque allumage du PC. Le lecteur de l'écran-titre démarre automatiquement et utilise l'attribut `loop` pour recommencer la vidéo sans interruption. Le son reste commandé par le bouton sonore général de l'ordinateur.

## Son du canon

Emplacement actuel :

```text
public/audio/canon/The_Hunger_Games_Canon.mp3
```

Le plus simple est de remplacer ce fichier par ton propre MP3 en gardant exactement le même nom. Ainsi, le chemin déjà utilisé par le jeu reste identique.

Respecte les droits d'utilisation des musiques, images et vidéos que tu ajoutes.

## Autres sons

Tu peux créer de nouveaux dossiers dans `public/audio/`, par exemple `public/audio/ambiance/`. Pour que le jeu les joue, il faudra ensuite ajouter volontairement un lecteur et son déclencheur dans l'interface. La simple présence d'un MP3 dans le dépôt ne le joue pas automatiquement.
