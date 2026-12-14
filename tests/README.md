# Organisation des tests

Les tests sont rangés par domaine fonctionnel. Les commandes publiques `npm run test:*` restent inchangées ; seuls les chemins physiques des fichiers de test ont été actualisés.

- `simulation/` : narration, moteur avancé, reprise hors ligne et progression.
- `arenas/` : préparation des arènes et compte à rebours.
- `tributes/` : districts et génération des rosters.
- `mentors/` : contrôle et cohérence du district du mentor.
- `panem/` : ordinateur personnel, alimentation et démarrage de la station.
- `pixi/` : découpage et contrats des scènes PixiJS.
- `multiplayer/` : synchronisation, rôles, migrations SQL et finalisation d'édition.
- `architecture/` : contrôle des limites de modification, de l'arborescence et des chemins canoniques.

Un test de contrat lit parfois directement un fichier source : ces chemins sont explicitement relatifs à la nouvelle profondeur du dossier. Les tests ne sont pas regroupés uniquement par technologie, mais par responsabilité vérifiée.
