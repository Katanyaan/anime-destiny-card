/* Interface et délais du duel, sans logique de combat. */
(() => {
  'use strict';
  const E = window.AdcDuel;
  const arena = $('duel-screen');
  const actions = Array.from($('duel-actions').querySelectorAll('button'));
  const nameOf = E.label;
  let match = null, pending = null, serial = 0, gearFocus = null, loadRequest = null;

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function loadArt(src, timeout = 2800) {
    if (!src) return Promise.resolve(null);
    return new Promise(resolve => {
      const image = new Image();
      let done = false;
      const finish = valid => {
        if (done) return;
        done = true; clearTimeout(timer);
        image.onload = image.onerror = null;
        if (!valid) image.removeAttribute('src');
        resolve(valid ? image : null);
      };
      const timer = setTimeout(() => finish(false), timeout);
      image.onload = () => finish(image.naturalWidth > 0 && image.naturalHeight > 0);
      image.onerror = () => finish(false);
      image.decoding = 'async'; image.src = src;
    });
  }

  function fighter(side, c, image) {
    const root = node('article', 'adc-fighter');
    root.dataset.side = side;
    const header = node('h2', '', side === 'player' ? 'TA CARTE' : 'CARTE DU BOT');
    const slot = node('div', 'duel-card-slot');
    const display = cardFront(c, side === 'player' ? state.owned[c.id].n : 1, image);
    display.querySelector('.desc')?.remove();
    slot.append(display);
    const details = node('div', 'adc-card-details');
    const hpText = node('span', 'adc-hp-number');
    const hpTitle = node('div', 'adc-hp-label');
    hpTitle.append(node('span', '', 'Points de vie'), hpText);
    const hp = node('progress', 'adc-hp'); hp.max = E.HP; hp.setAttribute('aria-label', 'Points de vie de ' + c.name);
    const focus = node('div', 'adc-focus');
    const focusCount = node('span', 'adc-focus-count');
    const pips = Array.from({length:E.FOCUS}, () => node('i'));
    const gauge = node('span', 'adc-focus-pips'); gauge.setAttribute('aria-hidden', 'true'); gauge.append(...pips);
    const focusInfo = node('span', 'adc-focus-info'); focusInfo.append(gauge, focusCount);
    focus.append(node('span', '', 'Concentration'), focusInfo);
    const kitInfo = node('p', 'adc-kit');
    const k = match.game.fighters[side].kit;
    kitInfo.textContent = k.status === 'non-corroboré' ? 'Technique neutre · à vérifier' : k.special;
    if (k.status === 'non-corroboré') kitInfo.title = 'Capacité canonique non vérifiée.';
    if (k.status === 'variante non corroborée') kitInfo.title = 'Base du personnage sourcée. Cette variante précise reste à vérifier.';
    const effect = node('p', 'adc-effect');
    const damage = node('span', 'adc-impact'); damage.setAttribute('aria-hidden', 'true'); root.append(damage);
    details.append(hpTitle, hp, focus, kitInfo, effect);
    root.append(header, slot, details);
    return { root, hpText, hp, focusCount, pips, effect, damage, slot };
  }

  function update() {
    if (!match) return;
    const s = match.game;
    for (const side of ['player', 'bot']) {
      const view = match.view[side], f = s.fighters[side];
      view.hp.value = f.hp;
      view.hpText.textContent = `${f.hp} / ${E.HP}`;
      view.root.dataset.low = String(f.hp <= 8);
      view.root.dataset.active = String(s.turn === side && !match.delay);
      view.focusCount.textContent = `${f.focus}/${E.FOCUS}`;
      view.pips.forEach((pip, index) => pip.dataset.lit = String(index < f.focus));
      view.effect.textContent = [f.guarding && 'Garde active', f.cover > 0 && `Protection −${f.cover}`, f.counter && 'Riposte prête', f.marked && 'Marqué +2' ].filter(Boolean).join(' · ');
    }
    const status = $('duel-turn');
    $('duel-round').textContent = s.winner ? 'Terminé' : `Tour ${s.step + 1}`;
    status.textContent = s.winner ? (s.winner === 'player' ? 'Victoire · +60 crédits' : 'Défaite · Ta carte est KO')
      : s.turn === 'bot' ? 'Le bot joue' : match.delay ? 'Le bot a joué' : 'À toi de jouer';
    arena.dataset.turn = s.winner ? 'end' : s.turn;
    arena.dataset.step = s.step;
    $('duel-type').textContent = E.TYPES[s.fighters.player.kit.type].label;
    const type = E.TYPES[s.fighters.player.kit.type];
    $('duel-type').title = type.description;
    $('duel-effect-rule').textContent = 'Feinte contre garde ou riposte.';
    $('duel-tactic-rule').textContent = type.tip + '.';
    $('duel-special-rule').textContent = type.description + '.';
    if (s.winner) arena.dataset.victory = String(s.winner === 'player');
    else delete arena.dataset.victory;
    const moves = match.delay ? [] : E.legal(s, 'player');
    for (const b of actions) {
      const action = b.dataset.action;
      b.disabled = !moves.includes(action);
      const f = s.fighters.player, m = E.preview(s, 'player', action), small = b.querySelector('small');
      const label = nameOf(f, action);
      b.querySelector('strong').textContent = label === E.MOVES[action] ? '' : label;
      if (action === 'guard') small.textContent = f.guards ? `${f.guards} restant${f.guards>1?'es':'e'}${m.gain ? ' · +' + m.gain + ' conc.' : ' · ½ dégâts'}` : 'Garde épuisée';
      else if (action === 'counter') small.textContent = f.counter ? 'Riposte active' : '1 conc. · renvoi 4';
      else if (action === 'basic') small.textContent = `${m.amount} dégâts${m.gain ? ' · +1 conc.' : ''}`;
      else small.textContent = `${m.amount} dégâts · ${m.cost} conc.`;
      const explanation = ({special: type.description, tactic: type.tip, guard: 'Garde : +3 conc., divise le prochain coup par deux sauf un Perce-garde ou une Feinte.',
        counter: 'Riposte : réduit de 2 le prochain coup et renvoie 4 si tu survis. La Feinte l’évite.',
        feint: 'Feinte : ignore la garde et la riposte. 8 dégâts contre la garde, sinon 4.', basic: 'Attaque de base : gagne 1 concentration si la jauge n’est pas pleine.'})[action];
      const rebound = !!m.reflect;
      if (rebound) small.textContent += ` · reçoit ${m.reflect}`;
      b.classList.toggle('adc-will-reflect', rebound);
      b.title = explanation;
      b.setAttribute('aria-label', `${E.MOVES[action]}${label !== E.MOVES[action] ? ' : ' + label : ''}. ${small.textContent}. ${explanation}${f.focus < m.cost ? ' Concentration insuffisante.' : ''}`);
    }
    $('duel-end').hidden = !s.winner;
    $('duel-exit').hidden = !!s.winner;
    const list = $('duel-log');
    list.replaceChildren(...match.log.slice(-4).reverse().map(line => node('li', '', line)));
  }

  async function open(c) {
    if (!c || loadRequest || !state.owned[c.id]) return;
    const loadingMatch = match;
    const button = loadingMatch ? $('duel-replay') : $('go');
    const status = loadingMatch ? $('duel-replay-status') : $('duel-loading');
    const request = {};
    loadRequest = request;
    button.disabled = true;
    status.hidden = false; status.textContent = 'Chargement des deux illustrations…';
    const image = await loadArt(IMG[c.id], 7000);
    const opponent = image && loadRequest === request
      ? await window.AdcDuelArt.choose(DUEL_BASE_CARDS, DUEL_BASE_ART, loadArt) : null;
    if (loadRequest !== request) return;
    loadRequest = null;
    button.disabled = false;
    if (match !== loadingMatch || (!loadingMatch && (state.sel !== c.id || document.querySelector('#cp:not([hidden]), #ip:not([hidden]), .panel:not([hidden])')))) {
      status.hidden = true;
      return;
    }
    if (!image || !opponent) {
      status.textContent = image ? 'Impossible de charger la carte du bot. Réessaie.'
        : 'Ton illustration n’a pas pu charger. Réessaie ou choisis une autre carte.';
      if (!status.isConnected) toast(status.textContent);
      return;
    }
    status.hidden = true;
    clearTimeout(pending);
    const foe = opponent.card;
    const player = { id: c.id, name: c.name, kit: window.AdcCanon.kit(c.id) };
    const bot = { id: foe.id, name: foe.name, kit: window.AdcCanon.kit(foe.id) };
    const first = Math.random() < 0.5 ? 'player' : 'bot';
    match = { id: ++serial, card: c, botCard: foe, game: E.create(player, bot, first),
      log: [first === 'player' ? `Tu commences. Le bot reçoit ${E.SECOND} concentrations.` : `Le bot commence. Tu reçois ${E.SECOND} concentrations.`], delay: false };
    match.view = { player: fighter('player', c, image), bot: fighter('bot', foe, opponent.image) };
    $('duel-fighters').replaceChildren(match.view.player.root, match.view.bot.root);
    $('duel-replay-status').hidden = true;
    $('toast').hidden = true;
    $('hub').hidden = true; arena.hidden = false;
    gearFocus = null;
    update(); window.scrollTo({top: 0, behavior: 'instant'}); $('duel-title').focus({ preventScroll: true });
    if (first === 'bot') queueBot(match.id, 0);
  }

  function home() {
    clearTimeout(pending); loadRequest = null;
    match = null; gearFocus = null;
    $('duel-replay').disabled = false;
    $('duel-replay-status').hidden = true;
    arena.hidden = true; $('hub').hidden = false;
    ui(); window.scrollTo({top: 0, behavior: 'instant'}); $('go').focus({ preventScroll: true });
  }

  function activity(side, action, amount) {
    const view = match.view[side];
    const defend = action === 'guard' || action === 'counter';
    const animate = (el, name) => {
      el.classList.remove(name); void el.offsetWidth; el.classList.add(name);
    };
    if (defend) animate(view.root, 'adc-guarding');
    else {
      const target = match.view[side === 'player' ? 'bot' : 'player'];
      animate(view.slot, 'adc-strike'); animate(target.root, 'adc-struck');
      target.damage.textContent = '−' + amount; animate(target.damage, 'adc-pop');
    }
  }

  function queueBot(tag, step) {
    pending = setTimeout(() => {
      if (match?.id !== tag) return;
      resolve('bot', E.botAction(match.game), tag, step);
    }, 490);
  }

  function resolve(side, action, tag, step) {
    if (!match || match.id !== tag || match.delay) return;
    const current = match.game;
    const next = E.play(current, side, action, step);
    if (next === current) return;
    match.game = next;
    const { amount, guarded, broken, absorbed, setCover, gain, reflect, parried, marked, setMark, breakCover } = next.last;
    activity(side, action, amount);
    if (reflect) {
      const f = match.view[side];
      f.damage.textContent = '−' + reflect; f.damage.classList.remove('adc-pop'); void f.damage.offsetWidth; f.damage.classList.add('adc-pop');
    }
    const who = side === 'player' ? 'Toi' : 'Bot';
    const effects = [guarded && 'garde adverse', broken && 'garde percée', absorbed && `${absorbed} absorbés`, setCover && `protection ${setCover}`, parried && `${parried} parés`, reflect && `${reflect} renvoyés`, marked && 'marque utilisée', setMark && 'adversaire marqué', breakCover && 'protection traversée', gain && `+${gain} conc.`].filter(Boolean);
    match.log.push(`${who} : ${nameOf(current.fighters[side], action)}${amount ? ', ' + amount + ' dégâts' : ''}${effects.length ? ' (' + effects.join(', ') + ')' : ''}.`);
    if (next.winner) {
      state.duel[next.winner === 'player' ? 'wins' : 'losses']++;
      if (next.winner === 'player') {
        state.cr += 60; match.log.push('Récompense de victoire : +60 crédits.');
      }
      if (!save()) toast('⚠️ Résultat non sauvegardé dans ce navigateur.');
      update(); $('duel-replay').focus();
    } else if (next.turn === 'bot') {
      update();
      queueBot(tag, next.step);
    } else {
      match.delay = true;
      update();
      pending = setTimeout(() => {
        if (match?.id !== tag || match.game.step !== next.step) return;
        match.delay = false;
        update();
        if (gearFocus && (document.activeElement === document.body || document.activeElement === gearFocus)) {
          const focus = gearFocus.disabled ? actions.find(b => !b.disabled) : gearFocus;
          focus?.focus({ preventScroll: true });
        }
        gearFocus = null;
      }, 230);
    }
  }

  for (const b of actions) {
    b.addEventListener('keydown', e => { if (e.repeat && (e.key === ' ' || e.key === 'Enter')) e.preventDefault(); });
    b.addEventListener('click', e => {
      if (!match || b.disabled || e.detail > 1) return;
      gearFocus = e.detail === 0 ? b : null;
      resolve('player', b.dataset.action, match.id, match.game.step);
    });
  }
  $('duel-exit').onclick = () => { if (match && !match.game.winner) home(); };
  $('duel-home').onclick = home;
  $('duel-replay').onclick = () => { if (match?.game.winner) open(match.card); };
  window.AdcArena = { open };
})();
