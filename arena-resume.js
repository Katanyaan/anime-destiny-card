/* Reprise déterministe : on rejoue les choix acceptés, sans image ni exécution de texte. */
(function (root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./duel-engine.js'));
  else root.AdcResume=factory(root.AdcDuel);
})(globalThis,function(E){
  'use strict';
  const VERSION=1, MAX_STEPS=512;
  const idOK=id=>typeof id==='string'&&/^[a-z0-9_-]{1,70}$/.test(id);
  const id3=ids=>Array.isArray(ids)&&ids.length===3&&ids.every(idOK)&&new Set(ids).size===3;
  const isAction=action=>typeof action==='string'&&(/^relay:[0-2]$|^assist:[0-2]$/.test(action)||Object.hasOwn(E.COST,action));
  function fingerprint(cards){
    return JSON.stringify(cards.map(c=>[c.id,c.name,c.anime,c.rarity,...(c.tags||[]),c.kit.basic,c.kit.special,c.kit.type,c.kit.status]));
  }
  function create(player,bot,level,rival){
    return {version:VERSION, player:player.map(c=>c.id), bot:bot.map(c=>c.id), signature:fingerprint([...player,...bot]), level,rival,started:false,moves:[]};
  }
  function valid(raw){
    return !!(raw&&raw.version===VERSION&&id3(raw.player)&&id3(raw.bot)&&typeof raw.signature==='string'&&raw.signature.length<=2200
      &&Number.isInteger(raw.level)&&raw.level>=0&&raw.level<=2&&Number.isInteger(raw.rival)&&raw.rival>=0&&raw.rival<=3
      &&typeof raw.started==='boolean'&&Array.isArray(raw.moves)&&raw.moves.length<=MAX_STEPS&&(raw.started||!raw.moves.length)&&raw.moves.every(isAction));
  }
  function restore(raw,player,bot){
    if(!valid(raw)||raw.signature!==fingerprint([...player,...bot]))return null;
    let game=E.create(player,bot), history=[];
    for(const action of raw.moves){
      const next=E.play(game,game.turn,action,game.step);
      if(next===game||next.winner)return null;
      history.push([game,next]);game=next;
    }
    return {game,history};
  }
  function advance(raw,action){
    return {...raw,started:true,moves:[...raw.moves,action]};
  }
  return {create,valid,restore,advance};
});
