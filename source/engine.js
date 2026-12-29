/* Style rules, occasions and the wardrobe text reader. Pure functions, no page access. */
/* ---- scoring ---- */
const VIV=/red|pink|orange|yellow|green|purple/;
function judge(w,t){const[J,p,B0,s]=w,j=J?J.k:'',T=p.k,B=B0?B0.k:'',Z=s.k,r=[],g=[];let n=10;const m=(q,x)=>{n-=q;r.push(x)};
 const soft=/hoodie|sweater/.test(T),gym=/joggers|leggings/.test(B),smart=/formal|blouse/.test(T);
 if(T==='polo'&&/leather|denim|cloth|open/.test(j))m(4,'A polo collar under a jacket collar looks dated. Use a round-neck t-shirt.');
 if(j==='open'&&!/tee|vee|tank/.test(T))m(4,'An overshirt needs a t-shirt or tank under it.');
 if(j==='cardigan'&&soft)m(4,'Knitwear over knitwear is just bulk.');
 if(j==='blazer'&&(T==='hoodie'||gym||B==='shorts'))m(4,'A blazer needs smarter pieces around it.');
 if(T==='formal'&&/leather|denim|cloth/.test(j))m(2,'A formal shirt fights with a casual jacket.');
 if(T==='formal'&&!/trouser|chino|skirt/.test(B))m(3,'Formal shirts need trousers, chinos or a skirt.');
 if(T==='formal'&&!t)m(2,'Tuck in a formal shirt. The long hem looks unfinished.');
 if(t&&/hoodie|sweater/.test(T))m(4,'Too bulky to tuck in. Wear it out.');
 if(t&&/tee|vee|polo/.test(T)&&/jeans|trouser|chino/.test(B))m(2,'A visible belt cuts you in half. Try it untucked.');
 if(T==='hoodie'&&/trouser|linpant|chino|skirt/.test(B))m(3,'Hoodies want jeans, joggers or shorts.');
 if(gym&&(smart||/shirt|linen|polo/.test(T)))m(4,'Gym bottoms pull this top down.');
 if(gym&&T!=='kurta'&&/leather|coat|denim/.test(j))m(2,'Gym bottoms under a proper jacket look unfinished.');
 if(B==='leggings'&&T!=='kurta'&&!/run|sneak/.test(Z))m(2,'Leggings need sneakers or a long top.');
 if(B==='joggers'&&!/run|sneak/.test(Z))m(4,'Joggers need sneakers.');
 if(T==='kurta'&&/shorts|skirt|joggers/.test(B))m(5,'A kurta needs full-length bottoms.');
 if(T==='kurta'&&j&&j!=='blazer')m(3,'Most jackets are too short over a kurta.');
 if(B==='shorts'&&(smart||T==='sweater'||j&&j!=='open'))m(3,'Shorts fight with the dressier or warmer top half.');
 if(B==='shorts'&&/oxford|boot|heel/.test(Z))m(4,'These shoes are too heavy for shorts.');
 if(/leather|coat/.test(j)&&(T==='linen'||/linpant|shorts/.test(B)||Z==='sandal'))m(3,'Winter on top, summer below. Pick one season.');
 if(Z==='sandal'&&(smart||soft||B==='trouser'||/blazer|cardigan/.test(j)))m(3,'Sandals are too casual here.');
 if(Z==='run'&&!gym&&B!=='shorts')m(B==='jeans'?1:4,B==='jeans'?'Plain sneakers would look better than running shoes.':'Running shoes kill a dressed-up outfit.');
 if(Z==='run'&&/shirt|linen|polo|formal|blouse|kurta/.test(T))m(3,'Running shoes only go with t-shirts and hoodies.');
 if(Z==='oxford'&&(T==='hoodie'||/jeans|linpant/.test(B)))m(3,'Formal shoes are too stiff for this.');
 if(Z==='heel'&&T==='hoodie')m(3,'Heels and a hoodie pull in opposite directions.');
 if(T==='formal'&&Z==='sneak')m(1,'Leather shoes would finish this better.');
 if(T==='vee')m(1,'A round neck looks more current than a V-neck.');
 const f=x=>fam(x.c),parts=[J,p,B0].filter(Boolean).map(f),viv=new Set([...parts,f(s)].filter(x=>VIV.test(x)));
 if(j==='denim'&&B==='jeans'&&f(J)===f(B0)&&f(J)==='blue')m(3,'Double blue denim. Change the jeans or the jacket.');
 if(viv.size>1)m(3,cap([...viv].slice(0,2).join(' and '))+' compete. Keep one strong colour.');
 if(viv.has('red')&&parts.includes('brown'))m(1,'Red and brown look muddy together.');
 if(J&&B0&&f(J)===f(B0)&&/brown|grey/.test(f(J)))m(2,'Jacket and bottoms nearly match, like a suit that missed.');
 if(blends(p.c))m(2,`${cap(word(p.c))} is close to your skin tone, so your face gets lost. Wear it lower down.`);else if(flat(p.c))g.push(`${cap(word(p.c))} is one of your best colours near the face.`);
 const cs=new Set([...parts,f(s)]);if(cs.size>3)m(1,'Four colours is one too many.');
 if(B0&&f(p)===f(B0)&&!t)g.push('Matching top and bottom makes one long line, so you look taller.');
 else if(viv.size===1&&!r.length)g.push(cap([...viv][0])+' stands out because everything else is quiet.');
 else if(!r.length)g.push(cs.size<3?'Only two colours, so it looks deliberate.':'Nothing clashes and the colours stay simple.');
 n=Math.max(1,n);return{n,call:n>8?'Wear it':n>6?'Fine, not special':n>4?'Change one thing':'Leave it at home',r:[...r,...g]}}
