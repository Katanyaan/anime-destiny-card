# Anime Destiny Card · V5.1 Quartier général Néon

La V5.1 habille le quartier général : navigation latérale sur ordinateur et en bas sur mobile, trio sur podiums, bouton doré pour lancer le duel et accès direct au bureau de recrutement. L’album, la boutique, les succès, la sauvegarde et les tirages restent accessibles dans **Options**. La V5 change l’interface de l’arène. Les deux trios se font face sur le plateau, avec les cartes actives au centre. Les cartes et les règles de la V4 restent inchangées.

## Lancer le jeu

1. Sur ordinateur, décompresse entièrement le ZIP et ouvre `index.html` dans Chrome. Si le navigateur refuse la sauvegarde avec `file://`, lance `python -m http.server 8000 --bind 127.0.0.1` dans le dossier extrait, puis ouvre `http://127.0.0.1:8000/`.
2. Une partie neuve commence avec Asta, Zoro et Noelle. **Composer le trio** choisit la tête d'équipe et l'ordre de remplacement. Trois formations peuvent être mémorisées. Une ancienne collection est conservée ; des cartes de prêt complètent l'équipe si elle est trop petite.
3. Choisis ton rival et ta difficulté, puis **Lancer le duel**. L'écran VS reste en place jusqu'à ce que tu lances le duel. Tu joues le premier. L'actif adverse reçoit deux concentrations au départ.

Cette version est un jeu solo local. Pas de comptes, de paiement, de multijoueur ou de serveur de sauvegarde. Les crédits servent uniquement dans le jeu. Le dossier contient 49 illustrations ; les autres viennent du catalogue distant. Certaines compositions demandent Internet. Si les illustrations rivales distantes sont indisponibles, le jeu peut utiliser un trio constitué à partir des images fournies. Active le son dans l'arène si tu le veux ; il est coupé au départ.

## Le combat

- Le but : mettre les trois cartes rivales KO. Après un KO, la première carte encore debout dans l'ordre choisi entre en jeu. Les PV dépendent de la rareté et du profil : deux cartes peuvent avoir le même total, mais toutes ne partagent plus un total fixe.
- Un tour, une action. Une attaque de base charge une concentration. La garde en charge trois et divise le prochain coup par deux, au maximum deux fois par carte. La feinte traverse la garde et la riposte. La riposte doit être préparée, réduit le prochain coup et renvoie quatre dégâts si la carte survit.
- À deux concentrations, déclenche une manœuvre. À trois, utilise une signature. Le style, les aptitudes et certaines techniques de personnage changent les effets. Les dégâts affichés tiennent compte des protections en cours. Asta s'appuie sur son épée et l'anti-magie ; Tanjiro sur son sabre et sa respiration ; Izuku sur One For All, pas sur le feu.
- Deux relais volontaires par équipe. Un relais prend le tour, mais donne une concentration et deux points de protection à la carte qui entre. Au banc, chaque carte conserve ses PV et sa concentration. Chaque réserve encore debout peut aussi fournir un appui une fois par combat : il prend le tour et une concentration de l'actif. Selon la carte, l'appui brise une protection, couvre le combattant, évite une riposte, marque le rival ou rend quelques PV.
- **Pause · Retour au QG** permet de reprendre le même duel, tour et réserves après rechargement. Abandonner demande confirmation et ne compte pas comme un résultat.

## Après le combat

Le prochain gain minimum est visible au QG et au face-à-face. Les victoires au plus haut niveau ouvert débloquent les divisions ; une défaite ne retire pas de points. Les records sont personnels, par rival et par difficulté. Les contrats sont facultatifs, au choix et sans date limite. Changer de contrat ne retire pas le progrès déjà fait. Les niveaux n'ajoutent aucun PV secret au bot ; ils changent la rareté des cartes qu'il peut choisir et le nombre de coups qu'il regarde en avance.

L'**Album par séries** affiche les cartes manquantes et leurs voies d'obtention. Mets une carte en cible pour connaître le prix exact et le niveau requis ; tu peux la recruter directement au bon palier. Une carte mise en cible peut aussi être essayée en amical, sans crédits ni effet sur la progression. Une série complète ouvre un emblème décoratif. Si une ancienne sauvegarde contient des exemplaires en trop, l'album propose de les échanger contre des crédits ; le dernier exemplaire reste dans la collection. Les tirages du jeu d'origine restent séparés et facultatifs.

## Garder sa progression

- Ouvre **Sauvegarde → Exporter le fichier** avant de changer d'appareil ou de lien. Dans la copie de destination, utilise **Sauvegarde → Choisir un fichier JSON** et vérifie les compteurs affichés avant de confirmer l'import.
- La progression locale est liée au site et au navigateur. Elle ne se transfère pas automatiquement de la démo ou d'une ancienne adresse. La version publique d'origine n'a pas le nouveau bouton d'export ; ne réinitialise pas ton ancien navigateur si tu n'as pas un fichier compatible. Le Studio conserve ses propres réglages : exporte-les séparément si tu en as besoin.
- Les collections, crédits, compteurs, succès et stocks compatibles enregistrés sont conservés. Les anciens champs d'aventure restent dans le JSON, hors jeu. Une sauvegarde illisible n'est pas écrasée pendant une partie. Si un autre onglet écrit dans la même sauvegarde, recharge avant de reprendre dans l'onglet le plus ancien.

## Audit et vérification

- `audit/audit-516.csv` : profil de chaque carte d'origine, avec sources et degré de confirmation. Dix-neuf variantes précises restent à confirmer ; leur personnage de base est sourcé.
- `audit/illustrations-v4.csv` : vingt substitutions pour des illustrations qui ne montraient pas le bon personnage, et trois cas laissés en l'état. Seules les sources des vingt images changent ; les cadres et leurs réglages de cadrage sont conservés. Les fiches citées identifient la provenance, pas une licence de redistribution.
- `audit/benchmark.md` : mécanique retenue, analogie de jeu et ce qui n'a pas été repris. `audit/verification-v4.md` : tests, mesures de simulation et limites.
- `audit/verification-v5.md` : périmètre de la refonte, vérifications visuelles et limites.
- `audit/verification-v51.md` : vérifications du QG et limites. `audit/jeu-original-tirages-et-boutique.md` : règles d’origine et différences déjà présentes avant la V5.1.
- Tests avec Node : `node --test tests/*.test.cjs`. Matrice de simulation reproductible : `node tests/simulate-balance.cjs`.
