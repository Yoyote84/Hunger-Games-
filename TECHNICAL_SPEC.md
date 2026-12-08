# Specification technique — Hunger Games Multiplayer

## Vision
Un site web multijoueur en francais pour creer des personnages et suivre ensemble une simulation de Hunger Games. Le projet est independant : il reprend des mecanismes generiques de simulation, sans copier le code ou les ressources d'un autre site.

## Contraintes absolues
- Aucune IA dans le moteur narratif.
- Aucun appel a une API d'IA.
- Textes narratifs preecrits et stockes dans une bibliotheque.
- Selection des evenements par regles, conditions, poids et hasard.
- Meme etat de partie et meme chronologie pour tous les participants.
- Ne pas supprimer les fonctions validees.

## Configuration initiale
- 12 tributs.
- Arene aleatoire.
- Mortalite normale.
- Controle de progression par l'organisateur.
- Meteo activee.
- Narration preecrite.
- Sauvegarde des parties prevue.

## Technologies ciblees
- Next.js App Router
- TypeScript
- Supabase Auth
- PostgreSQL via Supabase
- Supabase Realtime

## Architecture actuelle
- app/ : interface Next.js et styles globaux.
- lib/model.ts : modeles, configuration initiale, normalisation des donnees.
- lib/image.ts : compression locale des portraits.
- localStorage : persistence provisoire du createur sur l'appareil actuel.
- .env.example : noms des variables Supabase a renseigner plus tard, sans aucune cle reelle.

## Architecture cible

### Domaine
- Game : partie, parametres, statut et version de l'etat.
- Tribute : identite, district, portrait, statistiques et traits.
- Relationship : liens explicites entre deux tributs.
- Arena : biome, carte, meteo, ressources et dangers.
- EventDefinition : modele d'evenement preecrit, conditions et poids.
- GameEvent : evenement tire et conserve dans l'historique.

### Moteur narratif
Le serveur choisit un evenement dans la bibliotheque selon :
1. La phase de jeu.
2. Les tributs vivants et leur etat.
3. Le biome, la meteo et les dangers actifs.
4. Les conditions de l'evenement.
5. Les poids/probabilites configures.

Le texte affiche est un texte ecrit a l'avance avec des variables controlees (noms, pronoms, lieux). Il n'est jamais genere par un modele de langage.

### Multijoueur
Supabase Auth gere les comptes ou sessions invitees. PostgreSQL conserve les parties et leurs evenements. Supabase Realtime diffuse les changements autorises. L'organisateur est seul autorise a avancer la simulation, sauf regle explicite future.

## Etat et limites
La base 0.2.1 contient une premiere interface et un createur avec sauvegarde locale. Elle n'est pas encore un jeu multijoueur : aucune table Supabase, fonction serveur, authentification ou diffusion Realtime n'est activee.


## Personnalisation de l'apparence

L'interface propose trois ambiances predefinies (Capitole, District 12, Arene florale), une couleur d'accent, un nom et un sous-titre editables, et l'activation/desactivation de l'ecran d'introduction. Les preferences sont conservees localement dans le navigateur. Leur synchronisation pour tous les visiteurs necessitera une configuration serveur controlee par le proprietaire, prevue avec l'etape multijoueur.
