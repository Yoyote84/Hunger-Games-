<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


# Règles du projet — L’Expiation

Ces règles complètent les consignes Next.js ci-dessus et s'appliquent à toute intervention automatisée ou manuelle.

## Règle prioritaire : modification strictement ciblée

1. Traduire la demande en un périmètre explicite avant d'éditer : élément demandé, composant propriétaire, comportement concerné, fichiers autorisés et éléments à préserver.
2. Examiner les imports, les sélecteurs CSS, les états et les effets qui relient la cible au reste du jeu. Ne pas supposer qu'un fichier est isolé parce que son nom semble précis.
3. Modifier uniquement le composant propriétaire et les dépendances réellement nécessaires. Ne pas profiter de la demande pour reformater, renommer, déplacer ou nettoyer des éléments sans rapport.
4. Ne pas changer le comportement d'un autre bouton, écran, menu, raccourci, sauvegarde, mode PC/Android, média ou règle du moteur sans demande explicite.
5. Si une modification partagée est indispensable, limiter son impact, l'expliquer dans la description de la PR et ajouter un test de non-régression pour les consommateurs concernés.
6. Si le périmètre ne peut pas être respecté sans effet secondaire, ne pas masquer ce choix : documenter le blocage et proposer la modification minimale nécessaire.

## Isolation de l'interface

- Pour une modification visuelle locale, privilégier le CSS Module du composant concerné.
- Ne pas ajouter de sélecteurs génériques (button, .active, .panel, h2, etc.) dans les feuilles globales pour corriger un seul élément.
- Réserver app/globals.css aux resets, polices, variables et règles réellement globales.
- Les feuilles globales historiques doivent conserver des préfixes propres au domaine (par exemple panem-, hg-, pixi-) ; ne pas élargir un sélecteur pour atteindre un élément isolé.
- Ne pas modifier le parent, le layout partagé ou les styles de l'autre plateforme pour une retouche PC ou Android locale, sauf si la demande porte sur les deux.
- Pour un contrôle ciblé, utiliser une classe/attribut sémantique stable et spécifique au composant plutôt qu'une position DOM ou un sélecteur dépendant de la structure voisine.

## Isolation du moteur et des données

- Garder les règles de simulation dans lib/, sans les mélanger aux composants React.
- Conserver les fichiers de compatibilité lib/*.ts comme façades : ne pas y déplacer une implémentation métier.
- Ne pas modifier les schémas de sauvegarde, clés localStorage, formats d'archives ou contrats Supabase pour une demande purement visuelle.
- Toute modification du moteur déterministe doit fournir un test avec graine fixe et couvrir les conséquences attendues.
- Toute modification de données persistées doit vérifier la lecture des anciennes sauvegardes et la normalisation.

## Vérification obligatoire

- Avant la modification : relever les fichiers qui possèdent réellement l'élément demandé et les fonctions/styles partagés.
- Après la modification : examiner git diff --stat et git diff --name-only, puis contrôler chaque fichier modifié contre le périmètre annoncé.
- Exécuter le test le plus ciblé, puis le contrôle global adapté à l'ampleur du changement (TypeScript, tests du domaine et build).
- Une modification d'un bouton ne doit pas entraîner une refonte du menu, de l'écran, de la palette ou d'un autre bouton.
- Préserver les animations, sons, vidéos, médias et interactions existants sauf demande explicite contraire.
- Les PR doivent remplir les sections de périmètre et de préservation. Le contrôle CI refuse les fichiers qui ne figurent pas dans la liste autorisée.

Voir docs/architecture/CHANGE_BOUNDARIES.md pour le contrat de changement et les exemples.
