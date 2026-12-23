/* Duel 1v1 : logique pure, mêmes règles pour la carte choisie et le bot. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AdcDuel = factory();
})(globalThis, function () {
  'use strict';
  const HP = 35, FOCUS = 3, GUARDS = 2, BASIC = 6, SPECIAL = 3, SECOND = 2;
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
  function create(player, bot, first = 'player') {
    const fighter = (p, opening) => ({ id: p.id, name: p.name, kit: p.kit || NEUTRAL,
      hp: HP, focus: opening ? 0 : SECOND, guards: GUARDS, guarding: false, cover: 0, counter: false, marked: false });
    const turn = first === 'bot' ? 'bot' : 'player';
    return { fighters: { player: fighter(player, turn === 'player'), bot: fighter(bot, turn === 'bot') }, turn, step: 0, winner: null, last: null };
  }
  function legal(state, side) {
    if (state.winner || state.turn !== side) return [];
    const f = state.fighters[side];
    return Object.keys(COST).filter(action => f.focus >= COST[action] && (action !== 'guard' || (f.guards > 0 && !f.guarding && !f.counter)) &&
      (action !== 'counter' || (!f.counter && !f.guarding)));
  }
  function preview(state, side, action) {
    const from = state.fighters[side], to = state.fighters[OTHER[side]], type = from.kit.type;
    const cost = COST[action];
    if (action === 'guard' || action === 'counter') return { amount: 0, gain: action === 'guard' ? Math.min(FOCUS - from.focus, 3) : 0, cost };
    const main = action === 'special', tactical = action === 'tactic', feint = action === 'feint', style = TYPES[type];
    const breakGuard = feint || (main && type === 'pierce');
    const breakCover = tactical && type === 'pierce';
    const base = main ? style.dmg : tactical ? style.tdmg : feint ? (to.guarding ? 8 : 4) : BASIC;
    const marked = to.marked ? 2 : 0;
    const guarded = to.guarding && !breakGuard, broken = to.guarding && breakGuard;
    const afterGuard = guarded ? Math.ceil((base + marked) / 2) : base + marked;
    const absorbed = to.cover && !breakCover ? Math.min(to.cover, afterGuard - 1) : 0;
    const parried = to.counter && !feint ? Math.min(2, afterGuard - absorbed - 1) : 0;
    const amount = afterGuard - absorbed - parried;
    const reflect = to.counter && !feint && to.hp > amount ? Math.min(from.hp, 4) : 0;
    const gain = action === 'basic' ? Math.min(FOCUS - from.focus, 1) : +((main || tactical) && type === 'tempo');
    return { amount, cost, gain, guarded, broken, absorbed, parried, reflect, marked, breakCover: !!(to.cover && breakCover),
      setMark: tactical && type === 'impact', setCover: type === 'cover' ? (main ? 3 : tactical ? 2 : 0) : 0 };
  }
  function play(state, side, action, expectedStep) {
    if (state.step !== expectedStep || !legal(state, side).includes(action)) return state;
    const other = OTHER[side], from = { ...state.fighters[side] }, to = { ...state.fighters[other] };
    const outcome = preview(state, side, action);
    from.focus += outcome.gain - outcome.cost;
    if (action === 'guard') { from.guarding = true; from.guards--; }
    else if (action === 'counter') from.counter = true;
    else {
      to.hp = Math.max(0, to.hp - outcome.amount);
      from.hp -= outcome.reflect;
      to.guarding = false; to.counter = false; to.cover = 0; to.marked = !!outcome.setMark;
      if (outcome.setCover) from.cover = Math.max(from.cover, outcome.setCover);
    }
    const winner = to.hp === 0 ? side : from.hp === 0 ? other : null;
    return { fighters: { [side]: from, [other]: to }, turn: winner ? null : other, step: state.step + 1, winner, last: { side, action, ...outcome } };
  }
  function rank(state, side) {
    const f = state.fighters[side], foe = state.fighters[OTHER[side]];
    return (f.hp - foe.hp) * 1.1 + (f.focus - foe.focus) * 1.15 + (f.cover - foe.cover) * .75
      + (Number(f.guarding) - Number(foe.guarding)) * 2.6 + (Number(f.counter) - Number(foe.counter)) * 2.25
      + (Number(foe.marked) - Number(f.marked)) * 1.8 + (f.guards - foe.guards) * .7;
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
  function choose(state, side) {
    let best = null, score = -Infinity;
    for (const move of legal(state, side)) {
      const candidate = search(play(state, side, move, state.step), side, 4, score, Infinity);
      if (candidate > score) { best = move; score = candidate; }
    }
    return best;
  }
  const botAction = state => choose(state, 'bot');
  return { HP, FOCUS, GUARDS, BASIC, SPECIAL, SECOND, COST, TYPES, NEUTRAL, MOVES, label, create, preview, legal, play, choose, botAction };
});
