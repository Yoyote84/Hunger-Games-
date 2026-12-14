# Règles des routes et styles globaux

- Les routes app/ sélectionnent les compositions d'écran ; elles ne doivent pas porter une fonctionnalité métier.
- Ne modifier une route que si le parcours, l'URL ou le chargement de l'écran est concerné.
- globals.css est réservé aux resets, variables et règles universelles.
- Une demande concernant un seul composant ne doit pas toucher globals.css ni charger une nouvelle feuille globale.
- Les feuilles app/styles/ (séparés en sous-dossiers panem/ et pixi/) sont des styles globaux historiques : leurs sélecteurs doivent rester spécifiques à leur domaine.
- Les styles de PC et Android restent dans leurs CSS Modules respectifs.
