/* Lecture et migration de la sauvegarde de progression, séparées du stockage. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdcSave = factory();
})(globalThis, function () {
  'use strict';
  const VERSION = 1;
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const count = x => Number.isFinite(+x) ? Math.max(0, Math.floor(+x)) : 0;

  function migrate(raw, defaults) {
    const data = obj(raw);
    const parsed = { ...defaults, ...data, owned: { ...obj(data.owned) }, sh: { ...defaults.sh, ...obj(data.sh) },
      career: { ...obj(data.career) }, rc: { ...obj(data.rc) }, tr: { ...obj(data.tr) }, duel: { wins: count(data.duel?.wins), losses: count(data.duel?.losses) } };
    if (!(data.saveVersion >= VERSION)) {
      parsed.sh.nemesis = count(parsed.sh.nemesis) + count(parsed.sh.dark);
      delete parsed.sh.dark;
      for (const [oldKey, newKey] of [['king', 'supernova'], ['star', 'vega'], ['dark', 'nemesis']]) {
        if (Object.hasOwn(parsed.rc, oldKey)) parsed.rc[newKey] = count(parsed.rc[newKey]) + count(parsed.rc[oldKey]);
        delete parsed.rc[oldKey];
      }
    }
    parsed.saveVersion = data.saveVersion >= VERSION ? data.saveVersion : VERSION;
    parsed.cr = count(parsed.cr);
    return parsed;
  }

  function inspect(text) {
    let data;
    try { data = JSON.parse(text); } catch { return { error: 'Le fichier n’est pas un JSON lisible.' }; }
    if (!data || !data.owned || typeof data.owned !== 'object' || Array.isArray(data.owned)) {
      return { error: 'Ce fichier ne contient pas de collection Anime Destiny Card.' };
    }
    if (Number.isFinite(data.saveVersion) && data.saveVersion > VERSION) return { error: 'Sauvegarde d’une version plus récente.' };
    for (const [id, card] of Object.entries(data.owned)) {
      if (!/^[a-z0-9_-]+$/.test(id) || !card || !Number.isSafeInteger(card.n) || card.n < 1) {
        return { error: 'Un nombre de cartes enregistrées n’est pas valide.' };
      }
    }
    return { data };
  }

  return { VERSION, migrate, inspect };
});
