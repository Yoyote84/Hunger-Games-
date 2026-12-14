# 05 — Ajouter un bloc purement visuel

Tu peux ajouter des panneaux d'annonce, des cartes de district, des encadrés de présentation ou des éléments de décor dans les écrans de l'application.

Un ajout visuel doit rester indépendant des règles de simulation : il ne doit ni éliminer un personnage, ni modifier un score, ni envoyer une action multijoueur.

## Étape 1 — Ajouter le style CSS

Ouvre `app/globals.css` et copie les règles du fichier :

`MODIFICATIONS_MANUELLES_FR/EXEMPLES/ajouts-visuels.css`

Ces règles utilisent des noms de classes français commençant par `.carte-annonce`.

## Étape 2 — Ajouter le bloc dans un écran

Ouvre `app/page.tsx`. Repère l'écran auquel tu veux ajouter ton bloc. Les sections principales sont rendues dans le grand `return` du composant `Home`.

Tu peux utiliser le modèle suivant :

```tsx
<section className="carte-annonce">
  <span className="carte-annonce__etiquette">MESSAGE DU CAPITOLE</span>
  <h2 className="carte-annonce__titre">La cérémonie approche</h2>
  <p className="carte-annonce__texte">
    Les douze districts se préparent à découvrir les tributs.
  </p>
</section>
```

Ce bloc n'est qu'une présentation. Il ne possède aucun effet sur la simulation.

## Où l'insérer ?

- Sur l'accueil solo : à l'intérieur de la section de l'accueil solo.
- Sur l'accueil multijoueur : à l'intérieur de la section du tableau de bord multijoueur.
- Dans la Fondation : dans la section qui présente les espaces du jeu.
- Dans les Tributs : dans la zone de présentation ou au-dessus de la liste.
- Dans la Simulation : dans une zone de présentation, sans toucher aux commandes de progression.

## Règles à respecter

- Chaque ouverture de balise doit avoir sa fermeture.
- Le texte JSX doit rester à l'intérieur du composant React.
- Les noms des classes dans le JSX doivent correspondre aux noms CSS.
- N'imbrique pas un bloc dans un autre élément qui interdit ce type de contenu.
- Ajoute un seul bloc à la fois, puis lance les vérifications.
- Ne place pas un bouton décoratif avec un faux comportement : un bouton doit avoir une action réelle.

Si tu souhaites ajouter un élément interactif (un bouton qui ouvre une fiche, un menu ou une fenêtre), décris son comportement avant de l'ajouter. Il faudra alors relier proprement l'action à l'application.
