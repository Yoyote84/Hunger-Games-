# Déploiement gratuit — Cloudflare Workers Static Assets

Le dépôt est préparé pour publier la version statique du site sur le Worker Cloudflare déjà créé, sans OpenNext et sans exécution de code Worker pour les pages du jeu. Vercel reste disponible comme solution de secours.

## Architecture retenue

- Next.js utilise `output: "export"` et produit le site complet dans `out/`.
- `wrangler.jsonc` déclare le Worker existant `hunger-games` et le dossier `./out` comme seuls assets statiques.
- Aucun champ `main` ni script Worker applicatif n'est déclaré : Cloudflare sert directement les fichiers statiques.
- Supabase Auth, PostgreSQL et Realtime sont utilisés directement par le navigateur ; ils ne passent pas par un Worker Cloudflare.
- Cette configuration évite l'autoconfiguration Next.js/OpenNext qui avait créé le binding `WORKER_SELF_REFERENCE` vers `hunger-games-multiplayer`, inexistant sur le compte.

Le nom `name` dans `wrangler.jsonc` doit rester exactement égal au Worker existant dans Cloudflare : `hunger-games`.

## Configuration Workers Builds

Le Worker Cloudflare est déjà relié au dépôt GitHub `Yoyote84/Hunger-Games-`. Dans **Workers & Pages → hunger-games → Settings → Builds**, utiliser :

| Réglage | Valeur |
| --- | --- |
| Dépôt | `Yoyote84/Hunger-Games-` |
| Branche de production | `hosting/cloudflare-pages-static-export` |
| Répertoire racine | `/` |
| Commande de build | `npm run build` |
| Commande de déploiement | `npx wrangler deploy` |
| Builds de prévisualisation | Désactivés pendant la validation |

Ne pas configurer `npx @opennextjs/cloudflare build`, `opennextjs-cloudflare`, ni un preset SSR Next.js. Ne pas supprimer le Worker existant.

## Variables Supabase de compilation

Dans **Settings → Builds → Build variables and secrets**, créer ces deux variables pour la production :

- `NEXT_PUBLIC_SUPABASE_URL` = URL du projet Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = clé publique `anon` (ou publishable key) du projet Supabase.

Ces deux valeurs sont nécessaires pendant la compilation Next.js, car les variables `NEXT_PUBLIC_*` sont intégrées au JavaScript transmis au navigateur. La clé publique anon/publishable est conçue pour être utilisée côté client ; la sécurité repose sur RLS et les autorisations SQL.

**Ne jamais fournir la clé `service_role` ou une clé secrète Supabase dans une variable `NEXT_PUBLIC_*`, dans le dépôt Git, ni au navigateur.**

Les variables de build ne sont pas automatiquement des variables runtime. Pour ce déploiement statique, c'est normal : elles servent à remplacer les valeurs pendant `next build`.

## Pourquoi l'offre gratuite est adaptée

### Cloudflare Workers Static Assets — site du jeu

Cloudflare indique que les requêtes vers les assets statiques sont gratuites et illimitées, et qu'il n'y a pas de frais de stockage additionnels. Cette configuration sert uniquement des assets : le code applicatif du Worker n'est pas invoqué à chaque visite.

Limites techniques gratuites à respecter :
- **20 000 fichiers** maximum par version du Worker.
- **25 MiB par fichier** maximum.
- Les limites de requêtes Workers (100 000 par jour sur Free) s'appliquent aux invocations du code Worker, pas aux requêtes qui servent directement les assets statiques.

### Cloudflare Workers Builds — publications

Le forfait Workers Free comprend :
- **3 000 minutes de build par mois**.
- **Un build simultané**.
- **20 minutes maximum par build**.

Les minutes de compilation sont donc limitées, contrairement aux requêtes d'assets. Éviter les pushes inutiles et garder les previews désactivées permet de limiter les builds déclenchés. Il ne faut pas confondre limite de builds et limite de visiteurs.

### Supabase Free — multijoueur et données

Cloudflare ne supprime pas les limites du service de base de données. Le projet Supabase Free actuellement relié au jeu dispose notamment de :
- 500 MB de base PostgreSQL.
- 5 GB d'egress inclus.
- 200 connexions Realtime simultanées.
- 2 millions de messages Realtime par mois.
- 100 messages Realtime par seconde.
- Les projets gratuits peuvent être mis en pause après une semaine d'inactivité.

Les quotas Supabase sont partagés selon les règles de l'organisation et peuvent être atteints indépendamment de Cloudflare. La sauvegarde des données et la surveillance des usages restent nécessaires.

## Vérifications automatiques

La CI doit :
- Installer et vérifier les types TypeScript.
- Exécuter les tests narratifs et de finalisation.
- Construire le site exporté.
- Vérifier les médias principaux.
- Vérifier que le nombre de fichiers et la taille de chaque asset respectent les limites Workers Free.
- Exécuter `wrangler deploy --dry-run` afin de valider la configuration sans publier.

## Validation réelle avant de basculer le lien public

- [ ] Le build Cloudflare se termine sans lancer OpenNext.
- [ ] La sortie confirme le Worker `hunger-games` et l'upload de `out/`.
- [ ] La page d'accueil, les images, les vidéos et le son du canon s'affichent.
- [ ] Les deux variables Supabase sont prises en compte dans le JavaScript généré.
- [ ] Test sur deux appareils : création et inscription dans un salon, Realtime, tributs, contrôle organisateur, sponsors et progression.
- [ ] Reconnexion d'un joueur et restauration de l'état.
- [ ] Archive complète après la fin des Jeux.
- [ ] Vercel reste conservé comme secours jusqu'à la fin des tests.

Le mode statique ne fournit pas de routes API Next.js, de Server Actions ni de rendu serveur dynamique. Il ne faut pas en ajouter sans revoir l'architecture d'hébergement.
