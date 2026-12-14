# Organisation du dépôt

Le dépôt est organisé par responsabilité afin de rendre les fonctionnalités faciles à localiser sans mélanger le moteur, l'interface, les médias et l'exploitation.

## Racine
Les fichiers conservés à la racine sont les points d'entrée et fichiers attendus par l'écosystème : README, consignes agents, dépendances, configuration Next.js/TypeScript, variables d'environnement d'exemple et mentions tierces.

## Application et interface
- `app/` : routes Next.js et feuilles de style globales / interfaces.
- `components/` : composants React, organisés par domaine fonctionnel.
- `components/multiplayer/` : panneau de salons, membres, rôles, mentors, chat et synchronisation multijoueur.
- `components/tributes/` : outils d'édition et de préparation des portraits des tributs.
- `components/panem/` : modules de la Station Panem, bureau personnel, PixiJS et périphériques.
- `components/platform/mobile/` et `components/platform/pc/` : compositions propres aux deux plateformes.
- `components/HungerGamesApp.tsx` : composition principale qui relie les écrans, le moteur et les périphériques.
- `public/` : fichiers servis tels quels par le site. Les chemins des médias sont conservés pour ne pas casser les lecteurs et les animations.

## Moteur (`lib/`)
- `simulation/` : arène, événements, narration, graine aléatoire, simulation hors ligne et sponsoring.
- `tributes/` : modèles, districts, biographies, rosters, relations, états et encyclopédie des tributs.
- `panem/` : alimentation du PC, intro, mémorial et commandes des mentors.
- `persistence/` : archives et client Supabase.
- `shared/` : utilitaires communs, dont les images.

Les anciens chemins `@/lib/*.ts` restent disponibles comme points d'entrée de compatibilité. Les implémentations réelles se trouvent dans les sous-dossiers ci-dessus ; cela évite de casser les importations existantes pendant le rangement.

## Configuration et données
- `config/` : manifeste Cloudflare Pages et catalogue des sources médias.
- `supabase/migrations/` : migrations SQL versionnées.
- `scripts/` : tâches d'automatisation et vérifications.
- `tests/` : tests du moteur, des districts, des rosters, des archives et du multijoueur.

## Documentation
- `docs/project/` : état, feuille de route et journal des changements.
- `docs/design/` : direction artistique, interfaces et Station Panem.
- `docs/architecture/` : spécifications techniques et organisation du dépôt.
- `docs/operations/` : déploiement et exploitation.
- `docs/media/` : consignes et provenance des médias.
- `docs/guides/` : guides pratiques destinés aux modifications manuelles.
