# Modules métier

Les implémentations sont classées par responsabilité :

- `simulation/` : progression, narration, événements conditionnels, événements personnalisés, hasard déterministe, simulation hors ligne et sponsoring.
- `arenas/` : biomes, génération des arènes, ressources, dangers et météo.
- `tributes/` : modèle de données, districts, biographies, rosters, relations, états et inventaires des tributs.
- `mentors/` : autorisations et commandes exécutables par un mentor sur son propre district.
- `archives/` : instantanés et chroniques complètes des éditions terminées.
- `panem/` : alimentation de l'ordinateur personnel, séquences d'introduction et mémorial de la Station Panem.
- `persistence/` : sauvegarde personnelle et accès Supabase.
- `shared/` : utilitaires réellement communs.

## Façades de compatibilité

Les fichiers directement dans `lib/*.ts` sont volontairement conservés comme points d'entrée historiques. Ils ne contiennent pas l'implémentation métier : ils réexportent les modules canoniques des dossiers ci-dessus pour préserver les anciens imports. Ne pas les supprimer tant que tous les consommateurs externes et les anciennes sauvegardes n'ont pas été vérifiés.
