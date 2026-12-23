/* QG de l’arène. La collection, le Studio et les tirages gardent leur interface. */
(() => {
  'use strict';
  const P=window.AdcCareer, E=window.AdcDuel, C=window.AdcCanon;
  const form=()=>P.formation(state.career.squad,state.sel,state.owned,byId,IMG);
  const mk=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text) el.textContent=text;
    if(cls) el.className=cls;
    return el;
  };
  const button=(text,onClick,cls='btn-sec')=>{const b=mk('button',text,cls);b.type='button';b.onclick=onClick;return b;};
  const format=c=>`${RNAMES[c.rarity]} · ${E.statline(c).hp} PV · ${E.TYPES[C.kit(c.id).type].label}`;
  const doRecruit=(c,price)=>{
    if(!c||state.owned[c.id]||state.cr<price||!saveReadable)return false;
    state.cr-=price;state.owned[c.id]={n:1};state.rc[c.rarity]=(state.rc[c.rarity]||0)+1;state.career.hires++;
    const target=state.career.target;if(target===c.id)state.career.target=null;
    if(!save()){
      state.cr+=price;delete state.owned[c.id];state.rc[c.rarity]--;state.career.hires--;state.career.target=target;
      toast('Recrutement annulé : la sauvegarde ne répond pas.');return false;
    }
    return true;
  };
  function offerPath(card){ return P.offerFor(card,state.owned,IMG,state.career); }
  const aimFor=()=>offerPath(byId[state.career.target]);
  function targetStatus(target){
    const r=P.nextReward(state.career), aim=aimFor();
    const summary=nodeOr('div','adc-next-pay');summary.append(mk('span','Prochaine victoire'),mk('b',`+${fm(r.credits)} crédits minimum`));
    const card=nodeOr('div','adc-goal');
    if(aim){
      const left=Math.max(0,aim.price-state.cr), status=aim.open?(left?`Encore ${fm(left)} crédits${left<=r.credits?' · à portée de la prochaine victoire':''}`:'Recrue disponible maintenant'):`Accessible dès ${P.LEVELS[aim.required].name}`;
      const bar=mk('progress');bar.max=aim.price;bar.value=state.cr;bar.setAttribute('aria-label',`${Math.min(aim.price,state.cr)} sur ${aim.price} crédits pour ${aim.card.name}`);
      card.append(mk('b',`${aim.card.name} · ${RNAMES[aim.card.rarity]}`),mk('span',`${status} · ${fm(aim.price)} crédits`),bar);
      if(aim.open&&!left)card.append(button('Recruter',()=>{const fresh=aimFor();if(fresh?.open&&doRecruit(fresh.card,fresh.price)){ui();renderDaily();reveal(fresh.card,0);}},'btn-sec'));
    }else card.append(mk('span','Choisis une carte manquante dans l’album pour en faire ta prochaine recrue.'));
    card.append(button(aim?'Changer de cible':'Choisir ma cible',()=>window.AdcAlbum.open(aim?.card.anime)));
    target.replaceChildren(summary,card);
  }
  function recruits(target){
    const deals=P.offers(POOL,state.owned,IMG,state.career);
    const grid=mk('div',null,'adc-recruit-grid');
    target.replaceChildren(mk('h3','Bureau de recrutement'),mk('p',deals.length?'Choisis une recrue disponible immédiatement ou vise une carte précise dans l’album.':'Aucune recrue à ton palier. Essaie les tirages ou vise la division suivante.','lobby-desc'),grid);
    for(const {card:c,price} of deals){
      const box=mk('article',null,'adc-recruit');
      const b=button(`${fm(price)} crédits`,()=>{
        const offer=P.offers(POOL,state.owned,IMG,state.career).find(x=>x.card.id===c.id);
        if(offer&&doRecruit(c,offer.price)){ui();renderDaily();reveal(c,0);}
      });
      b.disabled=state.cr<price||!saveReadable;
      b.setAttribute('aria-label',`Recruter ${c.name} pour ${fm(price)} crédits de jeu`);
      const art=mk('div',null,'qg-recruit-card');art.setAttribute('aria-hidden','true');art.append(cardFront(c,1));
      box.append(art,mk('b',c.name),mk('span',format(c)),b);grid.append(box);
    }
  }
  function careerBoard(target){
    const p=state.career, contract=P.activeContract(p);
    const panel=nodeOr('section','adc-contract'), archive=nodeOr('details','adc-archive');
    panel.append(mk('span','Contrat d’arène · sans limite de temps','adc-contract-kicker'),mk('h3',contract.title),mk('p',contract.desc));
    const tray=nodeOr('div','adc-contract-tray'), bar=mk('progress');
    bar.max=contract.target;bar.value=p.contract.value;bar.setAttribute('aria-label',`${contract.title} : ${p.contract.value} sur ${contract.target}`);
    tray.append(bar,mk('b',`${p.contract.value}/${contract.target} · +${contract.cash} crédits`));panel.append(tray);
    const choices=nodeOr('details','adc-contract-options');choices.append(mk('summary','Choisir un autre contrat'));
    P.contractChoices(p).slice(1).forEach(c=>{
      const b=button(`${c.title} · +${c.cash} crédits`,()=>{
        const old=state.career;state.career=P.chooseContract(old,c.index);
        if(!save()){state.career=old;toast('Impossible de sauvegarder le contrat.');return;}
        render();$('lobby-career').querySelector('summary').focus();
      });
      const row=nodeOr('div','adc-contract-option');row.append(mk('p',`${c.desc} Ton progrès actuel reste enregistré.`),b);choices.append(row);
    });panel.append(choices);
    archive.append(mk('summary','Carnet des derniers combats'));
    if(!p.log.length)archive.append(mk('p','Tes victoires, défaites et crédits apparaîtront ici.'));
    else archive.append(...p.log.map(r=>{const row=nodeOr('div','adc-archive-row');row.append(mk('b',r.win?'Victoire':'Défaite'),mk('span',`${P.LEVELS[r.level].name} · ${P.STANCES[r.prof].name.replace('Escouade ','')} · ${r.ko} KO`),mk('span',`+${r.credits} cr.`));return row;}));
    target.replaceChildren(panel,archive);
  }
  const nodeOr=(tag,cls)=>mk(tag,null,cls);
  function edit(){
    if(document.querySelector('dialog[open]')) return;
    const dialog=mk('dialog',null,'adc-team-dialog'); dialog.setAttribute('aria-labelledby','adc-team-title');
    const title=mk('h2','Composition du trio'); title.id='adc-team-title';
    const order=mk('ol',null,'adc-team-order'); const results=mk('div',null,'adc-team-results');
    const search=mk('input'); search.type='search'; search.placeholder='Nom ou série'; search.setAttribute('aria-label','Chercher une carte possédée');
    const filter=mk('select'); filter.setAttribute('aria-label','Filtrer par rareté');
    for(const key of ['all',...E.RARITIES]) {const o=mk('option',key==='all'?'Toutes les raretés':RNAMES[key]);o.value=key;filter.append(o);}
    const selectors=mk('div',null,'adc-team-filter'); selectors.append(search,filter);
    const note=mk('p','Change une place, puis choisis une carte. Après un KO, la première carte encore debout entre automatiquement.');
    const important=mk('p',null,'adc-team-msg');important.setAttribute('role','status');
    const row=mk('div',null,'adc-team-footer');
    const initial=form(); let slot=0; let trio=initial.slice();
    const saveTeam=button('Valider le trio',()=>{
      if(trio.length!==3||new Set(trio.map(x=>x.card.id)).size!==3) return;
      state.career.squad=trio.map(x=>x.card.id);
      state.sel=trio.find(x=>!x.loan)?.card.id || state.sel;
      const saved=save(); dialog.close(); render(); $('pick-card').focus();
      if(!saved) toast('Trio utilisable pour cette session, mais non sauvegardé.');
    },'btn-go');
    row.append(saveTeam,button('Annuler',()=>dialog.close()));
    const presets=nodeOr('details','adc-presets');presets.append(mk('summary','Formations enregistrées (3 places)'));
    const presetsGrid=nodeOr('div','adc-presets-grid');presets.append(presetsGrid);
    function paintPresets(){
      presetsGrid.replaceChildren(...state.career.presets.map((ids,i)=>{
        const box=nodeOr('article','adc-preset');box.append(mk('b',`Formation ${i+1}`),mk('p',ids.length?ids.map(id=>byId[id]?.name||'Carte indisponible').join(' · '):'Place libre'));
        const actions=nodeOr('div','adc-preset-actions');
        const load=button('Charger',()=>{
          trio=P.formation(ids,ids[0],state.owned,byId,IMG);slot=0;
          important.textContent=`Formation ${i+1} chargée dans l’éditeur. Valide pour la jouer.`;redraw();order.children[0]?.firstElementChild.focus();
        });load.disabled=ids.length!==3;
        const store=button(ids.length?'Enregistrer ici':'Mémoriser ce trio',()=>{
          if(trio.length!==3)return;
          const old=state.career.presets[i];state.career.presets[i]=trio.map(x=>x.card.id);
          if(!save()){state.career.presets[i]=old;important.textContent='Impossible de sauvegarder la formation.';return;}
          important.textContent=`Formation ${i+1} enregistrée.`;paintPresets();presetsGrid.children[i].querySelector('button')?.focus();
        });store.disabled=trio.length!==3||!saveReadable;
        actions.append(load,store);box.append(actions);return box;
      }));
    }
    function redraw(){
      order.replaceChildren(...trio.map(({card:c,loan},i)=>{
        const el=mk('li');
        const b=button(`${i+1} · ${c.name}${loan?' (prêt)':''}`,()=>{slot=i;redraw();order.children[i].firstElementChild.focus();});
        b.setAttribute('aria-pressed',String(i===slot)); el.append(b); return el;
      }));
      paintPresets();
      const norm=v=>v.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
      const q=norm(search.value.trim());
      const found=POOL.filter(c=>IMG[c.id]&&state.owned[c.id]&&(filter.value==='all'||c.rarity===filter.value)
        &&(!q||norm(c.name+' '+c.anime).includes(q))).sort((a,b)=>P.tier(b)-P.tier(a)||a.name.localeCompare(b.name,'fr'));
      results.replaceChildren(...found.slice(0,75).map(c=>{
        const selected=trio.findIndex(x=>x.card.id===c.id);
        const b=button('',()=>{
          if(selected>=0) [trio[slot],trio[selected]]=[trio[selected],trio[slot]];
          else trio[slot]={card:c,loan:false};
          const assigned=slot;
          important.textContent=`${c.name} à la place ${assigned+1}.`; redraw(); order.children[assigned].firstElementChild.focus();
        });
        b.append(mk('b',c.name),mk('span',`${c.anime} · ${format(c)}${selected>=0?' · Place '+(selected+1):''}`),mk('span',`Appui : ${E.assistFor(c).name} · ${E.assistFor(c).text}`));
        return b;
      }));
      if(!found.length) results.append(mk('p','Aucune carte possédée ne correspond.'));
      else if(found.length>75) results.append(mk('p','Affinez la recherche pour voir les autres cartes.'));
      saveTeam.disabled=trio.length!==3;
    }
    search.oninput=redraw; filter.onchange=redraw; search.autocomplete='off';
    dialog.append(title,note,order,presets,selectors,important,results,row);
    dialog.addEventListener('close',()=>dialog.remove()); document.body.append(dialog); redraw(); dialog.showModal();
  }
  function render(){
    const lobby=$('lobby'), group=form(), paused=window.AdcArena?.canResume(), level=P.LEVELS[state.career.level], next=P.LEVELS[P.unlocked(state.career)+1];
    lobby.innerHTML=`<section class="qg-team" aria-labelledby="qg-team-title">
      <header class="qg-sector"><span>01 · TON ESCOUADE</span><h2 id="qg-team-title">Ton trio</h2><p id="qg-team-line">Une tête. Deux réserves.</p></header>
      <div class="adc-lobby-team" id="lobby-team"></div>
      <button class="btn-sec" id="pick-card" type="button">Modifier le trio</button>
      </section>
      <section class="lobby-info qg-challenge" aria-labelledby="qg-duel-title">
      <header class="qg-sector"><span>02 · FACE AU BOT</span><h2 id="qg-duel-title">Défier l’arène</h2><p>Arène des trios · 3 contre 3</p></header>
      <div class="lobby-actions"><button class="btn-go" id="go" type="button">Lancer le duel</button></div>
      <p id="duel-loading" class="lobby-desc" role="status" hidden></p>
      <div id="lobby-rank" class="adc-rank"></div><div class="adc-rivals" id="lobby-rivals"></div>
      <section class="adc-target" id="lobby-target" aria-label="Prochaine récompense et carte visée"></section>
      </section>
      <aside class="qg-operation" aria-label="Progression et recrutement">
      <section class="adc-career-board" id="lobby-career"></section><section class="adc-recruits" id="lobby-recruits" tabindex="-1" aria-label="Bureau de recrutement"></section>
      </aside>`;
    const select=mk('select'); select.setAttribute('aria-label','Niveau de l’arène');
    P.LEVELS.forEach((r,i)=>{const o=mk('option',i>P.unlocked(state.career)?`${r.name} (${r.min} points requis)`:r.name);o.value=i;o.disabled=i>P.unlocked(state.career);select.append(o);});
    select.value=state.career.level;
    select.onchange=()=>{state.career.level=Number(select.value);save();render();$('lobby-rank').querySelector('select').focus();};
    const line=next?`${state.career.points}/${next.min} pts vers ${next.name}`:`${state.career.points} pts · série record ${state.career.best}`;
    const meter=mk('progress');meter.max=next?.min||Math.max(1,state.career.points);meter.value=state.career.points;meter.setAttribute('aria-label',line);
    $('lobby-rank').append(select,mk('span',line),meter,mk('small',level.subtitle));
    if(state.career.emblem && DUEL_BASE_CARDS.some(c=>c.anime===state.career.emblem) && DUEL_BASE_CARDS.filter(c=>c.anime===state.career.emblem).every(c=>state.owned[c.id]))
      $('lobby-rank').append(mk('small',`✦ Emblème ${state.career.emblem}`,'adc-emblem'));
    $('lobby-team').replaceChildren(...group.map(({card:c,loan},i)=>{
      const p=mk('div',null,'adc-lobby-unit');p.dataset.index=i;
      const art=mk('div',null,'qg-squad-card');art.setAttribute('aria-hidden','true');art.append(cardFront(c,state.owned[c.id]?.n||1));
      const base=mk('div',null,'qg-podium');base.setAttribute('aria-hidden','true');
      const label=mk('span',(i===0?'Tête d’équipe':`Réserve ${i}`)+(loan?' · prêt':''),'qg-unit-role');
      p.append(label,art,base,mk('b',c.name),mk('small',format(c)));return p;
    }));
    const rival=mk('select');rival.setAttribute('aria-label','Choisir une escouade rivale');
    P.STANCES.forEach((x,i)=>{const o=mk('option',x.name);o.value=i;rival.append(o);});
    const auto=mk('option','Faire tourner les rivaux');auto.value=-1;rival.prepend(auto);rival.value=state.career.rival;
    rival.onchange=()=>{state.career.rival=Number(rival.value);save();render();$('lobby-rivals').querySelector('select').focus();};
    const i=state.career.rival>=0?state.career.rival:state.career.bouts%P.STANCES.length;
    const style=P.STANCES[i], record=state.career.records[state.career.level][i];
    $('lobby-rivals').append(rival,mk('span',style.plan),mk('small',record?.wins?`Record ici : ${record.turns} actions · ${record.survivors}/3 debout · ${record.wins} V`:'Aucune victoire enregistrée ici.'));
    if(paused){
      $('go').textContent='Reprendre le duel';
      $('go').append(mk('small',`${state.arenaRun.moves.length} actions sauvegardées`));
      $('go').onclick=()=>window.AdcArena.resume();
      const row=nodeOr('div','adc-abandon');
      row.append(button('Abandonner la partie en pause',()=>{
        row.replaceChildren(mk('p','Les actions de ce duel seront perdues. Ta collection, tes crédits et tes records ne changent pas.'),
          button('Confirmer l’abandon',()=>window.AdcArena.abandon()),button('Garder la partie',render));
      }));$('lobby-target').after(row);
    }else{
      $('go').append(mk('small',`Victoire : +${fm(P.nextReward(state.career).credits)} crédits minimum`));
      $('go').disabled=group.length!==3;
      $('go').onclick=()=>window.AdcArena.open(form());
    }
    $('pick-card').onclick=edit;
    targetStatus($('lobby-target'));careerBoard($('lobby-career'));recruits($('lobby-recruits'));
  }
  document.querySelectorAll('button[data-qg-target]').forEach(control=>{
    control.addEventListener('click',()=>{
      if(control.hasAttribute('data-qg-edit')) return $('pick-card')?.click();
      const target=$(control.dataset.qgTarget);
      if(!target) return;
      target.focus({preventScroll:true});
      if(control.hasAttribute('data-qg-home')) window.scrollTo({top:0,behavior:'instant'});
      else target.scrollIntoView({block:'start',behavior:'instant'});
    });
  });
  window.AdcLobby={render,form,format,aimFor,offerPath,doRecruit};
})();
