#!/usr/bin/env python3
"""Construit le registre des 516 cartes depuis les profils relus et le catalogue inchangé."""
from collections import Counter
from pathlib import Path
import csv
import json
import re

BASE = Path(__file__).resolve().parent.parent
AUDIT = BASE / 'audit'
VALUE = r'("(?:[^"\\]|\\.)*")'
ROW = re.compile(r'\{id:' + VALUE + ',name:' + VALUE + ',anime:' + VALUE + ',rarity:' + VALUE + r',tags:\[[^\]]*\],hair:' + VALUE + ',desc:' + VALUE + r'\}')
rows = [tuple(map(json.loads, row)) for row in ROW.findall((BASE / 'pool_data.js').read_text())]
assert len(rows) == len({r[0] for r in rows}) == 516, 'Le catalogue de référence compte 516 cartes uniques.'
known_ids = {row[0] for row in rows}
valid_status = {'technique confirmée', 'style corroboré', 'variante non corroborée', 'transposition sourcée'}
valid_types = {'impact', 'pierce', 'cover', 'tempo'}
profiles = {}
with (AUDIT / 'profils.tsv').open(newline='') as f:
    for p in csv.DictReader(f, delimiter='\t'):
        assert p['statut'] in valid_status and p['type'] in valid_types, p
        assert p['source'].startswith('https://') and p['note'], p
        for key in p.pop('id').split(' '):
            assert key in known_ids and key not in profiles, key
            profiles[key] = p

moves = {}
summary = Counter()
# UTF-8 avec BOM pour l'ouverture directe dans un tableur ; pas d'évaluation des champs.
columns = ['id', 'nom', 'série', 'rareté', 'statut', 'attaque', 'technique', 'type', 'source', 'note', 'indice_catalogue_non_sourcé']
audit_rows = []
for cid, name, series, rarity, _, hint in rows:
    p = profiles.get(cid)
    if not p:
        p = dict(statut='non-corroboré', attaque='Attaque simple', technique='Attaque appuyée', type='impact', source='',
                 note='N’identifie aucune capacité canonique dans cette version. Vérifier l’arme, le pouvoir, ou l’absence de combat pour cette carte.')
    else:
        moves[cid] = [p['attaque'], p['technique'], p['type'], p['statut']]
    audit_rows.append({'id': cid, 'nom': name, 'série': series, 'rareté': rarity, 'indice_catalogue_non_sourcé': hint, **p})
    summary[p['statut']] += 1
for filename, entries in [('audit-516.csv', audit_rows), ('a-verifier.csv', [r for r in audit_rows if r['statut'] in ('non-corroboré', 'variante non corroborée')])]:
    with (AUDIT / filename).open('w', encoding='utf-8-sig', newline='') as f:
        w = csv.DictWriter(f, columns, delimiter=';', lineterminator='\n'); w.writeheader(); w.writerows(entries)

manifest = '\n'.join('    ' + json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) + ',' for k, v in sorted(moves.items()))
(BASE / 'duel-canon.js').write_text('''/* Généré par audit/generate.py. Sources et statuts : audit/audit-516.csv. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./duel-engine.js'));
  else root.AdcCanon = factory(root.AdcDuel);
})(globalThis, function (Engine) {
  'use strict';
  const P = Object.assign(Object.create(null), {
''' + manifest + '''
  });
  function kit(id) {
    const row = P[id];
    if (!row) return Engine.NEUTRAL;
    const [basic, special, type, status] = row;
    return Object.freeze({ basic, special, type, status });
  }
  return { kit };
});
''')
print(f'{len(rows)} cartes, {len({r[2] for r in rows})} séries et {len(profiles)} profils sourcés :', dict(summary))
