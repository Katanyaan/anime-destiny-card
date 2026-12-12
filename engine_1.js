const SAVE_KEY='anime_destiny_card_demo_all';
const TAGN={C:'Courage',S:'Stratégie',F:'Force',L:'Lien',R:'Ruse'};
const STN={F:'attaque',S:'magie',R:'esquive',C:'défense',L:'déf. magique'};

window.ADC&&ADC.applyPool(POOL);

const NB_EP=8;
const DEATH_CHANCE=0.006;
const RAR={common:{l:'Commune',m:1,c:'#22c55e',o:5},rare:{l:'Rare',m:1.05,c:'#3b82f6',o:4},epic:{l:'Épique',m:1.08,c:'#8b5cf6',o:3.5},prime:{l:'Prime',m:1.12,c:'#ef4444',o:2},nemesis:{l:'Némésis',m:1.1,c:'#a1a1aa',o:1.5},vega:{l:'Vega',m:1.15,c:'#38bdf8',o:1},supernova:{l:'Supernova',m:1.2,c:'#fde047',o:0}};
const RICON={common:'▪ Commune',rare:'◆ Rare',epic:'❖ Épique',prime:'▲ Prime',nemesis:'☾ Némésis',vega:'★ Vega',supernova:'✵ Supernova'};
/* ===== RÉPARTITION DES RARETÉS =====
   O    : échelle de rareté, de la plus courante à la plus rare (ordre utilisé partout :
          collection, tris, succès, éditeur).
   DROP : chances en % d'obtenir chaque rareté. TABLE UNIQUE (total = 100), utilisée par les
          victoires d'aventure, le tirage quotidien et le tirage supplémentaire.
   Cartes : 1 épique par série (le personnage principal), rare = têtes d'affiche, le reste en commune. */
const O=['common','rare','epic','prime','vega','nemesis','supernova'];
const DROP={common:55,rare:22,epic:10,prime:6.5,vega:3.5,nemesis:2.2,supernova:.8};
const rAtLeast=(r,min)=>O.indexOf(r)<O.indexOf(min)?min:r;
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

/* Bénédictions & malédictions : [nom, poids, effet]. Chaque référence renvoie à un anime présent dans le jeu. */
const B={
  anti:['Épée Anti-Magie',7,'Black Clover · L’ennemi ne peut plus lancer de magie pendant ce combat.'],
  haki:['Haki des Rois',4,'One Piece · Paralyse l’ennemi 2 tours et divise son esquive par 2.'],
  rasen:['Rasengan',8,'Naruto · Inflige 1,5 dégât direct.'],
  getsu:['Getsuga Tenshō',5,'Bleach · Ta vitesse d’attaque est doublée pendant 3 tours.'],
  geass:['Geass',1,'Code Geass · Ton ordre est absolu : l’ennemi s’incline sur-le-champ.'],
  dn:['Death Note',1,'Death Note · Son nom est écrit : il tombe sur-le-champ.'],
  ext:['Extension du Territoire',5,'Jujutsu Kaisen · Son prochain coup rate et il perd 1 vie.'],
  mana:['Béni par le mana',6,'Black Clover · Sa magie est divisée par 2 et le destin t’offre une bénédiction de plus.'],
  ofa:['One For All',2,'My Hero Academia · Toutes tes stats sont doublées pendant 3 tours.'],
  six:['Sixième Œil',1,'Jujutsu Kaisen · Tu deviens invincible et l’ennemi s’effondre.'],
  ange:['Ange protecteur',4,'Un souffle bienveillant te rend 1 vie tous les 3 tours.'],
  kame:['Kamehameha',7,'Dragon Ball · Inflige 2 dégâts directs.'],
  genki:['Genki Dama',3,'Dragon Ball · L’énergie de tous t’habite : inflige 2,5 dégâts directs.'],
  tsuku:['Tsukuyomi',4,'Naruto · Piège l’ennemi 2 tours dans une illusion.'],
  sharingan:['Sharingan',8,'Naruto · Tu lis son prochain coup : il va rater.'],
  ultra:['Ultra Instinct',6,'Dragon Ball · Ton esquive est multipliée par 1,6 pendant ce combat.'],
  nakama:['Pouvoir des Nakama',8,'One Piece · Tes compagnons te soutiennent : +2 vies.'],
  philo:['Pierre Philosophale',2,'Fullmetal Alchemist · +1 vie max et +2 vies.'],
  rct:['Technique Inversée',3,'Jujutsu Kaisen · Ton énergie se retourne contre la douleur : +3 vies.'],
  soleil:['Respiration du Soleil',3,'Demon Slayer · Inflige 3 dégâts directs.'],
  world:['ZA WARUDO',3,'JoJo’s Bizarre Adventure · Le temps s’arrête : l’ennemi est paralysé 3 tours.'],
  titan:['Transformation en Titan',3,'Attack on Titan · Toutes tes stats ×1,5 pendant ce combat.'],
  bankai:['Bankai',6,'Bleach · Ton attaque est multipliée par 1,6 pendant ce combat.'],
  hatsu:['Hatsu',5,'Hunter x Hunter · Ton Nen se déchaîne : attaque ×1,4 pendant ce combat.'],
  gear5:['Gear 5',3,'One Piece · +2 vies et 1,5 dégât direct.']
};
const C={
  suk:['Doigt de Sukuna',4,'Jujutsu Kaisen · +20 % d’attaque, mais tu perds 1 vie et 1 vie max tout de suite.'],
  chain:['Chaînes du Jugement',5,'Ta vitesse d’attaque est réduite de moitié.'],
  mark:['Sceau du Condamné',1,'Tu meurs à la moindre blessure.'],
  inv:['Destin Inversé',5,'La prochaine malédiction se change en bénédiction.'],
  seal:['Âme Scellée',4,'Tu n’attaques qu’un tour sur deux.'],
  chaos:['Chaos Originel',2,'Le destin choisit tes actions en combat.'],
  blood:['Dette de Sang',4,'Toutes tes stats −20 %.'],
  prison:['Prison Millénaire',3,'Jujutsu Kaisen · Tes bénédictions sont bloquées pendant 3 tours de combat.'],
  fus:['Fusion Interdite',5,'Dragon Ball · Double tranchant : tu pourras fusionner 2 bénédictions (1 fois).'],
  rbd:['Return By Death',4,'Re:Zero · Double tranchant : si tu tombes, tu reviens avec toute ta vie (1 fois).'],
  cs:['Sceau Maudit d’Orochimaru',8,'Naruto · Défense −30 %.'],
  kyu:['Rage du Kyubi',5,'Naruto · +40 % d’attaque, esquive −40 %.'],
  shin:['Pacte du Shinigami',4,'Death Note · Ta vie max baisse de 1 tout de suite.'],
  fruit:['Fruit du Démon',7,'One Piece · Esquive −35 %.'],
  mango:['Cécité du Mangekyō',7,'Naruto · Attaque magique −30 %.'],
  hollow:['Hollow Intérieur',5,'Bleach · +30 % d’attaque, défense magique −40 %.'],
  ymir:['Malédiction d’Ymir',2,'Attack on Titan · Ta vie max baisse de 2 tout de suite.'],
  equiv:['Échange Équivalent',4,'Fullmetal Alchemist · Tu perds 1 vie max ; en échange, une bénédiction t’attend à la prochaine épreuve.'],
  grav:['Gravité ×100',6,'Dragon Ball · Vitesse −35 %.'],
  brise:['Zanpakutō Brisé',6,'Bleach · Attaque −30 %.'],
  kairo:['Granit Marin',4,'One Piece · Défense et défense magique −25 %.'],
  ghoul:['Faim de Ghoul',5,'Tokyo Ghoul · +25 % d’attaque, mais défense −25 %.'],
  nen:['Serment et Restriction',5,'Hunter x Hunter · +25 % d’attaque, mais −40 % de crédits gagnés.']
};

