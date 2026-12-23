const SAVE_KEY='anime_destiny_card_demo_all';
const TAGN={C:'Courage',S:'Stratégie',F:'Force',L:'Lien',R:'Ruse'};
const STN={F:'attaque',S:'magie',R:'esquive',C:'défense',L:'déf. magique'};

const DUEL_BASE_CARDS=POOL.map(c=>({...c,tags:c.tags.slice()}));
window.ADC&&ADC.applyPool(POOL);

const RAR={common:{l:'Commune',m:1,c:'#22c55e',o:5},rare:{l:'Rare',m:1.05,c:'#3b82f6',o:4},epic:{l:'Épique',m:1.08,c:'#8b5cf6',o:3.5},prime:{l:'Prime',m:1.12,c:'#ef4444',o:2},nemesis:{l:'Némésis',m:1.1,c:'#a1a1aa',o:1.5},vega:{l:'Vega',m:1.15,c:'#38bdf8',o:1},supernova:{l:'Supernova',m:1.2,c:'#fde047',o:0}};
const RICON={common:'▪ Commune',rare:'◆ Rare',epic:'❖ Épique',prime:'▲ Prime',nemesis:'☾ Némésis',vega:'★ Vega',supernova:'✵ Supernova'};
/* ===== RÉPARTITION DES RARETÉS =====
   O    : échelle de rareté, de la plus courante à la plus rare (ordre utilisé partout :
          collection, tris, succès, éditeur).
   DROP : chances en % d'obtenir chaque rareté. TABLE UNIQUE (total = 100), utilisée par le tirage quotidien et le tirage supplémentaire.
   Cartes : 1 épique par série (le personnage principal), rare = têtes d'affiche, le reste en commune. */
const O=['common','rare','epic','prime','vega','nemesis','supernova'];
const DROP={common:55,rare:22,epic:10,prime:6.5,vega:3.5,nemesis:2.2,supernova:.8};
function rAvail(r){ /* si une rareté n'a aucune carte, on redescend vers la plus courante */
  let i=O.indexOf(r); if(i<0) i=0;
  while(i>0&&!POOL.some(x=>x.rarity===O[i])) i--;
  return O[i];
}
function rollRarity(k){ /* k = multiplicateur de chance au-dessus de Commune (1 par défaut, 2 avec la Lueur d'Espoir) */
  k=k||1;
  const w={}; let t=0;
  O.forEach(r=>{if(r!=='common'){w[r]=DROP[r]*k;t+=w[r];}});
  w.common=Math.max(0,100-t);
  let u=Math.random()*(t+w.common), ra='common';
  for(let i=O.length-1;i>=0;i--){u-=w[O[i]];if(u<0){ra=O[i];break;}}
  return rAvail(ra);
}
const RNAMES={epic:'Épique',common:'Commune',rare:'Rare',prime:'Prime',nemesis:'Némésis',vega:'Vega',supernova:'Supernova'};

/* ===== RÉVÉLATION DE CARTE (tirage quotidien, tirage supplémentaire) =====
   Mise en scène propre à chaque rareté. fl = durée du retournement (s).
   Seules des propriétés peu coûteuses sont animées (transform et opacity) pour rester fluide. */
