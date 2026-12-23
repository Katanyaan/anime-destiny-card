function dRarity(){return rollRarity();}
const DAY=864e5; let dmsg='';
const dLeft=()=>{if((state.dd||0)>Date.now()+DAY)state.dd=0;return Math.max(0,(state.dd||0)+DAY-Date.now());};
const hms=ms=>{const s=Math.ceil(ms/1000);return [s/3600|0,s%3600/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':');};

function renderDaily(){
  const b=$('daily'), l=dLeft(), n=state.ds||0;
  b.disabled=l>0; b.classList.toggle('ready',l<=0);
  b.textContent=l>0?'⏳ PROCHAIN TIRAGE · '+hms(l):'🎁 TIRAGE QUOTIDIEN GRATUIT';
  $('daily-s').textContent=(dmsg?dmsg+' · ':'')+(l>0?'Reviens dans 24 h pour garder ta série.':'Une carte aléatoire · bonus série +'+Math.min(n+1,7)*20+' 💰');
  renderPaid();
}
function dailyDraw(){
  if(dLeft()>0) return;
  const now=Date.now();
  state.ds=(state.dd&&now-state.dd<2*DAY)?(state.ds||0)+1:1;
  state.dm=Math.max(state.dm||0,state.ds);
  state.dd=now;
  const rr=dRarity(), pl=POOL.filter(x=>x.rarity===rr), c=pl[Math.random()*pl.length|0], bonus=Math.min(state.ds,7)*20;
  let dup=0;
  state.rc[c.rarity]=(state.rc[c.rarity]||0)+1;
  if(state.owned[c.id]){dup=DUP[c.rarity];state.cr+=dup;} else state.owned[c.id]={n:1};
  state.cr+=bonus; if(!state.sel) state.sel=c.id;
  dmsg=(dup?c.name+' (doublon : +'+dup+' 💰)':'Nouvelle carte : '+c.name)+' · série +'+bonus+' 💰';
  const saved=save(); ui(); renderDaily(); reveal(c,dup);
  if(!saved) toast('⚠️ Tirage non sauvegardé.');
}
const PRICE=1000;
function renderPaid(){
  const pb=$('paid'), ok=dLeft()>0;
  pb.disabled=!ok||state.cr<PRICE;
  pb.textContent=!ok?'🔒 Tirage supplémentaire · disponible après ton tirage gratuit':'🎴 TIRAGE SUPPLÉMENTAIRE · '+fm(PRICE)+' 💰'+(state.cr<PRICE?' (crédits insuffisants)':'');
}
$('paid').onclick=()=>{
  if(dLeft()<=0||state.cr<PRICE) return;
  state.cr-=PRICE; $('toast').hidden=true;
  let rolled=rollRarity(state.sh.luck>0 ? 2 : 1);
  if(state.sh.luck>0) state.sh.luck--;
  const guarantee=state.sh.nemesis>0?['nemesis','prime']:state.sh.rare>0?['rare','rare']:null;
  if(guarantee){state.sh[guarantee[0]]--; if(O.indexOf(rolled)<O.indexOf(guarantee[1])) rolled=guarantee[1];}
  const rr=rAvail(rolled), pl=POOL.filter(x=>x.rarity===rr), c=pl[Math.random()*pl.length|0];
  let dup=0;
  state.rc[c.rarity]=(state.rc[c.rarity]||0)+1;
  if(state.owned[c.id]){dup=DUP[c.rarity];state.cr+=dup;} else state.owned[c.id]={n:1};
  if(!state.sel) state.sel=c.id;
  dmsg=dup?c.name+' (doublon : +'+dup+' 💰)':'Nouvelle carte : '+c.name;
  const saved=save(); ui(); renderDaily(); reveal(c,dup);
  if(!saved) toast('⚠️ Tirage non sauvegardé.');
};
$('daily').onclick=dailyDraw;
setInterval(renderDaily,1000);

/* ===== MODALES PLEIN ÉCRAN (COLLECTION, BOUTIQUE, SUCCÈS, INFOS) ===== */
const AR='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const lock=v=>{document.body.style.overflow=v?'hidden':'';};