const DEST={b:.14,c:.11,fc:.08,decay:.5};   // bénédiction / malédiction par épreuve, malédiction en combat, chute par maillon de chaîne

const LORE={
  anti:'Un éclat de métal noir pend à ta main : il boit toute magie alentour.',
  haki:'Ta volonté se déploie d’un coup, et l’air lui-même plie devant toi.',
  rasen:'Tu comprimes ta force en une sphère tourbillonnante au creux de la paume.',
  getsu:'Une lueur bleue court le long de ta lame, et tes gestes se font éclairs.',
  geass:'Ton regard se teinte de rouge : plus personne ne saura te dire non.',
  dn:'Un carnet noir glisse jusqu’à toi : il suffit d’y écrire un nom.',
  ext:'L’espace autour de toi se referme comme un piège invisible.',
  mana:'Une brume de mana t’enveloppe et se glisse jusque dans ton adversaire.',
  ofa:'Une vague de pouvoir transmis de main en main déferle dans tes muscles.',
  six:'Le monde devient clair comme du cristal : tu vois tout, tu sais tout.',
  ange:'Une présence invisible veille sur toi et referme tes plaies.',
  kame:'Tu rassembles ton énergie entre tes paumes et elle s’embrase.',
  genki:'Les encouragements de tous les êtres vivants montent jusqu’à toi.',
  tsuku:'Un regard rouge croise le sien : la réalité se tord en cauchemar.',
  sharingan:'Tes pupilles s’embrasent : chaque geste adverse te semble au ralenti.',
  ultra:'Ton corps bouge seul, sans pensée, plus vite que ton esprit.',
  nakama:'Les visages de ceux qui t’aiment te reviennent en mémoire et te portent.',
  philo:'Une pierre rouge palpite dans ta poche et irrigue tout ton être.',
  rct:'Ton énergie se retourne contre la douleur et rebâtit ce qui était brisé.',
  soleil:'Ton souffle prend la couleur de l’aube et ta lame, celle du soleil.',
  world:'Le temps suspend son cours : une seconde dure une éternité.',
  titan:'Ta chair fume, s’épaissit, et un colosse s’éveille en toi.',
  bankai:'Ton arme devient plus lourde de sens, et sa vraie forme se révèle.',
  hatsu:'Une aura limpide s’enroule autour de ton poing, prête à frapper.',
  gear5:'Tes pensées deviennent légères comme un jeu : le sol rebondit sous tes pas.',
  suk:'Un doigt desséché, glissé dans ta poche, t’offre sa force… et en réclame le prix.',
  chain:'Des chaînes spectrales s’enroulent autour de tes poignets.',
  mark:'Un sceau sombre se grave sur ta peau : la moindre blessure te sera fatale.',
  inv:'Le destin se fissure et, en rebondissant, se retourne sur lui-même.',
  seal:'Une moitié de ton âme se scelle, tour après tour.',
  chaos:'Le fil de ton destin se brise et danse au gré du hasard.',
  blood:'Une dette ancienne vient réclamer son dû dans ton sang.',
  prison:'Un cube de ténèbres se referme sur tes pouvoirs, le temps d’un combat.',
  fus:'Une danse interdite t’est soufflée à l’oreille : ses promesses ont un prix.',
  rbd:'Un frisson de déjà-vu te traverse : la mort ne t’aura pas du premier coup.',
  cs:'Une morsure noire s’étend sur ton cou et affaiblit ta garde.',
  kyu:'Une fureur étrangère monte en toi, brûlante, et brouille tes réflexes.',
  shin:'Un souffle glacé t’effleure et arrache un instant à ta vie.',
  fruit:'Tu as avalé un fruit à la saveur abominable : ton corps ne répond plus tout à fait.',
  mango:'Une douleur lancinante te brûle les yeux : ta magie se trouble.',
  hollow:'Un masque blanc se plaque un instant sur ton visage : ta rage monte, ta garde tombe.',
  ymir:'Une ombre immense se penche sur toi et te dérobe une part de ta vie.',
  equiv:'Un cercle de transmutation t’ôte une part de toi en échange d’un don à venir.',
  grav:'Le sol s’alourdit d’un coup : chaque pas pèse cent fois plus.',
  brise:'Ta lame se fend dans un bruit de verre : son esprit s’éteint.',
  kairo:'Une pierre de mer froide se glisse contre ta peau et t’ôte ta résistance.',
  ghoul:'Une faim sauvage t’ouvre les sens… et laisse ta garde béante.',
  nen:'Tu as juré, sans le savoir, un serment dont la force se paiera en or.'
};

