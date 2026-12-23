# Lire l’audit des cartes

L’unité de travail est l’ID d’origine, pas seulement le nom : deux cartes du même personnage peuvent représenter deux formes. Le catalogue d’origine conserve le texte et le cadrage propres à chaque carte. La dernière colonne du CSV cite son indice interne pour aider à la vérification ; cet indice n’est pas une preuve. La présence d’une carte au casting d’un jeu ou d’un anime n’est pas une preuve de sa technique.

| Statut | Ce que la source permet de dire | Ce que fait le duel |
|---|---|---|
| Technique confirmée | La source attribue une technique nommée à ce personnage. | Utilise ce nom ou sa traduction et lui donne un effet propre à ADC. |
| Style corroboré | La source confirme une arme, un pouvoir, un élément ou un style. Le libellé peut être descriptif et non un nom officiel. | Utilise ce style sans lui attribuer une attaque canonique non attestée. |
| Transposition sourcée | La source confirme un trait, une tactique ou une capacité hors combat. | Donne une traduction ludique, sans transformer le personnage en mage ni inventer un pouvoir canonique. |
| Variante non corroborée | Le personnage et une base commune sont corroborés, mais pas la forme exacte représentée sur cette carte. | Conserve uniquement une capacité de base explicitement établie ou un effet neutre. |
| Non-corroboré | Pas de preuve suffisante pour relier le personnage ou la forme à une capacité précise. | Attaque simple et attaque appuyée, libellés neutres. La carte reste jouable, son illustration reste celle d’origine. |

Le champ `source` relie les profils à une fiche d’éditeur, une documentation d’adaptation licenciée, un média ou une référence secondaire quand aucune source directe utile n’a été trouvée. La traduction française des noms et tous les dégâts, coûts, protections et relances appartiennent au prototype. Les effets de fiction ne sont pas des règles de crossover : l’anti-magie d’Asta peut percer la garde du jeu, sans prétendre annuler les pouvoirs de tous les autres univers.

Recherche reproductible : chercher l’ID dans `audit-516.csv`, lire le lien et la note. Si une meilleure source ou une preuve de variante est trouvée, corriger `profils.tsv`, lancer `python audit/generate.py` puis les tests. Le second fichier, `a-verifier.csv`, est la liste à reprendre, déjà filtrée.