document.querySelectorAll('.panel').forEach(p=>{
  const bk=document.createElement('button'), h=p.querySelector('h2'), sp=document.createElement('span');
  bk.className='pbk'; bk.type='button'; bk.setAttribute('aria-label','Retour'); bk.innerHTML=AR;
  bk.onclick=()=>{p.hidden=true;lock(0);};
  sp.className='pcr'; h.appendChild(sp); p.prepend(bk);
});
const pcr=()=>{
  const a=document.querySelector('#p-shop .pcr'), b=document.querySelector('#p-tr .pcr');
  if(a) a.textContent='💰 '+fm(state.cr);
  if(b) b.textContent='🏆 '+document.querySelectorAll('#trs .tr.on').length+' / '+document.querySelectorAll('#trs .tr').length;
};
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>{
  const p=$(b.dataset.panel);
  $('toast').hidden=true;
  document.querySelectorAll('.panel').forEach(x=>x.hidden=true);
  p.hidden=false; lock(1); p.scrollTop=0; pcr();
});
$('sv').onclick=()=>toast(save() ? '💾 Progression sauvegardée' : '⚠️ Sauvegarde impossible dans ce navigateur.');

/* Collection plein écran (avec recherche, tri par stats et filtre global) */
let cur='common', colQ='', colSort='name';
const normTxt=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const totStat=c=>{const v=stats(c);return v.atk+v.mag+v.def+v.mdef+v.dod;};
const cp=document.createElement('div'); cp.id='cp'; cp.hidden=true;
cp.innerHTML=`<button id="cpx" aria-label="Quitter la collection">${AR}</button><h2></h2><div class="sub"></div><nav id="cpt"></nav><div class="cp-tools"><input id="cp-q" type="search" placeholder="🔍 Rechercher un personnage ou un anime…" autocomplete="off" /><select id="cp-sort" aria-label="Trier les cartes"><option value="name">🔤 Nom (A → Z)</option><option value="rarity">💎 Rareté</option><option value="tot">⚡ Puissance totale</option><option value="atk">⚔️ Attaque</option><option value="mag">✨ Magie</option><option value="def">🛡️ Défense</option><option value="dod">💨 Esquive</option></select></div><div class="grid" id="cpg"></div>`;
document.body.appendChild(cp);
cp.querySelector('#cp-q').oninput=e=>{colQ=e.target.value;paintCol();};
cp.querySelector('#cp-sort').onchange=e=>{colSort=e.target.value;paintCol();};

function sortCards(arr){
  return arr.slice().sort((x,y)=>{
    if(colSort==='rarity') return O.indexOf(x.rarity)-O.indexOf(y.rarity)||x.name.localeCompare(y.name);
    if(colSort==='tot') return totStat(y)-totStat(x)||x.name.localeCompare(y.name);
    if(['atk','mag','def','dod'].includes(colSort)) return stats(y)[colSort]-stats(x)[colSort]||x.name.localeCompare(y.name);
    return x.name.localeCompare(y.name);
  });
}