const STORIES_OLD=[
{t:'Le rituel du démon',b:{n:'le démon',N:'Le démon',em:'👹',hp:5,pp:.6,i:'Le capuchon tombe : un démon aux yeux rouges, de dos, ne t’a pas encore repéré.'},s:[]},
{t:'Le tournoi des champions',b:{n:'le champion',N:'Le champion',em:'🥊',hp:5,pp:.85,i:'Le champion invaincu ajuste ses bandages, concentré. Il ne t’a pas encore remarqué.'},s:[]},
{t:'Le Fléau du lycée',b:{n:'le Fléau',N:'Le Fléau',em:'👺',hp:5,pp:.3,i:'Un Fléau gigantesque tourne le dos, absorbé par sa proie. Il ne t’a pas senti arriver.'},s:[]},
{t:'Les pirates de l’épave',b:{n:'le Capitaine',N:'Le Capitaine',em:'🏴‍☠️',hp:5,pp:.8,i:'Le Capitaine des mers fixe l’horizon, de dos, la main sur son sabre. Il ne t’a pas entendu.'},s:[]},
{t:'Les murs et le colosse',b:{n:'le Titan colossal',N:'Le Titan colossal',em:'🗿',hp:5,pp:.95,i:'Le Titan colossal, immobile au sommet du mur, fume. Il ne t’a pas encore vu.'},s:[]},
{t:'L’examen de la forêt',b:{n:'l’assassin',N:'L’assassin',em:'🎭',hp:5,pp:.7,i:'L’assassin masqué surveille la vallée, de dos. Il ne t’a pas repéré.'},s:[]},
{t:'Le dragon ancestral',b:{n:'le Dragon',N:'Le Dragon',em:'🐉',hp:5,pp:.5,i:'Le dragon ancestral dort, enroulé sur son trésor. Il ne t’a pas senti entrer.'},s:[]},
{t:'Le laboratoire interdit',b:{n:'l’Homonculus',N:'L’Homonculus',em:'🧪',hp:5,pp:.4,i:'L’Homonculus murmure devant sa cuve, de dos. Il ne t’a pas remarqué.'},s:[]},
{t:'La nuit du Hollow',b:{n:'le Hollow',N:'Le Hollow',em:'👁️',hp:5,pp:.3,i:'Un grand Hollow masqué contemple la ville, immobile. Il ne t’a pas senti.'},s:[]}
];
const GEN=[
['Ton maître t’impose un entraînement à la limite de tes forces.',['Tout donner dès le premier jour',.5,'Ton corps encaisse et se renforce.','Tu t’effondres d’épuisement.','s','h'],['Doser ton effort intelligemment',.65,'Tu trouves le bon rythme.','Tu progresses trop lentement.','a','n'],['Lui demander un conseil',.6,'Il te livre un secret de son style.','Il te renvoie à l’entraînement.','a','n']],
['Ton rival te défie en duel devant tout le monde.',['Accepter sur-le-champ',.5,'Ton cri de défi galvanise la foule.','Tu te précipites et il te cueille.','s','h'],['Le provoquer pour le déstabiliser',.55,'Il perd son sang-froid.','Il garde son calme et te touche.','a','h'],['Refuser, ton heure viendra',.7,'Tu gardes tes forces pour plus tard.','Des murmures moqueurs s’élèvent et entament ton moral.','n','n']],
['Un ami d’enfance te rejoint, mais il cache une blessure.',['Insister pour le soigner',.6,'Il t’en est reconnaissant et te soutient.','Il refuse et vous vous disputez.','a','n'],['Respecter son silence',.55,'Il te fait confiance.','Sa blessure s’aggrave dans l’ombre.','n','h'],['Le défier à l’entraînement',.5,'Votre duel vous rapproche.','Il te met au tapis.','s','h']],
['Une île mystérieuse émerge de la brume : on dit qu’elle abrite un trésor.',['Débarquer en pleine nuit',.5,'Personne ne te voit arriver.','Les récifs lacèrent ta barque.','s','h'],['Faire le tour en observant',.65,'Tu repères un passage secret.','Le courant te ballotte.','a','n'],['Attendre le lever du jour',.6,'Tu reprends des forces.','Quelqu’un t’a vu.','n','n']],
['Un vieux maître te propose un pacte : sa technique contre un service.',['Accepter sans condition',.45,'Tu apprends un mouvement redoutable.','Le prix était plus lourd que prévu.','s','h'],['Négocier les termes',.6,'Il t’enseigne la moitié de son art.','Il se vexe et te congédie.','a','n'],['Refuser poliment',.7,'Il sourit : tu as réussi son test.','Il te tourne le dos, déçu.','n','n']],
['Un tournoi de prétendants se tient au pied de la montagne.',['Foncer dans le tas',.5,'Tu bouscules les premiers rangs.','Trois adversaires te tombent dessus.','s','h'],['Observer les combats d’abord',.65,'Tu repères les styles de chacun.','Tu manques ton tour d’inscription.','a','n'],['Chercher un allié',.55,'Un combattant te rejoint.','Tout le monde se méfie de toi.','a','n']],
['Un traître se cache dans ton groupe : l’un de tes compagnons n’est pas celui qu’il prétend.',['Le piéger avec un faux plan',.5,'Il tombe dans ton filet.','Il a deviné ta manœuvre.','s','h'],['Surveiller discrètement',.6,'Tu repères son manège.','Il s’en rend compte.','a','n'],['Lui faire confiance malgré tout',.4,'Il se confie et change de camp.','Il te poignarde dans le dos.','s','h']],
['Une explosion d’énergie secoue la ville : un pouvoir inconnu vient de s’éveiller en toi.',['Le canaliser de force',.45,'Tu le maîtrises sur un instant.','Il te brûle de l’intérieur.','s','h'],['Méditer pour l’apaiser',.65,'Ton souffle se calme.','Tu perds le fil.','a','n'],['Demander l’aide d’un ancien',.6,'Il t’explique la source du pouvoir.','Il est introuvable.','a','n']],
['La princesse du village est kidnappée en pleine fête.',['Poursuivre les ravisseurs à pied',.5,'Tu les rattrapes à temps.','Tu perds leur trace dans la forêt.','s','h'],['Chercher des indices sur place',.65,'Tu trouves un insigne laissé par les bandits.','Les villageois te bousculent.','a','n'],['Rassembler un groupe de volontaires',.55,'Dix villageois te suivent.','Personne n’ose s’opposer à eux.','n','n']],
['Une pluie de météores tombe : l’un d’eux contient une arme ancienne.',['Plonger dans le cratère',.5,'Tu la saisis avant les autres.','Elle t’explose entre les mains.','s','h'],['Étudier sa trajectoire',.65,'Tu arrives le premier au bon endroit.','Tu te trompes de cratère.','a','n'],['Laisser les autres se battre',.55,'Tu récupères le butin plus tard.','Il ne reste plus rien.','n','n']],
['Ton équipe est coincée dans une forteresse : les murs se referment.',['Briser un mur à mains nues',.45,'Le mur cède.','Tu te blesses les poings.','s','h'],['Chercher un mécanisme caché',.6,'Un levier ouvre un passage.','Tu fais tomber une grille.','a','h'],['Attendre la fin du piège',.5,'Le mécanisme s’arrête seul.','Le plafond se rapproche encore.','n','h']],
['Un shinobi légendaire passe en ville : il accepte de t’observer une journée.',['Lui montrer ton meilleur coup',.5,'Il approuve d’un hochement de tête.','Il esquive sans effort.','s','n'],['Lui poser mille questions',.6,'Il te répond à demi-mot.','Il t’ignore, agacé.','a','n'],['Le suivre en silence',.55,'Tu apprends en regardant.','Il te sème.','a','n']],
['Un sceau ancien libère une aura écrasante dans la grotte.',['Avancer malgré la pression',.45,'Ta volonté repousse l’aura.','Tu tombes à genoux.','s','h'],['Reculer et chercher une autre entrée',.65,'Tu trouves un passage dérobé.','Tu t’égares.','a','n'],['Apposer ta main sur le sceau',.4,'Il reconnaît ta force.','Il te rejette violemment.','s','h']],
['Un orage éclate pendant la nuit : les compagnons se disputent sur la marche à suivre.',['Imposer ta décision',.5,'Ils te suivent, rassurés.','Ils se braquent contre toi.','s','n'],['Proposer un vote',.65,'Le groupe retrouve son unité.','Personne n’est d’accord.','n','n'],['Partir seul en éclaireur',.5,'Tu découvres un abri sûr.','La foudre frappe près de toi.','a','h']],
['Un enfant des rues te supplie de l’entraîner.',['L’accepter comme élève',.6,'Il t’apprend autant que tu lui apprends.','Il te vole ta bourse.','a','n'],['Le tester d’abord',.55,'Il sort vainqueur de ton épreuve.','Il se blesse et s’enfuit.','n','n'],['Lui donner un conseil et partir',.65,'Il t’en est reconnaissant.','Il te suit malgré tout.','n','n']],
['Un monstre de rang inférieur attaque un convoi de marchands.',['Charger de front',.55,'Tu le terrasses en un coup.','Il te griffe au passage.','s','h'],['Le distraire avec un objet brillant',.6,'Il lâche les marchands.','Il se tourne vers toi.','a','h'],['Utiliser un piège de fortune',.5,'Il tombe dedans.','Le piège se retourne contre toi.','s','h']],
['Tu découvres un parchemin décrivant une technique interdite.',['L’apprendre en secret',.45,'Tu en maîtrises les bases.','Elle te consume un instant.','s','h'],['Le montrer à ton maître',.6,'Il t’explique ses dangers.','Il le brûle sous tes yeux.','a','n'],['Le cacher pour plus tard',.7,'Il pourrait servir.','On le trouve dans ton sac.','n','n']],
['Un banquet de victoire est organisé, mais un rire inquiétant monte de la cuisine.',['Inspecter la cuisine armé',.5,'Tu surprends un empoisonneur.','Une bagarre éclate sans raison.','s','h'],['Goûter chaque plat avec méfiance',.6,'Tu repères le plat piégé.','Tu t’empoisonnes légèrement.','a','h'],['Profiter du festin',.55,'Tu reprends des forces.','Tu t’endors à table.','n','n']],
['Un pont suspendu au-dessus du vide est gardé par un duelliste.',['Le défier au centre du pont',.5,'Il tombe dans le ravin.','Tu glisses sur une planche.','s','h'],['Lui proposer un duel d’adresse',.6,'Tu gagnes son respect et le passage.','Il rit de ta proposition.','a','n'],['Chercher un autre passage',.55,'Tu trouves un gué.','Tu perds une demi-journée.','n','n']],
['Une rivale redoutable te propose de faire équipe le temps d’une mission.',['Accepter son offre',.55,'Elle se révèle une alliée précieuse.','Elle t’abandonne en pleine mission.','a','h'],['La tester avant de décider',.6,'Elle t’impressionne.','Elle t’envoie au tapis.','n','h'],['Refuser, tu avances seul',.6,'Tu gardes la gloire pour toi.','Tu regrettes déjà ce choix.','n','n']],
['Le ciel s’assombrit : une éclipse affaiblit tous les combattants de la région.',['Profiter de l’obscurité pour avancer',.5,'Personne ne te voit passer.','Tu t’égares dans le noir.','s','h'],['Attendre la fin de l’éclipse',.65,'Tu retrouves toutes tes forces.','Des maraudeurs t’encerclent.','n','h'],['Méditer sous la lune noire',.55,'Ton énergie se condense.','Tes pensées se brouillent.','a','n']],
['Un colosse de pierre garde l’entrée du temple.',['L’escalader jusqu’à la tête',.45,'Tu atteins son point faible.','Il te balaie d’un revers.','s','h'],['Résoudre l’énigme gravée à ses pieds',.65,'Il s’écarte, apaisé.','Tu te trompes, et la statue gronde.','a','n'],['Le contourner par les remparts',.55,'Tu entres sans bruit.','Une sentinelle t’aperçoit.','n','h']],
['Tu croises le chemin d’un ancien élève de ton maître, amer et solitaire.',['Lui tendre la main',.6,'Il te confie un secret.','Il te repousse froidement.','a','n'],['L’affronter à la loyale',.5,'Tu gagnes son estime.','Il prend le dessus sans ménagement.','s','h'],['L’ignorer',.65,'Tu continues sans histoire.','Il te défie par-derrière.','n','h']],
['La nuit avant la bataille, tu repenses à ceux que tu as juré de protéger.',['T’entraîner jusqu’à l’aube',.5,'Ta détermination est à son comble.','Tu es épuisé au matin.','s','h'],['Écrire une lettre à tes proches',.7,'Ton cœur s’apaise.','Les mots te manquent.','a','n'],['Dormir pour être en forme',.65,'Tu te lèves reposé.','Des cauchemars t’agitent.','n','n']],
['Une source chaude cache un esprit farceur qui te défie à la course.',['Accepter le défi',.5,'Tu le dépasses au dernier virage.','Il te fait trébucher dans l’eau glacée.','s','h'],['Négocier une revanche',.6,'Il rit et te livre un secret.','Il disparaît en se moquant.','a','n'],['Contourner la source',.65,'Tu gagnes du temps.','Tu te perds dans la brume.','n','n']],
['Ton équipe trouve une carte menant au repaire d’un clan rival.',['Infiltrer le repaire de nuit',.45,'Tu repères leur point faible.','Une alarme retentit.','a','h'],['Envoyer un éclaireur',.6,'Il revient avec des infos précieuses.','Il ne revient pas à temps.','a','n'],['Attendre le lever du jour',.55,'Tu surprends les sentinelles endormies.','Ils t’ont repéré pendant l’attente.','s','n']],
['Un vieux forgeron propose de réparer ton arme en échange d’une promesse.',['Promettre sans poser de questions',.5,'Ton arme brille d’un éclat neuf.','La promesse te pèse déjà.','s','h'],['Marchander le prix',.55,'Il t’offre un bon prix.','Il te chasse de l’atelier.','n','n'],['Réparer toi-même',.45,'Tu apprends son art.','Tu t’entailles la main.','a','h']],
['Un cri monte d’un navire en feu : l’équipage est piégé à bord.',['Plonger à travers les flammes',.45,'Tu sauves les premiers marins.','Les flammes te brûlent.','s','h'],['Éteindre le feu par la base',.55,'Le feu faiblit enfin.','L’eau te repousse.','a','n'],['Guider l’équipage vers l’avant',.65,'Tous gardent leur calme.','La panique gagne le pont.','n','h']]
];
const STORIES=[
{t:'Le village de Hana',b:{n:'le Seigneur démon',N:'Le Seigneur démon',em:'👹',hp:5,pp:.6,i:'Sur la place, le Seigneur démon, de dos, fixe le puits où dort son sceau. Il ne t’a pas encore repéré.'},s:[
['Tu arrives au village de Kazan quand les cloches sonnent à toute volée : une mère hurle, sa petite Hana a disparu pendant la nuit.',['Interroger la mère',.6,'Elle te parle d’un bruit de griffes sous sa fenêtre.','Elle sanglote trop pour répondre.','a','n'],['Fouiller la chambre de Hana',.55,'Tu trouves une plume noire sur le rebord.','Tu ne trouves que des jouets.','a','n'],['Faire le tour du village',.5,'Les villageois te regardent enfin comme un espoir.','Personne ne veut te parler.','n','n']],
[['Tu tiens une piste :','Tu n’as presque rien, mais','des petites traces de pas, mêlées à des empreintes griffues, filent vers la forêt.'],['Les suivre à toute vitesse',.5,'Tu gagnes du terrain sur les ravisseurs.','Tu dérapes dans la boue.','s','h'],['Faire allumer des torches au village',.6,'Les villageois suivent à distance, rassurés.','Les torches t’éventent.','n','n'],['Grimper à un arbre pour te repérer',.55,'Tu aperçois des ruines éclairées au loin.','La branche casse sous ton poids.','a','h']],
[['Les ruines d’un sanctuaire se dressent devant toi,','Après une longue marche, des ruines se dressent devant toi,','et deux cultistes masqués en gardent l’entrée.'],['Les assommer l’un après l’autre',.5,'Ils s’écroulent sans un cri.','L’un d’eux donne l’alerte.','s','h'],['Lancer une pierre pour les attirer',.6,'Ils s’éloignent, la voie est libre.','Ils t’ont vu venir.','n','h'],['Voler une cape pour te faire passer pour l’un des leurs',.45,'Personne ne remarque l’intrus.','Ta cape est trop petite, ils se méfient.','s','h']],
['Dans la salle principale, Hana est ligotée sur un autel, au centre d’un cercle de runes qui pulse.',['Couper ses liens tout de suite',.5,'Hana respire, libre et terrifiée.','Le cercle te repousse violemment.','n','h'],['Briser les runes d’abord',.55,'Le cercle s’éteint d’un coup.','Les runes te brûlent la main.','a','h'],['La rassurer avant tout',.7,'Elle te sourit : elle te fait confiance.','Elle pleure, le temps presse.','n','n']],
[['Hana est libre et s’accroche à ta manche.','Hana est faible, mais vivante.','Soudain le sanctuaire se met à trembler : il faut la ramener avant qu’il s’effondre.'],['La porter et courir',.55,'Vous jaillissez dehors à la dernière seconde.','Une pierre te frappe l’épaule.','n','h'],['Ouvrir une brèche dans le mur',.45,'Ton coup fait voler la pierre en éclats.','Le mur tient bon, vous perdez du temps.','s','h'],['La confier à ton instinct et foncer',.5,'Tu trouves la sortie sans hésiter.','Tu te trompes de couloir.','n','h']],
[['Au village, la mère pleure de joie en serrant Hana,','Au village, la mère serre Hana dans ses bras, mais l’horizon rougeoie :','des cultistes ont mis le feu aux maisons.'],['Former une chaîne d’eau avec les villageois',.6,'Les flammes reculent, le village te suit.','Le puits se vide trop vite.','n','n'],['Courir désarmer les cultistes',.5,'Tu les mets en fuite.','Ils te lancent des flammes.','s','h'],['Mettre les enfants à l’abri',.65,'Personne ne manque à l’appel.','Tu perds un temps précieux.','n','n']],
[['Les cultistes en déroute désignent la place centrale :','Les cultistes murmurent un nom avec terreur :','leur maître, le Seigneur démon, vient réclamer le sceau du puits.'],['Défier le démon à voix haute',.5,'Les villageois reprennent courage.','Ta voix tremble, ils reculent.','n','n'],['Préparer un piège avec les villageois',.6,'Le terrain est miné d’avance.','Le piège est vite repéré.','a','n'],['Demander à Hana la légende du puits',.6,'Elle te souffle que le démon craint la lumière.','Elle ne se souvient plus.','a','n']],
['La nuit tombe. Une ombre immense avance vers la place, et le puits se met à gronder.',['T’avancer dans l’ombre',.5,'Tu te glisses à quelques pas de lui.','Ton pas résonne sur les pavés.','s','h'],['Attendre qu’il se penche sur le puits',.6,'Il te tourne le dos, absorbé.','Il sent ta présence.','s','h'],['Observer les mouvements de l’adversaire',.65,'Tu repères une faille dans sa garde.','Il te fixe un instant.','a','n']]]},
{t:'Le tournoi de Ren',b:{n:'le Champion',N:'Le Champion',em:'🥊',hp:5,pp:.85,i:'Le Champion invaincu, de dos, serre l’orbe noir contre son cœur. Il ne t’a pas encore remarqué.'},s:[
['Tu t’inscris au grand tournoi : cinquante combattants, une seule place face au Champion. Un jeune bretteur, Ren, te bouscule dans la file.',['Relever son défi du regard',.5,'Il sourit, intrigué par ton assurance.','Il te prend pour un fanfaron.','n','n'],['Ignorer la provocation',.6,'Tu gardes ton calme.','Il t’agace par-dessus l’épaule.','n','n'],['Lui serrer la main',.6,'Un début de respect mutuel.','Il refuse ta main avec mépris.','a','n']],
[['Ren te regarde de loin et attend de voir ce que tu vaux :','Ren te regarde de loin, sceptique :','ton premier match t’oppose à une brute qui frappe comme un tonneau qui roule.'],['Frapper fort dès le gong',.5,'La brute recule, sonnée.','Ta garde reste ouverte.','s','h'],['Esquiver et épuiser sa force',.6,'Il s’essouffle tout seul.','Un coup t’effleure.','a','h'],['Utiliser le décor',.5,'Tu l’envoies contre les cordes.','Tu glisses sur le tapis.','n','h']],
[['Ren vient te trouver, impressionné :','Ren vient te trouver malgré ta défaite d’estime :','le Champion a changé depuis un an, et les perdants de la finale n’ont jamais été revus.'],['Lui promettre ton aide',.6,'Il te confie son plan pour enquêter.','Il hésite à te croire.','a','n'],['Exiger des preuves',.55,'Il te montre une plume noire trouvée sur le ring.','Il se vexe et se tait.','a','n'],['Se moquer de ses craintes',.4,'Il te lance un défi d’entraînement.','Il tourne les talons.','n','h']],
['En demi-finale, ton adversaire est un disciple du Champion : une aura sombre fume autour de lui.',['L’attaquer avant qu’elle grandisse',.5,'Ton coup brise sa concentration.','Elle te repousse violemment.','s','h'],['Garder tes distances et l’analyser',.6,'Tu repères d’où vient l’aura : son bracelet.','Tu perds l’initiative.','a','h'],['Viser le bracelet',.45,'Le bracelet se fend et l’aura s’éteint.','Tu rates, il te frappe.','s','h']],
[['Dans les gradins, Ren te félicite et glisse un morceau de bracelet dans ta main :','Dans les gradins, Ren a vu ton combat et glisse un morceau de bracelet dans ta main :','le même éclat noir que l’orbe du Champion.'],['Le montrer au maître du tournoi',.5,'Il t’autorise à accéder aux coulisses.','Il te chasse du bureau.','a','n'],['Fouiller les coulisses par toi-même',.55,'Tu trouves un passage dérobé.','Un garde te repère.','s','h'],['Attendre la nuit',.6,'Les couloirs sont déserts.','Le temps te manque.','n','n']],
['Dans les coulisses, des gardes noirs encerclent Ren : il a été pris en train d’espionner.',['Charger pour le libérer',.5,'Tu bouscules deux gardes.','Ils te repoussent.','s','h'],['Créer une diversion',.6,'Les gardes se dispersent.','Personne ne tombe dans le panneau.','a','n'],['Négocier avec le chef des gardes',.4,'Il hésite, Ren se dégage.','Il éclate de rire sans t’écouter.','n','h']],
[['Ren est libre et rassemble son courage :','Ren est blessé, mais il tient debout :','il connaît un couloir qui mène droit à l’arène de la finale.'],['Le suivre à toute allure',.55,'Vous gagnez du temps sur les gardes.','Vous trébuchez dans le noir.','n','h'],['Lui demander de te couvrir',.5,'Ren retient les gardes.','Ren est débordé.','n','h'],['Prendre la tête avec prudence',.6,'Tu repères une embuscade à temps.','Tu perds du temps.','a','n']],
['Sous les cris de la foule, le Champion entre dans l’arène, l’orbe noir battant dans sa main.',['Foncer sur lui',.5,'Tu te glisses dans son angle mort.','Il te voit venir.','s','h'],['Attendre qu’il lève l’orbe',.6,'Tu devines son rythme.','La foule te distrait.','a','n'],['Demander à Ren de crier pour le distraire',.55,'Le Champion se retourne vers lui.','Le Champion l’ignore.','s','h']]]}
];

