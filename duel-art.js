/* Ordre de pioche pour les vraies cartes illustrées, sans accès au navigateur. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdcDuelArt = factory();
})(globalThis, function () {
  'use strict';
  const fromDisk = src => /^images\//.test(src);

  function candidates(cards, sources, random = Math.random) {
    const entries = cards.filter(card => typeof sources[card.id] === 'string' && sources[card.id].length)
      .map(card => ({ card, src: sources[card.id] }));
    for (let i = entries.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [entries[i], entries[j]] = [entries[j], entries[i]];
    }
    // L'ordre de départ est aléatoire parmi toutes les cartes illustrées.
    // Si les premières images ne répondent pas, on essaie les portraits fournis
    // avec le jeu avant de passer à de nouveaux serveurs ou liens distants.
    const first = entries.slice(0, 2);
    return first.concat(entries.slice(2).filter(e => fromDisk(e.src)).slice(0, 4));
  }

  async function choose(cards, sources, load, random = Math.random) {
    for (const entry of candidates(cards, sources, random)) {
      const image = await load(entry.src);
      if (image) return { card: entry.card, image };
    }
    return null;
  }
  return { candidates, choose };
});
