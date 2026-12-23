/* Son synthétisé local, désactivé par défaut. Aucun média ni réseau. */
(() => {
  'use strict';
  const phrases={
    start:[[147,.00,.13,'triangle',.08],[221,.10,.20,'sine',.09],[294,.20,.23,'triangle',.05]],
    basic:[[170,0,.14,'triangle',.085],[82,.035,.19,'sine',.075]],
    guard:[[379,0,.15,'sine',.065],[565,.045,.15,'sine',.037]],
    counter:[[410,0,.15,'triangle',.055],[260,.045,.13,'sine',.035]],
    tactic:[[250,0,.10,'triangle',.052],[347,.085,.15,'triangle',.045]],
    special:[[120,0,.20,'triangle',.09],[180,.06,.25,'triangle',.065],[508,.12,.15,'sine',.055]],
    feint:[[380,0,.08,'sine',.072],[230,.064,.10,'triangle',.05]],
    relay:[[266,0,.13,'sine',.07],[355,.085,.15,'triangle',.034]],
    assist:[[225,0,.14,'triangle',.07],[338,.065,.14,'sine',.065]],
    ko:[[165,0,.22,'triangle',.065],[73,.12,.28,'sine',.065]],
    win:[[196,0,.21,'triangle',.05],[246,.10,.22,'sine',.06],[294,.20,.24,'triangle',.05],[392,.30,.32,'sine',.07]],
    loss:[[198,0,.23,'triangle',.045],[147,.14,.27,'sine',.05]],
  };
  let ctx=null,on=false;
  try{on=localStorage.getItem('adc_arena_sound')==='on';}catch{}
  function play(name){
    if(!on||!phrases[name])return;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio)return;
      ctx=ctx||new Audio();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      const begin=ctx.currentTime;
      for(const [hz,offset,hold,wave,level] of phrases[name]){
        const osc=ctx.createOscillator(), amp=ctx.createGain(), at=begin+offset;
        osc.type=wave;osc.frequency.setValueAtTime(hz,at);
        if(['basic','ko','special'].includes(name))osc.frequency.exponentialRampToValueAtTime(.53*hz,at+hold);
        amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(level,at+.009);amp.gain.exponentialRampToValueAtTime(.0001,at+hold);
        osc.connect(amp).connect(ctx.destination);osc.start(at);osc.stop(at+hold+.01);
      }
    }catch{}
  }
  function toggle(){
    on=!on;try{localStorage.setItem('adc_arena_sound',on?'on':'off');}catch{}
    if(on)play('guard');
    return on;
  }
  window.AdcArenaSound={play,toggle,enabled:()=>on};
})();
