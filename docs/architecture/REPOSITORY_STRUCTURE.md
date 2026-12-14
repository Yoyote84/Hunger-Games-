# Organisation du dépôt

Le dépôt est organisé par responsabilité. Les dossiers canoniques contiennent les implémentations ; les façades historiques restent en place uniquement pour préserver les chemins d'import existants. Cette organisation ne change ni les routes publiques, ni les formats de sauvegarde, ni les URL des médias.

## Racine et outillage

- Racine : points d'entrée requis par Next.js, TypeScript, npm, consignes agents et variables d'environnement d'exemple.
- `.github/` : modèles de PR et workflows CI / import des médias.
- `config/` : manifeste Cloudflare Pages et catalogue des sources médias.
- `scripts/` : scripts de build, contrôles d'architecture et garde-fous CI.
- `supabase/migrations/` : historique SQL versionné ; chaque migration reste ordonnée par horodatage.
- `tests/` : tests regroupés par domaine (voir `tests/README.md`).

## Application et interface

- `app/` : routes Next.js, layout, manifeste PWA et CSS global de base.
- `app/styles/panem/` : styles globaux spécifiques au matériel Panem, aux périphériques et au dossier de tribut.
- `app/styles/pixi/` : styles des overlays DOM associés au bureau PixiJS.
- `components/HungerGamesApp.tsx` : composition principale et orchestration générale du jeu.
- `components/pixi/` : canvas PixiJS et scènes partagées PC/mobile ; ce dossier ne dépend pas de Panem.
- `components/panem/` : modules fonctionnels de la Station Panem et intégration du bureau PixiJS.
- `components/panem/os/` : système d'exploitation virtuel PANEM OS, moteur de fenêtres, bureau, barre des tâches et applications (archives, explorateur, jeu, médias, réglages et terminal).
- `components/mentors/` : hooks d'état et de réconciliation du district du mentor.
- `components/multiplayer/` : salons, membres, rôles, chat et synchronisation.
- `components/tributes/` : édition des fiches et recadrage des portraits.
- `components/platform/pc/` et `components/platform/mobile/` : compositions et CSS Modules propres aux plateformes.
- `components/audio/`, `input/`, `intro/`, `navigation/`, `persistence/` et `simulation/` : contrôleurs spécialisés.
- Les petits fichiers racine `components/MultiplayerPanel.tsx` et `components/TributePortraitCropper.tsx` sont des points d'entrée de compatibilité, pas des copies des composants réels.

## Moteur et domaines métier (`lib/`)

- `lib/simulation/` : règles du déroulement des Jeux, narration, événements, graine aléatoire, sponsoring et rattrapage hors ligne.
- `lib/arenas/` : génération des arènes, biomes, météo, ressources et dangers.
- `lib/tributes/` : types, districts, biographies, sélection, relations, besoins, blessures et inventaire.
- `lib/mentors/` : commandes et autorisations des mentors.
- `lib/archives/` : archivage des éditions et construction des chroniques.
- `lib/panem/` : alimentation de la station, introduction et mémorial.
- `lib/persistence/` : stockage local des fiches et client Supabase.
- `lib/shared/` : fonctions partagées.
- Les fichiers `lib/*.ts` à la racine sont des façades de compatibilité volontairement maintenues. Les implémentations ne doivent pas y être dupliquées.

## Données, médias et documentation

- `public/audio/` : musiques et sons servis directement par le site.
- `public/icons/` : icônes PWA et attribution.
- `public/media/` : vidéos et images d'introduction, de verrouillage et de Panem ; les sous-dossiers séparent les séquences et thèmes.
- Les chemins `/audio/...` et `/media/...` sont des URL d'exécution. Ils restent stables même si le code source est réorganisé.
- `docs/architecture/` : limites de modification, spécification technique, structure et inventaire fichier par fichier.
- `docs/design/` : direction artistique, interfaces et Station Panem.
- `docs/guides/` : guides de personnalisation manuelle en français.
- `docs/media/` : provenance et règles d'emploi des médias.
- `docs/operations/` : déploiement et exploitation.
- `docs/project/` : état, feuille de route et changelog.
- `docs/superpowers/` : plans et spécifications de travail.

## Règles de déplacement

1. Un fichier métier va dans son domaine canonique, pas dans un dossier choisi uniquement selon son consommateur principal.
2. Les points d'entrée Next.js et les fichiers de configuration attendus à la racine restent à la racine.
3. Les chemins sous `public/` sont conservés tant que toutes leurs références externes, persistées et d'exécution ne sont pas prouvées compatibles avec un changement.
4. Les façades de compatibilité ne sont pas des doublons supprimables : elles protègent les imports historiques.
5. Tout déplacement doit inclure la mise à jour des imports, scripts, tests, contrôles CI et documentation concernés.
