/* Arène : logique pure, mêmes règles pour les deux équipes. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdcDuel = factory();
})(globalThis, function () {
  'use strict';
  const HP = 35, FOCUS = 3, GUARDS = 2, BASIC = 6, SPECIAL = 3, SECOND = 2;
  const RARITIES = Object.freeze(['common','rare','epic','prime','vega','nemesis','supernova']);
  const HEALTH = Object.freeze([25, 27, 29, 32, 35, 38, 48]);
  const FORCE = Object.freeze([.93, .97, 1.015, 1.06, 1.12, 1.18, 1.39]);
  function statline(card) {
    const tier = RARITIES.indexOf(card.rarity);
    if (tier < 0) return { hp: HP, force: 1 };
    let hash = 0;
    for (const letter of card.id) hash = (Math.imul(31, hash) + letter.charCodeAt(0)) >>> 0;
    const primary = card.tags?.[0];
    return { hp: HEALTH[tier] + (hash % 5) + (primary === 'C' ? 3 : 0),
      force: FORCE[tier] + (primary === 'F' ? .065 : 0) + ((hash >>> 7) % 7 - 3) * .017 };
  }
  const OTHER = { player: 'bot', bot: 'player' };
  const COST = Object.freeze({ basic: 0, guard: 0, feint: 1, counter: 1, tactic: 2, special: SPECIAL });
  const TYPES = Object.freeze({
    impact: Object.freeze({ label: 'Impact', dmg: 14, description: '14 dégâts bruts', tactic: 'Offensive', tdmg: 9, tip: '9 dégâts, marque l’adversaire : prochaine frappe +2' }),
    pierce: Object.freeze({ label: 'Perce-garde', dmg: 11, description: '11 dégâts, ignore la garde mais pas la protection', tactic: 'Percée', tdmg: 10, tip: '10 dégâts, ignore la protection mais pas la garde' }),
    cover: Object.freeze({ label: 'Protection', dmg: 11, description: '11 dégâts et absorbe 3 au prochain coup reçu', tactic: 'Repli offensif', tdmg: 9, tip: '9 dégâts et absorbe 2 au prochain coup reçu' }),
    tempo: Object.freeze({ label: 'Relance', dmg: 12, description: '12 dégâts et récupère 1 concentration', tactic: 'Enchaînement', tdmg: 9, tip: '9 dégâts et récupère 1 concentration' }),
  });
  const NEUTRAL = Object.freeze({ basic: 'Attaque simple', special: 'Attaque appuyée', type: 'impact', status: 'non-corroboré' });
  const MOVES = Object.freeze({ basic: 'Attaque', guard: 'Garde', feint: 'Feinte', counter: 'Riposte', tactic: 'Manœuvre', special: 'Signature' });
  // Titres descriptifs de manœuvres, pas de techniques canoniques supplémentaires.
  const TACTIC_LABEL = Object.freeze({
    asta: 'Percée à l’épée', asta_prime: 'Percée à l’épée', asta_star: 'Percée à l’épée', asta_king: 'Percée à l’épée',
    tanjirou_kamado_demon_slayer: 'Enchaînement au sabre',
    izuku_king: 'Frappe avec élan', izuku_midoriya_my_hero_acad: 'Frappe avec élan', zeta_deku: 'Frappe avec élan',
  });
  function label(f, action) {
    if (action === 'basic' || action === 'special') return f.kit[action] || MOVES[action];
    if (action === 'tactic') return TACTIC_LABEL[f.id] || TYPES[f.kit.type].tactic;
    return MOVES[action];
  }
  const SIDES = ['player','bot'];
  const RELAYS = 2;
  const relaySlot = action => typeof action === 'string' && /^relay:[0-2]$/.test(action) ? Number(action.slice(-1)) : -1;
  const assistSlot = action => typeof action === 'string' && /^assist:[0-2]$/.test(action) ? Number(action.slice(-1)) : -1;
  const ASSISTS = Object.freeze({
    F:Object.freeze({name:'Percée en duo', text:'Traverse la protection', dmg:7}),
    C:Object.freeze({name:'Garde en duo', text:'Protège ton actif de 4', dmg:4}),
    R:Object.freeze({name:'Feinte en duo', text:'Traverse garde et riposte', dmg:5}),
    S:Object.freeze({name:'Ouverture en duo', text:'Marque le rival (+2 au prochain coup)', dmg:4}),
    L:Object.freeze({name:'Soutien en duo', text:'Rend jusqu’à 4 PV à ton actif', dmg:4}),
  });
  const assistFor = unit => ASSISTS[unit.tags[0]] || ASSISTS.S;
  const living = squad => squad.reduce((n, unit) => n + Number(unit.hp > 0), 0);
  function create(player, bot, first = 'player') {
    const make = side => {
      const input = side === 'player' ? player : bot;
      const cards = Array.isArray(input) ? input : [input];
      if (![1,3].includes(cards.length) || new Set(cards.map(p => p.id)).size !== cards.length) throw new TypeError('Équipe invalide');
      return cards.map((p, i) => {
        const stat = statline(p);
        return { id: p.id, name: p.name, kit: p.kit || NEUTRAL, rarity: p.rarity, force: stat.force, tags: p.tags || [],
          hp: stat.hp, maxHp: stat.hp, focus: i === 0 && side !== first ? SECOND : 0,
          guards: GUARDS, guarding: false, cover: 0, counter: false, marked: false, exposed: false, assisted: false };
      });
    };
    const turn = first === 'bot' ? 'bot' : 'player';
    const squads = { player: make('player'), bot: make('bot') };
    const active = { player: 0, bot: 0 };
    return { squads, active, relays: { player: RELAYS, bot: RELAYS }, fighters: { player: squads.player[0], bot: squads.bot[0] },
      turn, step: 0, winner: null, last: null };
  }
  function legal(state, side) {
    if (state.winner || state.turn !== side) return [];
    const f = state.fighters[side];
    const moves = Object.keys(COST).filter(action => f.focus >= COST[action] && (action !== 'guard' || (f.guards > 0 && !f.guarding && !f.counter)) &&
      (action !== 'counter' || (!f.counter && !f.guarding)));
    if (state.relays[side]) state.squads[side].forEach((unit, i) => {
      if (unit.hp > 0 && i !== state.active[side]) moves.push(`relay:${i}`);
    });
    if (f.focus) state.squads[side].forEach((unit, i) => {
      if (unit.hp > 0 && !unit.assisted && i !== state.active[side]) moves.push(`assist:${i}`);
    });
    return moves;
  }
  function preview(state, side, action) {
    const from = state.fighters[side], to = state.fighters[OTHER[side]], type = from.kit.type;
    if (relaySlot(action) >= 0) return { amount: 0, gain: 0, cost: 0, relay: relaySlot(action) };
    const assist = assistSlot(action);
    const partner = assist >= 0 ? state.squads[side][assist] : null;
    const aid = partner ? assistFor(partner) : null;
    const cost = aid ? 1 : COST[action];
    if (action === 'guard' || action === 'counter') return { amount: 0, gain: action === 'guard' ? Math.min(FOCUS - from.focus, 3) : 0, cost };
    const main = action === 'special', tactical = action === 'tactic', feint = action === 'feint', style = TYPES[type];
    const team = state.squads[side].length === 3;
    const primary = team ? from.tags[0] : null;
    const secondary = team ? from.tags[1] : null;
    const asta = team && /^asta(?:_|$)/.test(from.id);
    const tanjiro = team && from.id === 'tanjirou_kamado_demon_slayer';
    const deku = team && ['izuku_king','izuku_midoriya_my_hero_acad','zeta_deku'].includes(from.id);
    const breakGuard = feint || aid === ASSISTS.R || (main && type === 'pierce');
    const breakCover = (tactical && type === 'pierce') || (main && asta) || aid === ASSISTS.F;
    const bonus = (tactical && primary === 'F' && to.hp * 2 <= to.maxHp ? 2 : 0)
      + (main && secondary === 'F' && from.hp * 2 <= from.maxHp ? 2 : 0)
      + (main && deku ? 3 : 0) + (to.exposed ? 2 : 0);
    const base = aid ? Math.round(aid.dmg*(.65 + partner.force*.35)) + bonus : Math.round((main ? style.dmg : tactical ? style.tdmg : feint ? (to.guarding ? 8 : 4) : BASIC) * from.force) + bonus;
    const marked = to.marked ? 2 : 0;
    const guarded = to.guarding && !breakGuard, broken = to.guarding && breakGuard;
    const afterGuard = guarded ? Math.ceil((base + marked) / 2) : base + marked;
    const absorbed = to.cover && !breakCover ? Math.min(to.cover, afterGuard - 1) : 0;
    const evades = feint || aid === ASSISTS.R || (tactical && primary === 'R');
    const parried = to.counter && !evades ? Math.min(2, afterGuard - absorbed - 1) : 0;
    const amount = afterGuard - absorbed - parried;
    const reflect = to.counter && !evades && to.hp > amount ? Math.min(from.hp, 4) : 0;
    const gain = action === 'basic' ? Math.min(FOCUS - from.focus, 1)
      : Math.max(+((main || tactical) && type === 'tempo'), +(tactical && primary === 'S'));
    const ownCover = (type === 'cover' ? (main ? 3 : tactical ? 2 : 0) : 0)
      + (aid === ASSISTS.C ? 4 : 0) + (tactical && primary === 'C' ? 2 : 0) + (main && (secondary === 'C' || tanjiro) ? 2 : 0);
    const bench = (tactical && primary === 'L') || (main && secondary === 'L');
    const benchSlot = bench ? state.squads[side].findIndex((unit, i) => i !== state.active[side] && unit.hp > 0 && unit.focus < FOCUS) : -1;
    const heal = aid === ASSISTS.L && from.hp > reflect ? Math.min(4,from.maxHp-from.hp+reflect) : 0;
    return { amount, cost, gain, assist, heal, guarded, broken, absorbed, parried, reflect, marked, bonus, benchSlot, exposure: main && deku,
      breakCover: !!(to.cover && breakCover), setMark: tactical && type === 'impact' || main && secondary === 'R' || aid === ASSISTS.S, setCover: ownCover };
  }
  function play(state, side, action, expectedStep) {
    if (state.step !== expectedStep || !legal(state, side).includes(action)) return state;
    const other = OTHER[side], from = { ...state.fighters[side] }, to = { ...state.fighters[other] };
    const slots = { ...state.active }, relays = { ...state.relays };
    const squads = { [side]: [...state.squads[side]], [other]: [...state.squads[other]] };
    squads[side][slots[side]] = from; squads[other][slots[other]] = to;
    const outcome = preview(state, side, action), knocked = [], replaced = [];
    if (outcome.relay >= 0) {
      from.guarding = false; from.counter = false; from.cover = 0;
      slots[side] = outcome.relay;
      const entrant = squads[side][outcome.relay];
      squads[side][outcome.relay] = { ...entrant, cover: Math.max(entrant.cover, 2), focus: Math.min(FOCUS,entrant.focus+1) };
      relays[side]--;
      replaced.push({side, id: entrant.id, name: entrant.name});
    } else {
      from.focus += outcome.gain - outcome.cost;
      if (action === 'guard') { from.guarding = true; from.guards--; }
      else if (action === 'counter') from.counter = true;
      else {
        to.hp = Math.max(0, to.hp - outcome.amount);
        from.hp += (outcome.heal || 0) - outcome.reflect;
        if (outcome.assist >= 0) squads[side][outcome.assist] = { ...squads[side][outcome.assist], assisted: true };
        to.guarding = false; to.counter = false; to.cover = 0; to.marked = !!outcome.setMark; to.exposed = false;
        if (outcome.setCover) from.cover = Math.max(from.cover, outcome.setCover);
        if (outcome.exposure) from.exposed = true;
        if (outcome.benchSlot >= 0) squads[side][outcome.benchSlot] = { ...squads[side][outcome.benchSlot], focus: squads[side][outcome.benchSlot].focus + 1 };
      }
      for (const camp of SIDES) if (!squads[camp][slots[camp]].hp) {
        const ko = squads[camp][slots[camp]];
        knocked.push({side: camp, id: ko.id, name: ko.name});
        const next = squads[camp].findIndex(unit => unit.hp > 0);
        if (next >= 0) {
          slots[camp] = next;
          replaced.push({side: camp, id: squads[camp][next].id, name: squads[camp][next].name});
        }
      }
    }
    const winner = !living(squads[other]) ? side : !living(squads[side]) ? other : null;
    const fighters = {player: squads.player[slots.player], bot: squads.bot[slots.bot]};
    return { squads, active: slots, relays, fighters, turn: winner ? null : other, step: state.step + 1, winner,
      last: { side, action, ...outcome, knocked, replaced } };
  }
  function rank(state, side) {
    const other = OTHER[side], f = state.fighters[side], foe = state.fighters[other];
    const value = camp => state.squads[camp].reduce((sum,u)=>sum+u.hp*1.1+(u.hp>0 ? u.focus*1.1+(u.force-1)*5+(!u.assisted&&state.squads[camp].length===3?1:0) : 0),0);
    return value(side) - value(other) + (f.cover - foe.cover) * .75
      + (Number(f.guarding) - Number(foe.guarding)) * 2.6 + (Number(f.counter) - Number(foe.counter)) * 2.25
      + (Number(foe.marked || foe.exposed) - Number(f.marked || f.exposed)) * 1.8 + (f.guards - foe.guards) * .7;
  }
  function search(state, side, depth, alpha, beta) {
    if (state.winner) return (state.winner === side ? 1 : -1) * (1000 + depth);
    if (!depth) return rank(state, side);
    const max = state.turn === side;
    let value = max ? -Infinity : Infinity;
    for (const action of legal(state, state.turn)) {
      const score = search(play(state, state.turn, action, state.step), side, depth - 1, alpha, beta);
      if (max) { value = Math.max(value, score); alpha = Math.max(value, alpha); }
      else { value = Math.min(value, score); beta = Math.min(value, beta); }
      if (beta <= alpha) break;
    }
    return value;
  }
  function choose(state, side, lookAhead = state.squads[side].length === 3 ? 2 : 4, lean = []) {
    let best = null, score = -Infinity;
    for (const move of legal(state, side)) {
      const accent = lean.includes(move.split(':')[0]) ? .85 : 0;
      const candidate = search(play(state, side, move, state.step), side, lookAhead, score-accent, Infinity)+accent;
      if (candidate > score) { best = move; score = candidate; }
    }
    return best;
  }
  const botAction = (state, lookAhead, lean) => choose(state, 'bot', lookAhead, lean);
  return { RARITIES, statline, RELAYS, living, relaySlot, assistSlot, assistFor, HP, FOCUS, GUARDS, BASIC, SPECIAL, SECOND, COST, TYPES, NEUTRAL, MOVES, label, create, preview, legal, play, choose, botAction };
});
