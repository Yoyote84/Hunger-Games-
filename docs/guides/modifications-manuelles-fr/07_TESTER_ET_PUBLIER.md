# 07 — Tester et publier tes changements

Le site en ligne utilise Cloudflare Pages. Le dépôt GitHub est la source du code.

Lien à utiliser pour tester les dernières modifications :
https://refonte-panem-pc-structure-a.hunger-games-multiplayer.pages.dev

Ce lien suit la branche PANEM PC et se met à jour après une publication Cloudflare réussie. Le site de production reste distinct et suit `main`.

Le guide de déploiement technique du projet est dans `DEPLOY_CLOUDFLARE.md`.

## Avant de publier

Après une modification de code, vérifie :
- que la page d'accueil s'ouvre ;
- que l'introduction et sa vidéo fonctionnent ;
- que la molette du téléviseur active et coupe bien le son ;
- que le mode solo s'ouvre ;
- que le mode multijoueur s'ouvre ;
- que les fiches de tributs s'affichent ;
- que la simulation peut être lancée et mise en pause ;
- que les textes restent lisibles sur téléphone ;
- que les vidéos restent sélectionnées au hasard par visiteur.

## Vérifications automatiques sur un ordinateur

Depuis la racine du dépôt :

```bash
npm install
npm run typecheck
npm run test:narrative
npm run test:finalization
npm run build
```

Ces commandes nécessitent Node.js compatible avec le projet. Si une commande échoue, corrige l'erreur avant de publier.

## Publication Cloudflare

Le projet Cloudflare Pages est relié au dépôt et utilise la branche de production `main`. Un commit sur cette branche déclenche normalement un nouveau déploiement.

1. Vérifie que les modifications ne touchent que les fichiers voulus.
2. Enregistre un commit avec un message clair.
3. Ouvre Cloudflare Pages.
4. Sélectionne le projet `hunger-games-multiplayer`.
5. Vérifie le résultat du dernier déploiement.
6. Ouvre le site public et teste le changement sur un téléphone.

Les fichiers de documentation seuls ne changent pas le rendu du jeu, mais un commit sur la branche de production peut quand même déclencher le processus de déploiement.

## Si le site ne compile plus

- N'ajoute pas d'autres modifications par-dessus l'erreur.
- Consulte les journaux du dernier build.
- Reviens au dernier changement effectué.
- Corrige ou annule uniquement ce changement.
- Ne modifie pas les migrations Supabase pour réparer un problème de CSS ou de texte.
