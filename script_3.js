/* ===== ADC STUDIO PRO : Créateur logique & Transfert Mobile <-> PC ===== */
(()=>{
  const A=window.ADC; if(!A) return;
  const $=i=>document.getElementById(i),
  esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),
  RO=['supernova','nemesis','vega','prime','epic','rare','common'],
  RN={supernova:'Supernova',vega:'Vega',prime:'Prime',nemesis:'Némésis',epic:'Épique',rare:'Rare',common:'Commune'},
  rcol=r=>RAR[r].c,
  norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
  sorted=l=>l.slice().sort((a,b)=>RO.indexOf(a.rarity)-RO.indexOf(b.rarity)||a.name.localeCompare(b.name,'fr')),
  gh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)},
  HASH='8uxodz', SK='adc_ok', TGS=[...'FSRCL'], clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

  let unlocked=false; try{unlocked=sessionStorage.getItem(SK)==='1'}catch(e){}
  const S={t:'c',id:null,m:'c',q:'',d:null,v:[50,50,1],im:null,cf:0,fl:0,expSel:new Set(),expInit:false};
  let R, gt, bad=0, lk=0;

  /* Carte secrète ??? en bas de Supernova */
  const ART='<svg viewBox="0 0 200 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="adcg" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#7c2d12"/><stop offset=".6" stop-color="#1c0a03"/><stop offset="1" stop-color="#050302"/></radialGradient></defs><rect width="200" height="270" fill="url(#adcg)"/><circle cx="100" cy="112" r="70" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="6 5" opacity=".6"/><circle cx="100" cy="112" r="50" fill="none" stroke="#fbbf24" opacity=".35"/><text class="adc-q" x="100" y="160" text-anchor="middle" font-family="Georgia,serif" font-size="140" font-weight="900" fill="#fbbf24" stroke="#f97316" stroke-width="2">?</text></svg>';
  const seen=new Set(); let seenT=0;
  const nudge=el=>{el.classList.remove('adc-nudge');void el.offsetWidth;el.classList.add('adc-nudge')};
  function tap(e){
    const el=e.currentTarget; nudge(el);
    if(unlocked){open('c');return;}
    const r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height,
    cx=x<.32?0:x>.68?1:-1, cy=y<.26?0:y>.74?1:-1;
    if((!e.clientX&&!e.clientY)||cx<0||cy<0){toast('🔒 Carte secrète… pas encore révélée.');return;}
    clearTimeout(seenT); seen.add(cy*2+cx);
    if(seen.size===4){seen.clear();gate();return;}
    seenT=setTimeout(()=>seen.clear(),5000);
  }
  A.secret=()=>{
    const el=document.createElement('article');
    el.className='card supernova adc-secret'+(unlocked?' on':'');
    el.tabIndex=0; el.setAttribute('role','button');
    el.innerHTML=`<div class="fr"><div class="portrait-box">${ART}<div class="shade"></div></div><div class="card-frame-fx"></div><span class="gem">✵ ???</span><span class="adc-badge" aria-hidden="true">🛠</span><div class="card-body"><div class="anime-tag">Archive scellée</div><div class="name">???</div><div class="desc">Une carte légendaire dort encore sous le sceau…</div></div></div>`;
    el.onclick=tap; return el;
  };

  function gate(){
    if(!gt){
      gt=document.createElement('div'); gt.id='adc-gate'; gt.hidden=true;
      gt.innerHTML='<div class="adc-gb" role="dialog" aria-modal="true"><label for="adc-code">🔐 Code Studio Développeur</label><input id="adc-code" type="password" inputmode="numeric" maxlength="8" autocomplete="off"><p id="adc-gm" role="alert"></p><div class="adc-r"><button type="button" class="adc-b" data-g="n">Annuler</button><button type="button" class="adc-b main" data-g="y">Déverrouiller</button></div></div>';
      document.body.appendChild(gt);
      gt.onclick=e=>{const g=e.target.dataset.g;if(g==='n'||e.target===gt)gt.hidden=true;if(g==='y')tryCode();};
      gt.onkeydown=e=>{if(e.key==='Enter')tryCode();};
    }
    $('adc-code').value=''; $('adc-gm').textContent=''; gt.hidden=false; $('adc-code').focus();
  }
  function tryCode(){
    const i=$('adc-code'), m=$('adc-gm');
    if(Date.now()<lk){m.textContent='Trop d’essais, patiente un instant.';return;}
    if(gh('adc|'+i.value)===HASH){
      unlocked=true; try{sessionStorage.setItem(SK,'1')}catch(e){}
      gt.hidden=true; document.querySelectorAll('.adc-secret').forEach(e=>e.classList.add('on'));
      open('c');
    } else {
      if(++bad>=5){bad=0;lk=Date.now()+3e4;}
      m.textContent='Code incorrect.'; i.value=''; i.classList.remove('adc-sh'); void i.offsetWidth; i.classList.add('adc-sh');
    }
  }

  function build(){
    if(R) return;
    R=document.createElement('div'); R.id='adc'; R.hidden=true; R.setAttribute('role','dialog'); R.setAttribute('aria-modal','true');
    R.innerHTML=`
      <div class="adc-bar">
        <button type="button" class="adc-ic" data-a="x" aria-label="Fermer">←</button>
        <div class="adc-ti"><b>Studio Développeur</b><small>Création de cartes · Cadrage · Transfert Mobile ↔ PC</small></div>
        <button type="button" class="adc-ic" data-a="lock" aria-label="Verrouiller">🔒</button>
      </div>
      <div class="adc-tabs" role="tablist">
        <button type="button" role="tab" data-t="c">🃏 1. Cartes</button>
        <button type="button" role="tab" data-t="f">✂️ 2. Cadrer</button>
        <button type="button" role="tab" data-t="d">🔄 3. Sync Mobile/PC</button>
      </div>
      <div class="adc-body"></div>`;
    document.body.appendChild(R);
    R.onclick=onClick; R.oninput=onInput; R.onchange=onChange;
  }
  function open(t){build();if(t)S.t=t;R.hidden=false;document.body.style.overflow='hidden';paintS();}
  function close(){if(!R||R.hidden)return;cancelDraft();R.hidden=true;const cp=$('cp');document.body.style.overflow=cp&&!cp.hidden?'hidden':'';A.repaint&&A.repaint();}
  function paintS(){
    R.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===S.t));
    const B=R.querySelector('.adc-body'); B.scrollTop=0;
    ({c:vC,f:vF,d:vD})[S.t](B);
  }
  const err=m=>{const e=$('adc-er');if(e)e.textContent=m;};
  function commit(){
    if(!A.persist()) toast('⚠️ Mémoire navigateur pleine : exporte tes cartes !');
    A.paint(); save(); ui(); A.repaint&&A.repaint();
  }

  /* ---- ONGLET 1 : CRÉATION & ÉDITION DE CARTES (PAR ÉTAPES LOGIQUES) ---- */
  const isCustomOrModified=id=>!A.base.has(id)||!!A.data.edits[id]||!!A.data.imgs[id]||!!A.data.frames[id];
  const rows=()=>{
    const q=norm(S.q);
    return sorted(POOL).filter(c=>!q||norm(c.name+' '+c.anime).includes(q)).map(c=>{
      const badge=!A.base.has(c.id)?'<span class="adc-tag-pill">Nouvelle</span>':(A.data.edits[c.id]||A.data.imgs[c.id])?'<span class="adc-tag-pill">Modifiée</span>':'';
      return `<button type="button" class="adc-row" data-id="${c.id}" style="--c:${rcol(c.rarity)}"><div><b>${esc(c.name)}</b><small>${esc(c.anime)} · ${RN[c.rarity]}</small></div>${badge}</button>`;
    }).join('');
  };

  function vC(B){
    if(S.d) return ed(B);
    B.innerHTML=`<div class="adc-w">
      <button type="button" class="adc-b main" data-a="new">＋ Créer une nouvelle carte</button>
      <input class="adc-in" id="adc-q" type="search" placeholder="🔍 Rechercher parmi les ${POOL.length} cartes…" value="${esc(S.q)}">
      <div class="adc-ls">${rows()}</div>
    </div>`;
  }

  const draft=()=>({id:'adc_'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),isNew:true,custom:true,name:'',anime:'',rarity:'rare',tags:['F','C'],hair:'#0f172a',desc:'',img:undefined,prev:undefined});
  function edit(id){
    const c=byId[id];
    S.d={id,isNew:false,custom:!A.base.has(id),name:c.name,anime:c.anime,rarity:c.rarity,tags:c.tags.slice(0,2),hair:c.hair||'#0f172a',desc:c.desc||'',img:undefined,prev:IMG[id]};
    S.fl=0; paintS();
  }

  function ed(B){
    const d=S.d;
    B.innerHTML=`<div class="adc-w">
      <div class="adc-r">
        <button type="button" class="adc-b" data-a="back">← Retour à la liste</button>
        <button type="button" class="adc-b" data-a="flip">🔄 Recto / Verso</button>
      </div>

      <div class="adc-pw"><article id="adc-pv"></article></div>

      <div class="adc-step">
        <div class="adc-step-h"><span class="adc-num">1</span>Identité & Illustration</div>
        <button type="button" class="adc-b" data-a="pic">🖼️ ${IMG[d.id]?'Changer l’illustration':'Importer une illustration (PNG/JPG)'}</button>
        <input type="file" id="adc-file" accept="image/*" hidden>
        <label class="adc-f">Nom du personnage *<input class="adc-in" data-f="name" maxlength="40" placeholder="Ex : Sung Jin-Woo" value="${esc(d.name)}"></label>
        <label class="adc-f">Anime / Univers *<input class="adc-in" data-f="anime" maxlength="40" list="adc-an" placeholder="Ex : Solo Leveling" value="${esc(d.anime)}"><datalist id="adc-an">${[...new Set(POOL.map(c=>c.anime))].map(a=>`<option value="${esc(a)}">`).join('')}</datalist></label>
        <label class="adc-f">Description courte<textarea class="adc-in" data-f="desc" rows="2" maxlength="140" placeholder="Courte phrase d’ambiance…">${esc(d.desc)}</textarea></label>
      </div>

      <div class="adc-step">
        <div class="adc-step-h"><span class="adc-num">2</span>Rareté & Statistiques de combat</div>
        <div class="adc-f">Rareté de la carte<div class="adc-ch" id="adc-rar"></div></div>
        <div class="adc-f">Statistique principale (max)<div class="adc-ch" id="adc-t1"></div></div>
        <div class="adc-f">Statistique secondaire<div class="adc-ch" id="adc-t2"></div></div>
        <label class="adc-f">Couleur cheveux (si pas d’image importée)<input type="color" data-f="hair" value="${A.hx(d.hair)}" style="height:40px;width:100%;border-radius:10px;border:0;background:transparent"></label>
      </div>

      <div class="adc-step">
        <div class="adc-step-h"><span class="adc-num">3</span>Validation</div>
        <p class="adc-er" id="adc-er" role="alert"></p>
        <div class="adc-r">
          <button type="button" class="adc-b ok" data-a="sv">💾 Enregistrer la carte</button>
          <button type="button" class="adc-b main" data-a="svf">✂️ Enregistrer & Cadrer</button>
        </div>
        ${d.isNew?'':d.custom?'<button type="button" class="adc-b danger" data-a="del">🗑️ Supprimer cette carte</button>':'<button type="button" class="adc-b" data-a="rev">↺ Réinitialiser aux valeurs d’origine</button>'}
      </div>
    </div>`;
    chips(); pv();
  }

  function chips(){
    const d=S.d;
    const m=(id,a,cur,act,lab,col)=>{$(id).innerHTML=a.map(v=>`<button type="button" class="adc-chip${cur===v?' on':''}" data-a="${act}" data-v="${v}" style="--c:${col?col(v):'#fbbf24'}">${lab(v)}</button>`).join('')};
    const tl=v=>TAGN[v]+' ('+STN[v]+')';
    m('adc-rar',RO,d.rarity,'rar',v=>RN[v],rcol);
    m('adc-t1',TGS,d.tags[0],'t1',tl);
    m('adc-t2',TGS.filter(v=>v!==d.tags[0]),d.tags[1],'t2',tl);
  }
  function pv(){
    const d=S.d, c={id:d.id,name:d.name||'Nom du personnage',anime:d.anime||'Anime',rarity:d.rarity,tags:d.tags,hair:d.hair,desc:d.desc||'Description de la carte…'};
    delete _st[d.id];
    const e=$('adc-pv'); e.className='card '+c.rarity; e.innerHTML=S.fl?backHTML(c,1):face(c,1,false);
  }
  function cancelDraft(){
    const d=S.d;
    if(d&&d.img!==undefined){if(d.prev)IMG[d.id]=d.prev;else delete IMG[d.id];}
    S.d=null; S.cf=0;
  }
  function readImg(f){
    return new Promise((res,rej)=>{
      const r=new FileReader(); r.onerror=()=>rej();
      r.onload=()=>{
        const i=new Image(); i.onerror=()=>rej();
        i.onload=()=>{
          const s=Math.min(1,760/Math.max(i.naturalWidth,i.naturalHeight)), c=document.createElement('canvas');
          c.width=Math.round(i.naturalWidth*s); c.height=Math.round(i.naturalHeight*s);
          const x=c.getContext('2d'); x.fillStyle='#0b0f19'; x.fillRect(0,0,c.width,c.height); x.drawImage(i,0,0,c.width,c.height);
          let q=.85, u=c.toDataURL('image/jpeg',q);
          while(u.length>2.2e5&&q>.5){q-=.07;u=c.toDataURL('image/jpeg',q);}
          res(u);
        };
        i.src=r.result;
      };
      r.readAsDataURL(f);
    });
  }
  function sv(go){
    const d=S.d, f={name:A.tx(d.name,40),anime:A.tx(d.anime,40),desc:A.tx(d.desc,140),rarity:d.rarity,tags:d.tags.slice(),hair:A.hx(d.hair)};
    if(!f.name||!f.anime){err('⚠️ Renseigne au minimum le nom et l’anime.');return;}
    let c=byId[d.id]; const base=A.base.has(d.id);
    if(d.isNew){
      c=Object.assign({id:d.id},f);
      POOL.push(c); byId[c.id]=c; A.data.cards.push(c);
      state.owned[c.id]={n:1};
      S.expSel.add(c.id);
    } else if(base){
      const o=A.orig[d.id], e={};
      for(const k in f) if(JSON.stringify(f[k])!==JSON.stringify(o[k])) e[k]=f[k];
      Object.assign(c,f);
      if(Object.keys(e).length) A.data.edits[d.id]=e; else delete A.data.edits[d.id];
      S.expSel.add(d.id);
    } else {
      Object.assign(c,f);
      S.expSel.add(d.id);
    }
    if(d.img){
      A.data.imgs[d.id]=d.img; IMG[d.id]=d.img;
      if(base) A.data.frames[d.id]={c:[50,14,1],a:[50,10,1]}; else delete A.data.frames[d.id];
    }
    delete _st[d.id]; S.d=null; S.id=d.id;
    if(go){S.t='f';S.m='c';}
    commit(); toast('✓ Carte enregistrée !'); paintS();
  }
  function del(t){
    if(!S.cf){S.cf=1;t.textContent='⚠️ Cliquer à nouveau pour confirmer';setTimeout(()=>{S.cf=0;if(t.isConnected)t.textContent='🗑️ Supprimer cette carte'},4e3);return;}
    const id=S.d.id, i=POOL.findIndex(c=>c.id===id);
    S.d=null; S.cf=0; S.expSel.delete(id);
    if(i>=0) POOL.splice(i,1);
    [byId,IMG,_st,state.owned,A.data.imgs,A.data.frames].forEach(o=>delete o[id]);
    A.data.cards=A.data.cards.filter(c=>c.id!==id);
    if(state.sel===id) state.sel=Object.keys(state.owned)[0]||null;
    commit(); toast('Carte supprimée'); paintS();
  }
  function rev(){
    const id=S.d.id; cancelDraft();
    const c=byId[id], o=A.orig[id];
    Object.assign(c,o,{tags:o.tags.slice()});
    delete A.data.edits[id];
    if(A.data.imgs[id]){delete A.data.imgs[id];IMG[id]=A.oimg[id];delete A.data.frames[id];}
    delete _st[id]; S.expSel.delete(id);
    commit(); toast('Carte restaurée'); paintS();
  }

  /* ---- ONGLET 2 : CADRAGE VISUEL ---- */
  function vF(B){
    const L=sorted(POOL); if(!byId[S.id]) S.id=L[0].id;
    B.innerHTML=`<div class="adc-w">
      <div class="adc-r">
        <button type="button" class="adc-ic" data-a="pv" aria-label="Précédente">‹</button>
        <select id="adc-sel">${RO.map(r=>`<optgroup label="${RN[r]}">${L.filter(c=>c.rarity===r).map(c=>`<option value="${c.id}">${esc(c.name)} · ${esc(c.anime)}</option>`).join('')}</optgroup>`).join('')}</select>
        <button type="button" class="adc-ic" data-a="nx" aria-label="Suivante">›</button>
      </div>
      <div class="adc-seg"><button type="button" data-m="c">Vue Carte</button><button type="button" data-m="a">Vue Combat</button></div>
      <div id="adc-stage" class="adc-stage"></div>
      <p class="adc-h" style="text-align:center">Glisse l’image au doigt / souris ou utilise les curseurs</p>
      ${[['0','↔ Position X',0,100,.1],['1','↕ Position Y',0,100,.1],['2','🔍 Zoom',1,3,.01]].map(([i,l,a,b,s])=>`<label class="adc-sl">${l}<input type="range" data-k="${i}" min="${a}" max="${b}" step="${s}"><output></output></label>`).join('')}
      <div class="adc-r"><button type="button" class="adc-b" data-a="rs">↺ Réinitialiser</button><button type="button" class="adc-b" data-a="cp">⇄ Copier vers l’autre vue</button></div>
      <p class="adc-h" id="adc-fs" style="text-align:center"></p>
    </div>`;
    $('adc-sel').value=S.id; gest($('adc-stage')); stage();
  }
  function stage(){
    const c=byId[S.id], E=$('adc-stage');
    R.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===S.m));
    if(!IMG[c.id]){E.innerHTML='<div class="adc-e">Aucune image importée pour cette carte.<br>Ajoute une image dans l’onglet <b>1. Cartes</b>.</div>';S.im=null;sync();return;}
    E.innerHTML=S.m==='a'?`<div class="adc-av"><div class="av"><img data-c="${c.id}" src="${IMG[c.id]}" alt=""></div></div>`:`<article class="card ${c.rarity}">${face(c,1,false)}</article>`;
    const im=S.im=E.querySelector('img[data-c]'); im.draggable=false;
    const f=A.data.frames[c.id]&&A.data.frames[c.id][S.m];
    if(f) S.v=f.slice();
    else {
      const cs=getComputedStyle(im), p=cs.objectPosition.split(' ').map(parseFloat);
      let z=1; try{if(cs.transform!=='none')z=new DOMMatrix(cs.transform).a;}catch(e){}
      S.v=[isNaN(p[0])?50:p[0],isNaN(p[1])?50:p[1],clamp(z||1,1,3)];
    }
    sync();
  }
  function sync(){
    R.querySelectorAll('[data-k]').forEach(i=>{const k=i.dataset.k;i.value=S.v[k];i.nextElementSibling.textContent=k==='2'?'×'+(+S.v[2]).toFixed(2):Math.round(S.v[k])+' %';});
    const f=A.data.frames[S.id];
    $('adc-fs').textContent=!S.im?'':f&&f[S.m]?'✓ Cadrage personnalisé actif':'Cadrage par défaut';
  }
  function setV(v){
    if(!S.im) return;
    S.v=[clamp(v[0],0,100),clamp(v[1],0,100),clamp(v[2],1,3)].map(x=>Math.round(x*100)/100);
    const F=A.data.frames; (F[S.id]=F[S.id]||{})[S.m]=S.v.slice();
    S.expSel.add(S.id);
    A.paint(); sync(); clearTimeout(S.pt); S.pt=setTimeout(()=>A.persist(),300);
  }
  function geo(){const im=S.im;if(!im||!im.naturalWidth)return null;const b=im.parentElement.getBoundingClientRect(),s=Math.max(b.width/im.naturalWidth,b.height/im.naturalHeight);return{W:b.width,H:b.height,kx:im.naturalWidth*s/b.width,ky:im.naturalHeight*s/b.height};}
  function pan(dx,dy){const g=geo();if(!g)return;const[x,y,z]=S.v,wx=1/(g.kx*z),wy=1/(g.ky*z);setV([wx<.999?x-100*dx/g.W*wx/(1-wx):x,wy<.999?y-100*dy/g.H*wy/(1-wy):y,z]);}
  const P=new Map(); let g0=null; const dist=()=>{const[a,b]=[...P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1;};
  function gest(E){
    E.onpointerdown=e=>{E.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);g0=P.size===2?{d:dist(),z:S.v[2]}:null;};
    E.onpointermove=e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===2&&g0)setV([S.v[0],S.v[1],g0.z*dist()/g0.d]);else if(P.size===1)pan(dx,dy);};
    E.onpointerup=E.onpointercancel=e=>{P.delete(e.pointerId);g0=null;};
    E.onwheel=e=>{e.preventDefault();setV([S.v[0],S.v[1],S.v[2]*Math.exp(-e.deltaY*.002)]);};
  }
  function step(n){const L=sorted(POOL),i=L.findIndex(c=>c.id===S.id);S.id=L[(i+n+L.length)%L.length].id;$('adc-sel').value=S.id;stage();}

  /* ---- ONGLET 3 : EXPORT / IMPORT MOBILE <-> PC ULTRA SIMPLE ---- */
  function getCustomList(){
    return sorted(POOL).filter(c=>isCustomOrModified(c.id));
  }

  function vD(B){
    const list=getCustomList();
    if(!S.expInit){
      list.forEach(c=>S.expSel.add(c.id));
      S.expInit=true;
    } else {
      // Nettoyer les IDs supprimés
      for(const id of [...S.expSel]) if(!byId[id]) S.expSel.delete(id);
    }

    const selCount=[...S.expSel].filter(id=>byId[id]).length;

    B.innerHTML=`<div class="adc-w">
      <div class="adc-step">
        <div class="adc-step-h"><span class="adc-num">📤</span>Exporter tes cartes (Téléphone → PC)</div>
        <p class="adc-h">Coche les cartes créées ou modifiées que tu veux transférer, puis télécharge le fichier <b>.json</b> à envoyer sur ton PC.</p>
        ${list.length?`
          <div class="adc-r">
            <button type="button" class="adc-b" data-a="selAll">Tout cocher (${list.length})</button>
            <button type="button" class="adc-b" data-a="selNone">Tout décocher</button>
          </div>
          <div class="adc-pick-list">
            ${list.map(c=>{
              const checked=S.expSel.has(c.id)?'checked':'';
              const tag=!A.base.has(c.id)?'Créée':'Modifiée';
              return `<label class="adc-pick">
                <input type="checkbox" data-exp="${c.id}" ${checked}>
                <div class="adc-pick-thumb">${IMG[c.id]?`<img src="${IMG[c.id]}" alt="">`:'🃏'}</div>
                <div class="adc-pick-info">
                  <b>${esc(c.name)}</b>
                  <small>${esc(c.anime)} · ${RN[c.rarity]} · ${tag}</small>
                </div>
              </label>`;
            }).join('')}
          </div>
          <button type="button" class="adc-b main" data-a="dl" ${selCount?'':'disabled'}>📥 Télécharger le fichier (${selCount} carte${selCount>1?'s':''})</button>
        `:`<p class="adc-h" style="padding:12px;background:#090b10;border-radius:12px;text-align:center">Aucune carte personnalisée ou modifiée pour le moment.<br>Crée une carte dans l’onglet <b>1. Cartes</b> pour pouvoir l’exporter.</p>`}
      </div>

      <div class="adc-step">
        <div class="adc-step-h"><span class="adc-num">📥</span>Importer un fichier de cartes (sur PC)</div>
        <p class="adc-h">Sélectionne le fichier <b>.json</b> exporté depuis ton téléphone : tes nouvelles cartes seront ajoutées immédiatement à ta collection PC.</p>
        <div class="adc-dropzone" data-a="if">
          <div style="font-size:1.8rem;margin-bottom:4px">📂</div>
          <b>Toucher pour choisir le fichier (.json)</b>
          <div style="font-size:.78rem;color:#94a3b8;margin-top:3px">Fusion automatique sans écraser tes autres cartes</div>
        </div>
        <input type="file" id="adc-if" accept=".json,application/json" hidden>
        <p class="adc-er" id="adc-er" role="alert"></p>
      </div>
    </div>`;
  }

  function buildSelectiveDump(){
    const ids=[...S.expSel].filter(id=>byId[id]);
    const out={kind:'adc-studio',v:2,saved:new Date().toISOString(),cards:[],edits:{},imgs:{},frames:{}};
    ids.forEach(id=>{
      if(!A.base.has(id)){
        const c=byId[id];
        if(c) out.cards.push({id:c.id,name:c.name,anime:c.anime,rarity:c.rarity,tags:c.tags.slice(),hair:c.hair||'#0f172a',desc:c.desc||''});
      } else if(A.data.edits[id]){
        out.edits[id]=A.data.edits[id];
      }
      if(A.data.imgs[id]) out.imgs[id]=A.data.imgs[id];
      if(A.data.frames[id]) out.frames[id]=A.data.frames[id];
    });
    return JSON.stringify(out);
  }

  function importFileText(raw){
    let j;
    try{j=JSON.parse(raw);}catch(e){err('❌ Fichier invalide (format JSON incorrect).');return;}
    if(!j||j.kind!=='adc-studio'){err('❌ Ce fichier ne provient pas d’Anime Destiny Card.');return;}
    const n=A.san(j), d=A.data;
    let added=0;
    n.cards.forEach(c=>{
      d.cards=d.cards.filter(x=>x.id!==c.id);
      d.cards.push(c);
      if(!byId[c.id]){POOL.push(c);byId[c.id]=c;}
      else Object.assign(byId[c.id],c);
      state.owned[c.id]={n:1};
      S.expSel.add(c.id);
      added++;
    });
    for(const id in n.edits){
      d.edits[id]=n.edits[id];
      if(byId[id]) Object.assign(byId[id],n.edits[id]);
      S.expSel.add(id);
      added++;
    }
    for(const id in n.imgs){
      d.imgs[id]=n.imgs[id];
      if(byId[id]) IMG[id]=n.imgs[id];
    }
    for(const id in n.frames){
      d.frames[id]=n.frames[id];
    }
    if(!A.persist()){err('❌ Stockage du navigateur plein.');return;}
    commit();
    toast(`✅ Import réussi ! ${added} carte(s) ajoutée(s)`);
    paintS();
  }

  /* ---- ÉVÉNEMENTS STUDIO ---- */
  const acts={
    x:close,
    lock(){unlocked=false;try{sessionStorage.removeItem(SK)}catch(e){}close();document.querySelectorAll('.adc-secret').forEach(e=>e.classList.remove('on'));toast('🔒 Studio verrouillé');},
    pv(){step(-1);}, nx(){step(1);},
    rs(){
      const F=A.data.frames[S.id];
      if(F){delete F[S.m];if(!F.c&&!F.a)delete A.data.frames[S.id];}
      if(A.data.imgs[S.id]) (A.data.frames[S.id]=A.data.frames[S.id]||{})[S.m]=S.m==='c'?[50,14,1]:[50,10,1];
      A.paint(); A.persist(); stage();
    },
    cp(){
      const o=S.m==='c'?'a':'c';
      (A.data.frames[S.id]=A.data.frames[S.id]||{})[o]=S.v.slice();
      A.paint(); A.persist(); toast('Copié vers la vue '+(o==='c'?'Carte':'Combat'));
    },
    new(){S.d=draft();S.fl=0;paintS();},
    back(){cancelDraft();paintS();},
    flip(){S.fl=!S.fl;pv();},
    pic(){$('adc-file').click();},
    rar(t){S.d.rarity=t.dataset.v;chips();pv();},
    t1(t){const d=S.d;d.tags[0]=t.dataset.v;if(d.tags[1]===d.tags[0])d.tags[1]=TGS.find(x=>x!==d.tags[0]);chips();pv();},
    t2(t){S.d.tags[1]=t.dataset.v;chips();pv();},
    sv(){sv(0);}, svf(){sv(1);},
    del, rev,
    selAll(){getCustomList().forEach(c=>S.expSel.add(c.id));paintS();},
    selNone(){S.expSel.clear();paintS();},
    dl(){
      const selCount=[...S.expSel].filter(id=>byId[id]).length;
      if(!selCount) return;
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([buildSelectiveDump()],{type:'application/json'}));
      a.download=`ADC_Cartes_${selCount}_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),4e3);
      toast(`📥 Fichier exporté (${selCount} carte${selCount>1?'s':''})`);
    },
    if(){$('adc-if').click();}
  };

  function onClick(e){
    const t=e.target.closest('[data-a],[data-t],[data-m],[data-id]');
    if(!t) return;
    const d=t.dataset;
    if(d.t){cancelDraft();S.t=d.t;paintS();}
    else if(d.m){S.m=d.m;stage();}
    else if(d.a){acts[d.a]&&acts[d.a](t);}
    else if(d.id) edit(d.id);
  }
  function onInput(e){
    const t=e.target;
    if(t.dataset.k){const v=S.v.slice();v[t.dataset.k]=+t.value;setV(v);}
    else if(t.dataset.f){S.d[t.dataset.f]=t.value;pv();}
    else if(t.id==='adc-q'){S.q=t.value;R.querySelector('.adc-ls').innerHTML=rows();}
  }
  function onChange(e){
    const t=e.target;
    if(t.id==='adc-sel'){S.id=t.value;stage();}
    else if(t.dataset.exp){
      const id=t.dataset.exp;
      if(t.checked) S.expSel.add(id); else S.expSel.delete(id);
      const btn=R.querySelector('[data-a="dl"]');
      const n=[...S.expSel].filter(x=>byId[x]).length;
      if(btn){btn.disabled=!n;btn.textContent=`📥 Télécharger le fichier (${n} carte${n>1?'s':''})`;}
    }
    else if(t.id==='adc-file'&&t.files[0]){
      const d=S.d;
      readImg(t.files[0]).then(u=>{if(d.img===undefined)d.prev=IMG[d.id];d.img=u;IMG[d.id]=u;pv();err('');}).catch(()=>err('Image illisible.'));
      t.value='';
    }
    else if(t.id==='adc-if'&&t.files[0]){
      t.files[0].text().then(txt=>importFileText(txt)).catch(()=>err('❌ Impossible de lire le fichier.'));
      t.value='';
    }
  }
  addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(gt&&!gt.hidden) gt.hidden=true;
    else if(R&&!R.hidden) close();
    else return;
    e.stopPropagation();
  },true);
})();