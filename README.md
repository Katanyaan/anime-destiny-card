# Anime Destiny Card · arène de duel

Prototype autonome, sur une branche locale séparée. Le GitHub et le jeu publié ne sont pas modifiés.

## Jouer

1. Décompresse entièrement le ZIP, puis ouvre `index.html` dans Chrome.
2. Au QG, ouvre **Changer de carte**. Retourne une carte de la collection, puis clique sur **Équiper**.
3. Lance **Jouer contre le bot**. Pour essayer les règles tout de suite, une nouvelle sauvegarde de test reçoit le catalogue et les crédits de démonstration une seule fois.

Si le navigateur limite le stockage des fichiers locaux, ouvre un terminal dans le dossier du jeu, lance `python -m http.server 8000 --bind 127.0.0.1`, puis ouvre `http://127.0.0.1:8000/` dans ce même navigateur. C'est un serveur local sur ta machine, pas une mise en ligne.

Le duel utilise deux illustrations réelles. Les illustrations de 49 cartes sont incluses dans le dossier `images/` et restent disponibles hors ligne. Les 467 autres utilisent les adresses du catalogue d’origine et ont besoin d’un accès Internet à leur premier chargement. Si celle du bot ne répond pas, une autre carte illustrée est choisie ; si ton image ne répond pas, le duel n'est pas lancé et tu peux changer de carte. Aucun avatar générique ne remplace un combattant en duel.

## Combat

- 35 PV par carte. L’initiative est tirée au sort ; le deuxième joueur commence à 2 concentrations. Six commandes, une action par tour.
- **Attaque de base** : 6 dégâts, +1 concentration. **Garde** : +3 concentrations, dégâts du prochain coup divisés par deux, deux gardes par duel. La concentration est plafonnée à 3.
- À **1 concentration**, la Feinte fait 4 dégâts, ou 8 à travers la garde, sans déclencher la riposte. La Riposte réduit le prochain coup de 2 et renvoie 4 si ta carte survit.
- À **2 concentrations**, chaque style a une manœuvre : marque (+2 au prochain coup), percée de protection, protection de 2 ou relance d’une concentration.
- À **3 concentrations**, la signature a un effet de style : Impact (14 dégâts), Perce-garde (11 et ignore la garde), Protection (11 et absorbe 3 au prochain coup), Relance (12 et rend 1 concentration). Les dégâts affichés tiennent compte de l’état adverse.
- La rareté ne donne pas plus de PV ni de dégâts. Les statistiques historiques restent visibles comme statistiques de collection. Les effets, le coût et les PV du duel sont affichés séparément.
- Une victoire vaut 60 crédits. Le tirage gratuit et les chances de base sont conservés ; les bonus de tirage de la boutique ne changent jamais le duel.
- Les cadres, illustrations, proportions et réglages photo du jeu d'origine sont conservés. Seul l’écran autour des cartes a été redessiné. Leur description reste dans la collection, pas en duel. Les animations s'effacent si ton système demande moins d'animations.

## Anciennes sauvegardes

- Dans la copie : **Sauvegarde → Exporter le fichier**. Pour récupérer un fichier ailleurs : **Sauvegarde → Choisir un fichier JSON**. Vérifie le nombre de cartes et le solde, puis confirme seulement si tu veux remplacer la sauvegarde de cette copie. Une sauvegarde illisible n'est pas écrasée par un clic normal sur Sauvegarder.
- Le site publié et cette copie utilisent des espaces navigateur distincts. Une sauvegarde existante ne se retrouve donc pas automatiquement ici. Le site publié enregistre dans le navigateur mais ne propose pas le nouveau bouton d’export de la progression. Sans fichier compatible, ta partie reste dans le navigateur où tu jouais ; ne la réinitialise pas pour essayer cette copie. Si tu joues déjà sur la copie au même emplacement et dans le même navigateur, garde cet emplacement et fais d'abord un export de sécurité.
- Les cartes, doublons, crédits, taux et compteurs de tirage, réglages de base, compteurs et succès enregistrés sont conservés. Les anciens compteurs de parcours et objets retirés restent dans le JSON historique et ne participent plus au jeu. Les anciens stocks compatibles (Lueur d'Espoir, Pari Gagnant, Sceau de l'Antagoniste) restent en stock et ne servent qu'aux tirages supplémentaires.
- Les cadrages personnalisés et les cartes créées dans le Studio voyagent séparément, avec l'export et l'import du Studio. Le cadrage d'origine s'affiche sans import préalable.

## Audit et tests

- `audit/audit-516.csv` : une ligne par carte d'origine, même si deux cartes portent le même nom. La colonne `statut` indique exactement ce qui a pu être confirmé. Pour une carte non corroborée, le duel affiche une technique neutre, sans lui inventer de magie ni de pouvoir.
- `audit/a-verifier.csv` : uniquement les cartes sans capacité corroborée et les variantes dont le stade exact reste à valider.
- `audit/benchmark.md` : jeux comparés, décisions et sources.
- `duel-engine.js` : combat et bot ; `duel-ui.js` et `duel.css` : interface ; `save-game.js` : sauvegardes ; `duel-canon.js` : profils générés depuis `audit/profils.tsv`. Pour régénérer : `python audit/generate.py`.
- Tests : `node --test tests/duel.test.cjs`. Les scénarios couvrent les 516 profils, 512 parties simulées, la progression et les sauvegardes. Le prototype ne contient pas de multijoueur, de compte en ligne ni de matchmaking.