const tuckOf=(p,b)=>b&&(p.k==='formal'||b.k==='skirt'&&!/hoodie|sweater|kurta/.test(p.k)||p.k==='blouse'&&b.k==='trouser')?1:0;
const OCC={All:()=>1,
Everyday:([j,p,b,s])=>K[p.k][2]<3&&(!b||K[b.k][2]<3)&&(!j||K[j.k][2]<3)&&!/oxford|heel/.test(s.k),
Work:([j,p,b,s])=>/polo|shirt|linen|formal|blouse|sweater|kurta|dress/.test(p.k)&&(!b||/trouser|chino|skirt|linpant|jeans/.test(b.k)&&(b.k!=='jeans'||j?.k==='blazer'||/polo|shirt|linen/.test(p.k)))&&!/run|sandal/.test(s.k)&&(!j||/blazer|coat|cardigan/.test(j.k)),
Evening:([j,p,b,s])=>p.k!=='hoodie'&&(!b||!/shorts|joggers|leggings/.test(b.k))&&!/run|sandal/.test(s.k)&&(fam(p.c)==='black'||p.k==='dress'||j&&/leather|blazer/.test(j.k)),
'Hot day':([j,p,b,s])=>!j&&!/sweater|hoodie|formal/.test(p.k)&&s.k!=='boot'&&(!b||/linen|tank/.test(p.k)||/shorts|linpant|skirt/.test(b.k)),
'Cold day':([j,p,b,s])=>(j&&/leather|coat|cloth|blazer/.test(j.k)||!j&&/hoodie|sweater/.test(p.k))&&(!b||b.k!=='shorts')&&s.k!=='sandal',
Sport:([j,p,b,s])=>!j&&b&&/joggers|shorts|leggings/.test(b.k)&&s.k==='run'&&/tee|vee|tank|hoodie/.test(p.k)};
const NEED={Everyday:'a t-shirt, jeans and sneakers',Work:'a shirt or polo, trousers and plain shoes',Evening:'something black, or a leather jacket or blazer','Hot day':'a linen shirt, tank top, shorts or linen pants','Cold day':'a jacket, sweater or hoodie',Sport:'running shoes, joggers or shorts, and a t-shirt'};

