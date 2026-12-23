# Vérification V5 · Arène Néon

Base comparée : V4 (`a344723ce67821551281b4c8c7288522aa252e13`).

- Interface bleu néon : QG, menus, album, composition du trio, boutique, succès, sauvegarde, tirages, face-à-face, duel et résultat. L'arène présente deux rangées de trois cartes verticales, avec les actifs au centre et les commandes latérales sur ordinateur.
- Aucun changement au catalogue des 516 cartes, aux fichiers et sources d'illustrations, aux cadres, aux réglages de recadrage, aux règles, à la progression ou à la sauvegarde. En duel, les cartes utilisent le rendu V4 à une échelle uniforme ; les indicateurs de combat sont posés à l'extérieur. Pas de main, de points d'action, ni de jeu en ligne.
- Vérification visuelle sous Chrome sur ordinateur et en émulation mobile à 390 px, avec un contrôle supplémentaire de l'écran VS à 320 px. Inspection des rectos et versos, du tirage, des menus et du duel, avant, pendant et après le combat.
- Parcours automatisés en HTTP local et en ouverture directe (`file://`) : six rectos réels sans chevauchement, relais tactile, appui, pause/rechargement, victoire après trois KO, amical sans effet sur la progression, recrutement, ancienne sauvegarde, échange des doublons, tirage quotidien. Le parcours HTTP vérifie aussi la protection contre un onglet obsolète ; le parcours fichier charge six illustrations incluses sans réseau.
- `node --test tests/*.test.cjs` : 32 tests. `node tests/simulate-balance.cjs` : 3 120 combats simulés ; sortie identique à celle de la V4.
- Limites : pas d'essai sur un téléphone physique, Safari ou Firefox. Les sources des 516 illustrations ne sont pas changées et n'ont pas toutes été retestées en ligne. Une partie du catalogue nécessite toujours Internet.
