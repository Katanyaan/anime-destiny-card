# V5.1 · Quartier général

La V5.1 ne modifie que l'écran principal : menu latéral sur ordinateur, navigation basse sur mobile, trio sur podiums avec la tête d'équipe au premier plan, carte de défi et bureau de recrutement. La boutique, les succès, la sauvegarde et les tirages de la V5 restent accessibles dans Options. Le bouton doré ouvre le face-à-face existant ou reprend un duel en pause.

Les cartes et illustrations du trio et des offres utilisent le rendu existant, mis à l'échelle sans recadrage. Aucun effet de carte, prix, taux de tirage, délai, récompense ou calcul de combat ne change par rapport à la V5. Le contraste et les animations suivent notamment les préférences de mouvement réduit du système.

## Vérifications

- Chrome : quartier général et arène à 390 × 844 px et 1365 × 950 px, et vérification du petit écran à 320 × 740 px. Cartes réelles, proportions, absence de chevauchement, action de duel et navigation par appui tactile émulé.
- Parcours : composeur, collection, recrutement réel, défi, pause et reprise intacte, sauvegarde, contrat, progression, tirage quotidien, boutique et succès. Les parcours utilisent le ZIP décompressé, sous HTTP local puis en ouvrant directement `index.html`.
- Régression : `node --test tests/*.test.cjs` ; sources de combat, de collection et du catalogue inchangées par rapport à `aa05ba7`.

Les essais mobiles sont émulés dans Chrome. Pas de test sur téléphone physique, Safari ou Firefox. Les mêmes réserves sur les illustrations distantes et les sauvegardes locales que pour la V5 s'appliquent.
