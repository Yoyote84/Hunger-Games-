# Règles des composants d'interface

- Chaque composant est propriétaire de son apparence et de ses interactions locales. Une demande sur un élément doit être traitée dans ce composant, pas dans un composant frère.
- Ne modifier HungerGamesApp.tsx que si la demande touche réellement à l'orchestration, à la navigation ou à un état global. Éviter d'y ajouter une nouvelle fonctionnalité locale.
- Une retouche d'un bouton doit laisser intacts les autres boutons, les menus, la navigation et les événements de la page.
- Préférer les props explicites et limitées aux accès implicites à l'état global.
- Ne pas déplacer des états ou effets React partagés dans le cadre d'une simple retouche visuelle.
- Utiliser les CSS Modules du composant pour les styles locaux. Ne pas ajouter de règle globale ni de sélecteur générique pour une correction locale.
- Ne pas modifier simultanément les compositions PC et mobile si la demande ne concerne qu'une plateforme.
- Respecter les dimensions, animations, sons, vidéos, ordre d'affichage, raccourcis et comportements déjà présents.
- Toute extraction d'un composant doit garder exactement les mêmes props, événements, ordre DOM utile et valeurs par défaut ; ajouter un contrôle de non-régression.
