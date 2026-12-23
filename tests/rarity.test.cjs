const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const E = require('../duel-engine.js'), C = require('../duel-canon.js');
const pool = runInNewContext(readFileSync(`${__dirname}/../pool_data.js`, 'utf8')+'\nPOOL');
assert.equal(pool.length,516);
const cards = pool.map(c=>({...c,kit:C.kit(c.id)}));
const byTier = Object.fromEntries(E.RARITIES.map(r=>[r,cards.filter(c=>c.rarity===r)]));
function fight(a,b,first){
  let s=E.create(a,b,first);
  while(!s.winner&&s.step<60) s=E.play(s,s.turn,E.choose(s,s.turn),s.step);
  assert.ok(s.winner);
  return s;
}
test('les 516 cartes gagnent des stats stables, distinctes par profil, avec une moyenne croissante',()=>{
  let prevHP=0,prevForce=0;
  for (const key of E.RARITIES){
    const stats=byTier[key].map(E.statline);
    assert.ok(stats.length);
    assert.ok(stats.reduce((a,s)=>a+s.hp,0)/stats.length>prevHP);
    assert.ok(stats.reduce((a,s)=>a+s.force,0)/stats.length>prevForce);
    prevHP=stats.reduce((a,s)=>a+s.hp,0)/stats.length; prevForce=stats.reduce((a,s)=>a+s.force,0)/stats.length;
    console.log(`${key}: ${stats.length} cartes, ${Math.min(...stats.map(s=>s.hp))}–${Math.max(...stats.map(s=>s.hp))} PV`);
  }
  assert.ok(new Set(cards.map(c=>E.statline(c).hp)).size>=18);
});
test('Asta Supernova contre toutes les communes, dans les deux ordres',()=>{
  const asta=cards.find(c=>c.id==='asta_king');
  let total=0,minHp=100,maxTurns=0;
  for(const common of byTier.common) for(const first of ['player','bot']){
    const s=fight(asta,common,first);
    assert.equal(s.winner,'player',common.id+' / '+first);
    total++; minHp=Math.min(minHp,s.fighters.player.hp); maxTurns=Math.max(maxTurns,s.step);
  }
  console.log(`Asta: ${total}/${total}, ${minHp} PV minimum à la victoire, ${maxTurns} actions max`);
});
test('palier identique et paliers voisins : simulations stratifiées dans les deux sens',()=>{
  const matrix={};
  for(const [i,r] of E.RARITIES.entries()){
    for(const q of E.RARITIES.slice(i, i+2)){
      const a=byTier[r], b=byTier[q]; let bWins=0, total=0, turns=0;
      for(let n=0;n<12;n++) for(const first of ['player','bot']){
        const s=fight(a[(n*17+i)%a.length],b[(n*23+i+1)%b.length],first);
        total++; bWins+=s.winner==='bot'; turns+=s.step;
      }
      matrix[`${r}/${q}`]=`${bWins}/${total} P2, ${(turns/total).toFixed(1)} actions`;
      if(r!==q) assert.ok(bWins>=total*.54, JSON.stringify(matrix));
    }
  }
  console.log(matrix);
});
