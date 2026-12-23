/* Formation, appariement et récompenses. Aucun achat réel ni service distant. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./duel-engine.js'));
  else root.AdcCareer = factory(root.AdcDuel);
})(globalThis, function (E) {
  'use strict';
  const STARTERS = Object.freeze(['asta','zoro','noelle']);
  const LOANS = Object.freeze(['zoro','noelle','mikasa','yuno','asta']);
  const LEVELS = Object.freeze([
    { name:'Piste', min:0, depth:0, credits:190, power:-1, minPower:0, maxPower:2, subtitle:'Bot prudent · jusqu’à Épique' },
    { name:'Division', min:2, depth:1, credits:315, power:0, minPower:1, maxPower:4, subtitle:'Le bot anticipe · jusqu’à Vega' },
    { name:'Sommet', min:5, depth:2, credits:480, power:0, minPower:1, maxPower:6, subtitle:'Le bot anticipe deux coups · jusqu’à Supernova' },
  ].map(Object.freeze));
  const STANCES = Object.freeze([
    {name:'Escouade du Rempart', plan:'Garde et protection', styles:['cover','pierce','tempo'], lean:['guard','counter']},
    {name:'Escouade de l’Éclair', plan:'Vitesse et enchaînements', styles:['tempo','impact','pierce'], lean:['tactic','assist']},
    {name:'Escouade des Lames', plan:'Percées et feintes', styles:['pierce','tempo','impact'], lean:['feint','special']},
    {name:'Escouade du Marteau', plan:'Frappes et pression', styles:['impact','cover','tempo'], lean:['special','basic']},
  ].map(Object.freeze));
  const CONTRACTS = Object.freeze([
    {title:'Signature en poche', desc:'Joue 2 signatures dans des duels terminés.', target:2, cash:90, metric:r=>r.signatures},
    {title:'Changement de garde', desc:'Termine 2 duels avec au moins un relais volontaire.', target:2, cash:110, metric:r=>Number(r.relays>0)},
    {title:'Personne sur le banc', desc:'Utilise un appui dans 2 duels terminés.', target:2, cash:120, metric:r=>Number(r.assists>0)},
    {title:'On sort ensemble', desc:'Gagne en gardant au moins 2 cartes debout.', target:1, cash:155, metric:r=>Number(r.win&&r.survivors>=2)},
    {title:'Six cartes à terre', desc:'Mets 6 cartes rivales KO au total.', target:6, cash:145, metric:r=>r.knockouts},
    {title:'Alliance inattendue', desc:'Gagne avec un trio de 3 séries différentes.', target:1, cash:155, metric:r=>Number(r.win&&r.series>=3)},
    {title:'Le coup d’après', desc:'Déjoue 2 gardes ou ripostes avec une feinte.', target:2, cash:125, metric:r=>r.tricks},
    {title:'Double victoire', desc:'Gagne 2 duels. Perdre ne retire aucun progrès.', target:2, cash:135, metric:r=>Number(r.win)},
  ].map(Object.freeze));
  const PRICES = Object.freeze([160,240,380,580,830,1100,1500]);
  const MAX_RECRUIT = [1,3,6];
  const tier = card => Math.max(0,E.RARITIES.indexOf(card.rarity));
  const nonNeg = n => Number.isSafeInteger(n) && n >= 0 ? Math.min(n,9999999) : 0;
  const validIds = value => Array.isArray(value) ? [...new Set(value.filter(id=>typeof id==='string' && /^[a-z0-9_-]{1,70}$/.test(id)))].slice(0,3) : [];
  function normalize(value) {
    const v = value && typeof value === 'object' ? value : {};
    const progress = { points:nonNeg(v.points), bouts:nonNeg(v.bouts), streak:nonNeg(v.streak), best:nonNeg(v.best), hires:nonNeg(v.hires),
      emblem: typeof v.emblem==='string' ? v.emblem.slice(0,90) : null,
      target: typeof v.target==='string' && /^[a-z0-9_-]{1,70}$/.test(v.target) ? v.target : null,
      contract: { index:nonNeg(v.contract?.index)%CONTRACTS.length, value:nonNeg(v.contract?.value),
        completed: nonNeg(v.contract?.completed), held: CONTRACTS.map((c,i)=>Math.min(c.target-1,nonNeg(v.contract?.held?.[i]))) },
      rival: Number.isInteger(v.rival)&&v.rival>=0&&v.rival<STANCES.length?v.rival:-1,
      records: LEVELS.map((_,level)=>STANCES.map((_,rival)=>{
        const item=v.records?.[level]?.[rival];return item?{ turns:nonNeg(item.turns),survivors:Math.min(3,nonNeg(item.survivors)),wins:nonNeg(item.wins) }:null;
      })),
      log: Array.isArray(v.log) ? v.log.filter(x=>x&&typeof x==='object').slice(0,8).map(x=>({win:x.win===true,turns:nonNeg(x.turns),credits:nonNeg(x.credits),level:Math.min(2,nonNeg(x.level)),prof:Math.min(STANCES.length-1,nonNeg(x.prof)),ko:Math.min(3,nonNeg(x.ko))})) : [],
      squad: validIds(v.squad), presets:[0,1,2].map(i=>validIds(v.presets?.[i])),
      wins: LEVELS.map((_,i)=>nonNeg(v.wins?.[i])) };
    progress.contract.value=Math.min(progress.contract.value,activeContract(progress).target-1);
    progress.contract.held[progress.contract.index]=progress.contract.value;
    return { ...progress, level:Math.min(unlocked(progress),nonNeg(v.level)) };
  }
  function unlocked(progress) { return progress.points >= 5 ? 2 : progress.points >= 2 ? 1 : 0; }
  function formation(squad, selected, owned, byId, sources) {
    const available = id => byId[id] && !!sources[id];
    const ownedOrder = [...new Set([...STARTERS, ...Object.keys(owned)])].filter(id => owned[id] && available(id));
    const valid = squad.filter(id => available(id) && (owned[id] || (ownedOrder.length < 3 && LOANS.includes(id))));
    if (!valid.length && owned[selected] && available(selected)) valid.push(selected);
    const loans = LOANS.filter(available);
    return [...new Set([...valid, ...ownedOrder, ...loans])].slice(0,3).map(id=>({card:byId[id],loan:!owned[id]}));
  }
  function opponentPlan(formation, cards, source, kit, progress, random=Math.random, excluded=new Set()) {
    const level=LEVELS[progress.level], profileIndex=Number.isInteger(progress.rival)&&progress.rival>=0?progress.rival:progress.bouts%STANCES.length, profile=STANCES[profileIndex];
    const rear=formation.slice(1).sort((a,b)=>tier(a)-tier(b));
    const sorted=[formation[0],...rear];
    const choices=cards.filter(c=>source[c.id] && !excluded.has(c.id));
    const picked=[];
    for(const [i, ally] of sorted.entries()){
      const adjustment=progress.level===2 && i===0 && tier(ally)>=4 ? -1 : level.power;
      const desired = Math.max(level.minPower,Math.min(level.maxPower,tier(ally)+adjustment));
      const options=choices.filter(c=>!picked.some(x=>x.id===c.id)).map(c=>({c,score:Math.abs(tier(c)-desired)*12
        + (tier(c)>desired ? 2 : 0) + (kit(c.id).type===profile.styles[i] ? 0 : 2) + random()*2
        + (c.id===ally.id ? 6 : 0)}));
      options.sort((a,b)=>a.score-b.score);
      if (options.length) picked.push(options[0].c);
    }
    return { cards:picked, profile, profileIndex, level };
  }
  function activeContract(progress){ return CONTRACTS[nonNeg(progress.contract?.index)%CONTRACTS.length]; }
  function contractChoices(progress){
    const index=nonNeg(progress.contract?.index)%CONTRACTS.length;
    return [index,(index+1)%CONTRACTS.length,(index-1+CONTRACTS.length)%CONTRACTS.length].map(i=>({index:i,...CONTRACTS[i]}));
  }
  function chooseContract(progress,index){
    const p=normalize(progress);
    if(!contractChoices(p).some(x=>x.index===index))return p;
    p.contract.index=index;p.contract.value=p.contract.held[index];return p;
  }
  function finish(progress, win, survivors, recap={}) {
    const p = normalize(progress);
    const before = unlocked(p);
    p.bouts++;
    const contract = activeContract(p);
    const metric=contract.metric({signatures:nonNeg(recap.signatures),relays:nonNeg(recap.relays),assists:nonNeg(recap.assists),
      knockouts:nonNeg(recap.knockouts), series:nonNeg(recap.series),tricks:nonNeg(recap.tricks),win,survivors});
    p.contract.value+=metric;
    const complete=p.contract.value>=contract.target;
    if(complete){
      p.contract.held[p.contract.index]=0;p.contract.completed++;
      p.contract.index=(p.contract.index+1)%CONTRACTS.length;p.contract.value=p.contract.held[p.contract.index];
    } else p.contract.held[p.contract.index]=p.contract.value;
    const completedLevel=Number.isInteger(recap.level)&&recap.level>=0&&recap.level<=unlocked(p)?recap.level:p.level;
    let credits=win?LEVELS[completedLevel].credits:45, bonus=0, promotion=null;
    const completedRival=Number.isInteger(recap.rival)&&recap.rival>=0&&recap.rival<STANCES.length?recap.rival:
      p.rival>=0?p.rival:(p.bouts-1)%STANCES.length;
    const turns=nonNeg(recap.turns);
    if(!win) p.streak=0;
    else {
      p.streak++; p.best=Math.max(p.best,p.streak);
      const first = p.wins[completedLevel]===0;
      p.wins[completedLevel]++;
      if(turns>0){
        const record=p.records[completedLevel][completedRival];
        p.records[completedLevel][completedRival]={turns:record?Math.min(turns,record.turns):turns,
          survivors:Math.max(record?.survivors||0,Math.min(3,nonNeg(survivors))),wins:(record?.wins||0)+1};
      }
      if(completedLevel===before) p.points++;
      const after=unlocked(p);
      promotion=after>before?LEVELS[after].name:null;
      bonus=(first?100:0)+(survivors>=2?35:0)+(promotion?125:0);
      if(promotion)p.level=after;
    }
    if(complete)bonus+=contract.cash;
    credits+=bonus;
    p.log=[{win,credits,turns:nonNeg(recap.turns),level:completedLevel,prof:completedRival,ko:nonNeg(recap.knockouts)},...p.log].slice(0,8);
    return {progress:p,credits,promotion,bonus,done:complete?contract:null};
  }
  function offerFor(card, owned, sources, progress) {
    if(!card || owned[card.id] || !sources[card.id])return null;
    const t=tier(card), required=MAX_RECRUIT.findIndex(max=>max>=t);
    return {card,price:PRICES[t],required,open:required<=unlocked(progress)};
  }
  function nextReward(progress){
    const p=normalize(progress), best=unlocked(p);
    const base=LEVELS[p.level].credits, first=p.wins[p.level]===0?100:0;
    const milestone=p.level===best&&LEVELS[best+1]?.min===p.points+1?125:0;
    return { credits:base+first+milestone, base, first, milestone, next:LEVELS[best+1]||null };
  }
  function offers(cards, owned, sources, progress) {
    const cap = MAX_RECRUIT[unlocked(progress)];
    const pickable = cards.filter(c=>sources[c.id] && !owned[c.id] && tier(c)<=cap);
    const ids = [[0,1],[2,3],[4,5,6]];
    const out=[];
    for(const [i, range] of ids.entries()){
      const candidates=pickable.filter(c=>range.includes(tier(c))).sort((a,b)=>tier(b)-tier(a)||a.id.localeCompare(b.id));
      const selection=candidates[(progress.hires*17+progress.bouts*11+i*7)%candidates.length];
      if(selection) out.push({card:selection, price:PRICES[tier(selection)]});
    }
    if(out.length===1){
      const more=pickable.filter(c=>c.id!==out[0].card.id && tier(c)===tier(out[0].card));
      const selection=more[(progress.bouts*13+progress.hires*19)%more.length];
      if(selection) out.push({card:selection, price:PRICES[tier(selection)]});
    }
    return out;
  }
  return { STARTERS, RELAYS:E.RELAYS, LEVELS, STANCES, CONTRACTS, activeContract, contractChoices, chooseContract, tier, normalize, unlocked, formation, opponentPlan, finish, nextReward, offerFor, offers };
});
