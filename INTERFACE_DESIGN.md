# Direction d’interface — L’Expiation

Ce document est une règle de conception du dépôt. Il s’applique à toute évolution visuelle future. Le menu d’accueil et les écrans du jeu doivent appartenir au même univers **Capitol TV / Panem**, sans être des copies les uns des autres.

## Direction artistique permanente

La référence est l’identité éditoriale de Capitol TV : chaîne officielle de Panem, journal télévisé, dossiers d’État, photographie de presse et retransmission d’événements. La direction doit être précise, crédible et liée à cet univers, pas à une tendance de tableau de bord SaaS.

Principes à conserver :
- typographie éditoriale à empattements pour les titres, caractères sobres pour les informations et légendes ;
- papier ivoire, noir d’encre, bronze/or patiné, rouge profond et vert forêt selon la rubrique ;
- grands visuels photographiques ou vidéos déjà présents dans `public/media` ;
- filets, doubles filets, repères d’édition, numéros de canal, légendes et hiérarchie typographique ;
- compositions asymétriques propres au contenu, marges et densités variées ;
- commandes intégrées à la scène concernée, jamais ajoutées comme décor sans fonction.

## Une interface autonome par rubrique

Chaque écran possède son propre conteneur JSX dans `app/page.tsx` et sa propre feuille dans `app/interfaces/`. La navigation Capitol TV reste commune ; le cadre de page, le rythme, le fond, les dimensions, les blocs et la disposition appartiennent à chaque écran.

| Rubrique | Structure qui lui appartient | Feuille dédiée |
| --- | --- | --- |
| Archives nationales | Page éditoriale d’archives : bande film, registre et index des programmes | `archives.css` |
| Districts | Poste de réception : présélections verticales et grand écran de fréquence | `districts.css` |
| Tributs | Présentation des candidats : affiche officielle et planche-contact de portraits | `tributes.css` |
| Arène | Retransmission cinématographique : image panoramique, mesures et chronologie | `arena.css` |
| Réseau national | Baie de transmission : console de signal, pupitres distincts et liste des liaisons | `network.css` |
| Régie | Pupitre de commande : instruments, lignes de réglage et panneaux techniques | `settings.css` |

## Modèles à ne pas réintroduire

Ne pas remplacer les compositions propres à chaque rubrique par une page universelle. Éviter notamment :
- le même en-tête de contenu, la même grille et les mêmes cartes sur tous les écrans ;
- le modèle automatique « titre centré + trois cartes identiques + bouton centré » ;
- les cartes imbriquées, les bordures arrondies et ombres répétées sans raison ;
- les dégradés violets/bleus, les halos lumineux décoratifs et les pictogrammes utilisés pour remplir l’espace ;
- le centrage systématique, les mêmes espacements partout et les animations génériques ;
- les images de stock ou les illustrations générées pour remplacer les médias du projet.

Une technique n’est pas interdite si elle répond à une fonction précise. Le critère est la cohérence avec la scène, pas une liste d’effets à appliquer.

## Limites fonctionnelles

Une demande de refonte d’interface ne donne pas le droit de changer les règles, les données, le moteur narratif, les actions des boutons, les permissions ou la synchronisation multijoueur. Les interactions existantes doivent rester associées aux mêmes commandes. Les adaptations mobile portrait et paysage doivent conserver l’accès aux mêmes fonctions.

## Contrôle anti-régression

Le script `node scripts/check-interface-design.mjs` vérifie que chaque rubrique possède :
1. son conteneur de contenu ;
2. sa feuille de style dédiée ;
3. une signature de composition visuelle propre.

Ce contrôle est exécuté par GitHub Actions avant la vérification de build. Toute rubrique dépourvue de son identité propre bloque la CI.
