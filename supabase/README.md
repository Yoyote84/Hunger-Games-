# Configuration du multijoueur Hunger Games

## 1. Projet Supabase relié

Le projet existant **Hunger games** est `jdmfsognudrxdfwekfbr` (région `eu-west-2`). La migration `hunger_games_multiplayer` a été appliquée le 9 décembre 2026 et vérifiée : tables `hg_rooms`, `hg_room_members`, `hg_sponsor_requests`, RLS activée et publication Realtime configurée.

Pour un nouveau projet, applique la migration SQL versionnée du dépôt. Dans **Authentication → Sign In / Providers**, active les connexions anonymes (*Anonymous Sign-Ins*) : Anonymous Sign-Ins a été confirmé activé par l'utilisateur le 9 décembre 2026.

La migration crée les salons, les membres, les rôles, les inscriptions de tributs, les districts de mentor, la file de demandes sponsors, les règles RLS et les fonctions utilisées par le site. Les tables sont ajoutées à la publication Realtime. Les fonctions RPC privilégiées sont réservées au rôle `authenticated`; le helper RLS est dans le schéma `private`.

## 2. Variables d'environnement

Dans Vercel → projet `hunger-games-multiplayer` → **Settings → Environment Variables**, ajoute pour Production, Preview et Development :

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase. **Configurée dans Vercel Production, Preview et Development.**
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique publishable. **Configurée dans Vercel Production, Preview et Development.**

Ajoute les mêmes variables dans un fichier local `.env.local` pour lancer le projet sur ton ordinateur. Redéploie ensuite le site. Les deux variables ont été créées et leur présence vérifiée le 9 décembre 2026. Un nouveau déploiement est nécessaire pour les prendre en compte.

**Ne renseigne jamais la clé `service_role` dans le navigateur, dans GitHub ou dans une variable `NEXT_PUBLIC_*`.** Le code client utilise uniquement la clé publique et les fonctions SQL protégées par RLS.

## 3. Parcours multijoueur

- L'organisateur crée un salon et partage son code à six caractères.
- Les autres personnes rejoignent comme joueurs/mentors ou spectateurs.
- Un joueur peut inscrire un tribut (nom, âge, district) ; l'organisateur reçoit sa fiche et décide de l'intégrer au roster dans la limite de 2 à 48.
- Une fois la simulation lancée, chaque joueur ou organisateur participant choisit une seule fois son district de mentor. Le choix est enregistré dans Supabase et verrouillé pour toute la partie.
- L'organisateur publie l'état de la simulation ; les autres appareils le reçoivent par Supabase Realtime.
- Les demandes de parachutage et de transfert des mentors passent par une file partagée. L'organisateur connecté les traite avec le moteur sponsor existant, qui vérifie le solde, le district, les survivants et les coûts avant d'accepter ou refuser.

## 4. Limites à connaître avant les essais

- Les sessions sont des accès invités anonymes : vider les données du navigateur fait perdre l'identité de cet appareil. La liaison à un compte durable et la récupération de compte restent à traiter.
- L'organisateur doit garder la partie ouverte pour faire avancer la simulation et traiter les demandes de sponsors. La validation serveur autonome des événements et des parachutes, ainsi que les tests de sécurité approfondis, appartiennent à l'étape 6.
- Les tributs envoyés par les joueurs arrivent dans la liste de l'organisateur ; c'est l'organisateur qui décide lesquels sont retenus dans le roster, dans la limite de 2 à 48.
- Les portraits, la bibliothèque personnelle complète et les relations complexes restent gérés dans le créateur existant de l'organisateur ; cette première inscription multijoueur transmet un nom, un âge et un district.
- Le multijoueur ne peut pas être déclaré testé en conditions réelles tant que les clés Supabase ne sont pas configurées et que deux appareils n'ont pas rejoint le même code de partie.
