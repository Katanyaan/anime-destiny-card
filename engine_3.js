// Tirage d'épreuve : une bénédiction, une malédiction ou rien. Jamais les deux.
function destin(){
  if(run.fb){run.fb=false;return 'b';}
  const pb=pDest('b',DEST.b), pc=pDest('c',DEST.c), u=Math.random();
  return setCh(u<pb?'b':u<pb+pc?'c':null);
}
function roll(){
  const L=[]; run.dst=0;
  const k=destin();
  if(k) give(k,L);
  return L;
}
// Coup physique encaissé en combat : petite chance de malédiction, même chaîne que les épreuves
function fightCurse(L){
  if(Math.random()<pDest('c',DEST.fc)){setCh('c');give('c',L,'f');}else setCh(null);
}

function give(k,L,ctx){
  if(run.dst) return;            // verrou : un seul destin par étape
  run.dst=1;
  if(k==='c'&&run.inv){run.inv=false;k='b';L.push('🔄 <b>Destin Inversé</b> change la malédiction en bénédiction !');}
  if(k==='c'&&run.ward>0){run.ward--;L.push('🛡️ <b>Sceau protecteur</b> : la malédiction se brise avant de t’atteindre.');return;}
  run.gb=run.gb||[]; run.gc=run.gc||[];
  const T=k==='b'?B:C, id=pick(T,k==='c'?run.cu.concat(run.gc,ctx==='f'?['equiv']:[]):run.gb.concat(run.bl));
  if(!id) return;
  if(k==='b'){
    run.bl.push(id); run.gb.push(id); run.nb++; L.push(`<i class="lore">${LORE[id]||''}</i>`); state.bn=(state.bn||0)+1;
    L.push(`✨ Bénédiction : <b>${T[id][0]}</b> — ${T[id][2]}`);
    fx('bl','✨ Bénédiction',T[id][0]);
  } else {
    run.cu.push(id); run.gc.push(id); L.push(`<i class="lore">${LORE[id]||''}</i>`);
    L.push(`☠️ Malédiction : <b>${T[id][0]}</b> — ${T[id][2]}`);
    fx('cu','☠️ Malédiction',T[id][0]); shk();
    const mx=n=>{run.mhp=Math.max(1,run.mhp-n);run.hp=Math.min(run.hp,run.mhp);};
    if(id==='suk'){mx(1);run.hp=Math.max(0,run.hp-1);L.push('💔 Tu perds 1 vie et 1 vie max !');}
    if(id==='shin'){mx(1);L.push('💀 Tu perds 1 vie max !');}
    if(id==='ymir'){mx(2);L.push('💀 Tu perds 2 vies max !');}
    if(id==='equiv'){mx(1);run.fb=true;L.push('⚖️ Tu perds 1 vie max ; le destin te rendra la pareille très bientôt.');}
    if(id==='inv') run.inv=true;
    if(id==='prison') run.pr=4;
  }
}

function st(){
  const s={atk:1,mag:1,spd:1,def:1,mdef:1,dod:1}, c=run.card, all=m=>{for(const k in s)s[k]*=m;}, a=affR();
  if(c){const g=stats(c);for(const k in g)s[k]*=.6+g[k]*.0125;s[role(c).k]*=1.1;if(run.bst>0)all(1+.07*a.b);}
  if(run.tr) all(1.08);
  const u=k=>run.cu.includes(k);
  if(u('suk')) s.atk*=1.2+.04*a.c;
  if(u('chain')) s.spd*=.5+.06*a.c;
  if(u('blood')) all(.8+.04*a.c);
  if(u('cs')) s.def*=.7;
  if(u('kyu')){s.atk*=1.4;s.dod*=.6;}
  if(u('fruit')) s.dod*=.65;
  if(u('mango')) s.mag*=.7;
  if(u('hollow')){s.atk*=1.3;s.mdef*=.6;}
  if(u('grav')) s.spd*=.65;
  if(u('brise')) s.atk*=.7;
  if(u('kairo')){s.def*=.75;s.mdef*=.75;}
  if(u('ghoul')){s.atk*=1.25;s.def*=.75;}
  if(u('nen')) s.atk*=1.25;
  if(run.cu.length){const m=1+.04*a.c*Math.min(run.cu.length,3);s.atk*=m;s.mag*=m;}
  if(run.getsu>0) s.spd*=2;
  if(run.ofa>0) all(2);
  const f=run.f;
  if(f){ if(f.ultra) s.dod*=1.6; if(f.bankai) s.atk*=1.6; if(f.titan) all(1.5); if(f.hatsu) s.atk*=1.4; }
  return s;
}

/* ===== BOSS CALIBRÉ : 50 % de victoire de base, quelle que soit la carte ===== */
function bst(c){const g=c?stats(c):null,s={atk:1,mag:1,spd:1,def:1,mdef:1,dod:1};if(g){for(const k in g)s[k]=.6+g[k]*.0125;s[role(c).k]*=1.1;}return s;}
function calib(b){
  const s=bst(run.card), A=Math.max(s.atk,s.mag), N=260;
  const win=F=>{let w=0;const H=b.hp*Math.pow(F,.6),G=Math.pow(F,.4);
    for(let n=0;n<N;n++){let e=H,h=5,acc=0;
      for(let t=0;t<40&&e>0&&h>0;t++){
        acc+=s.spd;let k=acc|0;acc-=k;while(k-->0)if(Math.random()>=.15)e-=A;
        if(e<=0)break;
        if(Math.random()>=.12*s.dod)h-=(Math.random()<b.pp?1/s.def:1.5/s.mdef)*G;
      }
      if(e<=0)w++;}
    return w/N;};
  let lo=.25,hi=8;
  for(let i=0;i<8;i++){const m=Math.sqrt(lo*hi);win(m)>.5?lo=m:hi=m;}
  const F=Math.sqrt(lo*hi);
  return {hp:Math.max(2,Math.min(16,Math.round(b.hp*Math.pow(F,.6)*2)/2)),g:Math.pow(F,.4)};
}

/* ===== LOBBY & NAVIGATION VERROUILLÉE EN AVENTURE ===== */
function setAdventureMode(active){
  $('hub').hidden=!!active;
  $('adv-page').hidden=!active;
  if(active){
    document.querySelectorAll('.panel').forEach(p=>p.hidden=true);
    const cp=$('cp'); if(cp) cp.hidden=true;
    const ip=$('ip'); if(ip) ip.hidden=true;
    $('adv-page').scrollTop=0;
  }
  document.body.style.overflow=active?'hidden':'';
}

function renderLobby(){
  const L=$('lobby'); if(!L) return;
  const c=byId[state.sel], none=!Object.keys(state.owned).length;
  const v=c?stats(c):null, a=c?aff(c):null;
  L.innerHTML=`
    <div class="lobby-card-slot" id="lobby-card"></div>
    <div class="lobby-info">
      <span class="lobby-kicker">⚔️ Mode Aventure · ${NB_EP} Épreuves + Boss</span>
      <div class="lobby-title">${none?'Prêt pour ton premier destin ?':c?`${c.name} <span style="color:var(--muted);font-size:0.85em">· ${c.anime}</span>`:'Choisis un champion'}</div>
      <div class="lobby-desc">${c?`${c.desc}<br><span style="color:#cbd5e1;font-size:0.82rem;display:inline-block;margin-top:6px">⚔️ ${v.atk} · ✨ ${v.mag} · 🛡️ ${v.def} · 💨 ${v.dod} · Bénédictions ${'★'.repeat(a.b)} · Malédictions ${'★'.repeat(a.c)}</span>`:'Ouvre ta collection pour équiper une carte avant de partir en expédition.'}</div>
      ${state.malus?'<div class="lobby-desc" style="color:#fca5a5;font-size:.82rem;margin-top:6px">Après ton abandon, tes taux de drop sont divisés par deux pour cette aventure.</div>':''}
      <div class="lobby-actions">
        <button class="btn-go" id="go" type="button" ${!none&&!c?'disabled':''}>${none?'⚡ Première aventure':'⚡ Lancer l’aventure'}</button>
        <button class="btn-sec" id="pick-card" type="button">🃏 Changer de carte</button>
      </div>
    </div>`;
  const slot=$('lobby-card');
  if(c) slot.appendChild(card(c,state.owned[c.id]?state.owned[c.id].n:1));
  else slot.innerHTML='<div style="aspect-ratio:3/4.4;border-radius:16px;border:2px dashed var(--line-strong);display:grid;place-items:center;color:var(--dim);font-weight:800">Aucune carte</div>';
  $('go').onclick=start;
  $('pick-card').onclick=()=>$('coltab').click();
}

function updateAdvChrome(){
  if(!run) return;
  $('adv-arc').textContent=`📖 ${run.st.t} · ${run.f?'BOSS FINAL':`Épreuve ${Math.min(run.i+1,NB_EP)}/${NB_EP}`}`;
  let qb=$('adv-quit');
  if(!qb){
    qb=document.createElement('button'); qb.id='adv-quit'; qb.type='button'; qb.className='adv-quit';
    qb.textContent='Quitter'; qb.setAttribute('aria-label','Quitter l’aventure'); qb.onclick=askQuit;
    $('adv-arc').parentNode.appendChild(qb);
  }
  let dots='';
  for(let k=0;k<NB_EP;k++){
    const cls=k<run.i?'done':(!run.f&&k===run.i)?'cur':'';
    dots+=`<span class="adv-dot ${cls}"></span>`;
  }
  dots+=`<span class="adv-dot boss ${run.f?'cur':''}"></span>`;
  $('adv-prog').innerHTML=dots;

  const pct=Math.max(0,Math.min(100,run.hp/run.mhp*100));
  const bls=run.bl.length?run.bl.map(k=>`<span class="adv-bdg b">✨ ${B[k][0]}</span>`).join(''):'<span class="adv-bdg n">Aucune bénédiction</span>';
  const cus=run.cu.length?run.cu.map(k=>`<span class="adv-bdg c">☠️ ${C[k][0]}</span>`).join(''):'';
  $('adv-hud').innerHTML=`
    <div class="adv-hp-row">
      <span>❤ ${fmt(Math.max(0,run.hp))} / ${run.mhp} PV</span>
      <div class="adv-hp-bar"><i class="${pct<=35?'low':''}" style="width:${pct}%"></i></div>
      <span style="color:var(--muted);font-size:0.8rem">${run.card?run.card.name:'Aventurier'}</span>
    </div>
    <div class="adv-badges">${bls}${cus}</div>`;
}

