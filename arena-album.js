/* Album des séries. L’original reste consultable dans Collection. */
(() => {
  'use strict';
  const P=window.AdcCareer;
  function node(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
  function button(text,fn,cls='btn-sec'){const b=node('button',text,cls);b.type='button';b.onclick=fn;return b;}
  const indexed=()=>{
    const map=new Map();
    for(const base of DUEL_BASE_CARDS){
      const card=byId[base.id]||base;
      if(!map.has(card.anime))map.set(card.anime,[]);
      map.get(card.anime).push(card);
    }
    return map;
  };
  const sort=(a,b)=>P.tier(b)-P.tier(a)||a.name.localeCompare(b.name,'fr');
  const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase();
  function exchange(c,n){
    const owned=state.owned[c.id], per=DUP[c.rarity];
    if(!saveReadable||!owned||!per||!Number.isSafeInteger(n)||n<1||n>=owned.n)return false;
    const cr=state.cr, prev=owned.n, tally=state.rc[c.rarity];
    state.cr+=per*n;owned.n-=n;state.rc[c.rarity]=Math.max(tally||0,prev);
    if(!save()) {state.cr=cr;owned.n=prev;if(tally===undefined)delete state.rc[c.rarity];else state.rc[c.rarity]=tally;return false;}
    return true;
  }
  function open(initialSeries){
    if(document.querySelector('dialog[open]'))return;
    const collection=indexed(), ordered=[...collection.keys()].sort((a,b)=>a.localeCompare(b,'fr'));
    const focusFrom=document.activeElement;
    let active=collection.has(initialSeries)?initialSeries:collection.has(byId[state.career.target]?.anime)?byId[state.career.target].anime:collection.has(byId[state.sel]?.anime)?byId[state.sel].anime:ordered[0];
    const dialog=node('dialog',null,'adc-team-dialog adc-album');dialog.setAttribute('aria-labelledby','adc-album-title');
    const header=node('header',null,'adc-album-header'), title=node('h2','Album par séries');title.id='adc-album-title';
    header.append(title,button('Fermer',()=>dialog.close()));
    const caption=node('p','Choisis une série puis une carte à viser. Une série complète te donne son emblème, sans bonus de puissance.');
    const filters=node('div',null,'adc-team-filter');
    const series=node('select');series.setAttribute('aria-label','Séries anime');series.id='adc-album-series';
    const shown=node('select');shown.setAttribute('aria-label','Cartes à afficher');
    [['all','Toutes les cartes'],['missing','Cartes manquantes'],['owned','Cartes obtenues'],['copies','Doublons']].forEach(([v,label])=>{const o=node('option',label);o.value=v;shown.append(o);});
    filters.append(series,shown);
    const search=node('input');search.type='search';search.placeholder='Rechercher dans cette série';search.setAttribute('aria-label','Chercher une carte dans la série');search.className='adc-album-search';
    const summary=node('div',null,'adc-album-summary');const list=node('div',null,'adc-album-list');
    const status=node('p',null,'adc-album-status');status.setAttribute('role','status');
    let pending=null;
    function redraw({listOnly=false}={}){
      const all=collection.get(active)||[], acquired=all.filter(c=>state.owned[c.id]).length;
      if(!listOnly){
        series.replaceChildren(...ordered.map(key=>{
          const group=collection.get(key), count=group.filter(c=>state.owned[c.id]).length;
          const o=node('option',`${key} · ${count}/${group.length}`);o.value=key;return o;
        }));series.value=active;
        const meter=node('progress');meter.value=acquired;meter.max=all.length;meter.setAttribute('aria-label',`${acquired} cartes sur ${all.length}`);
        const full=acquired===all.length;
        const row=node('div',null,'adc-album-stat');row.append(node('b',`${acquired}/${all.length} cartes obtenues`),meter);
        summary.replaceChildren(row);
        if(full){
          const selected=state.career.emblem===active;
          const b=button(selected?'Emblème équipé':'Afficher cet emblème au QG',()=>{
            const prev=state.career.emblem;state.career.emblem=active;
            if(!save()){state.career.emblem=prev;status.textContent='Impossible de sauvegarder l’emblème.';return;}
            ui();status.textContent=`Emblème ${active} équipé.`;redraw();series.focus();
          });b.disabled=selected||!saveReadable;summary.append(b);
        }
      }
      const query=normalize(search.value), value=shown.value;
      const filtered=all.filter(c=>(!query||normalize(c.name).includes(query))&&(value==='all'||(value==='missing'&&!state.owned[c.id])||(value==='owned'&&state.owned[c.id])||(value==='copies'&&state.owned[c.id]?.n>1))).sort(sort);
      const rows=filtered.map(c=>{
        const el=node('article',null,'adc-album-card');el.dataset.card=c.id;
        const own=state.owned[c.id], n=own?.n||0, top=node('div',null,'adc-album-card-header');
        top.append(node('b',c.name),node('span',RNAMES[c.rarity],'adc-album-tier'));el.append(top);
        if(n){
          el.append(node('p',n>1?`Obtenue · ${n} exemplaires`:'Dans ta collection'));
          if(n>1){
            const count=Math.min(n-1,Math.floor((Number.MAX_SAFE_INTEGER-state.cr)/(DUP[c.rarity]||1)));
            if(pending===c.id){
              const line=node('div',null,'adc-album-card-actions');
              const select=node('input');select.type='number';select.min='1';select.max=String(count);select.value='1';select.step='1';select.setAttribute('aria-label','Nombre de doublons à échanger');
              const ok=button(`Échanger 1 copie · +${fm(DUP[c.rarity])} crédits`,()=>{
                const amount=select.valueAsNumber;
                if(exchange(c,amount)){pending=null;ui();renderDaily();status.textContent=`${c.name} : ${amount} ${amount===1?'doublon échangé':'doublons échangés'}. Un exemplaire reste toujours. +${fm(DUP[c.rarity]*amount)} crédits.`;redraw();series.focus();}
                else status.textContent='Échange annulé. Aucun exemplaire n’a été retiré.';
              },'btn-go');
              select.oninput=()=>{ok.disabled=!select.checkValidity()||!Number.isInteger(select.valueAsNumber)||!select.value;ok.textContent=ok.disabled?'Choisis une quantité':`Échanger ${select.valueAsNumber} · +${fm(DUP[c.rarity]*select.valueAsNumber)} crédits`;};
              line.append(select,ok,button('Annuler',()=>{pending=null;redraw({listOnly:true});}));
              el.append(node('p','Un exemplaire reste dans ta collection. Les autres sont convertis en crédits de jeu.'),line);
            } else if(count>0)el.append(button(`Échanger des doublons · ${fm(DUP[c.rarity])} cr. / copie`,()=>{pending=c.id;redraw({listOnly:true});list.querySelector('input')?.focus();}));
          }
          return el;
        }
        const deal=window.AdcLobby.offerPath(c);
        if(!deal){el.append(node('p','Tirages de la collection · recrutement indisponible sans illustration'));return el;}
        const chosen=state.career.target===c.id;
        el.append(node('p',`${fm(deal.price)} crédits · ${deal.open?'recrutement direct':`dès ${P.LEVELS[deal.required].name}`} · aussi dans les tirages`));
        const row=node('div',null,'adc-album-card-actions');
        const aim=button(chosen?'Cible actuelle':'Viser cette carte',()=>{
          const prev=state.career.target;state.career.target=c.id;
          if(!save()){state.career.target=prev;status.textContent='Impossible de sauvegarder cette cible.';return;}
          ui();status.textContent=`${c.name} est ta prochaine cible.`;redraw();series.focus();
        });
        aim.disabled=chosen||!saveReadable;row.append(aim);
        if(chosen)row.append(button('Essayer en amical',()=>{dialog.close();window.AdcArena.practice(c);}));
        if(deal.open&&state.cr>=deal.price){
          const recruit=button('Recruter',()=>{
            const fresh=window.AdcLobby.offerPath(c);
            if(fresh?.open&&window.AdcLobby.doRecruit(c,fresh.price)){dialog.close();ui();renderDaily();reveal(c,0);}
          },'btn-go');recruit.disabled=!saveReadable;row.append(recruit);
        }
        el.append(row);return el;
      });
      list.replaceChildren(...rows);
      if(!rows.length)list.append(node('p','Aucune carte ne correspond dans cette série.'));
    }
    series.onchange=()=>{active=series.value;pending=null;search.value='';redraw();list.scrollTop=0;};
    shown.onchange=()=>{pending=null;redraw({listOnly:true});list.scrollTop=0;};
    search.oninput=()=>{pending=null;redraw({listOnly:true});list.scrollTop=0;};
    dialog.addEventListener('close',()=>{dialog.remove();if(focusFrom?.isConnected)focusFrom.focus();else $('open-album').focus();});
    dialog.append(header,caption,filters,search,summary,status,list);document.body.append(dialog);redraw();dialog.showModal();
  }
  $('open-album').onclick=()=>open();
  window.AdcAlbum={open};
})();
