# Déploiement gratuit — Cloudflare Pages (site statique)

Le projet Cloudflare Pages `hunger-games-multiplayer` est créé dans le compte Cloudflare et relié au dépôt GitHub. Le PR de mise en place a été fusionné dans `main`. La branche de production est `main`. Le site est exporté par Next.js et servi comme fichiers statiques ; aucune Cloudflare Function n'est utilisée.

Adresse publique de production : https://hunger-games-multiplayer.pages.dev

Prévisualisation de la branche PANEM PC (PR #70) :
https://refonte-panem-pc-structure-a.hunger-games-multiplayer.pages.dev

La prévisualisation suit les derniers commits de cette branche. La production reste exclusivement reliée à `main`.

## Paramètres actuellement configurés dans Cloudflare

| Réglage | Valeur |
| --- | --- |
| Produit | Cloudflare Pages |
| Projet | `hunger-games-multiplayer` |
| Dépôt | `Yoyote84/Hunger-Games-` |
| Branche de production | `main` |
| Répertoire racine | `/` |
| Commande de build | `npm run build` |
| Répertoire de sortie | `out` |
| Déploiements de prévisualisation | Activés pour toutes les branches (`all`) |
| Commentaires automatiques sur les PR | Activés |
| Fonctions Pages | Aucune |

Les variables de build de production `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` ont été configurées dans Pages. Elles sont intégrées au JavaScript généré par Next.js.

## Architecture et multijoueur

- Next.js utilise `output: "export"` et génère le site dans `out/`.
- `pages-manifest.json` décrit les routes statiques réellement exportées ; la commande de build le copie dans `out/pages-manifest.json` pour accompagner le déploiement.
- Cloudflare Pages sert les fichiers HTML, JavaScript, CSS, images, vidéos, audio et le manifeste statique.
- Supabase Auth, PostgreSQL et Realtime sont appelés directement depuis le navigateur.
- Le dépôt ne contient pas de route API Next.js, de Server Action ni de dossier `functions/` nécessaire au rendu du jeu.
- Ne pas utiliser OpenNext, `npx wrangler deploy` ou un preset Next.js SSR pour ce projet statique.

Le script Worker `hunger-games` créé lors du premier essai reste présent dans le compte, mais il n'est pas utilisé par Pages et ne possède aucune route active. Sa configuration Workers Builds a été supprimée le 11 décembre 2026 : elle lançait `wrangler deploy`, qui tentait de convertir automatiquement le projet Next.js statique en application OpenNext et échouait sur `.next/standalone/.../pages-manifest.json`. Aucun build Worker secondaire ne doit être lancé pour ce dépôt.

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

Cloudflare Pages est l'unique cible de publication du site. Le Worker `hunger-games` reste une ressource distincte, non utilisée pour servir le site Pages. L'étape 6/6 reste ouverte jusqu'aux validations réelles.


## État de publication au 9 décembre 2026

Le site est publiquement accessible à `https://hunger-games-multiplayer.pages.dev`. Un déploiement Cloudflare Pages a compilé et publié avec succès le site statique et les 31 fichiers de la version initiale, dont les vidéos, l'image de fond et le MP3 du canon. La branche de production Pages est maintenant `main`. Les déploiements de prévisualisation sont activés pour toutes les branches ; Cloudflare publie automatiquement le lien de chaque branche dans le commentaire de sa pull request GitHub.

La page d'accueil a été ouverte depuis une connexion publique. Le test complet des actions multijoueurs avec deux appareils physiques reste nécessaire avant de déclarer la finalisation achevée.


## Prévisualisation des branches — état vérifié le 15 décembre 2026

Cloudflare Pages accepte les déploiements de prévisualisation pour toutes les branches (`preview_deployment_setting: all`). Les commentaires automatiques sur les pull requests sont activés. Chaque pull request reçoit ainsi une adresse de déploiement et une adresse stable de branche.

Pour la branche `refonte/panem-pc-structure-android-desktop` (PR #70), l'adresse stable est :
https://refonte-panem-pc-structure-a.hunger-games-multiplayer.pages.dev

L'adresse du déploiement précis change à chaque publication ; l'adresse de branche reste le lien à utiliser pour retrouver la dernière version de cette branche. La branche de production reste `main` : une prévisualisation ne remplace ni ne publie sur le site public.
