# Déploiement gratuit — Cloudflare Pages (site statique)

Le projet Cloudflare Pages `hunger-games-multiplayer` est créé dans le compte Cloudflare et relié au dépôt GitHub. La cible de production provisoire est la branche `hosting/cloudflare-pages-static-export`. Le site est exporté par Next.js et servi comme fichiers statiques ; aucune Cloudflare Function n'est utilisée.

Adresse de production prévue : https://hunger-games-multiplayer.pages.dev

## Paramètres actuellement configurés dans Cloudflare

| Réglage | Valeur |
| --- | --- |
| Produit | Cloudflare Pages |
| Projet | `hunger-games-multiplayer` |
| Dépôt | `Yoyote84/Hunger-Games-` |
| Branche de production provisoire | `hosting/cloudflare-pages-static-export` |
| Répertoire racine | `/` |
| Commande de build | `npm run build` |
| Répertoire de sortie | `out` |
| Déploiements de prévisualisation | Désactivés |
| Fonctions Pages | Aucune |

Les variables de build de production `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` ont été configurées dans Pages. Elles sont intégrées au JavaScript généré par Next.js.

## Architecture et multijoueur

- Next.js utilise `output: "export"` et génère le site dans `out/`.
- Cloudflare Pages sert les fichiers HTML, JavaScript, CSS, images, vidéos et audio.
- Supabase Auth, PostgreSQL et Realtime sont appelés directement depuis le navigateur.
- Le dépôt ne contient pas de route API Next.js, de Server Action ni de dossier `functions/` nécessaire au rendu du jeu.
- Ne pas utiliser OpenNext, `npx wrangler deploy` ou un preset Next.js SSR pour ce projet statique.

Le Worker `hunger-games` créé lors du premier essai est conservé intact comme ressource de secours. Son ancien jeton Workers Builds est périmé ; il n'est pas utilisé par le projet Pages. Son branchement de build a été remis sur `main` et ses previews désactivées afin que les commits de la branche Pages ne lancent pas ce build secondaire.

## Gratuité et limites vérifiées

### Cloudflare Pages Free

- **Requêtes de fichiers statiques : gratuites et illimitées.**
- **Bande passante des fichiers statiques : incluse sans quota de bande passante facturé** pour les assets statiques.
- **500 builds par mois**.
- **1 build simultané** par compte.
- **20 minutes maximum** par build.
- **20 000 fichiers** maximum par site sur Free.
- **25 MiB maximum** par fichier.

Ce projet n'utilise aucune Pages Function : les visites ordinaires restent des requêtes d'assets statiques et ne consomment donc pas le quota journalier Workers. Une évolution qui ajouterait des fonctions serveur devrait faire l'objet d'une nouvelle étude des quotas avant d'être activée.

### Supabase Free

Le multijoueur reste soumis aux limites du service Supabase gratuit actuellement utilisé :
- 500 MB de base PostgreSQL.
- 5 GB d'egress inclus.
- 200 connexions Realtime simultanées.
- 2 millions de messages Realtime par mois.
- 100 messages Realtime par seconde.
- Un projet gratuit peut être mis en pause après une semaine d'inactivité.

Ces plafonds Supabase sont distincts de Cloudflare. Il n'existe pas d'hébergement multijoueur complet « illimité en tout » sans aucune limite de base de données ou de connexions ; la partie hébergement statique du site, elle, est couverte par l'offre gratuite sans limite de requêtes.

## Vérifications automatiques dans GitHub Actions

La CI vérifie TypeScript, les tests narratifs, les tests de finalisation et le build Next.js. Elle contrôle aussi :
- `out/index.html`
- l'image d'introduction et la vidéo principale ;
- un maximum de 20 000 fichiers ;
- aucun asset supérieur à 25 MiB.

## Validation réelle obligatoire

- [ ] Le premier build Pages finit avec succès.
- [ ] L'adresse `hunger-games-multiplayer.pages.dev` renvoie la page d'accueil.
- [ ] Images, vidéo d'introduction, musiques et canon fonctionnent.
- [ ] Le navigateur utilise la bonne URL et la clé publique Supabase.
- [ ] Deux appareils peuvent créer/rejoindre un salon et voir les mises à jour Realtime.
- [ ] Contrôle de progression par l'organisateur et règles de sponsors par district validés.
- [ ] Reconnexion et restauration du salon validées.
- [ ] Archive complète de fin de partie vérifiée.
- [ ] Le lien distribué aux joueurs n'est remplacé qu'après ces tests.

Ne pas supprimer Vercel ni le Worker `hunger-games` avant la validation complète. L'étape 6/6 reste ouverte jusque-là.
