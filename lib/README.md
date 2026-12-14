# Modules du moteur

Les implémentations sont classées par domaine :

- `simulation/` : règles et déroulement des Jeux, narration, événements, hasard reproductible et sponsoring.
- `tributes/` : modèle de données et systèmes propres aux tributs.
- `panem/` : commandes et fonctions de la Station Panem.
- `persistence/` : archives et accès Supabase.
- `shared/` : fonctions partagées.

Les fichiers directement dans `lib/` sont des points d'entrée de compatibilité. Ils réexportent les implémentations rangées dans les sous-dossiers afin de préserver les chemins d'import déjà utilisés par les composants et les tests.