// ===== SCÉNARIOS SHONEN AJOUTÉS =====
STORIES.push(...STORIES_OLD); // réactive les 10 anciennes histoires (complétées par les épreuves GEN)
STORIES.push(
{t:'Le train de l’aube',b:{n:'le Démon de Lune',N:'Le Démon de Lune',em:'🌙',hp:5,pp:.7,i:'Le Démon de Lune, de dos, lèche le sang sur ses griffes. Il ne t’a pas senti monter.'},s:[]},
{t:'Le donjon sans fond',b:{n:'le Roi des ombres',N:'Le Roi des ombres',em:'🦇',hp:5,pp:.55,i:'Le Roi des ombres, de dos sur son trône d’obsidienne, caresse un sceptre. Il ne t’a pas vu.'},s:[]},
{t:'L’invasion des guerriers',b:{n:'le Prince des guerriers',N:'Le Prince des guerriers',em:'🚀',hp:5,pp:.9,i:'Le Prince des guerriers, de dos, regarde la Terre en feu depuis sa capsule. Il ne t’a pas remarqué.'},s:[]},
{t:'Le grimoire maudit',b:{n:'le Diable du grimoire',N:'Le Diable du grimoire',em:'📖',hp:5,pp:.3,i:'Le Diable du grimoire, de dos, feuillette des pages de sang. Il ne t’a pas remarqué.'},s:[]},
{t:'Le match de la dernière chance',b:{n:'l’Ace rival',N:'L’Ace rival',em:'⚽',hp:5,pp:.85,i:'L’Ace rival, de dos, fixe le but vide en jonglant. Il ne t’a pas vu entrer sur le terrain.'},s:[]},
{t:'Le sceau de la bête',b:{n:'la Bête à neuf queues',N:'La Bête à neuf queues',em:'🦊',hp:5,pp:.65,i:'La Bête à neuf queues, de dos, griffe le sceau qui la retient. Elle ne t’a pas senti.'},s:[]}
);
GEN.push(
['Un rival inattendu te tend la main avant le combat : « Battons-nous plutôt ensemble. »',['Accepter son alliance',.55,'Vos énergies s’accordent.','Il te trahit à la première occasion.','a','h'],['Refuser net',.6,'Tu gardes ton honneur.','Il le prend pour une insulte.','n','n'],['Lui proposer un duel d’abord',.5,'Il t’estime enfin.','Il te corrige d’un seul coup.','s','h']],
['Ton maître est blessé : il te transmet sa technique ultime avant de s’effondrer.',['Jurer de la maîtriser',.55,'Ses forces passent en toi.','Le poids de la promesse te pèse.','s','n'],['Refuser de croire à sa chute',.45,'Il sourit, rassuré par ta foi.','Tu perds un temps précieux.','n','h'],['L’emmener chez un guérisseur',.6,'Il se rétablit, plein de fierté.','Le trajet vous épuise.','a','n']],
['Une rivale amie t’offre son dernier talisman avant le grand combat.',['L’accepter humblement',.6,'Il t’enveloppe d’une chaleur bienveillante.','Il se brise dans ta main.','a','n'],['Le refuser pour la protéger',.55,'Elle t’admire pour ça.','Elle part vexée.','n','n'],['Le partager entre vous',.5,'Vos énergies s’unissent.','Le talisman s’éteint à moitié.','a','n']],
['Un adversaire se révèle être ton propre frère jumeau, passé du côté des ténèbres.',['Lui crier de revenir',.4,'Il flanche un instant, la haine vacille.','Il éclate de rire.','n','h'],['L’affronter sans retenue',.5,'Ton coup l’ébranle.','Il anticipe chaque geste.','s','h'],['Fuir ce combat',.5,'Tu gardes ta force pour plus tard.','Il te poursuit sans relâche.','n','h']],
['Tu atteins la limite de ton corps : une seconde forme s’éveille en toi, mais elle brûle.',['La laisser sortir',.45,'Tes cheveux se dressent, ton aura explose.','Elle te consume de l’intérieur.','s','h'],['La contenir',.6,'Tu domptes la brûlure.','Elle t’échappe un instant.','a','n'],['Appeler tes amis à l’aide',.55,'Leurs voix calment la flamme.','Ils sont trop loin.','n','n']],
['Dans une arène secrète, un combattant masqué lance : « Bats-moi et je te dirai qui est ton vrai ennemi. »',['Relever le défi',.5,'Tu le terrasses, il parle.','Il te foudroie.','s','h'],['Refuser et poser des questions',.55,'Il lâche un indice malgré lui.','Il se tait et s’en va.','a','n'],['Le suivre en silence',.5,'Tu découvres son repaire.','Il te repère aussitôt.','a','h']],
['Un maître légendaire t’impose une épreuve : fendre un rocher d’une seule frappe, sans pouvoirs.',['Frapper de toutes tes forces',.45,'Le rocher se fend net.','Tes mains saignent.','s','h'],['Chercher la fissure naturelle',.65,'Un coup léger suffit.','Tu perds des heures.','a','n'],['Méditer devant lui',.55,'Il t’explique l’essence du geste.','Tu t’endors.','a','n']],
['Un adversaire blessé t’appelle à l’aide au milieu du combat : piège ou sincérité ?',['Lui tendre la main',.5,'Il te jure fidélité.','C’était une ruse.','a','h'],['Le laisser là',.6,'Tu gardes ta vigilance.','Tu regrettes ce choix.','n','n'],['Le tester d’abord',.55,'Tu discernes sa franchise.','Il saisit cette ouverture pour frapper.','a','h']]
);

