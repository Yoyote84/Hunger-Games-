# Configuration du multijoueur Hunger Games

## 1. Créer le projet Supabase

1. Crée un projet sur https://supabase.com/dashboard.
2. Dans **Authentication → Sign In / Providers**, active les connexions anonymes (*Anonymous Sign-Ins*).
3. Ouvre **SQL Editor**, colle le contenu de `migrations/20261208000000_multiplayer.sql`, puis exécute-le.
4. Dans **Project Settings → API**, récupère l'URL du projet et la clé publique (*anon/public*).

La migration crée les salons, les membres, les rôles, les inscriptions de tributs, les districts de mentor, la file de demandes sponsors, les règles RLS et les fonctions utilisées par le site. Les tables sont ajoutées à la publication Realtime.

## 2. Variables d'environnement

Dans Vercel → projet `hunger-games-multiplayer` → **Settings → Environment Variables**, ajoute pour Production, Preview et Development :

- `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique anon.

Ajoute les mêmes variables dans un fichier local `.env.local` pour lancer le projet sur ton ordinateur. Redéploie ensuite le site.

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
