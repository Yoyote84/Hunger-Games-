# Configuration du multijoueur Hunger Games

## 1. Projet Supabase relié

Le projet existant **Hunger games** est `jdmfsognudrxdfwekfbr` (région `eu-west-2`). La migration `hunger_games_multiplayer` a été appliquée le 9 décembre 2026 et vérifiée : tables `hg_rooms`, `hg_room_members`, `hg_sponsor_requests`, RLS activée et publication Realtime configurée.

Pour un nouveau projet, applique la migration SQL versionnée du dépôt. Dans **Authentication → Sign In / Providers**, active les connexions anonymes (*Anonymous Sign-Ins*) : Anonymous Sign-Ins a été confirmé activé par l'utilisateur le 9 décembre 2026.

Les migrations créent les salons, les membres, les rôles, les inscriptions de tributs, les districts de mentor, la file de demandes sponsors, les archives des simulations terminées, les règles RLS et les fonctions utilisées par le site. Les tables nécessaires sont ajoutées à la publication Realtime. Les fonctions RPC privilégiées sont réservées au rôle `authenticated`; le helper RLS est dans le schéma `private`. Le `search_path` des fonctions privilégiées est fixé explicitement. Les écritures passent par les RPC ; aucune écriture directe n'est accordée au navigateur.

## 2. Variables d'environnement

Dans Cloudflare Dashboard → **Workers & Pages → Pages → hunger-games-multiplayer → Settings → Environment variables**, renseigne les variables de build de Production :

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase. **Configurée dans les variables de build de production Cloudflare Pages.**
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique publishable. **Configurée dans les variables de build de production Cloudflare Pages.**

Ajoute les mêmes variables dans un fichier local `.env.local` pour lancer le projet sur ton ordinateur. Redéploie ensuite le site. Les deux variables doivent aussi être présentes dans `.env.local` pour le développement local. Tout changement des variables de build nécessite un nouveau déploiement Pages.

**Ne renseigne jamais la clé `service_role` dans le navigateur, dans GitHub ou dans une variable `NEXT_PUBLIC_*`.** Le code client utilise uniquement la clé publique et les fonctions SQL protégées par RLS.

## 3. Parcours multijoueur

- L'organisateur crée un salon et partage son code à six caractères.
- Les autres personnes rejoignent comme joueurs/mentors ou spectateurs.
- Un joueur inscrit une fiche complète (portrait, nom, âge, district, pronoms, description, six statistiques, traits et relations) ; l'organisateur reçoit sa fiche et décide de l'intégrer au roster dans la limite de 2 à 48.
- Une fois la simulation lancée, chaque joueur ou organisateur participant choisit une seule fois son district de mentor. Le choix est enregistré dans Supabase et verrouillé pour toute la partie.
- L'organisateur publie l'état de la simulation ; les autres appareils le reçoivent par Supabase Realtime. L'état du salon reste enregistré côté serveur et est rechargé lorsqu'un membre revient avec le même accès invité.
- Quand la simulation passe à l'état terminé, un déclencheur SQL crée une archive unique, avec le snapshot complet et les statistiques principales. Les membres du salon peuvent consulter l'historique depuis l'interface.
- Les demandes de parachutage et de transfert des mentors passent par une file partagée. L'organisateur connecté les traite avec le moteur sponsor existant, qui vérifie le solde, le district, les survivants et les coûts avant d'accepter ou refuser.

## 4. Limites à connaître avant les essais

- Les sessions sont des accès invités anonymes : vider les données du navigateur fait perdre l'identité de cet appareil. La liaison à un compte durable et la récupération de compte restent à traiter.
- L'organisateur doit garder la partie ouverte pour faire avancer la simulation et traiter les demandes de sponsors. La validation serveur autonome des événements et des parachutes, ainsi que les tests de sécurité approfondis, appartiennent à l'étape 6.
- Les tributs envoyés par les joueurs arrivent dans la liste de l'organisateur ; c'est l'organisateur qui décide lesquels sont retenus dans le roster, dans la limite de 2 à 48.
- Les portraits, la bibliothèque personnelle complète et les relations complexes restent gérés dans le créateur existant de l'organisateur ; cette première inscription multijoueur transmet un nom, un âge et un district.
- Le multijoueur ne peut pas être déclaré testé en conditions réelles tant que les clés Supabase ne sont pas configurées et que deux appareils n'ont pas rejoint le même code de partie.


## Étape 6 — Historique et limites de sauvegarde

La table `hg_room_history` contient une archive complète par simulation terminée et par salon. Sa politique RLS réserve la lecture aux membres de ce salon. Les clients n'ont aucun droit direct d'écriture dans cette table. La restauration d'une partie en cours se fait en rejoignant à nouveau le salon ; l'organisateur doit conserver le même accès invité.

L'archive de simulation n'est pas un export complet de la base. L'organisation Supabase reliée est actuellement sur l'offre Free : ne pas supposer que des sauvegardes quotidiennes automatiques sont disponibles. Prévoir un export logique régulier hors site et vérifier la possibilité réelle de restauration avant de considérer la stratégie de sauvegarde terminée.

La fonction `submit_hg_tribute` conserve désormais tous les champs du créateur, après validation serveur : identifiant, nom, âge, district, pronoms, portrait, description, six statistiques, trois traits maximum et relations.


## Sécurité des fonctions RPC

Les signatures publiques `create_hg_room`, `join_hg_room`, `update_hg_room_state`, `set_hg_mentor_district`, `submit_hg_tribute`, `request_hg_sponsor_action`, `leave_hg_room` et `resolve_hg_sponsor_request` sont des relais `SECURITY INVOKER`. Les implémentations privilégiées correspondantes sont dans le schéma non exposé `private`, avec `search_path` fixé. Les fonctions internes sont exécutables par `authenticated` uniquement ; les signatures publiques le sont aussi par les membres authentifiés, mais pas par `anon` ni `PUBLIC`.

Les connexions invitées Supabase portent le rôle Postgres `authenticated` et restent volontairement acceptées par les règles de membre RLS. L'avertissement Supabase « Anonymous Access Policies » signale cette capacité attendue ; il ne signifie pas que la clé API `anon` peut lire les tables. Le contrôle direct des ACL confirme `anon SELECT = false` sur les quatre tables multijoueurs.