// ===== SCÉNARIOS SHONEN — VAGUE 2 =====
STORIES.push(
{t:'L’école des héros',b:{n:'le Vilain du chaos',N:'Le Vilain du chaos',em:'🦹',hp:5,pp:.75,i:'Le Vilain du chaos, de dos, désintègre un mur du bout des doigts. Il ne t’a pas remarqué.'},s:[]},
{t:'La guilde en ruine',b:{n:'le Mage noir',N:'Le Mage noir',em:'🧙',hp:5,pp:.35,i:'Le Mage noir, de dos devant la grande flamme de la guilde, murmure une incantation. Il ne t’a pas vu.'},s:[]},
{t:'L’organisation de l’aube',b:{n:'le Chef de l’organisation',N:'Le Chef de l’organisation',em:'🌅',hp:5,pp:.4,i:'Le Chef de l’organisation, de dos sur une falaise, contemple l’aube. Il ne t’a pas senti arriver.'},s:[]},
{t:'Le dernier set',b:{n:'le Géant du filet',N:'Le Géant du filet',em:'🏐',hp:5,pp:.9,i:'Le Géant du filet, de dos, ajuste ses genouillères. Il ne t’a pas vu entrer sur le terrain.'},s:[]},
{t:'Le tournoi des dieux',b:{n:'le Dieu de la destruction',N:'Le Dieu de la destruction',em:'💥',hp:5,pp:.95,i:'Le Dieu de la destruction, de dos, dévore un festin sans prêter attention à toi. Il ne t’a pas repéré.'},s:[]}
);
GEN.push(
['Une amie perd la mémoire en plein combat : elle te prend pour un ennemi.',['Te défendre sans l’attaquer',.55,'Elle reprend ses esprits.','Elle te frappe.','a','h'],['Lui rappeler vos souvenirs',.5,'Une larme coule sur sa joue.','Elle se braque.','n','n'],['La neutraliser doucement',.5,'Elle s’endort, paisible.','Elle te résiste.','s','h']],
['Un tournoi parallèle a lieu dans une dimension de poche : une seule porte, un seul vainqueur.',['Entrer par la porte principale',.5,'Les spectateurs te saluent.','Tu es isolé dès l’entrée.','n','h'],['Chercher une entrée secrète',.55,'Tu surprends les autres.','Un garde te voit.','s','h'],['Observer les premiers combats',.65,'Tu apprends leurs styles.','Tu rates ton tour.','a','n']],
['Le vilain que tu poursuis laisse une lettre : « Rejoins-moi, et tu sauras la vérité. »',['La brûler',.6,'Tu restes fidèle à ta route.','Tu le regrettes déjà.','n','n'],['La lire en entier',.55,'Elle contient un indice capital.','Les mots te troublent.','a','n'],['La montrer à tes amis',.6,'Vous décidez ensemble.','Ils se disputent.','n','n']],
['Une montagne s’ouvre : un sage millénaire t’offre un entraînement de dix ans en dix jours.',['Accepter sans hésiter',.5,'Tu en ressors transformé.','Ton corps lâche avant la fin.','s','h'],['Négocier la durée',.55,'Il t’offre un compromis.','Il te congédie.','a','n'],['Demander ce que ça coûte',.6,'Il rit : « Rien, sinon ta jeunesse. »','Il garde le silence.','a','n']],
['Un fantôme du passé : ton premier rival, que tu croyais mort, se tient devant toi.',['Lui serrer la main',.5,'Vos regards se croisent, plus fiers.','Il te repousse.','n','n'],['Dégainer immédiatement',.45,'Tu prends l’avantage.','Il pare tout.','s','h'],['Lui demander d’où il vient',.6,'Il t’avoue tout.','Il s’évapore.','a','n']],
['Le ciel se fend : un portail déverse des créatures sans nom.',['Plonger dans la mêlée',.5,'Tu en abats une dizaine.','Tu es submergé.','s','h'],['Fermer le portail par la source',.5,'Le flux se tarit.','Il t’aspire à moitié.','a','h'],['Défendre les civils',.65,'Tous sont sauvés.','Tu es dépassé.','n','h']],
['Un enfant te confie un secret : il est le dernier survivant d’un clan oublié.',['Le protéger coûte que coûte',.6,'Tu gagnes un allié inattendu.','Les poursuivants arrivent.','n','h'],['Le cacher dans un village',.6,'Il y est en sécurité.','Quelqu’un l’a reconnu.','n','n'],['L’entraîner en secret',.55,'Il progresse à vue d’œil.','Il se blesse.','a','n']],
['Après un long voyage, tu atteins le sommet d’une tour : un miroir te montre ton propre reflet qui te défie.',['L’affronter à mains nues',.5,'Tu surmontes tes doutes.','Il te frappe avec tes propres techniques.','s','h'],['Fermer les yeux et méditer',.6,'Le reflet s’évapore.','Il murmure à ton oreille.','a','n'],['Lui sourire',.55,'Il s’incline, apaisé.','Il te renvoie ta propre faiblesse.','n','h']]
);




