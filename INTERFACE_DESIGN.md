# Charte d'interface canonique — L'Expiation

## Séparation des couches

- **PC Panem** : matériel, châssis, tube CRT, façade, commandes physiques, rack E-08, périphériques sponsors, vidéos et sons d'allumage. Ces éléments sont conservés dans les composants matériels et dans app/interfaces/panem-hardware.css.
- **Interface du jeu** : tous les écrans visibles dans la vitre, du menu aux dossiers, tributs, guides, arène, préparation, sponsors, multijoueur, archives, paramètres, formulaires et fenêtres. Ils sont définis par app/interfaces/capitol-game-ui.css.

## Remise à zéro des anciens styles

Les anciennes feuilles de présentation des programmes ne sont plus importées. Elles sont supprimées au profit d'une seule feuille neuve pour le jeu. Aucun ancien thème bleu/terminal ou habillage TV ne doit être réintroduit comme couche concurrente.

Le matériel n'est pas supprimé : ses règles physiques sont isolées dans la feuille matérielle. La géométrie 4:3 PC et l'adaptation tactile Android sont conservées.

## Rôle du mentor et réalisme

Le joueur agit comme mentor de son district. Les écrans doivent mettre en avant ses tributs, les faits connus, les décisions de district et les transmissions disponibles.

Aucun HUD physiologique omniscient n'est introduit : pas de barre de vie, jauge de faim, soif ou énergie inventée. Une blessure ou un soin n'est visible que si le moteur ou une transmission permet au mentor de le savoir. Ne jamais présenter comme connue une information privée ou non observée.

## Préservation fonctionnelle obligatoire

La remise à zéro visuelle ne supprime pas le moteur déterministe, les événements, les blessures, besoins, inventaires et archives ; les règles Solo, Créatif et Multijoueur ; Supabase, comptes, rôles, salons et synchronisation ; les médias, vidéos, animations, sons, compte à rebours et canon ; la coque physique, les commandes, l'extension mentor et le rack sponsors.

Un changement d'interface ne doit pas modifier les règles, états, sauvegardes, droits ni résultats du moteur.

## Contrôle obligatoire

Le contrôle de l'interface doit vérifier les nouveaux écrans et le retrait des imports historiques. TypeScript, les tests du moteur, les tests de districts/rosters/multijoueur et le build restent obligatoires.
