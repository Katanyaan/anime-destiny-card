# Jeu d’origine · tirages et boutique

Lecture de [Katanyaan/anime-destiny-card](https://github.com/Katanyaan/anime-destiny-card) au commit `fc690c8344c1c27538c32184d92636af04b2cbab`, antérieur aux prototypes. Sources : `engine_1.js` (table, doublons, stockage), `engine_3.js` (boutique, gains et rareté des récompenses d'aventure), `engine_5.js` (tirages). Cette note ne change aucun comportement.

## Tirages

- Le tirage gratuit se débloque 24 heures après le précédent tirage gratuit, selon l'horloge du navigateur. Le compteur est affiché en `HH:MM:SS`, avec mise à jour chaque seconde. Il n'y a pas de remise à zéro à minuit. Si deux tirages gratuits sont séparés de moins de 48 heures, la série augmente, sinon elle revient à 1. Le record de série est gardé. Prime journalière : 20 crédits par jour de série, plafonnée à 140 crédits à partir du septième.
- Le tirage supplémentaire coûte 1 000 crédits de jeu, n'est disponible qu'après le tirage gratuit et peut être répété tant que le joueur a assez de crédits. Il ne relance pas le compteur du gratuit et n'ajoute ni série ni prime de série.
- Les deux tirages utilisaient la même table : Commune 55 %, Rare 22 %, Épique 10 %, Prime 6,5 %, Vega 3,5 %, Némésis 2,2 %, Supernova 0,8 %. Une carte est choisie au hasard parmi cette rareté. Doublons : respectivement 10, 30, 60, 100, 300, 500 et 1 000 crédits à la place d'une nouvelle entrée. Les deux tirages étaient indépendants des bonus achetés.

## Boutique d’origine

Tous les prix sont en crédits du jeu. Achat refusé pendant une aventure ou si le solde est insuffisant. Tous les articles sont cumulables sauf la Lueur d’Espoir.

| Article | Prix | Effet d'origine |
| --- | ---: | --- |
| Bénédiction Garantie | 500 | Une bénédiction dès la première épreuve de l'expédition suivante. |
| Haricot Senzu | 800 | +1 PV maximum lors de l'aventure suivante. |
| Lueur d’Espoir | 1 000 | Double le poids des raretés Rare et supérieures à la prochaine victoire d'aventure. |
| Contrat de Chasseur | 1 500 | Augmente de 50 % les crédits de la prochaine victoire d'aventure. |
| Pari Gagnant | 3 000 | Garantit une carte Rare au minimum pour une récompense d'aventure. |
| Sceau de l’Antagoniste | 10 000 | Garantit une carte Prime au minimum pour une récompense d'aventure. Prioritaire sur le Pari Gagnant. |

## Écart avec V5/V5.1

Les tirages restent disponibles avec leur délai et leur coût d'origine. La boutique conserve les trois bonus de rareté aux mêmes prix, mais les applique au tirage supplémentaire, jamais au duel. Les trois articles propres à l'aventure ne sont plus proposés. Une restauration à l'identique des six articles doit trancher le lien avec l'ancienne aventure, pour ne pas la réintroduire ni modifier l'équilibrage du duel par défaut.