function paintCol(){
  const isAll=cur==='all';
  cp.dataset.r=cur;
  cp.style.setProperty('--rc',isAll?'#818cf8':RAR[cur].c);
  const scope=isAll?POOL:POOL.filter(c=>c.rarity===cur);
  const ownedScope=scope.filter(c=>state.owned[c.id]);
  const q=normTxt(colQ.trim());
  const match=c=>!q||normTxt(c.name).includes(q)||normTxt(c.anime).includes(q);
  const h=sortCards(ownedScope.filter(match));
  const u=sortCards(scope.filter(c=>!state.owned[c.id]&&match(c)));
  cp.querySelector('h2').textContent=isAll?'Toutes les cartes':(RICON[cur]);
  const shown=h.length+u.length;
  cp.querySelector('.sub').textContent=`${ownedScope.length} / ${scope.length} cartes obtenues${q?` · ${shown} résultat${shown>1?'s':''}`:''} · Touche une carte pour voir ses stats`;
  cp.querySelector('#cpt').innerHTML=O.map(r=>{
    const a=POOL.filter(c=>c.rarity===r), n=a.filter(c=>state.owned[c.id]).length;
    return `<button type="button" data-r="${r}" class="${r===cur?'on':''}" style="--rc:${RAR[r].c}">${RNAMES[r]}<small>${n}/${a.length}</small></button>`;
  }).join('');
  cp.querySelectorAll('#cpt button').forEach(b=>b.onclick=()=>{cur=b.dataset.r;paintCol();cp.scrollTop=0;});
  const g=cp.querySelector('#cpg'); g.innerHTML='';
  h.forEach(c=>g.appendChild(card(c,state.owned[c.id].n)));
  u.forEach(c=>{
    const e=document.createElement('article'); e.className='card locked '+c.rarity;
    e.innerHTML=`<div class="fr"><div class="portrait-box">${IMG[c.id]?`<img src="${IMG[c.id]}" alt="">`:''}<div class="shade"></div></div><div class="card-frame-fx"></div><span class="gem">${RICON[c.rarity]}</span><div class="lk">?<small>Non obtenue</small></div></div>`;
    g.appendChild(e);
  });
  if(!shown) g.innerHTML=`<div class="cp-empty">Aucune carte ne correspond à « ${colQ.trim().replace(/</g,'&lt;')} » dans cet onglet.</div>`;
  if((cur==='supernova'||isAll)&&!q&&window.ADC&&ADC.secret) g.appendChild(ADC.secret());
}
const closeCol=()=>{cp.hidden=true;lock(0);};
cp.querySelector('#cpx').onclick=closeCol;
if(window.ADC) ADC.repaint=()=>{if(!cp.hidden)paintCol();};
$('coltab').onclick=()=>{$('toast').hidden=true;paintCol();cp.hidden=false;lock(1);cp.scrollTop=0;};
cp.addEventListener('click',e=>{
  if(e.target.hasAttribute&&e.target.hasAttribute('data-play')){
    setTimeout(()=>{closeCol();toast('✅ Carte équipée pour le duel !');},0);
  }
});

/* Page d'infos & probabilités */
const ip=document.createElement('div'); ip.id='ip'; ip.hidden=true;
ip.innerHTML=`<button id="ipx" aria-label="Fermer">${AR}</button><h2>Probabilités</h2><p class="ipn"></p><div id="ipl"></div>`;
document.body.appendChild(ip);
const fp2=n=>(Math.round(n*100)/100).toString().replace('.',',');
function ipaint(){
  const M=Math.max(...O.map(r=>DROP[r]));
  ip.querySelector('.ipn').textContent='Chances de base pour les deux tirages, avant les bonus de boutique du tirage supplémentaire.';
  ip.querySelector('#ipl').innerHTML=O.map(r=>{
    const m=POOL.filter(c=>c.rarity===r).length, v=DROP[r];
    return `<div class="ipr" style="--tc:${RAR[r].c}"><div><b>${RICON[r]}</b><small>${m} cartes · doublon = +${DUP[r]} 💰</small><i class="ipb"><u style="width:${v/M*100}%"></u></i></div><div class="ipp"><b>${fp2(v)} %</b><small>${m?fp2(v/m)+' % par carte':'Aucune carte'}</small></div></div>`;
  }).join('');
}
$('idot').onclick=()=>{$('toast').hidden=true;ipaint();ip.hidden=false;lock(1);ip.scrollTop=0;};
ip.querySelector('#ipx').onclick=()=>{ip.hidden=true;lock(0);};

addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(!ip.hidden){ip.hidden=true;lock(0);}
  else if(!cp.hidden){closeCol();}
  else document.querySelectorAll('.panel:not([hidden])').forEach(p=>{p.hidden=true;lock(0);});
});

ui(); renderDaily();
if(!saveReadable) toast('⚠️ Sauvegarde indisponible. Les données d’origine ne seront pas écrasées.');
else if(dLeft()<=0) setTimeout(()=>{if($('duel-screen').hidden && !document.querySelector('.panel:not([hidden]), #cp:not([hidden]), #ip:not([hidden]), .rv') && dLeft()<=0)toast('🎁 Ton tirage quotidien gratuit est prêt !');},700);