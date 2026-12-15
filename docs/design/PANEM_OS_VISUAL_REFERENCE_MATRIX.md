# Matrice de référence visuelle — PANEM OS

Ce document traduit les neuf références visuelles transmises le 15 décembre 2026 en règles de conception concrètes. Il complète le cahier des charges canonique `PANEM_OS_NATIVE_REDESIGN.md`.

## Références et traduction dans le produit

| Référence visuelle | Caractéristiques retenues | Modules concernés |
|---|---|---|
| Dashboard sombre avec graphiques roses et grille de perspective | Fonds noirs, contours lumineux, télémétrie, graphiques, grilles et marqueurs | Centre de commandement, régie, surveillance |
| Terminal classifié ambre avec portrait et journaux | Accès sécurisé, identité du dossier, statistiques, rapports et journaux | Dossiers des tributs, mentor, administration |
| Bureau vert phosphore avec fenêtres superposées | Fenêtres indépendantes, panneaux de lecture, commandes et journaux | Bureau PANEM OS, explorateur, archives |
| Liste de programmes jaune/ambre | Liste dense, sélection active, propriétés du fichier, barre de commande | Explorateur, bibliothèque, réglages |
| Interface géométrique corail/vert | Fenêtres techniques, états de connexion, cadrans, code de contrôle | Réseau, diagnostic, administration |
| Bureau rétro à icônes | Applications natives, icônes pixel-art, fenêtre système et navigation de fichiers | Bureau et menu système |
| Carte d'arène en filaire 3D | Relief topographique, marqueurs, zones et coordonnées affichées selon les droits | Atlas des arènes et régie |
| Surveillance avec globe/radar et alerte | Radar, signaux, trajectoires, statut de collision/alerte, télémétrie | Surveillance et événements de l'arène |
| Écran de communication vert phosphore | Écran de liaison, identité du réseau, messages, états et progression | Réseau des mentors et communications |

## Règles d'implémentation

- Le noir/graphite est le fond dominant ; le vert phosphore, l'ambre, le cyan et le corail donnent le sens aux états et aux actions.
- Les fenêtres et listes ressemblent à de vrais logiciels rétro, pas à une collection de cartes web.
- Les données de simulation affichées restent soumises au rôle du joueur et aux informations observables ; le style radar ne doit pas révéler les positions secrètes.
- Les cartes 3D et visualisations utilisent les données réellement disponibles dans les arènes.
- Les effets de balayage, lueur et grain restent discrets et doivent respecter l'accessibilité.
- Le PC peut exploiter plusieurs panneaux et fenêtres simultanés. Android doit réorganiser la même information dans un flux portrait et des commandes tactiles.
- Les neuf images sont des références de langage graphique, pas des assets à copier. Aucun logo, contenu protégé ou interface commerciale ne doit être reproduit à l'identique.

## Critère de rejet

Une page qui conserve ses anciennes tuiles, ses anciens panneaux ou sa hiérarchie et ne change que les couleurs, la police ou les bordures ne satisfait pas la demande. Elle doit être reconstruite autour de sa fonction, de ses données, de ses commandes et de ses états.


## Compositions métier implémentées

Les familles de modules métier utilisent désormais des compositions distinctes ; le même gabarit de tuiles n'est plus appliqué partout.

| Poste | Composition propre | Données et interactions conservées |
|---|---|---|
| Mentor | Index des tributs du district, journal des transmissions et inventaire du tribut sélectionné ; contrôles de régie en bandeau inférieur. | Dossiers filtrés par district autorisé, événements liés aux participants du mentor, inventaire et droits existants, accès aux dix vues du moniteur. |
| Réseau | Schéma de topologie des services PANEM, état de session et protocole de liaison. | Aucun participant simulé : présence, rôles et état réel restent issus de la salle connectée et des droits disponibles. |
| Archives | Explorateur chronologique des éditions, sélection d'un dossier et fiche de clôture avec dernières entrées de chronologie. | Éditions terminées, vainqueur, arène, biome, durée, participants et mémorial existants. |
| Sponsors | Compte du district, filtres de catalogue, index de colis, fiche de l'article, destinataire et journal des livraisons. | Fonds et prix calculés, colis réellement disponibles, sélection du destinataire, vérification des droits et transmission existante. |
| Atelier | Index de personnages par district, fiche de personnage, statut de participation et commandes d'édition. | Registre créatif, sélection de district, édition de fiche, ajout de tribut et accès à la préparation d'arène. |

Chaque composition adapte le nombre de lignes, la hauteur des panneaux et l'emplacement des commandes au viewport mobile. Les vues PC utilisent des colonnes et panneaux simultanés. Les changements de présentation ne doivent ni fabriquer de données ni élargir les autorisations du moteur.
