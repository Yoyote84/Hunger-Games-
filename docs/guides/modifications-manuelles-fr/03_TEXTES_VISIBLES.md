# 03 — Modifier les textes affichés aux joueurs

Les textes de l'interface sont principalement dans `app/page.tsx` et dans les composants d'interface. Pour modifier un texte existant, utilise la recherche du navigateur ou de l'éditeur de code.

## Méthode sans toucher au fonctionnement

1. Recherche le texte exact que tu vois à l'écran.
2. Repère la chaîne de caractères entre guillemets ou le texte entre les balises JSX.
3. Remplace uniquement les mots affichés.
4. Ne supprime pas les balises, les accolades, les fonctions `onClick`, les conditions ou les noms de propriétés autour.
5. Vérifie que le texte reste entre guillemets lorsqu'il était entre guillemets.

## Exemples de textes faciles à personnaliser

Tu peux remplacer les textes visibles suivants dans `app/page.tsx`, en recherchant leur formulation exacte :

```tsx
// Nom et sous-titre affichés dans l'identité du site
const [brandTitle, setBrandTitle] = useState("L'EXPIATION");
const [brandSubtitle, setBrandSubtitle] = useState("MULTIJOUEUR");
```

Les valeurs par défaut ci-dessus sont utilisées lorsqu'aucune préférence locale n'a été enregistrée. Les préférences sont actuellement conservées dans le navigateur de chaque appareil : ce n'est pas encore une publication commune à tous les visiteurs.

Exemple de texte de présentation que tu peux adapter :

```tsx
<h1>Bienvenue dans <em>Panem.</em></h1>
<p>
  Les districts attendent le début de la cérémonie.
  Chaque décision écrira une nouvelle page des Jeux.
</p>
```

Cet exemple est uniquement un modèle de texte et de structure. Il ne faut pas le coller au hasard : ajoute-le à l'intérieur d'une section JSX appropriée.

## Textes que tu peux personnaliser

- les titres de pages ;
- les sous-titres ;
- les descriptions de sections ;
- les libellés de boutons ;
- les textes d'accueil ;
- les messages décoratifs ;
- les noms des lieux d'ambiance, lorsqu'ils sont uniquement affichés.

## Textes à ne pas modifier sans vérifier leur rôle

Certains mots ressemblent à de simples textes, mais sont liés à des valeurs attendues par le code ou la base de données. Ne renomme pas les valeurs internes comme `organisateur`, `joueur`, `spectateur`, les identifiants de phases, les identifiants de districts ou les noms des champs de données.

Tu peux modifier le texte présenté au joueur, mais ne change pas la valeur technique qui permet au jeu de reconnaître son rôle ou son état.
