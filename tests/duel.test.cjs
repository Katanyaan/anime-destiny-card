const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('../duel-engine.js');
const C = require('../duel-canon.js');
const S = require('../save-game.js');
const Art = require('../duel-art.js');
const a = { id: 'a', name: 'A', kit: { ...E.NEUTRAL, type: 'pierce' }, rarity: 'common' };
const b = { id: 'b', name: 'B', kit: { ...E.NEUTRAL, type: 'cover' }, rarity: 'supernova' };
const duel = () => E.create(a, b);
const take = (s, action) => E.play(s, s.turn, action, s.step);

test('mêmes PV et dégâts de base quelle que soit la rareté ; compensation d’initiative', () => {
  for (const first of ['player', 'bot']) {
    const s=E.create(a,b,first), other=first==='player'?'bot':'player';
    assert.equal(s.turn,first); assert.equal(s.fighters[first].focus,0); assert.equal(s.fighters[other].focus,E.SECOND);
    for (const f of Object.values(s.fighters)) assert.equal(f.hp,E.HP);
    assert.equal(E.preview(s,first,'basic').amount,E.BASIC);
  }
});
test('un tour et une action ; rejet sans mutation des clics périmés et des techniques sans concentration', () => {
  const s=duel(), n=take(s,'basic');
  assert.equal(take(s,'special'),s);
  assert.equal(s.fighters.bot.hp,E.HP);
  assert.equal(n.turn,'bot'); assert.equal(n.step,1);
  assert.equal(E.play(n,'player','basic',1),n);
  assert.equal(E.play(n,'bot','basic',0),n);
  assert.equal(take(n,'basic').turn,'player');
});
test('garde : limite à deux, réduction unique, charge plafonnée, ne peut pas être cumulée', () => {
  const s=duel(), guarded=take(s,'guard'), hit=take(guarded,'basic');
  assert.equal(guarded.fighters.player.focus,E.FOCUS);
  assert.equal(hit.fighters.player.guards,1); assert.equal(hit.fighters.player.guarding,false);
  assert.equal(hit.fighters.player.hp,E.HP-Math.ceil(E.BASIC/2));
  const hit2=take(take(hit,'guard'),'basic');
  assert.equal(hit2.fighters.player.guards,0); assert.ok(!E.legal(hit2,'player').includes('guard'));
  const both=take(guarded,'guard');
  assert.ok(!E.legal(both,'player').includes('guard'));
});
test('le Perce-garde passe la garde, pas une protection ; coût et dégâts concordent avec l’aperçu', () => {
  const s=take(take(duel(),'guard'),'guard');
  s.fighters.bot.cover=3;
  const p=E.preview(s,'player','special'), n=take(s,'special');
  assert.equal(p.amount,E.TYPES.pierce.dmg-3); assert.equal(n.last.amount,p.amount);
  assert.equal(n.last.broken,true); assert.equal(n.last.absorbed,3);
  assert.equal(n.fighters.player.focus,0); assert.equal(n.fighters.bot.cover,0);
  assert.equal(n.fighters.bot.guarding,false);
});
test('Protection absorbe une attaque, Relance rend un point, Impact fait plus de dégâts', () => {
  const n=take(take(take(duel(),'basic'),'guard'),'basic');
  const guarded=take(n,'special');
  assert.equal(guarded.fighters.bot.cover,3);
  assert.equal(take(guarded,'basic').last.amount,E.BASIC-3);
  const x=E.create({...a,kit:{type:'tempo'}},b); x.fighters.player.focus=3;
  assert.equal(take(x,'special').fighters.player.focus,1);
  assert.ok(E.TYPES.impact.dmg>E.TYPES.tempo.dmg);
});
test('feinte à 1 : meilleure contre la garde, déjoue la riposte, ne traverse pas la protection', () => {
  const s=E.create(a,b); s.fighters.player.focus=1;
  assert.equal(E.preview(s,'player','feint').amount,4);
  s.fighters.bot.guarding=true; s.fighters.bot.cover=2;
  assert.equal(E.preview(s,'player','feint').amount,6);
  const hit=take(s,'feint'); assert.equal(hit.last.broken,true); assert.equal(hit.fighters.player.focus,0);
  s.fighters.bot.guarding=false; s.fighters.bot.counter=true;
  assert.equal(take(s,'feint').last.reflect,0);
  assert.equal(take(s,'feint').fighters.bot.counter,false);
});
test('riposte : prévisualisée, renvoie quatre si elle survit puis disparaît ; garde incompatible', () => {
  const s=E.create(a,b,'bot'); s.fighters.bot.focus=2; const armed=take(s,'counter');
  assert.equal(armed.fighters.bot.focus,1); assert.equal(armed.fighters.bot.counter,true);
  assert.equal(E.preview(armed,'player','basic').reflect,4);
  const struck=take(armed,'basic'); assert.equal(struck.fighters.player.hp,E.HP-4); assert.equal(struck.fighters.bot.hp,E.HP-4);
  assert.equal(struck.fighters.bot.counter,false);
  armed.fighters.bot.hp=4; assert.equal(take(armed,'basic').last.reflect,0);
  armed.fighters.bot.hp=E.HP; armed.fighters.player.hp=4; assert.equal(take(armed,'basic').winner,'bot');
  const guarding=take(E.create(a,b,'bot'),'guard');
  guarding.turn='bot'; assert.ok(!E.legal(guarding,'bot').includes('counter'));
});
test('manœuvres à 2 : marque à usage unique, protection, traversée, relance', () => {
  for(const style of Object.keys(E.TYPES)) {
    const s=E.create({...a,kit:{type:style}},b); s.fighters.player.focus=2;
    if(style==='pierce') { s.fighters.bot.guarding=true; s.fighters.bot.cover=3; }
    const p=E.preview(s,'player','tactic'), r=take(s,'tactic');
    assert.equal(p.amount,r.last.amount); assert.equal(p.cost,2);
    assert.equal(r.fighters.player.focus,style==='tempo'?1:0);
    if(style==='pierce') { assert.ok(r.last.guarded&&r.last.breakCover); assert.equal(r.last.amount,5); }
    if(style==='cover') assert.equal(r.fighters.player.cover,2);
    if(style==='impact') {
      assert.ok(r.fighters.bot.marked); const x=take(r,'basic'); assert.equal(E.preview(x,'player','basic').amount,E.BASIC+2);
      assert.equal(take(x,'basic').fighters.bot.marked,false);
    }
  }
});
test('le bot termine un KO disponible et n’utilise jamais une action interdite', () => {
  const s=E.create(a,b,'bot'); s.fighters.player.hp=1;
  for (const focus of [0,1,2,3]) {
    s.fighters.bot.focus=focus;
    const move=E.botAction(s); assert.ok(E.legal(s,'bot').includes(move)); assert.equal(take(s,move).winner,'bot');
  }
});
test('KO sans action supplémentaire, revanche neuve', () => {
  const s=duel(); s.fighters.bot.hp=3;
  const n=take(s,'basic'); assert.equal(n.fighters.bot.hp,0); assert.equal(n.winner,'player');
  assert.equal(n.turn,null); assert.equal(E.play(n,'player','basic',n.step),n);
  assert.equal(duel().fighters.bot.hp,E.HP);
});
test('16 configurations bot contre bot : les six actions servent, aucun blocage, initiative bornée', () => {
  let firstWins=0, count=0; const used=new Set(), durations=[];
  for(const left of Object.keys(E.TYPES)) for(const right of Object.keys(E.TYPES)) {
    let s=E.create({...a,kit:{type:left}},{...b,kit:{type:right}});
    while(!s.winner && s.step < 24) {
      const action=E.choose(s,s.turn); used.add(action); s=take(s,action);
      assert.ok(Object.values(s.fighters).every(f=>f.focus>=0&&f.focus<=E.FOCUS&&f.hp>=0&&f.guards>=0));
    }
    assert.ok(s.winner); durations.push(s.step); firstWins+=s.winner==='player'; count++;
  }
  assert.equal(count,16); assert.ok(firstWins >= 5 && firstWins <= 11);
  assert.deepEqual(used,new Set(Object.keys(E.COST))); assert.ok(Math.max(...durations)<=17);
});
test('chaque carte a un profil jouable, une trace d’audit unique et aucun sort de secours',()=>{
  const root=path.join(__dirname,'..');
  const ids=[...fs.readFileSync(path.join(root,'pool_data.js'),'utf8').matchAll(/\{id:"([^"]+)"/g)].map(x=>x[1]);
  const audited=fs.readFileSync(path.join(root,'audit/audit-516.csv'),'utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(';')[0]);
  assert.equal(new Set(ids).size,516); assert.deepEqual(audited,ids);
  for(const id of ids){const k=C.kit(id); assert.ok(k.basic&&k.special&&E.TYPES[k.type]); if(k.status==='non-corroboré') assert.equal(k,E.NEUTRAL);}
  for(const id of ['asta','asta_prime','asta_star','asta_king']){
    assert.equal(C.kit(id).basic,'Coup d’épée'); assert.match(C.kit(id).special,/^Lame d’anti-magie/);
  }
  assert.match(C.kit('asta_star').special,/Black Asta/);
  assert.match(C.kit('asta_prime').special,/Union/);
  assert.equal(C.kit('vegeta').special,'Explosion finale');
  assert.equal(C.kit('ulquiorra_cifer_bleach').special,'Cero');
  assert.match(C.kit('tanjirou_kamado_demon_slayer').basic,/sabre/);
  for(const id of ['izuku_king','zeta_deku','izuku_midoriya_my_hero_acad']) assert.match(C.kit(id).special,/One For All/);
});
test('migration unique des stocks et des compteurs, solde et collection préservés', () => {
  const defaults={owned:{},sh:{nemesis:0},rc:{},tr:{},cr:0};
  const saved={owned:{a:{n:2}},sh:{dark:5,nemesis:3,bg:3,vie:4,cred:8},rc:{king:2,supernova:1,star:2},cr:250,adv:14,custom:{hello:1}};
  const n=S.migrate(saved,defaults);
  assert.equal(n.cr,250); assert.equal(n.adv,14); assert.equal(n.sh.nemesis,8);
  assert.deepEqual(n.owned,saved.owned); assert.deepEqual(n.rc,{supernova:3,vega:2});
  assert.deepEqual(n.custom,saved.custom); assert.ok(!Object.hasOwn(n.sh,'dark'));
  assert.equal(n.sh.bg,3); assert.equal(n.sh.vie,4); assert.equal(n.sh.cred,8);
  assert.deepEqual(S.migrate(n,defaults),n);
  assert.equal(saved.sh.dark,5);
});
test('l’import refuse une sauvegarde brisée, trop récente, ou aux multiplicités invalides',()=>{
  for(const text of ['{vide','{}','{"saveVersion":9999,"owned":{}}','{"owned":{"a":{"n":-1}}}']) assert.ok(S.inspect(text).error);
  assert.deepEqual(S.inspect('{"owned":{"a":{"n":1}}}').data,{owned:{a:{n:1}}});
});
test('pioche illustrée : une carte source, en ignorant les entrées sans illustration', async () => {
  const other = { id: 'm', name: 'Sans illustration' };
  const requests = [];
  const selected = await Art.choose([other,a,b], { a: 'images/a.jpg', b: 'images/b.jpg' }, async path => {
    requests.push(path); return { path };
  }, () => .999);
  assert.deepEqual(requests,['images/a.jpg']); assert.equal(selected.card,a); assert.equal(selected.image.path,'images/a.jpg');
});
test('image distante en échec : autre vraie carte, jamais de portrait inventé', async () => {
  const c={id:'c'}, d={id:'d'}, all=[a,b,c,d], calls=[];
  const sources={a:'https://example.com/a.jpg',b:'https://example.com/b.jpg',c:'images/c.jpg',d:'https://example.com/d.jpg'};
  const selected=await Art.choose(all,sources,async src=>{calls.push(src);return src.startsWith('images/') ? { src } : null;},()=>.999);
  assert.deepEqual(calls,[sources.a,sources.b,sources.c]); assert.equal(selected.card,c);
  assert.equal(await Art.choose(all,sources,async ()=>null,()=>.999),null);
});
test('les aperçus correspondent aux résultats et le moteur reste borné sur 512 duels reproductibles', () => {
  const types = Object.keys(E.TYPES);
  let seed = 94711;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 0x100000000;
  for (let n=0;n<512;n++) {
    const left=types[n%4], right=types[(n>>2)%4], first=n&16?'bot':'player';
    let s=E.create({ ...a, kit: { type: left } }, { ...b, kit: { type: right } }, first);
    while (!s.winner && s.step < 96) {
      const side=s.turn, other=side==='player'?'bot':'player';
      const options=E.legal(s,side);
      assert.ok(options.includes('basic'));
      assert.deepEqual(E.legal(s,other),[]);
      const action=options[Math.floor(random()*options.length)], p=E.preview(s,side,action);
      const previous=JSON.stringify(s), next=take(s,action);
      assert.equal(JSON.stringify(s),previous,'le tour précédent ne doit pas être muté');
      assert.equal(next.step,s.step+1);
      assert.equal(next.fighters[side].focus,s.fighters[side].focus-p.cost+p.gain);
      assert.equal(next.fighters[side].hp,s.fighters[side].hp-(p.reflect||0));
      assert.equal(next.fighters[other].hp,Math.max(0,s.fighters[other].hp-p.amount));
      assert.equal(next.turn,next.winner?null:other);
      for (const f of Object.values(next.fighters)) {
        assert.ok(f.focus>=0 && f.focus<=E.FOCUS && f.hp>=0 && f.hp<=E.HP);
        assert.ok(f.guards>=0 && f.guards<=E.GUARDS && ! (f.guarding && f.counter));
      }
      s=next;
    }
    assert.ok(s.winner,`blocage potentiel ${left}/${right} avec ${first} au départ`);
  }
});

test('le catalogue original a une illustration par ID et les images locales sont livrées',()=>{
  const vm=require('node:vm');
  const folder=path.join(__dirname,'..');
  const pool=vm.runInNewContext(fs.readFileSync(path.join(folder,'pool_data.js'),'utf8')+'\nPOOL');
  const src=fs.readFileSync(path.join(folder,'engine_2.js'),'utf8').split('const DUEL_BASE_ART=')[0];
  const images=vm.runInNewContext(src+'\nIMG');
  const statuses=new Set(['technique confirmée','style corroboré','transposition sourcée','variante non corroborée']);
  for (const {id} of pool) {
    const img=images[id];
    assert.equal(typeof img,'string',id);
    if (img.startsWith('images/')) assert.ok(fs.statSync(path.join(folder,img)).size>0,id);
    else assert.equal(new URL(img).protocol,'https:',id);
    assert.ok(statuses.has(C.kit(id).status),`Base non sourcée : ${id}`);
  }
});
