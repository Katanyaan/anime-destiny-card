/* ADC — Noyau des cartes personnalisées, modifications et cadrages */
(()=>{
  const K='adc_custom', KF='adc_frames', RA=['common','rare','epic','prime','vega','nemesis','supernova'], TG='CSFLR',
  rd=k=>{try{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&typeof x==='object'?x:{}}catch(e){return{}}},
  tx=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,' ').replace(/"/g,'”').replace(/'/g,'’').replace(/\s+/g,' ').trim().slice(0,n),
  hx=s=>/^#[0-9a-f]{6}$/i.test(s)?s:'#0f172a',
  oi=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9_]{0,39}$/.test(s),
  im=s=>typeof s==='string'&&s.length<2.5e6&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)?s:null,
  cl=(v,a,b)=>Math.min(b,Math.max(a,+v||0)),
  r2=v=>Math.round(v*100)/100,
  fr=a=>Array.isArray(a)&&a.length===3?[r2(cl(a[0],0,100)),r2(cl(a[1],0,100)),r2(cl(a[2]||1,1,3))]:null,
  tg=t=>Array.isArray(t)&&t.length>=2&&t[0]!==t[1]&&TG.includes(t[0])&&TG.includes(t[1])?[t[0],t[1]]:null,
  part=e=>{
    const o={}; if(!e||typeof e!=='object') return o;
    ['name','anime'].forEach(k=>{const v=tx(e[k],40); if(v) o[k]=v;});
    if(typeof e.desc==='string') o.desc=tx(e.desc,140);
    const MR={king:'supernova',dark:'nemesis',star:'vega'};const er=MR[e.rarity]||e.rarity;if(RA.includes(er)) o.rarity=er;
    if(tg(e.tags)) o.tags=tg(e.tags);
    if(e.hair) o.hair=hx(e.hair);
    return o;
  },
  san=r=>{
    const d={cards:[],edits:{},imgs:{},frames:{}};
    if(!r||typeof r!=='object') return d;
    (Array.isArray(r.cards)?r.cards:[]).forEach(c=>{
      if(!c||!oi(c.id)||d.cards.some(x=>x.id===c.id)) return;
      const p=part(c);
      if(p.name&&p.anime&&p.rarity) d.cards.push({id:c.id,name:p.name,anime:p.anime,rarity:p.rarity,tags:p.tags||['F','C'],hair:p.hair||'#0f172a',desc:p.desc||''});
    });
    for(const k of['edits','imgs','frames']){
      if(r[k]&&typeof r[k]==='object'){
        for(const id in r[k]){
          if(!oi(id)) continue;
          const v=r[k][id];
          if(k==='edits'){const p=part(v); if(Object.keys(p).length) d.edits[id]=p;}
          else if(k==='imgs'){if(im(v)) d.imgs[id]=v;}
          else if(v&&typeof v==='object'){const o={};['c','a'].forEach(m=>{const f=fr(v[m]);if(f)o[m]=f});if(o.c||o.a)d.frames[id]=o;}
        }
      }
    }
    return d;
  };
  const A=window.ADC={
    base:new Set(), orig:{}, oimg:{}, tx, hx, san,
    data:san(Object.assign({},rd(K),{frames:rd(KF)})),
    css(){
      return Object.entries(this.data.frames).map(([id,m])=>[['c','html .fr .portrait-box'],['a','html .av']].map(([k,t])=>m[k]?`${t} img[data-c="${id}"]{object-position:${m[k][0]}% ${m[k][1]}%;transform-origin:${m[k][0]}% ${m[k][1]}%;transform:scale(${m[k][2]});-webkit-mask-image:none;mask-image:none}`:'').join('')).join('\n');
    },
    paint(){this.st.textContent=this.css()},
    persist(){
      try{
        localStorage.setItem(K,JSON.stringify({cards:this.data.cards,edits:this.data.edits,imgs:this.data.imgs}));
        localStorage.setItem(KF,JSON.stringify(this.data.frames));
        return true;
      }catch(e){return false;}
    },
    applyPool(P){
      const d=this.data;
      P.forEach(c=>{this.base.add(c.id);this.orig[c.id]={name:c.name,anime:c.anime,rarity:c.rarity,tags:c.tags.slice(),hair:c.hair,desc:c.desc}});
      P.forEach(c=>{if(d.edits[c.id])Object.assign(c,d.edits[c.id])});
      d.cards=d.cards.filter(c=>!this.base.has(c.id));
      d.cards.forEach(c=>P.push(c));
    },
    applyImg(I,B,S){
      const d=this.data;
      for(const id in d.imgs) if(B[id]){this.oimg[id]=I[id];I[id]=d.imgs[id];}
      for(const k in S.owned) if(!B[k]) delete S.owned[k];
      if(!B[S.sel]) S.sel=B.yuno_star?'yuno_star':Object.keys(S.owned)[0]||null;
    }
  };
  A.st=document.createElement('style');
  document.head.appendChild(A.st);
  A.paint();
  addEventListener('pagehide',()=>A.persist());
})();