# Anime Destiny Card · Du benchmark au jeu

23 décembre 2026 · Arène solo 3 contre 3

La V3 s'arrêtait au duel 1 contre 1, avec les mêmes PV pour tous et une seule récompense fixe. La V4 articule un duel, une amélioration de l'équipe, puis un nouvel objectif : chercher une carte précise, changer sa formation, choisir un rival et revenir au même endroit après une pause. Les règles, les animations et les récompenses sont testables localement. L'envie de revenir ne se déduit pas de ces tests : c'est le point à mesurer auprès de vrais joueurs.

| Référence | Principe retenu | Ce qui existe dans ADC | Ce qui n'a pas été repris |
|---|---|---|---|
| **Hearthstone** [1–2] | Le joueur voit les coûts des actions et les prochains gains. | La concentration se dépense sur des options distinctes. Le jeu annonce les dégâts réels après garde ou protection, le gain minimum de la prochaine victoire et l'ouverture de la division suivante. Le premier gain d'une division est majoré. | Pas de monnaie achetable, de passe, ni de rang perdu à la défaite. |
| **Pokémon TCG Pocket** [3–4] | Le joueur peut viser une carte précise plutôt que subir les tirages. | Sélectionne ta cible dans l'album. Son coût et la division nécessaire sont visibles ; les crédits gagnés permettent de l'obtenir directement. Les doublons déjà détenus peuvent être convertis sans perdre le dernier exemplaire. | Pas de deuxième monnaie, de garantie de tirage cachée, ni de fenêtre limitée. |
| **Marvel Snap** [5–6] | Une collection à compléter a besoin de repères locaux et de récompenses visibles. | L'album compte les cartes par série, montre celles qui manquent et débloque un emblème décoratif. Les rivaux se distinguent par leurs trios et par leur style, sans faire changer les règles à la volée. | Pas de mise en cubes, d'événement exclusif ou de rang public simulé. |
| **ONE PIECE CARD GAME** [7] | Le personnage autour duquel on joue change les choix, et le coût impose une décision. | La carte active détermine manœuvre, signature et effets. Le joueur choisit l'ordre de son trio, réserve un appui à usage unique ou sacrifie un tour à un relais. La garde adverse donne une raison de changer de commande. | Pas de deck de 50 cartes, de DON!!, ni de réaction à réaliser pendant le tour adverse. |
| **Legends of Runeterra** [8–9] | Savoir vers quelle famille de cartes on joue et pouvoir changer d'objectif. | Quatre trios rivaux, trois difficultés et leurs records personnels. Contrats au choix sans expiration ; changer de contrat conserve le progrès. Des cibles par série laissent le choix du prochain recrutement. | Pas d'histoire, d'aventure, de boss, de compte à rebours ou d'énergie qui bloque un duel. |

## Décisions d'équilibrage

- La rareté change les PV et les dégâts. Les cartes proches peuvent avoir des PV voisins ; une Supernova n'est pas simplement un autre cadre. Piste plafonne les rivaux à Épique, Division à Vega et Sommet à Supernova. Le Sommet anticipe davantage au lieu de recevoir un bonus de PV caché. Ce n'est pas un classement multijoueur et la simulation ne dit pas ce qu'une personne gagnera.
- Trois décisions que l'on peut pointer dans l'interface : décider quand charger une signature, choisir si une carte faible doit rester ou passer au banc, et garder un appui pour un échange où son effet compte. Chaque réserve peut intervenir une fois par duel.
- Le premier tour est au joueur. La présentation ne démarre aucune attaque, puis le bot annonce sa réflexion avant d'agir. Ce temps laisse lire le résultat précédent. Les animations se font autour du cadre et peuvent être réduites via le réglage système. Le son est facultatif et coupé par défaut.
- Le gain visible inclut le montant de base et les bonus garantis d'une première victoire ou d'une promotion. Le contrat ou le bonus pour plusieurs survivants peuvent augmenter le total. Le joueur voit le détail au résultat. Une défaite peut faire avancer un contrat sans effacer les points déjà gagnés.

## Après le test

Demander si le premier duel explique suffisamment la garde et la signature, quelle carte le joueur vise après sa première victoire, et s'il essaie réellement une autre combinaison. Séparer la satisfaction du combat, la lisibilité des récompenses et l'envie de reprendre un autre jour. Ne pas interpréter les séries, les contrats ou les simulations comme une mesure de fidélité réelle.

## Sources

1. [Blizzard, Festival of Legends Rewards Track Refresh](https://news.blizzard.com/en-us/article/23921501/festival-of-legends-rewards-track-refresh), exemple historique de récompenses d'étape.
2. [Hearthstone Wiki, Gameplay](https://hearthstone.wiki.gg/wiki/Gameplay), ressources et ordre de jeu.
3. [The Pokémon Company, A Guide to Collecting Cards and Using Wonder Picks](https://www.pokemon.com/us/features/a-guide-to-collecting-cards-and-using-wonder-picks-in-the-pokemon-trading-card-game-pocket), points et échange ciblé.
4. [Pokémon Support, Gameplay FAQ](https://support.pokemon.com/hc/en-us/articles/30330309361172-Pok%C3%A9mon-TCG-Pocket-Gameplay-FAQ), fonctionnement des points d'extension.
5. [Second Dinner, notes du 5 décembre 2023](https://marvelsnap.com/patch-notes-dec-05-2023/), lancement des albums.
6. [Marvel, A Starter Guide on How to Play Marvel Snap](https://www.marvel.com/articles/games/a-starter-guide-on-how-to-play-marvel-snap), rythme et révélation d'information.
7. [Bandai, ONE PIECE CARD GAME Play Guide](https://en.onepiece-cardgame.com/play-guide/), rôle du Leader, coûts et DON!!.
8. [Riot Games, Region Reward Roads](https://support-legendsofruneterra.riotgames.com/hc/en-us/articles/360035562014-Region-Reward-Roads), chemins de collection historiques.
9. [Riot Games, Parlons des quêtes](https://support-legendsofruneterra.riotgames.com/hc/fr/articles/360036067353-Parlons-des-qu%C3%AAtes), exemple de relance des quêtes. ADC n'en reprend pas la cadence.