/* ===== RÉVÉLATION DE CARTE (tirage quotidien, tirage supplémentaire, fin d'aventure) =====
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
let state=fresh(), run=null;
try{
  const x=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
  if(x&&x.owned){state=Object.assign(fresh(),x);state.sh=Object.assign({bg:0,luck:0,rare:0,nemesis:0,vie:0,cred:0},x.sh);if(x.sh&&x.sh.dark)state.sh.nemesis+=x.sh.dark;if(x.rc){state.rc=Object.assign({},x.rc);[['king','supernova'],['star','vega'],['dark','nemesis']].forEach(([a,b])=>{if(state.rc[a]){state.rc[b]=(state.rc[b]||0)+state.rc[a];delete state.rc[a];}});}}
}catch(e){}
/* Migration v6 : cartes retirées du roster, remboursées en crédits */
/* Migration v6 sécurisée : les cartes historiques sont conservées dans le roster. */
POOL.forEach(c=>{if(!state.owned[c.id]||state.owned[c.id].n<1)state.owned[c.id]={n:1};});
if(!state.sel) state.sel='yuno_star';
state.cr=Math.max(state.cr||0,99999);

const $=id=>document.getElementById(id);
const fm=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const fmt=n=>String(Math.round(n*10)/10).replace('.',',');
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}};
const byId=Object.fromEntries(POOL.map(c=>[c.id,c]));