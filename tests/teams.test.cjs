const {test}=require('node:test'), assert=require('node:assert/strict');
const {readFileSync}=require('node:fs'), {runInNewContext}=require('node:vm');
const E=require('../duel-engine.js'), P=require('../arena-career.js'), C=require('../duel-canon.js'), S=require('../save-game.js');
const cards=Array.from(runInNewContext(readFileSync(`${__dirname}/../pool_data.js`,'utf8')+'\nPOOL'),c=>({...c,kit:C.kit(c.id)}));
const byId=Object.fromEntries(cards.map(c=>[c.id,c])), imgs=Object.fromEntries(cards.map(c=>[c.id,'images/'+c.id+'.jpg']));
const player=P.STARTERS.map(id=>byId[id]), bot=['gaara_naruto_shipp','trunks_dragon_ball_','hit_dragon_ball'].map(id=>byId[id]);
const create=()=>E.create(player,bot), play=(s,a)=>E.play(s,s.turn,a,s.step);
const seeded=n=>()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32;
function weaken(state, camp, hp){ const unit=state.fighters[camp];unit.hp=hp;return state; }
function playBoth(start,pDepth,bDepth){
  let state=start;
  while(!state.winner&&state.step<120){const side=state.turn; const action=E.choose(state,side,side==='player'?pDepth:bDepth);state=play(state,action);}
  assert.ok(state.winner);return state;
}
test('formation : équipier unique, relais coûte le tour, verrouillage et protection',()=>{
  let s=create(); assert.throws(()=>E.create([player[0],player[0],player[2]],bot));
  assert.deepEqual(E.legal(s,'player').filter(a=>a.startsWith('relay')),['relay:1','relay:2']);
  assert.equal(E.play(s,'player','relay:1',1),s);
  const n=play(s,'relay:1'); assert.equal(n.turn,'bot');assert.equal(n.relays.player,1);
  assert.equal(n.fighters.player.id,player[1].id);assert.equal(n.fighters.player.cover,2);assert.equal(n.fighters.player.focus,1);
  assert.equal(s.fighters.player.id,player[0].id);assert.equal(s.squads.player[1].cover,0);
  s=play(play(play(n,'basic'),'relay:2'),'basic');
  assert.equal(s.relays.player,0);assert.ok(E.legal(s,'player').every(a=>!a.startsWith('relay')));
});
test('le combat continue après un KO et finit au troisième; la carte KO ne revient pas',()=>{
  let s=create();let total=0;
  while(!s.winner){
    if(s.turn==='player'){
      s=play(weaken(s,'bot',1),'basic');total++;
      assert.equal(E.living(s.squads.bot),3-total);
      assert.equal(s.last.knocked.length,1);
      if(total<3){assert.equal(s.active.bot,total);assert.equal(s.winner,null);}
    } else s=play(s,'basic');
  }
  assert.equal(total,3);assert.equal(s.winner,'player');assert.deepEqual(E.legal(s,'bot'),[]);
});
test('profils canoniques impliquent des effets distincts : Asta, Izuku et allié Lien',()=>{
  let s=E.create([byId.asta_king,byId.izuku_king,byId.noelle],bot);
  s.fighters.player.focus=3;s.fighters.bot.cover=4;s.fighters.bot.guarding=true;
  let p=E.preview(s,'player','special');assert.ok(p.broken&&p.breakCover&&!p.absorbed);
  s=E.create([byId.izuku_king,byId.asta_king,byId.noelle],bot);
  s.fighters.player.focus=3;p=E.preview(s,'player','special');assert.ok(p.exposure&&p.bonus>=3);
  s=play(s,'special');assert.equal(s.fighters.player.exposed,true);
  s=play(s,'basic');assert.equal(s.fighters.player.exposed,false);
  s=E.create([byId.noelle,byId.asta_king,byId.izuku_king],bot);s.fighters.player.focus=3;
  s=play(s,'special');assert.equal(s.squads.player[1].focus,1);
});
test('anciens crédits, statistiques et cartes survivent ; prêts uniquement si nécessaire',()=>{
  const old={owned:{asta_king:{n:2}},cr:314,sel:'asta_king',duel:{wins:9,losses:4},adv:11,tr:{t1:1},sh:{dark:3}};
  const save=S.migrate(old,{owned:{},sh:{}});const p=P.normalize(save.career);
  assert.equal(save.cr,314);assert.deepEqual(save.duel,old.duel);assert.equal(save.adv,11);assert.equal(save.tr.t1,1);assert.deepEqual(save.owned,old.owned);
  const form=P.formation(p.squad,save.sel,save.owned,byId,imgs);
  assert.equal(form[0].card.id,'asta_king');assert.equal(form.filter(x=>x.loan).length,2);
  const picked=[form[2].card.id,form[0].card.id,form[1].card.id];
  assert.deepEqual(P.formation(picked,save.sel,save.owned,byId,imgs).map(x=>x.card.id),picked);
});
test('boucle jouable : gain, offre financée, division déclenchée au bon moment et survie au rechargement',()=>{
  const init=P.normalize({});const owned=Object.fromEntries(player.map(c=>[c.id,{n:1}]));
  const one=P.finish(init,true,1);
  assert.equal(init.points,0);assert.equal(one.progress.points,1);assert.equal(one.credits,290);
  const offers=P.offers(cards,owned,imgs,one.progress);
  assert.ok(offers.length>=2);assert.ok(offers.every(o=>!owned[o.card.id]&&o.price<=one.credits));
  const two=P.finish(one.progress,true,2);assert.equal(two.progress.level,1);assert.equal(two.promotion,'Division');
  const restart=P.normalize(JSON.parse(JSON.stringify(two.progress)));assert.deepEqual(restart,two.progress);
  for(let i=0;i<10;i++){const win=P.finish({...restart,level:0},true,2);assert.equal(win.progress.points,2);}
  const loss=P.finish(restart,false,0);assert.equal(loss.progress.streak,0);assert.equal(loss.progress.best,2);assert.equal(loss.progress.points,2);assert.ok(loss.credits<one.credits);
});
test('Piste est accessible et division plus résistante sur les mêmes équipes, sans PV cachés',()=>{
  const a={wins:[],level:0,bouts:0,points:0}, r={wins:[2],level:1,bouts:2,points:2};
  let wins=0, stronger=0, actions=0;const count=40;
  for(let n=0;n<count;n++) {
    const p=P.opponentPlan(player,cards,imgs,C.kit,{...a,bouts:n},seeded(n+31));
    const q=P.opponentPlan(player,cards,imgs,C.kit,{...r,bouts:n},seeded(n+31));
    assert.equal(new Set(p.cards.map(c=>c.id)).size,3);
    assert.ok(q.cards.reduce((s,c)=>s+P.tier(c),0)>p.cards.reduce((s,c)=>s+P.tier(c),0));
    const duel=E.create(player,p.cards);
    assert.equal(duel.fighters.bot.hp,E.statline(p.cards[0]).hp);
    const result=playBoth(duel,1,p.level.depth);wins+=result.winner==='player';actions+=result.step;
    stronger+=playBoth(E.create(player,q.cards),1,q.level.depth).winner==='player';
  }
  console.log(`Piste ${wins}/${count}, Division ${stronger}/${count}; Piste ${(actions/count).toFixed(1)} actions`);
  assert.ok(wins>=32); assert.ok(stronger<=wins);
});
test('les appuis donnent un choix par réserve, dépensent une concentration et se consument une fois',()=>{
  let s=create();
  assert.equal(E.legal(s,'player').some(a=>a.startsWith('assist')),false);
  s.fighters.player.focus=2;
  s.fighters.bot.cover=4;
  assert.ok(E.legal(s,'player').includes('assist:1'));
  assert.ok(!E.legal(s,'player').includes('assist:0'));
  const p=E.preview(s,'player','assist:1');
  assert.ok(p.breakCover);assert.ok(p.amount>4);assert.equal(p.cost,1);
  const n=play(s,'assist:1');assert.equal(n.fighters.player.focus,1);assert.equal(n.active.player,0);
  assert.equal(n.squads.player[1].assisted,true);assert.equal(s.squads.player[1].assisted,false);
  assert.ok(!E.legal(play(n,'basic'),'player').includes('assist:1'));
  s=E.create([byId.asta,{...byId.noelle,tags:['L','S']},byId.zoro],bot);
  s.fighters.player.hp-=2;s.fighters.player.focus=1;
  assert.equal(E.preview(s,'player','assist:1').heal,2);assert.equal(play(s,'assist:1').fighters.player.hp,s.fighters.player.maxHp);
});
test('les contrats résistent au rechargement, progressent même à la défaite et paient une fois',()=>{
  let p=P.normalize({});
  const a=P.finish(p,false,0,{signatures:1,knockouts:2,turns:22});
  assert.equal(a.progress.contract.value,1);assert.equal(a.done,null);assert.equal(a.credits,45);
  p=P.normalize(JSON.parse(JSON.stringify(a.progress)));
  const b=P.finish(p,false,0,{signatures:1,knockouts:2,turns:28});
  assert.equal(b.done.title,'Signature en poche');assert.equal(b.credits,135);assert.equal(b.progress.contract.index,1);
  const c=P.finish(b.progress,false,0,{signatures:12,turns:21});
  assert.equal(c.done,null);assert.equal(c.credits,45);assert.equal(c.progress.contract.value,0);
  assert.equal(c.progress.log.length,3);assert.equal(c.progress.log[1].turns,28);assert.equal(c.progress.log[1].ko,2);
});
test('reprise déterministe : ordre, concentration, relais et appui restent exacts',()=>{
  const R=require('../arena-resume.js');
  let g=E.create(player,bot), saved=R.create(player,bot,0,2);
  for(const a of ['guard','basic','assist:1','basic','relay:2','basic']){
    assert.ok(E.legal(g,g.turn).includes(a),a);
    g=play(g,a);saved=R.advance(saved,a);
  }
  const read=R.restore(JSON.parse(JSON.stringify(saved)),player,bot);
  assert.deepEqual(read.game,g);assert.equal(read.history.length,6);
  assert.equal(R.restore({...saved,moves:['special']},player,bot),null);
  assert.equal(R.restore({...saved,signature:'wrong'},player,bot),null);
  assert.equal(R.restore({...saved,started:false},player,bot),null);
  assert.equal(R.restore(saved,[{...player[0],rarity:'common'},...player.slice(1)],bot),null);
});
test('récompense annoncée, cible à palier et records sont cohérents et restent après une pause',()=>{
  const p=P.normalize({level:0,rival:2});
  assert.equal(P.nextReward(p).credits,290);
  const card=P.offerFor(byId.asta_king,{},imgs,p);assert.deepEqual([card.price,card.required,card.open],[1500,2,false]);
  assert.equal(P.offerFor(byId.asta_king,{},imgs,P.normalize({points:5})).open,true);
  assert.equal(P.offerFor(byId.asta_king,{asta_king:{n:1}},imgs,p),null);
  let save=P.finish(p,true,1,{rival:2,turns:24}).progress;
  assert.equal(P.nextReward(save).credits,315);
  save=P.finish(save,true,3,{rival:2,turns:28,level:0}).progress;
  assert.deepEqual(save.records[0][2],{turns:24,survivors:3,wins:2});
  assert.equal(save.records[1][2],null);
  assert.deepEqual(P.normalize(JSON.parse(JSON.stringify(save))),save);
});
test('choisir un autre contrat préserve une progression commencée',()=>{
  let p=P.finish(P.normalize({}),false,0,{signatures:1}).progress;
  assert.equal(p.contract.value,1);
  p=P.chooseContract(p,1);assert.equal(p.contract.index,1);assert.equal(p.contract.held[0],1);
  p=P.chooseContract(p,0);
  assert.equal(p.contract.index,0);assert.equal(p.contract.value,1);
});
