# Règles des modules métier

- Les domaines canoniques sont lib/simulation/, lib/arenas/, lib/tributes/, lib/mentors/, lib/archives/, lib/panem/, lib/persistence/ et lib/shared/.
- Les fichiers lib/*.ts qui réexportent ces domaines sont des façades de compatibilité : ne pas dupliquer leur logique.
- Une demande d'interface seule ne doit pas modifier le moteur, les modèles, les archives, les sauvegardes ou les clés de stockage.
- Une modification d'un domaine ne doit pas entraîner de changement dans les autres domaines sans dépendance démontrée.
- Garder le moteur déterministe et sans dépendance au navigateur/React. Utiliser des graines fixes dans les tests.
- Préserver les formats persistés et les anciennes sauvegardes ; toute évolution de schéma doit être normalisée et testée.
- Ne pas mélanger le code d'interface, le rendu PixiJS et les règles de simulation.
- Ajouter ou modifier les tests du domaine concerné. Éviter les changements de formatage ou de nommage dans les modules voisins.
