# 02 — Modifier les couleurs et les ambiances

Les couleurs de l'application sont définies dans `app/globals.css`. Le bloc intitulé **Atelier de personnalisation** commence autour de la ligne 900. Le numéro de ligne peut changer : cherche le texte `.app-shell[data-theme="capitole"]`.

L'application possède trois ambiances :
- `capitole` ;
- `district` ;
- `arena`.

## Exemple : modifier l'or du Capitole

Dans le bloc Capitole, les deux valeurs ci-dessous définissent les deux tons dorés principaux :

```css
.app-shell[data-theme="capitole"] {
  /* Couleurs générales du Capitole */
  --bg: #211512;
  --panel: #2b1d1a;
  --panel-2: #3a2722;
  --line: #604238;
  --text: #f5e9d8;
  --muted: #c7aa95;
  --dim: #9c7d6e;

  /* Or principal et or lumineux */
  --gold: #c99a58;
  --gold-bright: #f0cf8b;

  /* Couleurs secondaires */
  --red: #a63d35;
  --lavender: #aeb8cb;
}
```

Tu peux remplacer les codes hexadécimaux, par exemple `#c99a58`, par d'autres couleurs à six caractères. Garde le `#` au début.

## Exemple : modifier l'ambiance District

```css
.app-shell[data-theme="district"] {
  /* Fond charbon et panneaux */
  --bg: #171c17;
  --panel: #202820;
  --panel-2: #29372a;
  --line: #40503d;

  /* Textes */
  --text: #e9e9d8;
  --muted: #b7bda7;
  --dim: #84917b;

  /* Accent cuivre et olive */
  --gold: #b69a62;
  --gold-bright: #ddc58c;
  --red: #9b5142;
  --lavender: #9aa8a0;
}
```

## Exemple : modifier l'Arène florale

```css
.app-shell[data-theme="arena"] {
  /* Fond prune et panneaux */
  --bg: #21191f;
  --panel: #2b2029;
  --panel-2: #392b36;
  --line: #574253;

  /* Textes */
  --text: #f1e4df;
  --muted: #c7aeb8;
  --dim: #9c8291;

  /* Accent sable et rose */
  --gold: #c49a70;
  --gold-bright: #eac7a0;
  --red: #9b4c52;
  --lavender: #c0a3ba;
}
```

## Taille, arrondis et espacements

Au début de `app/globals.css`, tu trouveras aussi des variables globales comme `--radius`. Elles permettent de modifier certains arrondis. Tu peux modifier une valeur à la fois pour observer son effet.

## Ajouter une animation

Un exemple de classe CSS animée est disponible dans `EXEMPLES/ajouts-visuels.css`. Copie seulement les règles dont tu as besoin dans `app/globals.css`.

**À retenir :** modifier les variables de couleur ou les règles CSS ne change pas les statistiques, les personnages, les chances de survie ni les règles des parties.