const RV={
  common:   {c:'#22c55e',t:'Carte commune',   fl:.6,  dots:0,  rings:0, rays:0, sh:0, flash:0},
  rare:     {c:'#3b82f6',t:'Carte rare',      fl:.7,  dots:6,  rings:1, rays:0, sh:0, flash:0},
  epic:     {c:'#8b5cf6',t:'Carte épique',    fl:.8,  dots:12, rings:2, rays:1, sh:0, flash:0},
  prime:    {c:'#ef4444',t:'Carte prime',     fl:.85, dots:16, rings:2, rays:1, sh:1, flash:0},
  vega:     {c:'#38bdf8',t:'Carte vega',      fl:.9,  dots:22, rings:3, rays:0, sh:0, flash:0},
  nemesis:  {c:'#a1a1aa',t:'Carte némésis',   fl:1,   dots:18, rings:2, rays:0, sh:1, flash:0},
  supernova:{c:'#fde047',t:'Carte supernova', fl:1.15,dots:30, rings:4, rays:1, sh:1, flash:1}
};
const RV_START=.35;  /* la carte apparaît face cachée, puis se retourne après ce délai (s) */
function reveal(c,dup){
  const R=RV[c.rarity]||RV.common, o=document.createElement('div');
  const land=+(RV_START+R.fl).toFixed(2);   /* instant où la carte est face visible */
  o.className='rv r-'+(RV[c.rarity]?c.rarity:'common')+(R.sh?' sh':'')+(R.flash?' flash':'');
  o.style.setProperty('--rc',R.c);
  o.style.setProperty('--fl',R.fl+'s');
  o.style.setProperty('--land',land+'s');
  let h='<i class="rv-glow"></i>';
  if(R.rays) h+='<i class="rv-ray"></i>';
  for(let i=0;i<R.rings;i++) h+=`<i class="ring" style="--dl:${(land+i*.22).toFixed(2)}s"></i>`;
  const NN=matchMedia('(pointer:coarse)').matches?Math.ceil(R.dots*.5):R.dots;
  for(let i=0;i<NN;i++){
    const a=Math.random()*6.283, r=90+Math.random()*120;
    h+=`<span class="pt" style="--dx:${Math.cos(a)*r|0}px;--dy:${Math.sin(a)*r|0}px;--d:${(.9+Math.random()*.6).toFixed(2)}s;--dl:${(land+Math.random()*.2).toFixed(2)}s"></span>`;
  }
  const sous = dup ? 'Doublon · +'+dup+' crédits' : 'Touche pour continuer';
  o.innerHTML = h
    + `<div class="rv-stage"><div class="rv-card">`
    + `<div class="rv-face rv-back">${face(c,1,true)}</div>`
    + `<article class="rv-face rv-front card ${c.rarity}${dup?' dup':''}">${face(c,1,false)}</article>`
    + `</div></div>`
    + `<div class="rv-t">${R.t}</div><div class="rv-s">${sous}</div>`;
  const close=()=>{if(o.classList.contains('out'))return;o.classList.add('out');setTimeout(()=>o.remove(),320);};
  o.onclick=close;
  setTimeout(()=>o.classList.add('landed'),land*1000);   /* la carte est face visible : les effets de brillance peuvent démarrer */
  setTimeout(close,land*1000+3000);
  document.body.appendChild(o);
}

const fresh=()=>({owned:{},adv:0,sel:null,cr:0,sh:{bg:0,luck:0,rare:0,nemesis:0,vie:0,cred:0},tr:{},bn:0,rc:{},dd:0,ds:0,dm:0});
const DUP={common:10,rare:30,epic:60,prime:100,vega:300,nemesis:500,supernova:1000};
let rawSave=null, saveReadable=true, baselineSave=null;
try {
  const text=localStorage.getItem(SAVE_KEY);baselineSave=text;
  if(text!==null){
    const inspected=AdcSave.inspect(text);
    if(inspected.error) saveReadable=false;
    else rawSave=inspected.data;
  }
} catch(e) { saveReadable=false; }
// Même clé : une collection existante reste intacte. Les nouveaux joueurs ont trois recrues.
let state=AdcSave.migrate(saveReadable ? rawSave : null,fresh());
state.career=AdcCareer.normalize(state.career);
if(!rawSave||!saveReadable){
  AdcCareer.STARTERS.forEach(id=>{state.owned[id]={n:1};});
  state.sel=AdcCareer.STARTERS[0];
  state.career.squad=[...AdcCareer.STARTERS];
}

const $=id=>document.getElementById(id);
const fm=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const fmt=n=>String(Math.round(n*10)/10).replace('.',',');
const save=()=>{
  if(!saveReadable) return false; // Ne jamais écraser une sauvegarde illisible.
  try {
    if(localStorage.getItem(SAVE_KEY)!==baselineSave)return false;
    const next=JSON.stringify(state);localStorage.setItem(SAVE_KEY,next);baselineSave=next;return true;
  }
  catch(e) { return false; }
};
addEventListener('storage', e=>{
  if(e.key===SAVE_KEY&&e.newValue!==baselineSave&&document.getElementById('toast'))
    toast('Progression modifiée dans un autre onglet. Recharge cette page avant de continuer.');
});
const byId=Object.fromEntries(POOL.map(c=>[c.id,c]));