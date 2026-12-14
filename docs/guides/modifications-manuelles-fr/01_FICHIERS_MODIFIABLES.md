# 01 — Quels fichiers modifier ?

Voici la carte des emplacements utiles. Les chemins sont ceux du dépôt GitHub.

| Ce que tu souhaites changer | Fichier ou dossier |
| --- | --- |
| Couleurs, polices, espacements, animations, décors CSS | `app/globals.css` |
| Textes, titres et contenus déjà affichés dans les écrans | `app/page.tsx` |
| Images, fonds, illustrations | `public/media/` |
| Vidéos d'introduction et vidéos de décor | `public/media/` |
| Son du canon | `public/audio/canon/The_Hunger_Games_Canon.mp3` |
| Liste des vidéos tirées au hasard | `lib/intro.ts` |
| Exemples CSS à copier | `MODIFICATIONS_MANUELLES_FR/EXEMPLES/ajouts-visuels.css` |
| Exemple de bloc visuel à copier | `MODIFICATIONS_MANUELLES_FR/EXEMPLES/bloc-visuel.jsx.txt` |

## Modifications simples et recommandées

Tu peux commencer par :
- changer les valeurs des couleurs dans `app/globals.css` ;
- remplacer une image en conservant son chemin et son nom ;
- ajouter un fichier média dans `public/media/` ;
- ajouter son chemin à la liste dans `lib/intro.ts` pour qu'il participe au tirage aléatoire ;
- modifier un texte visible dans `app/page.tsx`, sans toucher à la logique autour.

## Modifier un fichier sur GitHub

1. Ouvre le dépôt `Yoyote84/Hunger-Games-`.
2. Ouvre le fichier indiqué dans le tableau.
3. Appuie sur le crayon pour modifier le fichier.
4. Fais une petite modification à la fois.
5. Relis le diff avant de valider.
6. Enregistre avec un message qui décrit clairement le changement.

Pour les modifications qui ajoutent un bloc, vérifie d'abord le fichier complet et l'endroit où le bloc doit apparaître. Un exemple JSX copié au mauvais endroit peut empêcher l'application de compiler.

## Ne pas modifier sans préparation

Les fichiers suivants contrôlent le fonctionnement du jeu et non son apparence :
- `lib/model.ts` ;
- `lib/narrative.ts` ;
- `lib/arena.ts` ;
- `lib/sponsorship.ts` ;
- `components/multiplayer/MultiplayerPanel.tsx` ;
- `lib/supabase.ts` ;
- `supabase/migrations/`.

Les détails sont expliqués dans [la liste des limites](./07_TESTER_ET_PUBLIER.md).

## Logo de l'application

Le même emblème est utilisé dans les deux médaillons circulaires : celui de l'en-tête (classe `.brand-mark`) et celui de l'écran d'introduction (classe `.intro-sun-seal`). Les deux balises image sont dans `app/page.tsx` et partagent cette image :

`https://static.wikia.nocookie.net/thehungergames/images/e/ed/Panema_Emblem.png/revision/latest/scale-to-width/360?cb=20250623064923`

Pour le remplacer par une autre image, modifie les deux chemins de l'attribut `src` des balises `img` dans `app/page.tsx`. Pour héberger ton image dans le dépôt, ajoute-la dans `public/media/` puis utilise un chemin tel que `/media/mon-logo.png`. Le style circulaire et le cadrage sont dans `app/globals.css`, dans les règles `.brand-mark` et `.brand-mark img`.
