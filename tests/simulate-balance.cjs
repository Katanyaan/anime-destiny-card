/* Matrice déterministe, sans HTTP ni utilisateurs réels. Exécuter : node tests/simulate-balance.cjs */
const {readFileSync}=require('node:fs'),{runInNewContext}=require('node:vm');
const E=require('../duel-engine.js'),P=require('../arena-career.js'),C=require('../duel-canon.js');
const cards=Array.from(runInNewContext(readFileSync(`${__dirname}/../pool_data.js`,'utf8')+'\nPOOL'),c=>({...c,kit:C.kit(c.id)}));
const byId=Object.fromEntries(cards.map(c=>[c.id,c])), sources=Object.fromEntries(cards.map(c=>[c.id,'yes']));
const tiers=E.RARITIES.map(r=>cards.filter(c=>c.rarity===r));
const randomFrom=n=>()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32;
const take=(pool,k,r)=>{const a=[...pool]; return Array.from({length:k},()=>a.splice(Math.floor(r()*a.length),1)[0]);};
const actionKind=a=>a.split(':')[0];
function match(team,foe,level,{first='player',policy='mid',lean=[]}={}){
  let s=E.create(team,foe,first);const counts=Object.create(null);
  while(!s.winner&&s.step<180){
    const side=s.turn, unit=s.fighters[side], opponent=s.fighters[side==='player'?'bot':'player'];
    const choices=E.legal(s,side);
    const choice=side==='bot'?E.botAction(s,level,lean):(policy==='mid'||policy==='expert')?E.choose(s,'player',policy==='expert'?2:1):policy==='basic'?'basic':
      choices.find(a=>E.preview(s,'player',a).amount>=opponent.hp)||
      (opponent.guarding&&choices.includes('feint')?'feint':choices.includes('special')?'special':unit.focus<=1&&choices.includes('guard')?'guard':'basic');
    counts[side+':'+actionKind(choice)]=(counts[side+':'+actionKind(choice)]||0)+1;
    s=E.play(s,side,choice,s.step);
  }
  if(!s.winner)throw Error('Partie non terminée');
  return {win:s.winner==='player',turns:s.step,left:E.living(s.squads.player),counts};
}
function summarize(xs){
  const counts=Object.create(null);for(const x of xs)for(const [k,v] of Object.entries(x.counts))counts[k]=(counts[k]||0)+v;
  return {matches:xs.length,wins:xs.filter(x=>x.win).length,avgActions:+(xs.reduce((s,x)=>s+x.turns,0)/xs.length).toFixed(1),maxActions:Math.max(...xs.map(x=>x.turns)),
    winsWithBench:xs.filter(x=>x.win&&x.left>=2).length,actionCounts:counts};
}
const N=120, starter=P.STARTERS.map(id=>byId[id]), rising=['asta_king','yuno_star','sasuke'].map(id=>byId[id]);
for(const [name,team] of [['départ',starter],['renforcé',rising]])for(const [level,conf] of P.LEVELS.entries()) {
  const cases=[];for(let i=0;i<N;i++)cases.push(P.opponentPlan(team,cards,sources,C.kit,{...P.normalize({points:9,level}),bouts:i},randomFrom(i+1)));
  for(const policy of ['basic','guide','mid','expert']) console.log(JSON.stringify({trio:name,level:conf.name,policy,...summarize(cases.map(x=>match(team,x.cards,x.level.depth,{policy,lean:x.profile.lean})))}));
}
const seeded=randomFrom(51117), extreme=[];
for(let i=0;i<N;i++){ const player=take(tiers[6],3,seeded), rival=take(tiers[0],3,seeded); for(const first of ['player','bot'])extreme.push(match(player,rival,2,{first})); }
console.log(JSON.stringify({trio:'Supernova contre Commune, deux initiatives',...summarize(extreme)}));
