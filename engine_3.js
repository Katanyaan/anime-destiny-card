/* QG, résultats et succès. */
function renderLobby(){
  const lobby=$('lobby');
  const c=byId[state.sel]&&state.owned[state.sel] ? byId[state.sel] : null;
  lobby.innerHTML=`<div class="lobby-card-slot" id="lobby-card"></div>
    <div class="lobby-info">
      <span class="lobby-kicker">⚔️ Duel 1 contre 1</span>
      <div class="lobby-title" id="lobby-champion"></div>
      <p class="lobby-desc">Choisis une carte de ta collection. Le bot tire la sienne au hasard parmi les cartes de base. Une action par tour, jusqu’au KO.</p>
      <div class="lobby-actions">
        <button class="btn-go" id="go" type="button">⚡ Jouer contre le bot</button>
        <button class="btn-sec" id="pick-card" type="button">🃏 ${c?'Changer de carte':'Choisir une carte'}</button>
      </div>
      <p id="duel-loading" class="lobby-desc" role="status" hidden></p>
    </div>`;
  $('lobby-champion').textContent=c?`${c.name} · ${c.anime}`:'Choisis une carte';
  if(c) $('lobby-card').appendChild(card(c,state.owned[c.id].n));
  $('go').disabled=!c;
  $('go').onclick=()=>window.AdcArena.open(c);
  $('pick-card').onclick=()=>$('coltab').click();
}

const DRAW_ITEMS = [
  { id:'luck', name:'Lueur d’Espoir', price:1000, max:1, desc:'Double le poids des raretés au-dessus de Commune lors du prochain tirage supplémentaire.' },
  { id:'rare', name:'Pari Gagnant', price:3000, desc:'Garantit au moins une carte Rare lors du prochain tirage supplémentaire non couvert par un Sceau.' },
  { id:'nemesis', name:'Sceau de l’Antagoniste', price:10000, desc:'Garantit au moins une carte Prime lors du prochain tirage supplémentaire.' },
];
function renderShop(){
  const el=$('shop'); el.replaceChildren();
  for(const it of DRAW_ITEMS){
    const n=Number(state.sh[it.id])||0, full=n>=(it.max||Infinity);
    const d=document.createElement('div'); d.className='item';
    d.innerHTML=`<div class="top-row"><span class="name">${it.name}</span><span class="fx power">${fm(it.price)} 💰</span></div><div class="desc">${it.desc}</div><div class="profile">En stock : ${n}</div>`;
    const b=document.createElement('button'); b.type='button'; b.className='btn-go';
    b.textContent=full?'Déjà en stock':'Acheter'; b.disabled=full||state.cr<it.price;
    b.onclick=()=>{
      if(b.disabled || state.cr<it.price || (Number(state.sh[it.id])||0)>=(it.max||Infinity)) return;
      b.disabled=true; state.cr-=it.price; state.sh[it.id]=(Number(state.sh[it.id])||0)+1;
      const saved=save(); ui(); renderDaily(); pcr(); toast(saved?it.name+' acheté.':'⚠️ Achat non sauvegardé.');
    };
    d.append(b); el.append(d);
  }
}
const nb=()=>Object.keys(state.owned).length;
const cnt=r=>Math.max((state.rc||{})[r]||0,Object.keys(state.owned).reduce((a,i)=>a+(byId[i]&&byId[i].rarity===r?state.owned[i].n:0),0));
const TR=[
  {id:'t1',m:'Bronze',c:'bz',n:'Obtenir 10 cartes de rareté : commune',ok:()=>cnt('common')>=10},
  {id:'t2',m:'Bronze',c:'bz',n:'Obtenir une rareté égale ou supérieure à Prime',ok:()=>['nemesis','prime','vega','supernova'].some(r=>cnt(r)>0)},
  {id:'t3',m:'Argent',c:'ag',n:'Obtenir 10 cartes de rareté : rare',ok:()=>cnt('rare')>=10},
  {id:'t5',m:'Secret',c:'ag',n:'Obtenir 5 cartes de rareté : Prime',secret:true,ok:()=>cnt('prime')>=5},
  {id:'t6',m:'Bronze',c:'bz',n:'Faire un tirage quotidien',ok:()=>!!state.dd},
  {id:'t7',m:'Argent',c:'ag',n:'Tenir une série de 7 jours de tirage quotidien',ok:()=>(state.dm||0)>=7},
  {id:'duel-1',m:'Bronze',c:'bz',n:'Gagner un duel contre le bot',ok:()=>state.duel.wins>=1},
  {id:'duel-10',m:'Argent',c:'ag',n:'Gagner 10 duels contre le bot',ok:()=>state.duel.wins>=10},
  {id:'t11',m:'Bronze',c:'bz',n:'Posséder 25 cartes différentes',ok:()=>nb()>=25},
  {id:'t12',m:'Argent',c:'ag',n:'Posséder 60 cartes différentes',ok:()=>nb()>=60},
  {id:'t13',m:'Or',c:'au',n:'Obtenir 5 cartes de rareté : Némésis',ok:()=>cnt('nemesis')>=5},
  {id:'t14',m:'Argent',c:'ag',n:'Obtenir 3 cartes de rareté : Vega',ok:()=>cnt('vega')>=3},
  {id:'t15',m:'Or',c:'au',n:'Obtenir une carte Supernova',ok:()=>cnt('supernova')>=1},
  {id:'t17',m:'Argent',c:'ag',n:'Cumuler 5 000 crédits',ok:()=>state.cr>=5000},
  {id:'t18',m:'Secret',c:'au',n:'Avoir une carte de chaque rareté',secret:true,ok:()=>O.every(r=>cnt(r)>0)}
];

let tt;
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2600);}
function checkTr(){let nw=null;TR.forEach(t=>{if(!state.tr[t.id]&&t.ok()){state.tr[t.id]=1;nw=t;}});if(nw){save();toast('🏆 Succès débloqué : '+nw.n);}renderTr();}
function renderTr(){
  const el=$('trs'); if(!el) return; el.innerHTML='';
  TR.forEach(t=>{
    const on=!!state.tr[t.id], hid=t.secret&&!on, d=document.createElement('div');
    d.className='item tr '+t.c+(on?' on':'');
    d.innerHTML=`<div class="top-row"><span class="name">${hid?'?':'🏆 '+t.n}</span><span class="m">${hid?'':t.m}</span></div><div class="desc">${hid?'Pas encore dévoilé pour le moment…':(on?'Débloqué ✓':'À débloquer')}</div>`;
    el.appendChild(d);
  });
}

function ui(){
  const ids=Object.keys(state.owned);
  $('s-total').textContent=`🃏 ${ids.length}/${POOL.length}`;
  $('s-duel').textContent=`⚔️ ${state.duel.wins} V · ${state.duel.losses} D`;
  $('s-cr').textContent=`💰 ${fm(state.cr)}`;
  $('s-ds').textContent=`🔥 Série ${state.ds||0}`;
  const cs=$('col-sub');
  if(cs) cs.textContent=`${ids.length} cartes débloquées sur ${POOL.length} · Clique pour parcourir par rareté`;
  renderShop();
  checkTr();
  renderLobby();
}
