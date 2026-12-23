/* Arène 3v3. Animation, commandes, timing et retours visibles. */
(() => {
  'use strict';
  const E=window.AdcDuel, C=window.AdcCanon, P=window.AdcCareer, S=window.AdcArenaSound, R=window.AdcResume;
  const sides=['player','bot'], opposite=side=>side==='player'?'bot':'player';
  const arena=$('duel-screen'), actions=[...$('duel-actions').querySelectorAll('button')];
  let match=null, pending=null, serial=0, loadRequest=null, keyboardAction=null;
  const node=(tag,cls,text)=>{
    const element=document.createElement(tag); if(cls)element.className=cls; if(text!=null)element.textContent=text; return element;
  };
  const stroke=(el,name)=>{el.classList.remove(name);void el.offsetWidth;el.classList.add(name);};
  const kitFor=c=>({...c,kit:C.kit(c.id)});
  const bases=Object.fromEntries(DUEL_BASE_CARDS.map(c=>[c.id,c]));
  function resumeData(){
    const raw=state.arenaRun;
    if(!R.valid(raw))return null;
    const player=raw.player.map(id=>byId[id]), bot=raw.bot.map(id=>bases[id]);
    if(player.some(c=>!c||!IMG[c.id])||bot.some(c=>!c||!DUEL_BASE_ART[c.id]))return null;
    const copied=R.restore(raw,player.map(kitFor),bot.map(kitFor));
    return copied?{...copied,player,bot,raw}:null;
  }
  function saveRun(){
    if(!match||match.practice)return;
    state.arenaRun=match.game.winner?null:match.run;
    match.saved=save();
  }
  function abandon(){
    if(!resumeData())return;
    const raw=state.arenaRun;state.arenaRun=null;
    if(!save()){state.arenaRun=raw;toast('La partie en pause a été conservée : stockage indisponible.');return;}
    ui();toast('Duel abandonné. Aucun crédit ni résultat ajouté.');
  }
  const shortText=(x,max=35)=>x.length>max?x.slice(0,max-1)+'…':x;
  function loadArt(src,timeout=5300){
    if(!src)return Promise.resolve(null);
    return new Promise(resolve=>{
      const image=new Image();let done=false;
      const finish=ok=>{if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;if(!ok)image.removeAttribute('src');resolve(ok?image:null);};
      const timer=setTimeout(()=>finish(false),timeout);
      image.onload=()=>finish(image.naturalWidth>0&&image.naturalHeight>0);image.onerror=()=>finish(false);image.decoding='async';image.src=src;
    });
  }
  function fighter(side,c,image,f){
    const root=node('article','adc-fighter');root.dataset.side=side;root.dataset.card=c.id;
    const header=node('h2','',side==='player'?'TON ACTIF':'ACTIF DU BOT');
    const slot=node('div','duel-card-slot');
    const display=cardFront(c,side==='player'?(state.owned[c.id]?.n||1):1,image.cloneNode());
    display.querySelector('.desc')?.remove();slot.append(display);
    const details=node('div','adc-card-details');
    const hpText=node('span','adc-hp-number'), hpTitle=node('div','adc-hp-label');hpTitle.append(node('span','','Points de vie'),hpText);
    const hp=node('progress','adc-hp');hp.max=f.maxHp;hp.setAttribute('aria-label','Points de vie de '+c.name);
    const focus=node('div','adc-focus'), focusCount=node('span','adc-focus-count');
    const pips=Array.from({length:E.FOCUS},()=>node('i')), gauge=node('span','adc-focus-pips');gauge.setAttribute('aria-hidden','true');gauge.append(...pips);
    const focusInfo=node('span','adc-focus-info');focusInfo.append(gauge,focusCount);focus.append(node('span','','Concentration'),focusInfo);
    const kitInfo=node('p','adc-kit',f.kit.special);
    if(f.kit.status==='variante non corroborée')kitInfo.title='Personnage de base sourcé. Variante précise non confirmée.';
    const effect=node('p','adc-effect'), damage=node('span','adc-impact');damage.setAttribute('aria-hidden','true');
    details.append(hpTitle,hp,focus,kitInfo,effect);root.append(damage,header,slot,details);
    return {root,hpText,hp,focusCount,pips,effect,damage,slot};
  }
  function board(){
    for(const side of sides){
      const f=match.game.fighters[side], i=match.game.active[side];
      if(match.view[side]?.root.dataset.card!==f.id){
        const entry=match.roster[side][i];
        const view=fighter(side,entry.card,entry.image,f);
        if(match.view[side]) match.view[side].root.replaceWith(view.root);
        match.view[side]=view;
      }
    }
  }
  function reserves(allowed){
    const region=$('duel-reserves'), s=match.game;
    /* Reuse the board between moves. Swap its visual cards only when an active changes. */
    const key=sides.map(side=>match.view[side].root.dataset.card).join('/');
    const rebuild=match.reserveKey!==key;
    if(rebuild){
      const groups=[];
      for(const side of ['bot','player']){
        const pane=node('section','adc-reserve-side');pane.dataset.side=side;
        pane.append(node('h3'));
        const row=node('div','adc-reserve-roster');
        s.squads[side].forEach((f,i)=>{
          const shell=node('div','neon-unit');
          const entry=match.roster[side][i], view=match.view[side];
          const showingActive=view.root.dataset.card===f.id;
          shell.dataset.lead=String(showingActive);
          if(showingActive)shell.append(view.root);
          else {
            const portrait=node('div','neon-mini-portrait');
            const display=cardFront(entry.card,side==='player'?(state.owned[f.id]?.n||1):1,entry.image.cloneNode());
            display.querySelector('.desc')?.remove();portrait.append(display);
            portrait.setAttribute('aria-hidden','true');shell.append(portrait);
          }
          const cell=node(side==='player'?'button':'div','adc-reserve');
          cell.dataset.slot=i;if(showingActive)cell.classList.add('neon-active-reserve');
          const caption=node('span','neon-unit-status');
          caption.append(node('b','',shortText(f.name,24)),node('small'));cell.append(caption);
          if(side==='player'){
            cell.type='button';const action=`relay:${i}`;
            cell.onclick=()=>resolve('player',action,match.id,match.game.step);
          }
          shell.append(cell);row.append(shell);
        });
        pane.append(row);if(side==='player')pane.append(node('small','adc-relay-count'));
        groups.push(pane);
      }
      region.replaceChildren(...groups);match.reserveKey=key;
    }
    for(const side of sides){
      const pane=region.querySelector(`[data-side="${side}"]`), count=E.living(s.squads[side]);
      pane.querySelector('h3').textContent=`${side==='player'?'Ton trio':'Trio rival'} · ${count}/3`;
      s.squads[side].forEach((f,i)=>{
        const active=i===s.active[side], cell=pane.querySelector(`.adc-reserve[data-slot="${i}"]`);
        cell.parentElement.dataset.ko=cell.dataset.ko=String(!f.hp);cell.dataset.active=String(active);
        cell.querySelector('small').textContent=!f.hp?'KO':active?`Actif · ${f.hp} PV`:`${f.hp} PV · ${f.focus} conc.`;
        if(side==='player'){
          cell.disabled=!allowed.includes(`relay:${i}`);
          cell.setAttribute('aria-label',active?`${f.name}, en jeu, ${f.hp} PV`:f.hp?`Relais vers ${f.name}, ${f.hp} PV. Prend ton tour. La réserve entre avec +1 concentration et 2 de protection.`:`${f.name}, KO`);
        }
      });
      if(side==='player')pane.querySelector('.adc-relay-count').textContent=`${s.relays.player} relais disponibles · un relais prend ton tour`;
    }
  }
  function assists(moves){
    const area=$('duel-assists'), game=match.game;
    const lineup=game.squads.player;
    const head=node('h3','','Appuis de réserve');
    const grid=node('div','adc-assist-grid');
    lineup.forEach((f,i)=>{
      if(i===game.active.player)return;
      const action=`assist:${i}`, b=node('button','adc-assist'), role=E.assistFor(f), p=E.preview(game,'player',action);
      b.type='button';b.disabled=!moves.includes(action);
      b.append(node('b','',f.name),node('span','',role.name+(f.hp&&!f.assisted?` · ${p.amount} dégâts · 1 conc.`:f.hp?' · utilisé':' · KO')));
      if(f.hp&&!f.assisted)b.append(node('small','',role.text));
      b.title=role.text;b.setAttribute('aria-label',`${b.textContent}. ${role.text}.`);
      b.onclick=()=>resolve('player',action,match.id,match.game.step);
      grid.append(b);
    });
    area.replaceChildren(head,grid);
  }
  function traits(f,action){
    if(action==='tactic')return ({F:'Bonus sur un rival à mi-vie',C:'Protection supplémentaire',S:'Récupère 1 conc.',R:'Évite la riposte',L:'Charge une réserve'})[f.tags[0]]||'Effet de style';
    if(action==='special'){
      if(/^asta(?:_|$)/.test(f.id))return 'Traverse garde et protection';
      if(f.id==='tanjirou_kamado_demon_slayer')return 'Ajoute de la protection';
      if(['izuku_king','izuku_midoriya_my_hero_acad','zeta_deku'].includes(f.id))return '+3 dégâts, s’expose ensuite';
      return ({F:'Bonus si tes PV sont à moitié',C:'Ajoute de la protection',R:'Marque le rival',L:'Charge une réserve',S:'Applique son style'})[f.tags[1]]||'Effet de style';
    }
    return '';
  }
  function nextGoal(){
    const aim=window.AdcLobby.aimFor();
    if(!aim)return 'Au QG, choisis ta prochaine carte dans l’album.';
    if(!aim.open)return `${aim.card.name} : accessible dès ${P.LEVELS[aim.required].name}.`;
    return state.cr>=aim.price?`${aim.card.name} : tu peux la recruter au QG.`:`${aim.card.name} : encore ${fm(aim.price-state.cr)} crédits.`;
  }
  function soundUi(){const button=$('duel-sound'); button.setAttribute('aria-pressed',String(S.enabled()));button.textContent=S.enabled()?'Son : oui':'Son : non';}
  function update({deferBoard=false}={}){
    if(!match)return;
    const s=match.game;soundUi();
    if(!deferBoard)board();
    const previewF=side=>deferBoard ? s.squads[side].find(x=>x.id===match.view[side].root.dataset.card)||s.fighters[side] : s.fighters[side];
    for(const side of sides){
      const view=match.view[side], f=previewF(side);
      view.hp.max=f.maxHp;view.hp.value=f.hp;view.hpText.textContent=`${f.hp} / ${f.maxHp}`;
      view.root.dataset.low=String(f.hp/f.maxHp<=.24);view.root.dataset.active=String(s.turn===side&&!match.delay);
      view.focusCount.textContent=`${f.focus}/${E.FOCUS}`;view.pips.forEach((pip,i)=>pip.dataset.lit=String(i<f.focus));
      view.effect.textContent=[f.guarding&&'Garde',f.cover&&`Protection ${f.cover}`,f.counter&&'Riposte',f.marked&&'Marqué +2',f.exposed&&'Exposé +2'].filter(Boolean).join(' · ');
    }
    const end=!!s.winner&&!match.delay, intro=match.intro;
    const turn=match.delay?'transition':s.turn;
    $('duel-round').textContent=intro?'Face-à-face':end?'Terminé':`Tour ${s.step+(match.delay?0:1)}`;
    $('duel-turn').textContent=intro?'Lis les forces en présence':end?(s.winner==='player'?'Victoire !':'Défaite')
      :match.delay?'Résolution du coup':turn==='bot'?'Le bot réfléchit…':'À toi de jouer';
    arena.dataset.turn=intro?'intro':end?'end':turn;
    arena.dataset.step=s.step;arena.dataset.rival=match.rivalIndex;arena.dataset.level=match.levelIndex;
    $('duel-intro').hidden=!intro;$('duel-command').hidden=intro;$('duel-log-panel').hidden=intro;
    $('duel-intro-note').textContent=match.practice?'Duel amical avec une carte de prêt. Tu joues en premier.':`${match.level.name} · Tu joues en premier. Aucun coup avant ton signal.`;
    $('duel-intro-contract').hidden=match.practice;
    $('duel-intro-contract').textContent=`Contrat : ${P.activeContract(state.career).desc}`;
    $('duel-intro-reward').textContent=match.practice?'Sans gain ni effet sur la partie en pause':`Victoire : +${fm(P.nextReward({...state.career,level:match.levelIndex}).credits)} crédits minimum`;
    $('duel-intro-rival').textContent=`${match.rival.name} · ${match.rival.plan}`;
    $('duel-mode').textContent='3 CONTRE 3 · '+(match.practice?'AMICAL':match.level.name.toUpperCase());
    if(end)arena.dataset.victory=String(s.winner==='player');else delete arena.dataset.victory;
    const moves=match.delay||intro?[]:E.legal(s,'player');
    reserves(moves);
    assists(moves);
    const f=s.fighters.player, type=E.TYPES[f.kit.type];$('duel-type').textContent=type.label;
    const rival=s.fighters.bot;
    const tip=intro||end?'':rival.guarding?'Garde rivale : la feinte la traverse.':rival.counter?'Riposte prête : la feinte évite le renvoi.':
      s.step<4&&f.focus===0?'Attaque pour charger 1, ou garde pour charger 3.':s.step<8?'Les effets sont compris dans les dégâts affichés.':'';
    $('duel-effect-rule').textContent=tip;
    $('duel-tactic-rule').textContent=traits(f,'tactic')+'.';$('duel-special-rule').textContent=traits(f,'special')+'.';
    for(const b of actions){
      const action=b.dataset.action,m=E.preview(s,'player',action),small=b.querySelector('small');b.disabled=!moves.includes(action);
      const label=E.label(f,action), trait=traits(f,action);
      b.querySelector('strong').textContent=label===E.MOVES[action]?'':label;
      if(action==='guard')small.textContent=f.guards?`½ dégâts · ${f.guards} garde${f.guards===1?'':'s'}`:'Garde épuisée';
      else if(action==='counter')small.textContent=f.counter?'Riposte active':'1 conc. · renvoie 4';
      else if(action==='basic')small.textContent=`${m.amount} dégâts${m.gain?' · +1 conc.':''}`;
      else small.textContent=`${m.amount} dégâts · ${m.cost} conc.`;
      if(m.reflect)small.textContent+=` · reçoit ${m.reflect}`;
      const extra=b.querySelector('em');if(extra)extra.textContent=trait;
      b.classList.toggle('adc-will-reflect',!!m.reflect);b.title=trait||small.textContent;
      b.setAttribute('aria-label',`${E.MOVES[action]} : ${label}. ${small.textContent}. ${trait}`);
    }
    $('duel-event').textContent=match.event||'';
    $('duel-actions').hidden=end;$('duel-assists').hidden=end;
    $('duel-command').classList.toggle('adc-command-done',end);
    $('duel-exit').textContent=match.practice?'Retour au QG':'Pause · Retour au QG';
    $('duel-replay').textContent=match.practice?'Rejouer en amical':'Prochain combat';
    $('duel-saved').textContent=match.practice?'Duel hors progression':match.saved===false?'Progression non sauvegardée':end?'Résultat sauvegardé':'Pause disponible à tout moment';
    $('duel-end').hidden=!end;$('duel-exit').hidden=end;$('duel-tally').hidden=!end;
    if(end&&match.practice)$('duel-tally').replaceChildren(node('b','',s.winner==='player'?'Amical gagné':'Amical terminé'),node('span','','Aucun gain attribué. Tu peux viser cette carte dans l’album.'));
    if(end&&match.reward){
      const r=match.reward;
      $('duel-tally').replaceChildren(node('b','',`+${r.credits} crédits`),node('span','',r.promotion?`Promotion · ${r.promotion} ouverte`:
        s.winner==='player'&&r.bonus?`Dont ${r.bonus} de bonus · série actuelle ${state.career.streak}`:'Au QG, les crédits recrutent de nouvelles cartes.'),
        ...(r.done ? [node('span','adc-contract-win',`Contrat réussi : ${r.done.title} · +${r.done.cash} crédits inclus`)] : []),
        node('span','adc-next-result',nextGoal()));
    }
    $('duel-log').replaceChildren(...match.log.slice(-5).reverse().map(line=>node('li','',line)));
  }
  async function open(group, memory=null, practice=false){
    if(group?.length!==3||loadRequest)return;
    const existing=match, button=existing?$('duel-replay'):$('go'), status=existing?$('duel-replay-status'):$('duel-loading');
    const request={};loadRequest=request;button.disabled=true;status.hidden=false;status.textContent='Les deux trios se préparent…';
    const cardList=group.map(x=>x.card), progress=P.normalize(state.career), failed=new Set();
    if(practice)progress.level=0;
    const playerLoading=Promise.all(group.map(async x=>({...x,image:await loadArt(IMG[x.card.id])})));
    let plan, opponent=[], offline=false;
    if(memory){
      plan={cards:memory.bot,level:P.LEVELS[memory.raw.level],profile:P.STANCES[memory.raw.rival],profileIndex:memory.raw.rival};
      opponent=await Promise.all(plan.cards.map(async card=>({card,image:await loadArt(DUEL_BASE_ART[card.id])})));
    }
    for(let attempt=0;!memory&&navigator.onLine&&attempt<2&&loadRequest===request;attempt++){
      plan=P.opponentPlan(cardList,DUEL_BASE_CARDS,DUEL_BASE_ART,C.kit,progress,Math.random,failed);
      opponent=await Promise.all(plan.cards.map(async card=>({card,image:await loadArt(DUEL_BASE_ART[card.id],3500)})));
      if(opponent.length===3&&opponent.every(x=>x.image))break;
      for(const {card,image} of opponent)if(!image)failed.add(card.id);
    }
    if(!memory&&loadRequest===request&&(opponent.length!==3||opponent.some(x=>!x.image))){
      const embedded=DUEL_BASE_CARDS.filter(card=>DUEL_BASE_ART[card.id]?.startsWith('images/'));
      offline=true;status.textContent='Recherche d’un trio rival dans les illustrations incluses…';
      plan=P.opponentPlan(cardList,embedded,DUEL_BASE_ART,C.kit,progress,Math.random,failed);
      opponent=await Promise.all(plan.cards.map(async card=>({card,image:await loadArt(DUEL_BASE_ART[card.id],2600)})));
    }
    const player=await playerLoading;
    if(loadRequest!==request)return;
    loadRequest=null;button.disabled=false;
    if(match!==existing||(!existing&&document.querySelector('#cp:not([hidden]), #ip:not([hidden]), .panel:not([hidden]), dialog[open]'))){status.hidden=true;return;}
    if(player.some(x=>!x.image)||opponent.length!==3||opponent.some(x=>!x.image)){
      const absent=player.filter(x=>!x.image).map(x=>x.card.name).join(', ');
      status.textContent=absent?`Image indisponible : ${absent}. Réessaie ou change la composition.`:'Le trio du bot n’a pas chargé. Réessaie.';return;
    }
    status.hidden=true;clearTimeout(pending);
    const levelIndex=P.LEVELS.indexOf(plan.level), savedRun=memory?.raw||R.create(cardList.map(kitFor),opponent.map(x=>kitFor(x.card)),levelIndex,plan.profileIndex);
    match={id:++serial,roster:{player,bot:opponent},game:memory?.game||E.create(cardList.map(kitFor),opponent.map(x=>kitFor(x.card))),
      log:['Tu commences. Le premier actif rival reçoit 2 concentrations.'],intro:!savedRun.started,delay:false,view:{},level:plan.level,levelIndex,
      rival:plan.profile,rivalIndex:plan.profileIndex,practice,event:'',run:savedRun,recap:{signatures:0,relays:0,assists:0,tricks:0,series:new Set(cardList.map(c=>c.anime)).size}};
    if(offline)match.log.push('Trio rival issu des illustrations incluses.');
    if(memory)for(const [previous,next] of memory.history)remember(previous,next);
    saveRun();
    $('duel-reserves').replaceChildren();$('duel-replay-status').hidden=true;
    $('toast').hidden=true;$('hub').hidden=true;arena.hidden=false;
    update();window.scrollTo({top:0,behavior:'instant'});
    if(match.intro)$('duel-start').focus({preventScroll:true});
    else{$('duel-title').focus({preventScroll:true});if(match.game.turn==='bot')queueBot(match.id,match.game.step);}
  }
  function resume(){
    const saved=resumeData();if(!saved)return;
    open(saved.player.map(card=>({card,loan:!state.owned[card.id]})),saved);
  }
  function practice(card){
    if(!card||!IMG[card.id]||match||loadRequest)return;
    const allies=window.AdcLobby.form().filter(x=>x.card.id!==card.id).slice(0,2);
    open([{card,loan:true},...allies],null,true);
  }
  function home(){
    clearTimeout(pending);loadRequest=null;match=null;keyboardAction=null;
    $('duel-replay').disabled=false;$('duel-replay-status').hidden=true;
    arena.hidden=true;$('hub').hidden=false;ui();window.scrollTo({top:0,behavior:'instant'});$('go').focus({preventScroll:true});
  }
  function activity(side,action,next){
    const view=match.view[side], target=match.view[opposite(side)], p=next.last;
    if(action==='guard'||action==='counter')stroke(view.root,'adc-guarding');
    else if(p.relay<0||p.relay===undefined){
      stroke(view.slot,'adc-strike');stroke(target.root,'adc-struck');
      target.damage.textContent='−'+p.amount;stroke(target.damage,'adc-pop');
      if(action==='special')stroke($('duel-fighters'),'adc-field-hit');
    }
    if(p.reflect){view.damage.textContent='−'+p.reflect;stroke(view.damage,'adc-pop');}
    for(const ko of p.knocked)stroke(match.view[ko.side].root,'adc-knockout');
  }
  function queueBot(tag,step){
    pending=setTimeout(()=>{
      if(match?.id!==tag||match.game.step!==step)return;
      resolve('bot',E.botAction(match.game,match.level.depth,match.rival.lean),tag,step);
    },1030);
  }
  function remember(current,next){
    const p=next.last, {side,action}=p, who=current.fighters[side].name;
    if(side==='player'){
      match.recap.signatures+=Number(action==='special');
      match.recap.relays+=Number(p.relay>=0);
      match.recap.assists+=Number(p.assist>=0);
      match.recap.tricks+=Number(action==='feint'&&(p.broken||current.fighters.bot.counter));
    }
    const effects=[p.heal&&`+${p.heal} PV`,p.guarded&&'paré par la garde',p.broken&&'garde brisée',p.absorbed&&`${p.absorbed} absorbés`,p.setCover&&`protection ${p.setCover}`,p.reflect&&`${p.reflect} renvoyés`,p.setMark&&'rival marqué',p.breakCover&&'protection traversée',p.gain&&`+${p.gain} conc.`,p.benchSlot>=0&&'une réserve chargée',p.exposure&&'s’expose'].filter(Boolean);
    match.event=p.relay>=0?`Relais · ${next.fighters[side].name} entre · +1 conc. et protection 2`:
      p.assist>=0?`Appui de ${current.squads[side][p.assist].name} · ${E.assistFor(current.squads[side][p.assist]).name} · −${p.amount} PV`:
      `${who} · ${E.label(current.fighters[side],action)}${p.amount?' · −'+p.amount+' PV':''}`;
    match.log.push(match.event+(effects.length?' ('+effects.join(', ')+')':''));
    for(const ko of p.knocked)match.log.push(`${ko.name} est KO.`);
    for(const entry of p.replaced)if(!(p.relay>=0))match.log.push(`${entry.name} prend le relais.`);
    if(p.knocked.length)match.event+=` · KO : ${p.knocked.map(x=>x.name).join(', ')}`;
  }
  function resolve(side,action,tag,step){
    if(!match||match.id!==tag||match.delay||match.intro)return;
    const current=match.game, next=E.play(current,side,action,step);
    if(next===current)return;
    const p=next.last;
    match.game=next;match.delay=true;match.run=R.advance(match.run,action);
    remember(current,next);
    if(next.winner&&!match.practice){
      const win=next.winner==='player';state.duel[win?'wins':'losses']++;
      match.reward=P.finish(state.career,win,E.living(next.squads.player),{...match.recap,turns:next.step,level:match.levelIndex,rival:match.rivalIndex,knockouts:3-E.living(next.squads.bot)});
      state.career=match.reward.progress;state.cr+=match.reward.credits;
    }
    saveRun();
    if(match.saved===false&&next.winner)toast('Résultat non sauvegardé dans ce navigateur.');
    update({deferBoard:true});activity(side,action,next);
    if(p.knocked.length)stroke($('duel-event'),'adc-event-ko');
    else if(action==='special')stroke($('duel-event'),'adc-event-special');
    else $('duel-event').classList.remove('adc-event-ko','adc-event-special');
    S.play(p.knocked.length?'ko':p.relay>=0?'relay':p.assist>=0?'assist':action);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pending=setTimeout(()=>{
      if(match?.id!==tag||match.game.step!==next.step)return;
      match.delay=false;
      if(p.knocked.length&&p.replaced.length)match.event=p.replaced.map(x=>x.name+' entre en jeu').join(' · ');
      update();
      if(next.winner){S.play(next.winner==='player'?'win':'loss');$('duel-replay').focus({preventScroll:true});}
      else if(next.turn==='bot')queueBot(tag,next.step);
      else if(keyboardAction&&[document.body,keyboardAction].includes(document.activeElement)){
        const b=keyboardAction.disabled?actions.find(x=>!x.disabled):keyboardAction; keyboardAction=null;b?.focus({preventScroll:true});
      }
    },p.knocked.length&&!reduced?680:270);
  }
  for(const b of actions){
    b.append(node('em','adc-action-trait'));
    b.addEventListener('keydown',e=>{if(e.repeat&&(e.key===' '||e.key==='Enter'))e.preventDefault();});
    b.onclick=e=>{if(match&&!b.disabled&&e.detail<=1){keyboardAction=e.detail===0?b:null;resolve('player',b.dataset.action,match.id,match.game.step);}};
  }
  $('duel-sound').onclick=()=>{S.toggle();soundUi();};
  $('duel-start').onclick=()=>{if(match?.intro){match.intro=false;match.run={...match.run,started:true};saveRun();S.play('start');update();$('duel-turn').focus({preventScroll:true});}};
  $('duel-back').onclick=$('duel-home').onclick=$('duel-exit').onclick=home;
  $('duel-replay').onclick=()=>{if(match?.game.winner)open(match.practice?match.roster.player:window.AdcLobby.form(),null,match.practice);};
  window.AdcArena={open,resume,practice,canResume:()=>!!resumeData(),abandon};
})();
