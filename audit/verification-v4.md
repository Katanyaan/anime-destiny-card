# Vérification V4

## Règles et progression

- 32 tests Node : actions et coûts, correspondance entre l'aperçu et les dégâts, garde/riposte/feinte, simulations bornées, profils et raretés, trois KO, garde des PV et de la concentration au banc, appui par réserve, reprise déterministe, promotions, prix de recrutement, records, contrat et anciens fichiers.
- 516 cartes du catalogue d'origine. PV constatés : Commune 25–32, Rare 27–34, Épique 29–36, Prime 32–36, Vega 35–39, Némésis 39–42, Supernova 49–55. Les intervalles reflètent les cartes réellement présentes ; il n'y a pas une valeur unique par rareté.
- Asta Supernova, 1 contre 1 de contrôle : **616 victoires sur 616** contre les 308 communes, avec chaque ordre d'initiative, deux agents jouant stratégiquement. Au moins 29 PV restants du côté d'Asta. Ce n'est pas une garantie si le joueur laisse l'adversaire agir ou prend d'autres décisions.
- Dans 240 combats de trois Supernovas contre trois communes, avec les deux ordres d'initiative et sans bonus caché, les Supernovas gagnent 240 fois. En moyenne 22 actions, maximum 40 dans ce lot.

| Équipe simulée | Piste | Division | Sommet |
|---|---:|---:|---:|
| Trio de départ, politique suivant seulement des règles simples (garde, attaque, signature, feinte) | 112/120 | 15/120 | 11/120 |
| Trio de départ, un coup adverse anticipé | 119/120 | 71/120 | 54/120 |
| Trio renforcé, règles simples | 120/120 | 100/120 | 42/120 |
| Trio renforcé, un coup adverse anticipé | 120/120 | 120/120 | 110/120 |

Le trio renforcé dans ce test est Asta Supernova, Yuno Vega et Sasuke Rare. Les échantillons sont déterministes et d'autres compositions peuvent avoir des résultats différents. Avec le trio de départ et l'attaque simple seule en Piste, seulement 14 victoires sur 120 : apprendre au moins la garde et la signature compte déjà. Les chiffres ne sont ni des taux de victoire humains ni une mesure de rétention. Total : 3 120 combats 3v3 (2 880 dans la matrice et 240 à raretés extrêmes), distincts des 616 combats 1v1. Script reproductible : `node tests/simulate-balance.cjs`.

## Parcours navigateur

Chrome, tailles de téléphone de 320 et 390 px, et fenêtre de bureau. 33 contrôles en HTTP local, 33 par ouverture du fichier : choix/ordre du trio et de la formation, face-à-face sans action automatique, deux illustrations chargées, relais, appui et perte de PV, reprise au tour exact après rechargement, troisième KO, gain, contrat/record mis à jour, recrutement, absence de double gain au rechargement, choix de carte dans l'album, essai amical de la carte cible sans modifier la sauvegarde du duel en pause, échange sans perte du dernier exemplaire et sauvegarde historique relue. Préférence système de mouvement réduit et bouton de son vérifiés. Le parcours HTTP vérifie qu'un onglet dont la sauvegarde est périmée n'écrase pas un nouveau solde. En mode fichier, la formation de départ et un trio rival avec les images fournies ont chargé sans réseau. Pas de test sur un téléphone physique ; les aperçus de messageries et leurs délais ne sont pas couverts par ces tests locaux.

## Illustrations

Les vingt images remplacées ont été inspectées dans deux contextes (recto de la collection et carte active en duel). Les URL, tailles, `object-position`, transformations et masques ont été comparés entre les deux écrans. Les feuilles originales des cartes, le catalogue et les fichiers d'images inclus ne changent pas. Nagato reste volontairement sombre dans l'illustration retenue, mais identifiable sans changer le cadrage. Tortue Géniale, Igris et Itadori Supernova restent à leur adresse d'origine. Les sources externes peuvent évoluer ; les fiches de provenance ne constituent pas une vérification des droits.