const tx=t=>Array.isArray(t)?(run.ok?t[0]:t[1])+' '+t[2]:t;
function mkScenes(st){if(st.s.length>=NB_EP)return st.s;const g=GEN.slice().sort(()=>Math.random()-.5).slice(0,NB_EP-3);return [st.s[0],g[0],g[1],st.s[1],g[2],g[3],g[4],st.s[2]];}

function start(){
  const c=byId[state.sel];
  const st0=STORIES[Math.random()*STORIES.length|0];
  run={st:st0,sc:mkScenes(st0),i:0,hp:5,mhp:5,card:Object.keys(state.owned).length?c:null,bl:[],cu:[],gb:[],gc:[],mod:{},inv:false,pr:0,t:0,nb:0,fb:state.sh.bg>0};
  run.malus=!!state.malus; state.malus=false;
  if(run.fb) state.sh.bg--;
  if(state.sh.vie>0){state.sh.vie--;run.mhp++;run.hp++;}
  save();
  setAdventureMode(true);
  scene();
}

/* ===== ABANDON D'AVENTURE =====
   Quitter en pleine expédition termine l'aventure comme une défaite, et divise par deux
   les taux de drop de la prochaine aventure (malus appliqué une seule fois). */
function askQuit(){
  if(!run) return;
  $('quest').innerHTML=`<div class="quit-box">
    <div class="quit-t">Quitter l’aventure ?</div>
    <p>Partir en pleine expédition divise par deux tes taux de drop pour ta prochaine aventure.</p>
    <p>Tu peux encore continuer : une victoire rapporte bien plus qu’un abandon.</p>
    <div class="quit-actions">
      <button class="btn-go" id="q-stay" type="button">Continuer l’aventure</button>
      <button class="btn-sec" id="q-go" type="button">Quitter quand même</button>
    </div></div>`;
  $('q-stay').onclick=()=>{ if(run.f) draw(); else scene(); };
  $('q-go').onclick=()=>{ run.quit=true; state.malus=true; save(); end(false,'Tu as quitté l’aventure avant la fin.'); };
}

function scene(){
  updateAdvChrome();
  const s=run.sc[run.i], q=$('quest');
  q.innerHTML=`<div class="adv-story">${tx(s[0])}</div><div class="choices"></div>`;
  const box=q.querySelector('.choices');
  s.slice(1).forEach(ch=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=ch[0];
    b.onclick=()=>resolve(ch);
    box.appendChild(b);
  });
}

function resolve(ch){
  const prevHp=run.hp;
  const ok=Math.random()<ch[1], fxType=ok?ch[4]:ch[5];
  run.ok=ok;
  if(fxType==='s') run.mod.s=1;
  if(fxType==='a') run.mod.a=1;
  if(fxType==='h'){
    run.hp-=0.5;
    if(run.cu.includes('mark')) run.hp=0;
  }
  const m=roll();
  run.i++; run.t++;
  if(run.hp<prevHp){fx('hu');shk();}
  updateAdvChrome();

  const hasBl=m.some(x=>x.includes('✨'));
  const hasCu=m.some(x=>x.includes('☠️'));
  const tag=fxType==='s'?' <span style="color:#38bdf8;font-weight:800">(Avantage de surprise)</span>':fxType==='a'?' <span style="color:#fbbf24;font-weight:800">(Faille repérée)</span>':fxType==='h'?' <span style="color:#f87171;font-weight:800">(−0,5 PV)</span>':'';
  $('quest').innerHTML=`
    <div class="adv-story">${ok?ch[2]:ch[3]}${tag}</div>
    ${m.length?`<div class="res-card ${hasBl?'bl':hasCu?'cu':''}">${m.join('<br>')}</div>`:''}
    <button class="btn-go" id="nx" type="button" style="width:100%">Continuer ▸</button>`;
  $('nx').onclick=next;
}

function next(){
  if(run.hp<=0) return end(false,'Tu t’effondres avant d’avoir pu affronter '+run.st.b.n+'.');
  if(run.cu.length&&Math.random()<DEATH_CHANCE*run.cu.length) return end(false,'Une terrible malédiction a mis fin à tes jours.',1);
  run.i>=NB_EP?fight():scene();
}

const nx=()=>Math.random()<run.st.b.pp?'p':'m';
function fight(){
  const b=run.st.b;
  const cb=calib(b);run.f={ehp:cb.hp,mhp:cb.hp,eg:cb.g,next:nx(),turn:0,acc:0,mult:run.mod.a?2:1,first:true,fm:false,sel:[],log:[b.i+(run.mod.s?' Ton approche l’a affaibli.':'')]};
  if(run.mod.s) run.f.ehp-=1;
  updateAdvChrome();
  draw();
}

const BFX={
  anti:['🛡️','#38bdf8','me'],haki:['👑','#fbbf24','foe'],rasen:['🌀','#22d3ee','foe'],getsu:['🌙','#60a5fa','me'],
  geass:['👁️','#ef4444','foe'],dn:['📓','#a1a1aa','foe'],ext:['💥','#fb923c','foe'],mana:['✨','#67e8f9','foe'],
  ofa:['💪','#4ade80','me'],six:['👁️','#c084fc','foe'],ange:['😇','#fef3c7','me'],kame:['🔥','#38bdf8','foe'],
  tsuku:['🌑','#a855f7','foe'],gear5:['☁️','#fde68a','foe'],sharingan:['👁️','#ef4444','foe'],soleil:['☀️','#fbbf24','foe'],
  world:['⏱️','#facc15','foe'],ultra:['⚡','#e5e7eb','me'],nakama:['🤝','#fca5a5','me'],philo:['💎','#f43f5e','me'],
  titan:['🗿','#b45309','me'],bankai:['⚔️','#94a3b8','me'],genki:['🌍','#7dd3fc','foe'],rct:['💚','#4ade80','me'],hatsu:['🔶','#fb923c','me']
};

