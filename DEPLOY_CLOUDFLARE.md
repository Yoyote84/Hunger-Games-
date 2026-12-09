# Déploiement alternatif — Cloudflare Pages

Cette procédure prépare un deuxième hébergement gratuit pour le site sans supprimer Vercel. Le projet reste relié à GitHub ; les données et le multijoueur continuent d'utiliser Supabase.

## Pourquoi Cloudflare Pages

Le projet est principalement une interface exécutée dans le navigateur :
- `app/page.tsx` et le panneau multijoueur sont des composants client.
- L'authentification invitée, les salons, les sauvegardes de parties et Supabase Realtime sont appelés depuis le navigateur.
- Le dépôt ne contient pas de route API Next.js dans `app/api`.

La branche de test active l'export statique de Next.js. Cela produit des fichiers HTML, CSS et JavaScript dans `out/`, servis comme fichiers statiques. Les requêtes d'assets statiques Cloudflare Pages sont gratuites et illimitées ; les builds restent limités à 500 par mois sur le forfait Free, un build simultané, et 20 minutes par build. La limite est donc nettement différente de celle des déploiements Vercel Hobby, mais elle n'est pas « illimitée » pour les publications.

## Créer le site Cloudflare Pages

1. Ouvrir https://dash.cloudflare.com/ et se connecter ou créer un compte gratuit.
2. Ouvrir **Workers & Pages**, choisir **Create application**, puis **Pages** et **Connect to Git**.
3. Autoriser l'application Cloudflare Workers & Pages sur GitHub et sélectionner `Yoyote84/Hunger-Games-`.
4. Configurer le projet :
   - Nom : `hunger-games-multiplayer` (ou un nom libre).
   - Production branch : `main`.
   - Framework preset : **Next.js (Static HTML Export)**.
   - Build command : `npx next build`.
   - Build output directory : `out`.
   - Root directory : `/`.
5. Ajouter les variables d'environnement de production :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   
   Utiliser les mêmes valeurs publiques déjà configurées pour le site actuel. Ne jamais ajouter la clé Supabase `service_role` dans les variables du navigateur.
6. Lancer le premier déploiement. Cloudflare donne une adresse `*.pages.dev`.
7. Tester l'accueil, la création d'une partie solo, la création d'un salon multijoueur, l'inscription d'un joueur depuis un second appareil, la synchronisation Realtime, les médias et la sauvegarde/historique.
8. Ne remplacer le lien partagé aux joueurs qu'après validation complète. Garder Vercel en secours pendant la période d'essai.

## Limites à connaître

- Fichiers statiques : requêtes et bande passante gratuites et illimitées sur Pages.
- Builds : 500 par mois sur Free, un à la fois, délai maximal de 20 minutes.
- Fichiers : 20 000 par site sur Free ; 25 MiB maximum par fichier.
- Les Pages Functions ne sont pas nécessaires pour cette version statique ; les créer ferait passer leurs requêtes sous les quotas Workers.
- Les routes API Next.js, le rendu serveur dynamique, les cookies/headers côté serveur et les fonctions qui exigent un serveur Next.js ne sont pas fournis par un export statique.

## Critères de validation avant bascule

- [ ] `npm run typecheck` passe.
- [ ] `npm run test:narrative` passe.
- [ ] `npm run test:finalization` passe.
- [ ] `npm run build` crée le dossier `out/` et contient `index.html`.
- [ ] `out/media/Images fond.jpg` existe et les vidéos/audio sont présents.
- [ ] Les deux variables Supabase sont définies dans Cloudflare Pages.
- [ ] Test réel sur deux appareils : création/rejoindre un salon, tribut, Realtime, progression par l'organisateur et archive finale.
- [ ] Vérification mobile/ordinateur avant de changer l'URL de référence.

Ne pas supprimer le projet Vercel ni ses déploiements pendant cette migration. Ce document décrit l'alternative ; la création du compte Cloudflare et l'autorisation de GitHub doivent être réalisées dans le tableau de bord par le propriétaire du compte.
