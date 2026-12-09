# 06 — Palette chromatique proposée pour les douze districts

Cette palette est une proposition graphique de départ. Elle n'est pas encore automatiquement reliée aux fiches ou aux écrans des tributs. Tu peux utiliser ces couleurs pour préparer tes fonds, cartes, badges et décorations de district.

| District | Couleur principale | Couleur secondaire | Ambiance suggérée |
| --- | --- | --- | --- |
| 1 | `#C5A46D` | `#F0D8A8` | Luxe et artisanat |
| 2 | `#9C4540` | `#D98D79` | Pierre et discipline |
| 3 | `#527E9C` | `#A9D0DF` | Technologie et électricité |
| 4 | `#287D83` | `#9DD6C8` | Océan et pêche |
| 5 | `#D4B94E` | `#F3E6A2` | Énergie et lumière |
| 6 | `#7A8290` | `#C4CAD1` | Transport et acier |
| 7 | `#4F7650` | `#B7C99A` | Forêt et bois |
| 8 | `#A64E68` | `#E0A9B7` | Textile et couture |
| 9 | `#B18A43` | `#E8D19B` | Céréales et champs |
| 10 | `#806044` | `#C6A17A` | Élevage et cuir |
| 11 | `#637D3E` | `#B5C98C` | Agriculture et nature |
| 12 | `#454A4D` | `#A0A3A1` | Charbon et cendre |

## Exemple CSS pour un badge de district

Le modèle se trouve également dans `EXEMPLES/ajouts-visuels.css`. Il utilise des classes françaises et ne remplace aucune donnée de tribut.

```css
.badge-district {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border: 1px solid var(--couleur-district, #8b8b8b);
  border-radius: 999px;
  color: var(--couleur-district, #ffffff);
  background: color-mix(in srgb, var(--couleur-district, #8b8b8b) 14%, transparent);
}
```

Pour créer une identité complète par district, il faudra relier ces variables à la fiche du tribut et aux écrans qui l'affichent. Ne modifie pas les identifiants techniques des districts pour faire ce travail : garde les numéros de 1 à 12.