const CAND=[['tee','#f5f5f3'],['tee','#1d1e22'],['jeans','#222327'],['jeans','#3a5b8f'],['chino','#d3bd97'],['trouser','#6f737a'],['linen','#f8f5ec'],['sweater','#8e9197'],['denim','#4a6fa5'],['blazer','#27375a'],['sneak','#f7f7f5'],['boot','#5f3c26'],['loafer','#4b2d1d'],['oxford','#1d1a19']];
/* ---- reading a typed list ---- */
const COL={'dark blue':'#26365c','light blue':'#a9c6e8','sky blue':'#a9c6e8','navy blue':'#26365c',navy:'#26365c','dark grey':'#4d5056','dark gray':'#4d5056','light grey':'#c3c6ca','light gray':'#c3c6ca','dark brown':'#4b2d1d','dark green':'#2f4f3a','off white':'#f8f5ec','off-white':'#f8f5ec',black:'#1d1e22',white:'#f5f5f3',cream:'#f3ead6',ivory:'#f8f5ec',grey:'#8e9197',gray:'#8e9197',charcoal:'#4d5056',blue:'#3f66a3',teal:'#2b7a78',green:'#4f7d4a',olive:'#66682f',khaki:'#c2ad83',beige:'#d8c3a0',tan:'#c19a6b',camel:'#c19a6b',brown:'#6b4630',maroon:'#6a1f2b',burgundy:'#6a1f2b',wine:'#6a1f2b',red:'#b3262d',pink:'#eaa6b8',orange:'#e0762b',mustard:'#d9a321',yellow:'#efc63a',purple:'#6d4a94',lavender:'#b9a5da',silver:'#c3c6ca',gold:'#d9a321'};
const TY=[['open','over ?shirts?|shackets?'],['leather','(?:leather|biker) jackets?'],['denim','(?:denim|jeans?) jackets?'],['blazer','blazers?|suit jackets?|sports? coats?'],['cloth','(?:cloth|bomber|casual|puffer|cotton|rain) jackets?|bombers?|windcheaters?'],['coat','(?:trench |over|long |winter )?coats?'],['cardigan','cardigans?|shrugs?'],
['linpant','linen (?:pants?|trousers?)'],['linen','linen shirts?|linens?'],['polo','polo(?: t-?| tee)?[ -]?shirts?|polos?'],['vee','v[ -]?necks?(?: t[ -]?shirts?| tees?)?'],['oxford','(?:formal|dress|leather|oxford) shoes?|oxfords|brogues?|derbys?'],['formal','(?:formal|dress|office|oxford|business) shirts?'],['tank','tank ?tops?|tanks?|vests?|camis?(?:oles?)?|crop tops?'],['tee','(?:round[ -]?neck |crew[ -]?neck |graphic )?(?:t[ -]?shirts?|tees?)|round[ -]?necks?'],['blouse','blouses?'],['sweater','sweaters?|jumpers?|pullovers?|sweatshirts?|turtlenecks?'],['hoodie','hoodies?|hoody'],['kurta','kurtas?|kurtis?'],['dress','(?:sun|maxi |midi |summer )?dress(?:es)?|gowns?'],['shirt','(?:denim |casual |check(?:ed)? |flannel |printed )?shirts?'],
['joggers','joggers?|sweat ?pants?|track ?pants?|pyjamas?'],['leggings','leggings?|tights'],['shorts','shorts'],['skirt','skirts?'],['chino','chinos?|cotton pants?|khakis|cargos?(?: pants?)?'],['jeans','(?:slim fit |relaxed fit |baggy |skinny )?jeans?|denims'],['trouser','(?:formal |dress )?(?:trousers?|pants?|slacks)'],['cloth','jackets?'],
['run','(?:running|sports?|gym) shoes?|trainers?|runners|downshifters?'],['loafer','loafers?|moccasins?|mojaris?|juttis?'],['boot','boots?|chelseas?'],['heel','heels?|pumps|stilettos?'],['sandal','sandals?|slippers?|flip[ -]?flops?|chappals?|slides'],['sneak','sneakers?|shoes?|converse|vans']];
const DEF={leather:'#1d1e22',denim:'#4a6fa5',cloth:'#4d5056',blazer:'#27375a',coat:'#a37b52',jeans:'#3a5b8f',trouser:'#4d5056',chino:'#d3bd97',linpant:'#d8c3a0',linen:'#f8f5ec',formal:'#b9cfe8',sneak:'#f5f5f3',run:'#2a2c33',oxford:'#1d1a19',loafer:'#4b2d1d',boot:'#5f3c26',sandal:'#6b4630',heel:'#1d1e22',hoodie:'#8e9197'};
const LEX=new RegExp('\\b(?:('+Object.keys(COL).sort((a,b)=>b.length-a.length).join('|')+')|'+TY.map(t=>'('+t[1]+')').join('|')+')\\b','g');
function parse(txt){const out=[],SEP=/,|&|\+|\band\b|\bwith\b|\bplus\b/;
 for(const line of txt.toLowerCase().replace(/[’']/g,'').split(/[.;\n]+/)){const tk=[...line.matchAll(LEX)].map(m=>{const i=m.slice(2).findIndex(Boolean);return{a:m.index,b:m.index+m[0].length,c:m[1],k:i<0?null:TY[i][0]}});let pend=[],T=null;
  tk.forEach((q,i)=>{if(q.k){T={k:q.k,cs:pend.map(p=>p.c),open:!pend.length};pend=[];out.push(T)}else{const pv=tk[i-1],nx=tk[i+1],btw=pv?line.slice(pv.b,q.a):'',tight=nx&&nx.k&&!SEP.test(line.slice(q.b,nx.a));if(T&&T.open&&!tight&&!pend.length&&(T.cs.length||!SEP.test(btw)))T.cs.push(q.c);else pend.push(q)}});
  if(T&&pend.length)T.cs.push(...pend.map(p=>p.c))}
 return out.flatMap(t=>t.cs.length?[...new Set(t.cs)].map(c=>[t.k,t.k==='jeans'&&c==='blue'?'#3a5b8f':COL[c]]):[[t.k,DEF[t.k]||'#8e9197']])}