function draw(final){
  updateAdvChrome();
  const f=run.f, pr=run.pr>0, b=run.st.b, c=run.card;
  const pc=Math.max(0,f.ehp)/f.mhp*100, mc=Math.max(0,run.hp)/run.mhp*100, s=st();
  const pe=f.pe??pc, pm=f.pm??mc; f.pe=pc; f.pm=mc;
  const ch=[], me=[];
  if(f.para>0) ch.push(['⚡ Paralysé','g']);
  if(f.anti) ch.push(['🛡️ Anti-magie','g']);
  if(f.mana) ch.push(['✨ Magie ÷2','g']);
  if(f.miss) ch.push(['💥 Coup raté','g']);
  if(f.edodm) ch.push(['👑 Esquive ÷2','g']);
  if(run.getsu>0) me.push(['🌙 Vitesse ×2','g']);
  if(run.ofa>0) me.push(['💪 Stats ×2','g']);
  if(run.angOn) me.push(['😇 Ange','g']);
  if(run.inv6) me.push(['👁️ Invincible','g']);
  if(pr) me.push(['⛓️ Bénédictions bloquées','r']);
  run.cu.forEach(k=>me.push([C[k][0],'r']));

  const chips=a=>a.map(x=>`<span class="chip ${x[1]}">${x[0]}</span>`).join('');
  const av=c&&IMG[c.id]?`<img data-c="${c.id}" src="${IMG[c.id]}" alt="">`:'🥷';
  const lc=l=>/^Il t’attaque/.test(l)?'foe':/^(Touché|Ton sort|Attaque surprise|Tu utilises|🌀|👑|🛡️|🌙|💥|✨|💪|😇|🔥|🌑|👁️|⚡|🤝|💎|☀️|⏱️|🗿|⚔️|☁️)/.test(l)?'me':'';
  const fxSide=side=>(f.fxb||[]).filter(id=>BFX[id]&&BFX[id][2]===side).map((id,j)=>`<div class="aura" style="--ac:${BFX[id][1]};--dl:${j*.15}s">${BFX[id][0]}</div>`).join('')+(side==='me'&&f.curse?'<div class="aura" style="--ac:#a855f7;--dl:.75s">☠️</div>':'');
  const hitfx=(on,sp,dl)=>on?(sp?`<i class="burst" style="--dl:${dl}s"></i>`:`<i class="slash" style="--dl:${dl}s"></i>`):'';
  const dn=(v,sp,dl)=>v>0?`<span class="dmgn ${sp?'sp':''}" style="--dl:${dl}s">−${fmt(v)}</span>`:'';

  $('quest').innerHTML=`
    <div class="duel ${f.curse?'cf':''}">
      <div class="fighter foe ${f.dmgE>0?'hurt':''}" style="--dl:.15s">
        <div class="av ${f.eAtk?'strike':''}" ${f.eAtk?'style="animation-delay:.55s"':''}>${b.em}${hitfx(f.dmgE>0,f.spl,.1)}</div>
        ${dn(f.dmgE,f.spl,.15)}${f.missE?'<span class="dmgn mi" style="--dl:.15s">Raté</span>':''}${fxSide('foe')}
        <div class="fi">
          <div class="fn">${b.N}</div>
          <div class="hp"><i class="${f.ehp>0&&f.ehp<=f.mhp*.34?'low':''}" data-w="${pc}" style="width:${pe}%;transition:width .5s .15s"></i></div>
          <div class="hn">❤ ${fmt(Math.max(0,f.ehp))} / ${f.mhp}</div>
          <div class="chips">${chips(ch)}</div>
        </div>
      </div>
      <div class="vs">VS</div>
      <div class="fighter me ${f.dmgP>0?'hurt':''}" style="--dl:.7s">
        <div class="av ${f.pAtk?'strike':''}">${av}${hitfx(f.dmgP>0,f.emag,.65)}</div>
        ${dn(f.dmgP,f.emag,.7)}${f.dodge?'<span class="dmgn mi" style="--dl:.7s">Esquive !</span>':''}${fxSide('me')}
        <div class="fi">
          <div class="fn">${c?c.name:'Toi'}</div>
          <div class="hp pl"><i data-w="${mc}" style="width:${pm}%;transition:width .5s .7s"></i></div>
          <div class="hn">❤ ${fmt(Math.max(0,run.hp))} / ${run.mhp}</div>
          <div class="pst">⚔️ ${fmt(s.atk)} · ✨ ${fmt(s.mag)} · 🛡️ ${fmt(s.def)} · 💨 ${fmt(s.dod)}</div>
          <div class="chips">${chips(me)}</div>
        </div>
      </div>
    </div>
    <div class="turn">⚔️ TOUR ${f.turn+1}</div>
    <div class="log2">${f.log.slice(-6).map(l=>`<p class="${lc(l)}">${l}</p>`).join('')}</div>
    <div class="fight-btns"></div>
    ${run.bl.length||run.cu.includes('fus')?'<div class="bl-h">Bénédictions disponibles</div>':''}
    <div class="bl-btns"></div>`;

  const lg=document.querySelector('.log2'); if(lg) lg.scrollTop=lg.scrollHeight;
  const A=document.querySelector('.fight-btns'), Z=document.querySelector('.bl-btns');
  const add=(t,fn,d,k)=>{const e=document.createElement('button');e.type='button';e.className=k||'act';e.textContent=t;e.disabled=!!d;e.onclick=fn;A.appendChild(e);};
  if(f.first) add('⚔️ Attaque surprise',()=>act('back'),0,'act main');
  else{add('⚔️ Attaquer',()=>act('atk'),0,'act main');add('✨ Lancer un sort',()=>act('spell'));}

  run.bl.forEach((id,i)=>{
    const e=document.createElement('button'); e.type='button';
    e.className='bless'+(f.sel.includes(i)?' on':'');
    e.innerHTML=`<b>${f.sel.includes(i)?'✔ ':''}${B[id][0]}</b><small>${B[id][2]}</small>`;
    e.disabled=pr;
    e.onclick=()=>{
      if(!f.fm) return act('bless',[i]);
      f.sel=f.sel.includes(i)?f.sel.filter(x=>x!==i):f.sel.concat(i);
      if(f.sel.length===2){const a=f.sel;f.fm=false;f.sel=[];act('bless',a,true);}
      else draw();
    };
    Z.appendChild(e);
  });

  if(run.cu.includes('fus')&&!run.fus&&run.bl.length>1&&!pr){
    const e=document.createElement('button'); e.type='button'; e.className='bless';
    e.textContent=f.fm?'Annuler la fusion':'🔮 Fusionner 2 bénédictions';
    e.onclick=()=>{f.fm=!f.fm;f.sel=[];draw();};
    Z.appendChild(e);
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.hp i[data-w]').forEach(i=>i.style.width=i.dataset.w+'%')));
  const busy=f.pAtk||f.eAtk||(f.fxb&&f.fxb.length)||f.curse;
  if(busy||final){
    document.querySelectorAll('.fight-btns,.bl-btns').forEach(e=>e.classList.add('lk2'));
    if(!final) setTimeout(()=>document.querySelectorAll('.lk2').forEach(e=>e.classList.remove('lk2')),950);
  }
}

function use(id,L){
  const f=run.f, hit=d=>{f.ehp-=d;f.dmgE+=d;f.hit='e';};
  const a=run.card?aff(run.card).b:0;
  if(a>0){run.bst=4;L.push('🌟 Affinité '+'★'.repeat(a)+' : stats +'+a*6+' % pendant 3 tours.');}
  if(id==='anti'){f.anti=true;L.push('🛡️ L’épée annule toute sa magie pour ce combat.');}
  if(id==='haki'){f.para=2;f.edodm=.5;L.push('👑 Haki des Rois : il est paralysé 2 tours et son esquive est divisée par 2 !');}
  if(id==='rasen'){hit(1.5);L.push('🌀 Rasengan ! −1,5');}
  if(id==='getsu'){run.getsu=4;L.push('🌙 Getsuga Tenshō : vitesse d’attaque ×2 pendant 3 tours.');}
  if(id==='geass'||id==='dn'){f.ehp=0;}
  if(id==='ext'){f.miss=true;hit(1);L.push('💥 Son prochain coup rate et il perd 1 vie.');}
  if(id==='mana'){f.mana=true;L.push('✨ Sa magie est divisée par 2.');give('b',L);}
  if(id==='ofa'){run.ofa=4;L.push('💪 One For All : toutes tes stats ×2 pendant 3 tours.');}
  if(id==='ange'){run.angOn=true;run.ang=0;L.push('😇 Un ange veille sur toi : +1 vie tous les 3 tours.');}
  if(id==='six'){run.inv6=true;f.ehp=0;}
  if(id==='kame'){hit(2);L.push('🔥 Kamehameha ! −2');}
  if(id==='tsuku'){f.para=2;L.push('🌑 Tsukuyomi : il est piégé 2 tours.');}
  if(id==='sharingan'){f.miss=true;L.push('👁️ Sharingan : tu lis son prochain coup, il va rater.');}
  if(id==='ultra'){f.ultra=1;L.push('⚡ Ultra Instinct : ton corps esquive tout seul.');}
  if(id==='nakama'){run.hp=Math.min(run.mhp,run.hp+2);L.push('🤝 Les nakama sont là : +2 vies.');}
  if(id==='philo'){run.mhp++;run.hp=Math.min(run.mhp,run.hp+2);L.push('💎 Pierre Philosophale : +1 vie max et +2 vies.');}
  if(id==='soleil'){hit(3);L.push('☀️ Respiration du Soleil ! −3');}
  if(id==='world'){f.para=3;L.push('⏱️ ZA WARUDO ! Le temps s’arrête.');}
  if(id==='titan'){f.titan=1;L.push('🗿 Transformation en Titan : stats ×1,5.');}
  if(id==='bankai'){f.bankai=1;L.push('⚔️ Bankai ! Attaque ×1,6.');}
  if(id==='genki'){hit(2.5);L.push('🌍 Genki Dama ! −2,5');}
  if(id==='rct'){run.hp=Math.min(run.mhp,run.hp+3);L.push('💚 Technique Inversée : +3 vies.');}
  if(id==='hatsu'){f.hatsu=1;L.push('🔶 Hatsu : ton Nen se déchaîne, attaque ×1,4.');}
  if(id==='gear5'){run.hp=Math.min(run.mhp,run.hp+2);hit(1.5);L.push('☁️ Gear 5 ! +2 vies, −1,5');}
}

function act(a,arg,fused){
  const f=run.f, L=[], prevHp=run.hp;
  const fin=(w,m)=>{f.log=f.log.concat(L);draw(1);setTimeout(()=>end(w,m),1150);};
  f.first=false; f.hit=null; f.dmgE=0; f.dmgP=0; f.fxb=[]; f.curse=false; f.dodge=false; f.pAtk=0; f.eAtk=0; f.spl=false; f.emag=false; f.missE=false;
  let s=st();
  if(run.cu.includes('chaos')&&a!=='bless'){
    a=['atk','spell'][Math.random()*2|0];
    L.push('Chaos Originel choisit ton action !');
  }
  f.turn++; run.dst=0;
  const angBefore=!!run.angOn;
  let usedBlessThisTurn=false;

  if(a==='bless'){
    usedBlessThisTurn=true;
    const ids=arg.slice().sort((x,y)=>y-x).map(i=>run.bl.splice(i,1)[0]);
    if(fused) run.fus=true;
    ids.forEach(id=>{L.push(`Tu utilises ${B[id][0]} !`);use(id,L);f.fxb.push(id);});
    s=st();
  } else {
    f.acc+=s.spd;
    let n=Math.floor(f.acc); f.acc-=n;
    if(run.cu.includes('seal')&&f.turn%2===0){n=0;L.push('Âme Scellée : tu ne peux pas attaquer.');}
    if(n>0){f.pAtk=1;f.spl=a==='spell';}
    for(let i=0;i<n;i++){
      const bk=a==='back'&&i===0, hit=Math.random()>=(bk?.3:.15)*(f.edodm||1), d=(bk?2:1)*(a==='spell'?s.mag:s.atk)*f.mult;
      if(hit){f.ehp-=d;f.dmgE+=d;f.hit='e';f.mult=1;L.push(`${bk?'Attaque surprise réussie !':a==='spell'?'Ton sort frappe !':'Touché !'} −${fmt(d)}`);}
      else{f.missE=true;L.push(bk?'Il t’a entendu approcher !':'Ton attaque est esquivée.');}
    }
  }

  if(f.ehp>0){
    const k=f.next; f.next=nx();
    if(f.para>0){f.para--;L.push(run.st.b.N+' est paralysé.');}
    else if(f.miss){f.miss=false;L.push('Son attaque rate complètement.');}
    else if(k==='m'&&f.anti) L.push('Il tente un sort, mais l’épée anti-magie l’annule.');
    else{
      const d=(k==='m'?1.5*(f.mana?.5:1)/s.mdef:1/s.def)*(f.eg||1);
      if(run.inv6||Math.random()<.12*s.dod){L.push('Tu évites son attaque.');f.dodge=true;f.eAtk=1;f.emag=k==='m';}
      else{
        run.hp-=d; f.hit='p'; f.dmgP=d; f.eAtk=1; f.emag=k==='m';
        if(run.cu.includes('mark')) run.hp=0;
        L.push(`Il t’attaque (${k==='m'?'magie':'physique'}) : −${fmt(d)}`);
        // Jamais de malédiction dans le même tour qu'une bénédiction
        if(k==='p'&&!usedBlessThisTurn&&!run.dst) fightCurse(L);
      }
    }
  }

  f.curse=L.some(l=>l.startsWith('☠️'));
  ['getsu','ofa','pr','bst'].forEach(k=>{if(run[k]>0)run[k]--;});
  if(f.ehp<=0) return fin(true);
  if(run.hp<=0){
    if(run.cu.includes('rbd')&&!run.rbd){
      run.rbd=true; run.hp=run.mhp;
      Object.assign(f,{ehp:f.mhp,turn:0,first:true,mult:1,para:0,miss:false,acc:0});
      L.push('⏪ Return By Death : tu reviens au début du combat !');
    } else return fin(false,run.st.b.N+' t’a vaincu.');
  }
  if(angBefore&&run.angOn){
    run.ang++;
    if(run.ang>=3){run.ang=0;if(run.hp<run.mhp){run.hp=Math.min(run.mhp,run.hp+1);L.push('😇 Ange protecteur : +1 vie !');}}
  }
  if(run.hp<prevHp) shk();
  f.log=f.log.concat(L);
  draw();
}

/* ===== RETURN BY DEATH : son et animation =====
   Joué au moment où la mort est annulée. Le son est rbd.mp3 (à placer à la racine, à côté de index.html).
   Si le fichier manque, l'animation se joue quand même. */
let rbdAudio=null;
function rbdFx(){
  try{
    if(!rbdAudio){rbdAudio=new Audio('rbd.mp3');rbdAudio.preload='auto';rbdAudio.volume=.8;}
    rbdAudio.currentTime=0;
    const pr=rbdAudio.play(); if(pr&&pr.catch) pr.catch(()=>{});
  }catch(e){}
  const o=document.createElement('div'); o.className='rbd-fx';
  o.innerHTML='<i class="rbd-ring r1"></i><i class="rbd-ring r2"></i><i class="rbd-ring r3"></i><i class="rbd-flash"></i><div class="rbd-txt">Return by Death</div>';
  o.onclick=()=>o.remove();
  document.body.appendChild(o);
  setTimeout(()=>o.classList.add('out'),2000);
  setTimeout(()=>o.remove(),2400);
}

function end(w,msg,dead){
  if(!w&&run&&!run.f&&!run.quit&&run.cu.includes('rbd')&&!run.rbd){
    run.rbd=true; run.hp=run.mhp; run.i=Math.max(0,run.i-1); rbdFx();
    updateAdvChrome();
    $('quest').innerHTML=`<div class="adv-story">⏪ <b>Return By Death</b> : la mort te frappe, mais le temps se rembobine. Tu reprends l’épreuve avec toute ta vie !</div><button class="btn-go" id="nx" type="button" style="width:100%">Continuer ▸</button>`;
    $('nx').onclick=scene;
    return;
  }

  const none=!Object.keys(state.owned).length;
  state.adv++;
  let c=null, dup=0;
  if(w||none){
    const ra=pickRarity(w), l=POOL.filter(x=>x.rarity===ra);
    c=l[Math.random()*l.length|0];
    state.rc[c.rarity]=(state.rc[c.rarity]||0)+1;
    if(state.owned[c.id]){dup=DUP[c.rarity];state.cr+=dup;}
    else state.owned[c.id]={n:1};
    if(!state.sel) state.sel=c.id;
    reveal(c,dup);
  }
  const cr=payout(w);
  state.cr+=cr.total;
  save();

  $('adv-arc').textContent=w?'🏆 VICTOIRE !':'💀 DÉFAITE';
  $('quest').innerHTML=`
    <div class="adv-story">${w?'Victoire éclatante ! '+run.st.b.N+' s’effondre.':msg}</div>
    <div class="res-card ${w?'bl':''}">
      ${c?(dup?`Doublon : <b>${c.name}</b> · +${fm(dup)} crédits`:`Nouvelle carte ${RNAMES[c.rarity].toLowerCase()} : <b>${c.name}</b> (${c.anime})`):'Aucune carte obtenue cette fois.'}
      <br>Crédits gagnés : <b>+${fm(cr.total)}</b> <span style="color:var(--muted);font-size:0.82rem">(${cr.txt})</span>
    </div>
    ${dead?'<div class="dead">TU ES MORT</div>':''}
    <button class="btn-go" id="again" type="button" style="width:100%;margin-top:16px">🏠 Retourner au QG</button>`;

  run=null;
  ui();
  $('again').onclick=()=>setAdventureMode(false);
}

/* ===== INTERFACE QG, BOUTIQUE, SUCCÈS & COLLECTION ===== */
const SHOP = [
  { id: 'bg', name: 'Bénédiction Garantie', price: 500, stack: true, desc: 'Assure l’obtention d’une bénédiction dès la première épreuve de ta prochaine expédition.' },
  { id: 'vie', name: 'Haricot Senzu', price: 800, stack: true, desc: 'Confère +1 point de vie maximum pour ta prochaine aventure.' },
  { id: 'luck', name: 'Lueur d’Espoir', price: 1000, stack: false, desc: 'Double tes chances d’obtenir une carte Rare ou supérieure. L’effet reste actif jusqu’à ta prochaine victoire.' },
  { id: 'cred', name: 'Contrat de Chasseur', price: 1500, stack: true, desc: 'Augmente de 50 % les crédits remportés lors de ta prochaine victoire.' },
  { id: 'rare', name: 'Pari Gagnant', price: 3000, stack: true, desc: 'Garantit que ta prochaine carte obtenue sera au minimum de rareté Rare.' },
  { id: 'nemesis', name: 'Sceau de l’Antagoniste', price: 10000, stack: true, desc: 'Garantit que ta prochaine carte obtenue sera au minimum de rareté Prime.' }
];

function renderShop(){
  const el=$('shop'); if(!el) return; el.innerHTML='';
  SHOP.forEach(it=>{
    const n=state.sh[it.id]||0, full=!it.stack&&n>0, d=document.createElement('div'); d.className='item';
    d.innerHTML=`<div class="top-row"><span class="name">${it.name}</span><span class="fx power">${fm(it.price)} 💰</span></div><div class="desc">${it.desc}</div><div class="profile">${it.stack?'En stock : '+n:(n?'Actif ✓':'Inactif')}</div>`;
    const b=document.createElement('button'); b.type='button'; b.className='btn-go';
    b.textContent=full?'Déjà actif':'Acheter'; b.disabled=full||!!run||state.cr<it.price;
    b.onclick=()=>{if(run||state.cr<it.price||(!it.stack&&state.sh[it.id]))return;state.cr-=it.price;state.sh[it.id]=(state.sh[it.id]||0)+1;save();ui();toast('🛒 '+it.name+' acheté !');};
    d.appendChild(b); el.appendChild(d);
  });
}

function payout(w){
  const r=run, base=w?100:r.f?50:10, lives=w?Math.max(0,Math.floor(r.hp))*20:0, bl=r.nb*10;
  let total=base+lives+bl;
  const parts=[`base ${base}`];
  if(lives) parts.push(`vies ${lives}`);
  if(bl) parts.push(`bénédictions ${bl}`);
  if(w&&r.cu.length>3){total*=2;parts.push('×2 (+3 malédictions)');}
  if(r.cu.includes('nen')){total=Math.round(total*.6);parts.push('−40 % Serment');}
  if(w&&state.sh.cred>0){state.sh.cred--;total=Math.round(total*1.5);parts.push('×1,5 Contrat');}
  return {total,txt:parts.join(' · ')};
}

function pickRarity(w){
  const sh=state.sh; let ra='common';
  if(w){const k=(sh.luck?2:1)*(run&&run.malus?.5:1); sh.luck=0; ra=rollRarity(k);}   /* table DROP (engine_1.js) ; malus d'abandon = ÷2 */
  if(sh.nemesis>0){sh.nemesis--;ra=rAtLeast(ra,'prime');}      /* Sceau de l'Antagoniste : Prime minimum */
  else if(sh.rare>0){sh.rare--;ra=rAtLeast(ra,'rare');}        /* Pari Gagnant : Rare minimum */
  return rAvail(ra);
}

const nb=()=>Object.keys(state.owned).length;
const cnt=r=>Math.max((state.rc||{})[r]||0,Object.keys(state.owned).reduce((a,i)=>a+(byId[i]&&byId[i].rarity===r?state.owned[i].n:0),0));
const TR=[
  {id:'t1',m:'Bronze',c:'bz',n:'Obtenir 10 cartes de rareté : commune',ok:()=>cnt('common')>=10},
  {id:'t2',m:'Bronze',c:'bz',n:'Obtenir une rareté égale ou supérieure à Prime',ok:()=>['nemesis','prime','vega','supernova'].some(r=>cnt(r)>0)},
  {id:'t3',m:'Argent',c:'ag',n:'Obtenir 10 cartes de rareté : rare',ok:()=>cnt('rare')>=10},
  {id:'t4',m:'Argent',c:'ag',n:'Avoir obtenu 10 bénédictions',ok:()=>(state.bn||0)>=10},
  {id:'t5',m:'Secret',c:'ag',n:'Obtenir 5 cartes de rareté : Prime',secret:true,ok:()=>cnt('prime')>=5},
  {id:'t6',m:'Bronze',c:'bz',n:'Faire un tirage quotidien',ok:()=>!!state.dd},
  {id:'t7',m:'Argent',c:'ag',n:'Tenir une série de 7 jours de tirage quotidien',ok:()=>(state.dm||0)>=7},
  {id:'t8',m:'Bronze',c:'bz',n:'Lancer 10 aventures',ok:()=>state.adv>=10},
  {id:'t9',m:'Argent',c:'ag',n:'Lancer 50 aventures',ok:()=>state.adv>=50},
  {id:'t10',m:'Or',c:'au',n:'Lancer 100 aventures',ok:()=>state.adv>=100},
  {id:'t11',m:'Bronze',c:'bz',n:'Posséder 25 cartes différentes',ok:()=>nb()>=25},
  {id:'t12',m:'Argent',c:'ag',n:'Posséder 60 cartes différentes',ok:()=>nb()>=60},
  {id:'t13',m:'Or',c:'au',n:'Obtenir 5 cartes de rareté : Némésis',ok:()=>cnt('nemesis')>=5},
  {id:'t14',m:'Argent',c:'ag',n:'Obtenir 3 cartes de rareté : Vega',ok:()=>cnt('vega')>=3},
  {id:'t15',m:'Or',c:'au',n:'Obtenir une carte Supernova',ok:()=>cnt('supernova')>=1},
  {id:'t16',m:'Argent',c:'ag',n:'Avoir obtenu 50 bénédictions',ok:()=>(state.bn||0)>=50},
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
  $('s-adv').textContent=`⚔️ ${state.adv}`;
  $('s-cr').textContent=`💰 ${fm(state.cr)}`;
  $('s-ds').textContent=`🔥 Série ${state.ds||0}`;
  const cs=$('col-sub');
  if(cs) cs.textContent=`${ids.length} cartes débloquées sur ${POOL.length} · Clique pour parcourir par rareté`;
  renderShop();
  checkTr();
  if(!run) renderLobby();
}

const BA=[
{horns:1,k:'#9f1239',c:'#1c1917',a:'#dc2626',e:'#fde047',fangs:1,hp:5,pp:.6},
{band:1,scar:1,h:'#111827',k:'#d6a77a',c:'#e5e5e5',a:'#f59e0b',big:1,hp:5,pp:.85},
{halo:1,lh:1,h:'#a5b4fc',k:'#e5e7eb',c:'#312e81',a:'#6366f1',e:'#facc15',fangs:1,hp:4,pp:.7},
{w:1,crown:1,hood:1,c:'#09090b',a:'#7c3aed',e:'#a78bfa',hp:6,pp:.55},
{h:'#0f172a',scar:1,k:'#d6a77a',c:'#1d4ed8',a:'#38bdf8',big:1,hp:6,pp:.9},
{horns:1,hc:'#facc15',k:'#7e22ce',c:'#450a0a',a:'#a21caf',e:'#f87171',fangs:1,hp:4,pp:.3},
{band:1,h:'#fbbf24',k:'#d6a77a',c:'#16a34a',a:'#22c55e',hp:5,pp:.85},
{t:9,horns:1,hc:'#fb923c',k:'#fb923c',c:'#9a3412',a:'#f97316',e:'#fef08a',fangs:1,hp:6,pp:.65},
{mask:1,h:'#e5e7eb',k:'#cbd5e1',c:'#0f172a',a:'#ef4444',e:'#ef4444',hp:5,pp:.75},
{hood:1,c:'#18181b',a:'#7c3aed',e:'#c084fc',hp:5,pp:.35},
{halo:1,hood:1,c:'#7f1d1d',a:'#f97316',e:'#ef4444',hp:6,pp:.4},
{net:1,big:1,h:'#111827',k:'#d6a77a',c:'#f97316',a:'#38bdf8',hp:5,pp:.9},
{halo:1,horns:1,hc:'#c084fc',k:'#7c3aed',c:'#a855f7',a:'#c026d3',e:'#fde047',big:1,fangs:1,hp:7,pp:.95}];
function bossArt(o,n){const k=o.k||'#cbd5e1',c=o.c||'#27272a',a=o.a||'#ef4444',e=o.e||'#fff',w=o.big?27:21,id='ba'+n;
let s=`<svg viewBox="0 0 100 130" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Boss"><defs><radialGradient id="${id}" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="${a}" stop-opacity=".6"/><stop offset="1" stop-color="#0a0a0d"/></radialGradient></defs><rect width="100" height="130" fill="url(#${id})"/>`;
if(o.net)s+='<path d="M0 30H100M0 60H100M0 90H100M25 0V130M50 0V130M75 0V130" stroke="#fff" opacity=".2"/>';
if(o.gear){let g='';for(let i=0;i<12;i++)g+=`<rect x="47" y="10" width="6" height="9" transform="rotate(${i*30} 50 55)"/>`;s+=`<g fill="${a}" opacity=".55"><circle cx="50" cy="55" r="36" fill="none" stroke="${a}" stroke-width="6"/>${g}</g>`;}
if(o.halo)s+=`<ellipse cx="50" cy="14" rx="28" ry="7" fill="none" stroke="${a}" stroke-width="3"/>`;
if(o.w)s+=`<path d="M50 92L-8 38L10 84L-4 112L38 104ZM50 92L108 38L90 84L104 112L62 104Z" fill="${c}"/>`;
for(let i=0;i<(o.t||0);i++)s+=`<path d="M50 122Q36 70 50 22" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(${-80+160*i/((o.t-1)||1)} 50 122)"/>`;
if(o.strings)s+='<path d="M18 0V48M50 0V28M82 0V48" stroke="#fff" opacity=".7"/>';
if(o.lh)s+=`<path d="M28 50Q12 92 22 120L40 100ZM72 50Q88 92 78 120L60 100Z" fill="${o.h}"/>`;
s+=`<path d="M${o.big?0:6} 130Q8 94 50 90Q92 94 ${o.big?100:94} 130Z" fill="${c}"/>`;
if(o.horns)s+=`<path d="M30 40Q12 28 18 4Q32 20 38 34ZM70 40Q88 28 82 4Q68 20 62 34Z" fill="${o.hc||'#e5e5e5'}"/>`;
if(o.hood)s+=`<path d="M50 12Q16 18 20 72L10 104H90L80 72Q84 18 50 12Z" fill="${c}"/>`;
s+=`<ellipse cx="50" cy="58" rx="${w}" ry="${w+4}" fill="${o.hood?'#0d0d12':k}"/>`;
if(o.mask)s+='<path d="M30 42Q50 32 70 42L68 74Q50 86 32 74Z" fill="#f4f4f5"/>';
if(o.h&&!o.lh)s+=`<path d="M26 52L20 26L36 38L40 14L50 34L62 12L64 38L80 24L74 52Q50 30 26 52Z" fill="${o.h}"/>`;
if(o.lh)s+=`<path d="M28 52Q50 22 72 52Q50 38 28 52Z" fill="${o.h}"/>`;
if(o.crown)s+='<path d="M30 32L33 10L42 24L50 6L58 24L67 10L70 32Z" fill="#facc15"/>';
if(o.hat)s+=`<path d="M26 36H74L66 8H34Z" fill="${c}"/><rect x="24" y="34" width="52" height="6" fill="${a}"/>`;
if(o.band)s+=`<rect x="29" y="40" width="42" height="6" fill="${a}"/>`;
s+=`<path d="M32 54L46 58L44 63L33 60ZM68 54L54 58L56 63L67 60Z" fill="${e}"/>`;
if(o.scar)s+='<path d="M60 42L68 68" stroke="#7f1d1d" stroke-width="2.5"/>';
s+=o.fangs?'<path d="M38 74Q50 80 62 74L58 86L54 77H46L42 86Z" fill="#fff"/>':'<path d="M40 76Q50 80 60 76" stroke="#0a0a0d" stroke-width="2.5" fill="none"/>';
return s+'</svg>';}

STORIES.push(
{t:'La tour de l’horloger',b:{n:'l’Horloger',N:'L’Horloger',hp:6,pp:.6,i:'L’Horloger, de dos, remonte la grande horloge. Le sablier de Léo brille à sa ceinture. Il ne t’a pas encore entendu.',art:{gear:1,hat:1,k:'#a8a29e',c:'#44403c',a:'#f59e0b',e:'#fbbf24'}},s:[
['Dans la ville de Tic, toutes les horloges se sont arrêtées à minuit. Une vieille femme te supplie : son petit-fils, Léo, est resté figé devant la grande tour.',['Interroger la vieille femme',.6,'Elle te confie la clé d’un vieil engrenage.','Elle se tait, terrifiée.','a','n'],['Courir vers la tour',.5,'Tu arrives avant que la brume ne se referme.','Tu trébuches dans la rue figée.','s','h'],['Observer les horloges de la place',.55,'Tu comprends : le temps s’arrête depuis la tour.','Tu ne vois rien d’utile.','a','n']],
[['Tu sais où chercher.','Tu avances presque à l’aveugle.','Au pied de la tour, Léo est figé, la main tendue vers la porte, et un gardien d’acier en bloque l’entrée.'],['Défier le gardien',.45,'Il se brise en mille rouages.','Son poing t’atteint le premier.','s','h'],['Glisser la clé dans la serrure',.6,'La porte s’ouvre sans bruit.','La clé grince, le gardien s’éveille.','a','h'],['Faire diversion avec une pierre',.55,'Il se retourne, tu passes derrière lui.','Il ne tombe pas dans le piège.','s','n']],
[['Tu es à l’intérieur de la tour.','Tu es à l’intérieur, sonné.','Dans la salle des rouages, le sol avance et recule par à-coups : chaque pas change le temps de la pièce.'],['Courir avec les rouages',.5,'Tu es porté en avant.','Tu es rejeté en arrière.','n','h'],['Attendre le bon moment',.65,'Tu traverses sans encombre.','Le plancher se dérobe un instant.','a','n'],['Sauter de dent en dent',.45,'Tu atterris de l’autre côté.','Tu te râpes sur un engrenage.','s','h']],
[['Tu montes d’un étage.','Tu montes d’un étage, à bout de souffle.','Des milliers de sabliers alignent des noms : l’horloger vole le temps des habitants. Quelque part, il y a celui de Léo.'],['Chercher le nom de Léo',.55,'Tu trouves son sablier presque vide.','Tu te perds dans les rangées.','a','n'],['Casser un sablier pour libérer son temps',.5,'Une horloge au loin se remet à sonner.','Le sable te brûle la main.','n','h'],['Suivre le tic-tac le plus faible',.6,'Il te mène droit à Léo.','Tu entends un autre pas derrière toi.','s','n']],
[['Tu continues, plus sûr de toi.','Tu continues, mal en point.','Un petit automate, Tac, surgit des rayons : il a été construit par l’horloger, mais il hésite à te barrer la route.'],['Lui parler doucement',.6,'Il avoue que le maître craint la fin de son propre temps.','Il recule, méfiant.','a','n'],['Le désarmer',.45,'Il s’éteint, puis te laisse passer.','Il te mord les doigts.','n','h'],['Lui offrir la clé d’engrenage',.5,'Il te confie un ressort du maître.','Il la jette dans le vide.','a','n']],
[['Tu as compris le plan du maître.','Tu avances sans comprendre.','Dans un couloir, le journal de l’horloger explique qu’il retarde sa propre mort grâce au ressort central de la grande horloge.'],['Lire le journal en entier',.55,'Tu sais où frapper : le ressort.','Les pages te glissent des mains.','a','n'],['Suivre Tac vers le sommet',.6,'Il t’ouvre un passage secret.','Il se perd dans les couloirs.','s','n'],['Forcer la grille du sommet',.4,'La grille cède.','Elle se referme sur ta main.','n','h']],
[['Les cloches se mettent à sonner.','Les cloches sonnent, tu es à bout.','Dans la salle de la grande horloge, les aiguilles géantes balaient la pièce comme des lames.'],['Esquiver entre les aiguilles',.5,'Tu passes sans une égratignure.','Une aiguille te frôle.','s','h'],['Bloquer une aiguille avec une barre de fer',.45,'Les rouages se coincent.','La barre vole en éclats.','a','h'],['Grimper sur une aiguille',.55,'Tu surplombes toute la salle.','Tu glisses.','s','h']],
['Tout en haut, l’Horloger, de dos, remonte la grande horloge d’une main tremblante. Dans l’autre, il serre le sablier de Léo.',['Viser le ressort central',.45,'Le ressort se fend.','Il se retourne à temps.','a','h'],['Lui parler de ceux qu’il a volés',.55,'Il hésite un instant.','Il serre le sablier.','s','n'],['Lui arracher le sablier de Léo',.5,'Tu l’arraches de ses doigts.','Il te repousse.','s','h']]]},
{t:'Le royaume sous la glace',b:{n:'la Reine de givre',N:'La Reine de givre',hp:6,pp:.35,i:'La Reine de givre, de dos devant la grande fenêtre, serre l’autre moitié du cœur de glace. Elle ne t’a pas senti.',art:{crown:1,lh:1,h:'#bae6fd',k:'#e0f2fe',c:'#0369a1',a:'#38bdf8',e:'#7dd3fc'}},s:[
['Un hiver sans fin ensevelit le village de Nordhal. Le roi est tombé malade, et une vieille garde te supplie de rejoindre le palais de glace avant la nuit.',['Prendre la route du col',.5,'Tu avances vite sur le chemin dégagé.','Le vent te gifle.','s','h'],['Emprunter le traîneau du village',.6,'Les chiens te mènent droit au but.','Le traîneau verse dans la neige.','n','h'],['Demander l’aide des villageois',.55,'Un chasseur te prête son manteau de loup.','Personne n’ose sortir.','a','n']],
[['Tu es bien équipé.','Tu es déjà frigorifié.','Une tempête te sépare du chemin. Dans la neige, une louve blanche t’observe sans bouger.'],['Avancer vers la louve',.5,'Elle te laisse passer.','Elle grogne et recule.','a','n'],['Lui offrir de la viande séchée',.6,'Elle mange dans ta main.','Elle ignore ton offrande.','a','n'],['Faire demi-tour',.35,'Tu retrouves ta trace.','Tu t’égares davantage.','n','h']],
[['La louve te guide à travers la tourmente.','Sans guide, tu t’obstines dans la tourmente.','Tu atteins un pont de glace : un chevalier gelé en barre l’accès, son épée levée.'],['Lui parler',.5,'Ses yeux bougent : il est encore vivant.','Seul le vent te répond.','a','n'],['Briser la glace de son bras',.45,'Il s’effondre en poussière.','Le choc te blesse.','s','h'],['Passer par la rive',.55,'Tu longes la rive en silence.','Tu glisses sur les pierres.','n','h']],
[['Le chevalier te murmure :','Tu devines ce qu’il voudrait dire :','« La reine a gelé nos cœurs. Prends mon blason : il te protégera dans son palais. »'],['Prendre le blason',.6,'Il te protège déjà du froid.','Il pèse comme du plomb.','a','h'],['Lui promettre de le libérer',.5,'Son regard s’illumine.','Il ne te croit pas.','a','n'],['Refuser et courir',.45,'Tu traverses avant qu’il ne bouge.','Il se brise sous ton pas.','s','h']],
[['Dans le palais, tu avances sans encombre.','Dans le palais, tu grelottes.','Une salle de miroirs te renvoie ton reflet, qui te dit que tu n’iras pas plus loin.'],['Briser le miroir principal',.45,'Les éclats se dissipent.','Les éclats te coupent.','s','h'],['Ignorer ton reflet',.6,'Il se tait.','Sa voix te trouble.','a','n'],['Lui répondre',.5,'Tu le fais taire.','Il te rend ton regard.','n','h']],
[['Tu sors des miroirs, l’esprit clair.','Tu sors des miroirs, l’esprit trouble.','Dans la salle du trône, le roi est figé : un cristal rouge bat dans sa poitrine, relié à la reine par un fil de givre.'],['Toucher le cristal',.45,'Il t’envoie une vision de la reine.','Il te brûle la main.','a','h'],['Couper le fil de givre',.5,'Le roi respire à nouveau.','Le fil se reforme.','s','n'],['Réchauffer le cristal de tes mains',.6,'Il pulse plus fort.','Rien ne se passe.','n','n']],
[['La louve t’attend au pied de l’escalier.','L’escalier gèle sous tes pas.','L’escalier de glace mène au sommet ; le gel se resserre derrière toi.'],['Monter en courant',.5,'Tu gagnes quelques marches.','Tu glisses.','s','h'],['Fondre la glace avec le cristal',.45,'Une voie s’ouvre.','Le cristal s’éteint un instant.','a','n'],['Suivre la louve',.65,'Elle te hisse sur un balcon.','Elle disparaît dans la brume.','s','n']],
['Au sommet, la Reine de givre, de dos devant la grande fenêtre, serre dans ses mains l’autre moitié du cœur de glace.',['Briser le cristal du roi',.4,'Elle chancelle.','Elle sent ta présence.','a','h'],['La supplier d’arrêter',.55,'Son souffle ralentit.','Elle te prend pour un fou.','s','n'],['Attaquer par surprise',.5,'Ta lame la touche dans le dos.','Elle esquive de justesse.','s','h']]]},
{t:'Le cirque des cauchemars',b:{n:'le Marionnettiste',N:'Le Marionnettiste',hp:5,pp:.5,i:'Le Marionnettiste, de dos, coud un dernier fil rouge à Tom. Il ne t’a pas entendu.',art:{mask:1,hat:1,strings:1,k:'#fafafa',c:'#581c87',a:'#e11d48',e:'#e11d48'}},s:[
['Un cirque est apparu en une nuit à la lisière du village de Mireille. Depuis, un enfant disparaît chaque soir. La petite Mina te supplie de retrouver son frère Tom.',['Interroger Mina',.6,'Elle t’apprend que Tom a suivi une musique.','Elle pleure sans pouvoir parler.','a','n'],['Aller droit au cirque',.5,'Tu arrives juste avant la fermeture.','Tu t’égares dans la nuit.','s','h'],['Guetter à la lisière',.55,'Tu vois l’entrée du chapiteau scintiller.','Tu ne vois rien.','a','n']],
[['Tu t’approches en sachant à quoi t’attendre.','Tu t’approches sans plan.','Un clown garde l’entrée : « Le prix du billet, c’est un souvenir. »'],['Payer avec un souvenir d’enfance',.5,'Il sourit et te laisse passer.','Il te vole plus que prévu.','n','h'],['Le défier du regard',.45,'Il baisse les yeux.','Son rire te glace.','a','h'],['Passer par l’arrière de la tente',.55,'Tu te faufiles.','Un fil te fait trébucher.','s','h']],
[['Tu entres sans être vu.','Tu entres, essoufflé.','Sous le chapiteau, des acrobates dansent au bout de fils invisibles : des enfants, les yeux vides.'],['Chercher Tom parmi eux',.5,'Tu l’aperçois en haut du trapèze.','Tu ne le reconnais pas.','a','n'],['Couper un fil',.45,'Un enfant tombe, réveillé.','Le fil te coupe la paume.','s','h'],['Observer d’où viennent les fils',.6,'Ils montent vers une roulotte au fond.','Les fils se perdent dans l’ombre.','a','n']],
[['Tu sais où aller.','Tu avances à tâtons.','Un labyrinthe de miroirs sépare la piste de la roulotte : un seul reflet montre le bon chemin.'],['Suivre le reflet de Tom',.5,'Il t’indique la sortie.','Il s’efface.','a','n'],['Casser les miroirs un à un',.4,'Un couloir s’ouvre.','Les éclats te blessent.','s','h'],['Marcher les yeux fermés',.55,'Tu t’orientes au son.','Tu tournes en rond.','n','h']],
[['Tu sors du labyrinthe.','Tu sors du labyrinthe, sonné.','Devant la roulotte, un ventriloque en habit rouge garde une poupée qui parle à sa place.'],['Écouter la poupée',.55,'Elle te souffle un mot de passe.','Elle te ment.','a','n'],['Le confronter',.45,'Il baisse la tête.','Il lance sa poupée sur toi.','s','h'],['Lui prendre la poupée',.5,'Il se fige.','Elle te mord.','s','h']],
[['Tu pénètres dans la roulotte.','Tu forces la porte de la roulotte.','À l’intérieur, des centaines de bobines de fil rouge pendent du plafond, chacune étiquetée d’un prénom d’enfant.'],['Chercher la bobine de Tom',.5,'Tu la trouves enfin.','Tu en trouves une autre.','a','n'],['Trancher tous les fils',.35,'Les enfants s’effondrent, libres.','Les fils s’enroulent autour de tes bras.','n','h'],['Remonter le fil de Tom',.55,'Il te mène sur la piste.','Il s’enroule autour de ta cheville.','s','h']],
[['Tu te retrouves sur la piste.','Tu es traîné sur la piste.','Les projecteurs s’allument : tous les enfants-marionnettes se tournent vers toi, des ciseaux à la main.'],['Appeler Tom par son nom',.5,'Il hésite.','Il avance, les ciseaux brillants.','a','h'],['Éviter leurs coups',.5,'Tu restes hors de portée.','Un ciseau te frôle.','s','h'],['Leur montrer le fil de Tom',.55,'Ils reculent.','Ils ne comprennent pas.','a','n']],
['Sur une estrade, le Marionnettiste, de dos, coud un dernier fil rouge à une petite silhouette : Tom.',['Trancher le fil de Tom',.45,'Tom se réveille.','Le Marionnettiste se retourne.','a','h'],['Attaquer par surprise',.5,'Tu le frappes dans le dos.','Il t’entend venir.','s','h'],['Distraire l’orchestre',.6,'Les musiciens se taisent.','Tu as attiré son regard.','s','n']]]}
);
STORIES.push(
{t:'La cité suspendue',b:{n:'le Garde céleste',N:'Le Garde céleste',em:'🛡️',hp:6,pp:.8,i:'Le Garde céleste, de dos, arme son arc de lumière. Il ne t’a pas entendu approcher.',art:{halo:1,h:'#e0f2fe',k:'#e5e7eb',c:'#1e3a8a',a:'#38bdf8',e:'#7dd3fc'}},s:[]},
{t:'Le festival des mille lanternes',b:{n:'le Roi corrompu',N:'Le Roi corrompu',em:'🏮',hp:5,pp:.6,i:'Le Roi corrompu, de dos, observe les lanternes tomber une à une. Il ignore ta présence.',art:{crown:1,w:1,hood:1,c:'#450a0a',a:'#f97316',e:'#fdba74'}},s:[]},
{t:'La mémoire du samouraï',b:{n:'le Spectre du sabre',N:'Le Spectre du sabre',em:'⚔️',hp:6,pp:.9,i:'Le Spectre du sabre, de dos, répète en silence le même mouvement depuis cent ans.',art:{hat:1,k:'#cbd5e1',c:'#0f172a',a:'#64748b',e:'#67e8f9',scar:1}},s:[]}
);
STORIES.forEach((s,i)=>{const o=s.b.art||BA[i];if(o){if(o.hp)s.b.hp=o.hp;if(o.pp)s.b.pp=o.pp;s.b.em=bossArt(o,i);}});


const sc=(a,b,c)=>[a,...b.map(x=>[x[0],x[1],x[2],x[3],x[4],'n'])];
STORIES.push(
{t:'L’Examen des Chasseurs',b:{n:'le Magicien sanguinaire',N:'Le Magicien sanguinaire',em:'🃏',hp:7,pp:.65,i:'Au dernier étage de la tour, un homme aux cartes sourit : il a décidé que tu serais son jouet.'},s:[]},
{t:'Le Mur Maria',b:{n:'le Titan Colossal',N:'Le Titan Colossal',em:'🗿',hp:8,pp:.6,i:'La vapeur te brûle la peau : le Titan Colossal se dresse derrière la muraille, un œil fixé sur toi.'},s:[]},
{t:'L’Académie des Héros',b:{n:'le Chef de la Ligue des Vilains',N:'Le Chef de la Ligue des Vilains',em:'🖐️',hp:7,pp:.65,i:'Une main sur le visage, il murmure que tout ce que tu aimes tombera en poussière.'},s:[]},
{t:'Le Tournoi des Arts Martiaux',b:{n:'l’Empereur du Froid',N:'L’Empereur du Froid',em:'👽',hp:8,pp:.6,i:'Il lève un doigt, un disque d’énergie violette crépite au-dessus de l’arène.'},s:[]});

STORIES.forEach((s,i)=>{const o=s.b.art||BA[i];if(o){if(o.hp)s.b.hp=o.hp;if(o.pp)s.b.pp=o.pp;s.b.em=bossArt(o,i);}});


STORIES.push(
{t:'Le phare des noyés',b:{n:'le Gardien des abysses',N:'Le Gardien des abysses',em:'🐙',hp:6,pp:.65,i:'Penché sur la lanterne noire, le Gardien des abysses, de dos, ruisselle d’eau de mer. Il ne t’a pas entendu monter.'},s:[
['Le port de Selmar disparaît dans le brouillard : trois barques ont sombré en une semaine, et la seule rescapée, la vieille Orvane, répète sans cesse un prénom : « Maëlis ».',['Écouter Orvane jusqu’au bout',.6,'Elle parle d’une lumière noire au sommet du phare.','Elle s’évanouit avant de finir.','a','n'],['Examiner les barques échouées',.55,'Du sel cristallisé couvre les cordages, comme gelé de l’intérieur.','Une vague plus forte que les autres te fauche les jambes.','a','h'],['Interroger le maître du port',.5,'Il te tend à contrecœur la clé d’une poterne oubliée.','Il te claque la porte au nez.','n','n']],
[['Tu as de quoi te repérer :','Presque rien en main, mais ton instinct te guide :','tout mène au vieux phare de la falaise, éteint depuis dix ans, qui brille cette nuit d’une lueur noire.'],['Grimper par le sentier de la falaise',.55,'Le vent couvre tes pas jusqu’au sommet.','Le sentier s’effondre sous ton talon.','s','h'],['Traverser la crique en barque',.5,'La brume t’avale, mais la barque glisse droit vers l’îlot.','Une main froide agrippe le bastingage.','n','h'],['Chercher la poterne de la vieille carte',.6,'Elle s’ouvre sur un escalier de service.','Elle est murée depuis des années.','a','n']],
['Au pied du phare, la porte est scellée d’un cachet de sel, et des empreintes mouillées filent vers l’escalier.',['Briser le sceau à coups d’épaule',.45,'Le sel éclate et la porte cède.','Le sel te brûle les mains.','s','h'],['Écouter derrière le battant',.6,'Trois pas lourds, puis un goutte-à-goutte régulier.','Le vent couvre tout.','a','n'],['Chercher une autre entrée',.55,'Un soupirail donne sur les caves, sans aucune garde.','Tu tournes en rond dans le brouillard.','n','n']],
[['Tu entres sans encombre :','Tu entres en boitant :','l’escalier en colimaçon s’enfonce dans le noir, et sur une marche gît le journal détrempé d’un gardien.'],['Lire le journal à la lueur de ta lame',.55,'Le gardien y avoue avoir marchandé la vie de sa fille Maëlis.','L’encre a coulé, il ne reste que des mots épars.','a','n'],['Ignorer le journal et monter vite',.5,'Tu gagnes plusieurs étages d’un trait.','Un noyé surgit d’une alcôve.','s','h'],['Glisser le journal dans ta veste',.65,'Tu le déchiffreras plus tard, au calme.','Il se délite entre tes doigts.','n','n']],
['Au sommet, une jeune fille translucide est suspendue dans la lanterne noire : Maëlis. Son père, spectre au dos voûté, jure qu’elle ne vit que tant que les navires sombrent.',['Promettre de la sauver sans sacrifier personne',.5,'Le spectre pleure et baisse sa garde.','Il hurle que tu mens.','a','h'],['Briser la lanterne noire tout de suite',.4,'Un craquement de verre : la lumière vacille.','Les éclats pleuvent sur toi.','s','h'],['Parler à Maëlis',.6,'Elle te souffle le point faible de la lumière noire.','Sa voix se perd dans le vent.','a','n']],
[['Le spectre du gardien s’efface, apaisé, et laisse la lanterne à Maëlis ;','Le spectre s’efface en maudissant ton nom ;','sous les falaises, la mer gronde et les noyés se lèvent pour reprendre la lumière.'],['Barricader la porte de la lanterne',.55,'Les coups sourds s’espacent.','La porte éclate en échardes.','n','h'],['Charger les noyés dans l’escalier',.45,'Tu les repousses marche après marche.','Ils te submergent un instant.','s','h'],['Allumer une torche pour les tenir en respect',.6,'Ils reculent devant le feu.','La flamme crache et s’éteint.','a','n']],
['La lanterne se fend, et la voix du Gardien des abysses monte de la mer : il réclame le médaillon que Maëlis porte au cou.',['Jeter le médaillon dans les vagues',.5,'Le Gardien se tourne vers l’écume.','Le médaillon rebondit sur la falaise.','s','h'],['Cacher le médaillon dans ta botte',.55,'La créature cherche en vain, déroutée.','Elle flaire l’objet à ta jambe.','a','h'],['Offrir un faux médaillon',.4,'Le Gardien s’en saisit, trompé.','Il n’est pas dupe.','n','n']],
['Le toit de la tour s’ouvre sous un tentacule, et le Gardien des abysses se hisse sur la plateforme, penché sur la lanterne.',['Courir sur la rambarde pour le prendre à revers',.5,'Tu bondis dans son angle mort.','La rambarde glisse, tu te rattrapes de justesse.','s','h'],['Attendre qu’il se penche sur la lanterne',.6,'Il te tourne le dos, absorbé.','Il sent ton souffle.','s','h'],['Frapper la lanterne pour l’attirer',.55,'Il se retourne, ébloui, un instant faible.','Le verre te coupe la main.','a','h']]]}
);

/* Réécritures : 8 étapes liées, le boss existant est conservé */
[
{t:'Le train de l’aube',s:[
['Tu es chasseur de démons. Le train de nuit pour Kiriyama a avalé quarante passagers en une semaine, et ta lame noire vibre à son approche.',['Monter à bord en silence',.55,'Personne ne remarque ta lame sous ton manteau.','Un contrôleur te barre le passage.','s','h'],['Inspecter les rails',.6,'Des traces de griffes marquent le métal.','Le sifflet te fait sursauter.','a','n'],['Interroger le chef de gare',.5,'Il avoue que tous les disparus étaient dans le dernier wagon.','Il te prend pour un fou.','a','n']],
[['Tu as un indice solide :','Tu n’as presque rien, mais ton instinct te guide :','dans le dernier wagon voyage une fillette, Mio, seule et sans billet.'],['T’asseoir près de Mio',.6,'Elle te confie son prénom du bout des lèvres.','Elle te fuit du regard.','n','n'],['Surveiller le wagon depuis la plateforme',.5,'Aucun détail ne t’échappe.','Le vent glacé te fait cligner des yeux.','a','h'],['Fouiller discrètement ses bagages',.45,'Tu y trouves une petite lanterne violette.','Elle te surprend la main dans son sac.','a','n']],
['En pleine nuit, Mio disparaît de son siège. Une comptine monte du plancher, et les lampes grésillent.',['Suivre la comptine',.55,'Elle te guide vers une trappe.','Elle s’éteint, te laissant dans le noir.','n','n'],['Frapper le plancher de ta lame',.45,'Le bois éclate et révèle une cavité.','Le plancher te renvoie le coup.','s','h'],['Respirer à fond pour te concentrer',.55,'Ton souffle t’enveloppe d’une énergie vive.','La peur te serre la gorge.','s','h']],
[['Le plancher cède sous tes pas et t’ouvre un compartiment caché :','Tu glisses de justesse dans un compartiment caché sous le plancher :','des dizaines de passagers y dorment dans une fumée violette, et Mio les veille, les yeux brillants.'],['Réveiller les passagers un à un',.5,'Plusieurs ouvrent les yeux, hagards.','La fumée t’étourdit.','n','h'],['Attaquer Mio',.35,'Elle recule, apeurée, et laisse tomber sa lanterne.','Elle t’échappe en riant tristement.','s','h'],['Parler doucement à Mio',.6,'Elle sanglote et baisse les bras.','Elle recule, méfiante.','a','n']],
['Mio avoue : le Démon de Lune la retient en otage et l’oblige à endormir les voyageurs. Il se nourrit de leurs rêves depuis le toit.',['Promettre de la protéger',.55,'Elle s’accroche à ton manteau, soulagée.','Elle te croit à peine.','n','n'],['Détruire la lanterne de fumée',.5,'La fumée se dissipe d’un seul coup.','La lanterne résiste à ton coup.','s','h'],['Lui demander comment l’affaiblir',.6,'Elle murmure : son œil en croissant le trahit quand il ment.','Elle ne sait rien de plus.','a','n']],
[['Les passagers se réveillent un à un, mais','Les passagers s’agitent dans leur sommeil, et','le train accélère : le démon a senti la trahison de Mio.'],['Évacuer les passagers vers l’avant',.55,'Ils trouvent refuge dans le wagon de tête.','La foule paniquée te bouscule.','n','h'],['Couper l’attelage du dernier wagon',.45,'Le wagon dérive et ralentit le démon.','L’attelage résiste à ton coup.','s','h'],['Tenir la porte du toit',.6,'Tu gagnes un temps précieux.','La porte vole en éclats.','n','h']],
['Le plafond du wagon s’éventre : une griffe de lune fend l’acier, et la voix du démon promet de ne laisser aucun rêve à ceux que tu protèges.',['Bloquer la griffe avec ta lame',.5,'Tu la repousses d’un seul mouvement.','Elle te mord l’épaule.','s','h'],['Esquiver et grimper vers le toit',.55,'Tu t’élances dans la brèche, hors de sa portée.','La griffe te ratisse le flanc.','s','h'],['Allumer la lanterne violette de Mio',.4,'Le démon recule devant l’éclat.','La lanterne s’éteint aussitôt.','a','n']],
['Tu émerges sur le toit lancé à pleine vitesse. Le Démon de Lune se tient là, une lune entière dans le dos, et le vent couvre tes pas.',['Ramper dans l’angle mort des cheminées',.5,'Tu es à trois pas, invisible.','Le vent soulève ton manteau.','s','h'],['Attendre le virage pour le déséquilibrer',.55,'Il vacille au premier tournant.','Le tournant te déséquilibre toi.','s','h'],['Observer son œil en croissant',.65,'Tu comprends la rotation de ses lames.','Son regard te glace le sang.','a','n']]]},
{t:'Le dragon ancestral',s:[
['La guilde reçoit une requête désespérée : un dragon ancestral réveille la montagne, et le village de Kourgan vacille sous les secousses. Trois équipes sont montées avant toi ; aucune n’est redescendue.',['Lire le dossier des équipes disparues',.6,'Chacune a suivi le même sentier, puis plus rien.','Le dossier est brûlé aux pages utiles.','a','n'],['Interroger le messager du village',.5,'Il t’indique le col où les traces s’arrêtent.','Il tremble trop pour répondre.','a','n'],['Partir sans attendre',.55,'Tu gagnes une demi-journée.','Tu t’égares dans le brouillard.','n','h']],
[['Le dossier t’a appris l’essentiel :','Sans rien savoir, tu suis les traces :','au col, une avalanche menace la route, et des traces de bottes s’y arrêtent net.'],['Passer avant la prochaine coulée',.5,'Tu franchis le col in extremis.','La neige te rattrape.','n','h'],['Creuser pour retrouver les traces',.55,'Tu déterres un étendard déchiré.','La neige glisse sur toi.','a','h'],['Contourner par la paroi',.5,'Tu avances sans déclencher la moindre coulée.','Tu t’agrippes de justesse à un rocher.','s','h']],
[['Tu franchis le col sans dommage :','Tu franchis le col, meurtri :','un ermite, Brogan, garde un feu et affirme que le dragon ne veille pas par caprice.'],['L’écouter jusqu’au bout',.6,'Il évoque un œuf et un serment ancien.','Il s’emporte et se tait.','a','n'],['Le soupçonner ouvertement',.4,'Il avoue en grinçant des dents.','Il te chasse de son feu.','n','n'],['Partager son feu et sa soupe',.65,'Il se détend et parle d’un passage secret.','Tu te brûles à la marmite.','n','h']],
['Brogan finit par avouer : le dragon veille sur son œuf, et les trois équipes ont voulu le voler. Il t’indique l’entrée de la caverne.',['Le croire sur parole',.5,'Il te donne la clé d’un passage secret.','Il se renferme, froissé.','n','n'],['Fouiller seul les alentours',.55,'Tu trouves un sentier moins gardé.','Tu t’éloignes sans rien trouver.','s','h'],['Le garder à l’œil et avancer',.6,'Il te suit en silence, honnête.','Il t’échappe dans la nuit.','n','n']],
['Dans le premier couloir, les squelettes des trois équipes gisent autour d’un piège de glyphes encore tièdes.',['Désamorcer les glyphes un à un',.5,'Le piège s’éteint sans bruit.','Un glyphe te brûle la paume.','s','h'],['Sauter par-dessus d’un bond',.45,'Tu atterris de l’autre côté.','Tu frôles la lueur mortelle.','n','h'],['Fouiller les squelettes',.6,'Tu récupères un journal d’équipe.','Tu ne trouves que des os.','a','n']],
[['Le piège cède sans bruit :','Le piège se déclenche en grondant, mais tu passes :','une salle immense s’ouvre sur un lac de pièces d’or, et des écailles brillent au loin.'],['Longer le lac prudemment',.6,'Pas une pièce ne tinte.','Une pièce roule sous ton pied.','s','h'],['Traverser sur les piles d’or',.4,'Tu fends le butin d’un bond.','L’or s’effondre sous toi.','n','h'],['Éteindre ta lanterne',.5,'L’obscurité t’aide à passer inaperçu.','Tu te cognes à une colonne.','a','h']],
['Au centre du trésor, un œuf pulse d’une chaleur dorée, et le souffle du dragon fait onduler la montagne.',['Toucher l’œuf du bout des doigts',.45,'Sa chaleur te rend ton courage.','Il te brûle la main.','a','h'],['Reculer et observer le dragon',.6,'Tu repères une écaille fêlée sur son flanc.','Tu ne vois rien de précis.','a','n'],['Jurer à voix basse de le protéger',.55,'Le souffle du dragon s’apaise.','Ton serment résonne trop fort.','n','h']],
['Le dragon ancestral est là, enroulé sur son trésor, la montagne vibre au rythme de sa respiration.',['Avancer à pas de loup',.5,'Tu es à portée de son flanc.','Une pièce roule sous ta botte.','s','h'],['Lancer une pièce d’or pour l’attirer ailleurs',.55,'Il tourne la tête vers le bruit.','La pièce tinte trop fort.','s','h'],['Chantonner pour l’apaiser',.4,'Son souffle ralentit.','Il bat des paupières.','a','n']]]},
{t:'Le match de la dernière chance',s:[
['Dans un centre d’entraînement secret, trois cents attaquants se disputent une seule place en équipe nationale. Le coach te lance un ballon : « Montre-moi ce que tu vaux avant midi. »',['Jongler pour impressionner',.55,'Le ballon ne touche jamais le sol.','Il t’échappe sur ton genou.','a','n'],['Passer le ballon à ton voisin',.6,'Il te sourit, surpris.','Le coach lève un sourcil.','n','n'],['Tirer en force',.45,'Le filet tremble.','Le poteau renvoie le ballon.','s','h']],
[['Le coach hoche la tête :','Le coach soupire :','ton premier match t’oppose à un défenseur qui te colle depuis dix minutes et lit chacune de tes feintes.'],['Tenter un double contact',.5,'Il est complètement pris à contre-pied.','Il récupère le ballon.','s','h'],['Dribbler sur le côté faible',.55,'Tu le dépasses de justesse.','Il t’accroche.','n','h'],['Demander un une-deux au milieu',.6,'Le milieu te remet le ballon parfait.','La passe est coupée.','a','n']],
[['Ta percée a fait trembler la défense :','Malgré ton accroc, le coach te garde :','un joueur nommé Taka te propose son aide : il connaît le secret de l’Ace, le rival qui ne perd jamais en finale.'],['Accepter son aide',.6,'Il te serre la main avec un sourire.','Il hésite, gêné.','n','n'],['Exiger qu’il te dise tout',.45,'Il cède à contrecœur.','Il se braque.','a','n'],['Refuser par fierté',.5,'Il te respecte plus encore.','Il tourne les talons.','n','n']],
['Taka te montre une vidéo : l’Ace tire toujours du même pied, mais sa cheville est blessée, et il le cache depuis un an.',['Garder ce secret pour la finale',.55,'Tu notes chaque détail.','Tu doutes de toi.','a','n'],['En parler au coach',.4,'Il t’écoute, impressionné.','Il t’accuse de jouer sale.','n','n'],['Tester l’Ace dans un match amical',.5,'Il boite brièvement.','Il te remarque et sourit.','a','h']],
['En demi-finale, ton adversaire a étudié toutes tes vidéos : son gardien anticipe chaque frappe.',['Changer de pied au dernier moment',.5,'Le gardien plonge du mauvais côté.','Ta frappe est molle.','s','h'],['Feinter deux fois avant de tirer',.55,'Tu le déséquilibres complètement.','Un défenseur te stoppe.','s','h'],['Tenter une frappe lointaine',.4,'Le ballon se loge dans la lucarne.','Le gardien l’arrête sans effort.','n','h']],
[['Tu es en finale :','Tu y es arrivé d’un souffle :','dans le vestiaire, Taka t’avoue que l’Ace l’a brisé il y a deux ans en l’écrasant en finale.'],['Lui promettre de jouer pour lui',.6,'Il serre les poings, ému.','Il détourne le regard.','n','n'],['Lui dire d’oublier le passé',.45,'Il hoche la tête, soulagé.','Il se fâche.','n','n'],['Rester silencieux',.55,'Il te sourit, reconnaissant.','Il te prend pour un indifférent.','n','n']],
['Le stade est en feu, et l’Ace te défie du regard à la mi-temps : sa cheville est bandée sous la chaussette.',['Presser son pied faible',.5,'Il perd deux ballons d’affilée.','Il te sème d’un crochet.','a','n'],['Jouer collectif avec Taka',.55,'Vous le déroutez à deux.','Taka perd le ballon.','n','h'],['Attendre l’erreur',.6,'Il hésite sur un contrôle.','Tu perds du temps précieux.','a','n']],
['Dernière minute de la finale : le ballon rebondit vers toi, et l’Ace, de dos, jongle seul devant le but vide.',['Fondre sur lui à pleine vitesse',.5,'Il ne t’a pas vu venir.','Il sent le souffle de ta course.','s','h'],['Attendre qu’il lève les yeux',.6,'Il perd le rythme de ses jongles.','Il te voit du coin de l’œil.','a','n'],['Appeler Taka pour une passe',.55,'La passe te remet dans l’axe.','Taka est trop loin.','s','h']]]}
].forEach(n=>{const x=STORIES.find(s=>s.t===n.t);if(x)x.s=n.s;});