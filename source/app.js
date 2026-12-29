/* Wear This: state, storage and pages. Everything runs in the browser. */
const $=i=>document.getElementById(i),KEY='wearthis2',FRAMED=self!==top;
const DAY=864e5,iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,at=s=>new Date(s+'T12:00'),plus=(s,n)=>{const d=at(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date),gapDays=(a,b)=>Math.round((at(a)-at(b))/DAY);
const HEX=/^#[0-9a-f]{6}$/i,ISO=/^\d{4}-\d\d-\d\d$/,BANDS=['Hot','Mild','Cold'];
const DEMO=[['leather','#1d1e22'],['denim','#4a6fa5'],['blazer','#27375a'],['tee','#1d1e22'],['tee','#f5f5f3'],['polo','#26365c'],['formal','#b9cfe8'],['linen','#f8f5ec'],['hoodie','#8e9197'],['sweater','#7b2432'],['jeans','#3a5b8f'],['jeans','#222327'],['chino','#d3bd97'],['trouser','#4d5056'],['sneak','#f7f7f5'],['boot','#5f3c26']];

/* ---- state ---- */
const ME={tone:4,under:0,hc:'Black',hair:'Short',cov:'#2f6f78',beard:0,build:1,off:[]};
const fresh=()=>({v:2,id:1,items:[],demo:false,favs:[],log:[],plan:{},ban:[],band:'Mild',rain:0,wx:null,me:{...ME}});
let st=fresh(),last=null,saveOk=true;
const okItem=x=>x&&Object.hasOwn(K,x.k)&&HEX.test(x.c);
const cleanMe=q=>({tone:TONES[q?.tone]?+q.tone:4,under:[0,1,2].includes(q?.under)?q.under:0,hc:Object.hasOwn(HC,q?.hc)?q.hc:'Black',hair:HAIR.includes(q?.hair)?q.hair:'Short',cov:HEX.test(q?.cov)?q.cov:'#2f6f78',beard:q?.beard?1:0,build:[0,1,2].includes(q?.build)?q.build:1,off:Array.isArray(q?.off)?q.off.filter(x=>Object.hasOwn(DRAW,x)):[]});
/* Loaded data is never trusted: keep only what has the right shape. Reads the older format too. */
function clean(d){if(!d||typeof d!=='object')return null;const s=fresh();
 if(Array.isArray(d.i)){const it=d.i.slice(0,120).map(x=>({k:x?.[0],c:String(x?.[1]).toLowerCase()})).filter(okItem);s.items=it.map(x=>({...x,id:s.id++,w:0}));s.demo=!!d.demo;s.me=cleanMe(d.me);return s.demo?null:s}
 if(!Array.isArray(d.items))return null;const ids=new Set;
 s.items=d.items.slice(0,120).filter(x=>okItem(x)&&Number.isInteger(x.id)&&x.id>0&&!ids.has(x.id)&&ids.add(x.id)).map(x=>({id:x.id,k:x.k,c:x.c.toLowerCase(),w:x.w?1:0}));s.id=Math.max(0,...ids)+1;s.demo=!!d.demo;
 const rec=r=>r&&Array.isArray(r.w)&&r.w.length===4&&r.w.every(Number.isInteger);
 const arr=(a,n)=>(Array.isArray(a)?a:[]).filter(rec).slice(-n);
 s.favs=arr(d.favs,200).map(r=>({w:r.w,t:r.t?1:0}));s.log=arr(d.log,400).filter(r=>ISO.test(r.d)).map(r=>({d:r.d,w:r.w,t:r.t?1:0}));s.ban=(Array.isArray(d.ban)?d.ban:[]).filter(x=>/^[\d,]+$/.test(x)).slice(-500);
 for(const[k,p]of Object.entries(d.plan||{}))if(ISO.test(k)&&p&&k>=plus(today(),-1))s.plan[k]={w:rec(p)?p.w:null,t:p.t?1:0,occ:Object.hasOwn(OCC,p.occ)?p.occ:undefined,band:BANDS.includes(p.band)?p.band:undefined,rain:p.rain===undefined?undefined:p.rain?1:0};
 s.band=BANDS.includes(d.band)?d.band:'Mild';s.rain=d.rain?1:0;s.me=cleanMe(d.me);
 if(d.wx&&Number.isFinite(d.wx.lat)&&Number.isFinite(d.wx.lon))s.wx={lat:d.wx.lat,lon:d.wx.lon,at:+d.wx.at||0,days:Object.fromEntries(Object.entries(d.wx.days||{}).filter(([k,v])=>ISO.test(k)&&[v?.lo,v?.hi,v?.rain].every(Number.isFinite)).map(([k,v])=>[k,{lo:v.lo,hi:v.hi,rain:v.rain}]))};
 return s}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{saveOk=false}bar()};
function read(){let d=null;try{d=clean(JSON.parse(localStorage.getItem(KEY)))||clean(JSON.parse(localStorage.getItem('wearthis1')))}catch{try{localStorage.setItem('wt',1);localStorage.removeItem('wt')}catch{saveOk=false}}return d||fresh()}

/* ---- outfits ---- */
const by=(s,all)=>st.items.filter(x=>slot(x)===s&&(all||!x.w)),item=id=>st.items.find(x=>x.id===id);
function*combos(L,T,B,Z){for(const p of T)for(const b of p.k==='dress'?[null]:B)for(const j of L)for(const s of Z)yield[j,p,b,s]}
const ids=w=>w.map(x=>x?x.id:0),key=w=>ids(w).join();
const out=r=>{if(!r?.w)return null;const w=r.w.map(i=>i?item(i):null);return w[1]&&w[3]&&(w[2]||w[1].k==='dress')&&w.every((x,i)=>(!r.w[i]||x)&&(!x||slot(x)===SL[i]))?{w,t:r.t?1:0}:null};
let good=[],cnt=new Map;
function compute(){good=[];cnt=new Map;const ban=new Set(st.ban);for(const w of combos([null,...by('layer',1)],by('top',1),by('bottom',1),by('shoes',1))){const t=tuckOf(w[1],w[2]),v=judge(w,t);if(v.n>8&&!ban.has(key(w))){good.push({w,t,n:v.n});for(const x of w)if(x)cnt.set(x.id,(cnt.get(x.id)||0)+1)}}}
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h/9973};
function suits([j,p,b,s],band){const warm=/hoodie|sweater/.test(p.k);return band==='Hot'?!j&&!warm&&s.k!=='boot':band==='Cold'?(warm||j&&j.k!=='open')&&(!b||b.k!=='shorts')&&s.k!=='sandal':!(j?.k==='coat')&&!(warm&&j)}
/* One outfit for one day: score, then avoid what was worn or planned nearby, then avoid what was just shown. */
const PEN=[.9,4,1.6,.15],SEEN=[.6,1.8,.9,.2];
function choose(date,occ,band,rain,seen=[]){const near=new Map,days=new Map;for(const[d,p]of Object.entries(st.plan))if(p.w)days.set(d,p.w);for(const l of st.log)days.set(l.d,l.w);
 for(const[d,w]of days){const g=Math.abs(gapDays(d,date));if(g&&g<7)w.forEach((id,i)=>id&&near.set(id,(near.get(id)||0)+PEN[i]/g))}
 for(const w of seen)w.forEach((id,i)=>id&&near.set(id,(near.get(id)||0)+SEEN[i]));
 const clean=good.filter(o=>o.w.every(x=>!x||!x.w)&&OCC[occ](o.w));let pool=clean.filter(o=>suits(o.w,band)),note='';
 if(!pool.length&&clean.length){pool=clean;note=`Nothing you own for this suits ${band.toLowerCase()} weather, so this is the closest match.`}
 const was=new Set(seen.map(w=>w.join()));let best=null,bs=-1e9;
 for(const o of pool){let q=o.n+hash(key(o.w)+date)*.8+(flat(o.w[1].c)?.5:0)-(was.has(key(o.w))?20:0);for(const x of o.w)if(x)q-=near.get(x.id)||0;if(note){const[j,p,b]=o.w;if(band==='Cold')q+=(j?1.5:0)-(/linen|tank/.test(p.k)?3:0)-(b&&/shorts|linpant/.test(b.k)?3:0);if(band==='Hot'&&j)q-=2}if(rain){if(o.w[3].k==='sandal')q-=3;if(lum(o.w[3].c)>.8)q-=1.2;if(o.w[2]?.k==='linpant')q-=1.5}if(q>bs){bs=q;best=o}}
 return best&&{w:best.w,t:best.t,note}}
const dayOcc=d=>st.plan[d]?.occ||(/^(0|6)$/.test(at(d).getDay())?'Everyday':'Work');
const live=d=>{const x=st.wx?.days?.[d];return x&&{band:(f=>f>=27?'Hot':f>=17?'Mild':'Cold')(x.lo*.35+x.hi*.65),rain:x.rain>=50?1:0,...{lo:x.lo,hi:x.hi,p:x.rain}}};
const wxOf=d=>{const l=live(d),p=st.plan[d]||{};return{band:p.band||l?.band||st.band,rain:p.rain??l?.rain??st.rain}};
const logged=d=>st.log.find(l=>l.d===d);
let seen=[],notes={};
function fill(d,force){const p=st.plan[d]??={},o=out(p);if(o&&!force&&(logged(d)||o.w.every(x=>!x||!x.w)))return o;const x=wxOf(d),c=choose(d,dayOcc(d),x.band,x.rain,force?seen:[]);notes[d]=c?.note||'';p.w=c?ids(c.w):null;p.t=c?.t||0;return c}
const missing=()=>{const m=[];if(!by('top').length)m.push('a top');if(!by('bottom').length&&!by('top').some(x=>x.k==='dress'))m.push('a bottom');if(!by('shoes').length)m.push('shoes');return m.join(', ').replace(/, ([^,]*)$/,' and $1')};

/* ---- shared page pieces ---- */
const li=x=>`<li>${x}</li>`,lines=o=>o.w.filter(Boolean).map(nm).join(', ');
function skin(m=me,el=document.documentElement){const t=TONES[m.tone];for(const[k,v]of[['--sk',t],['--sd',dk(t,.17)],['--hr',HC[m.hc]]])el.style.setProperty(k,v)}
function person(m,f){const old=me;me={...ME,...m};const t=TONES[me.tone],h=`<div class="still" style="--sk:${t};--sd:${dk(t,.17)};--hr:${HC[me.hc]}">${f()}</div>`;me=old;return h}
let tt;function toast(m,undo){const[a,b]=$('toast').children;a.textContent=m;b.hidden=!undo;b.onclick=()=>{undo();$('toast').hidden=true};$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,undo?7000:3500)}
function bar(){const b=$('bar');if(!saveOk){b.hidden=false;b.textContent='This browser is blocking storage, so your clothes will not be kept after you close the page.'}else if(st.demo){b.hidden=false;b.innerHTML='You are using an example wardrobe. <a href="#clothes">Add your own clothes</a> to replace it.'}else b.hidden=true}
const snap=()=>{const s=JSON.stringify(st);return()=>{st=clean(JSON.parse(s));me=st.me;changed()}};
function changed(){compute();save();render()}

/* ---- landing ---- */
const G=(k,c)=>({id:0,k,c}),DM=DEMO.map(x=>G(...x));
const SHOW=[[0,3,11,15],[-1,7,12,14],[2,4,11,15],[-1,5,13,14],[1,4,12,14],[-1,9,10,15]].map(r=>r.map(i=>i<0?null:DM[i]));
let hi=0,ht;
function home(){const h=$('hfig'),go=()=>{const w=SHOW[hi%SHOW.length],o=h._w;h._w=w;h.innerHTML=fig(w,{t:0,ch:SL.filter((s,i)=>!o||o[i]!==w[i])});hi++};go();clearInterval(ht);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)ht=setInterval(go,2800);
 $('h1p').innerHTML=[3,10,0,14,7,15].map(i=>pic(DM[i])).join('');
 $('h2p').innerHTML=person({tone:2,hair:'Long',hc:'Brown'},()=>`<div style="height:264px;width:130px">${fig([G('coat','#a37b52'),G('sweater','#8e9197'),DM[11],DM[15]])}</div>`);
 $('h3p').innerHTML=person({tone:6,hair:'Bun'},()=>`<div style="height:264px;width:130px">${fig([null,G('dress','#b3262d'),null,G('heel','#1d1e22')])}</div>`)+person({tone:3,hair:'Side part',beard:1},()=>`<div style="height:264px;width:130px">${fig([DM[2],DM[6],DM[13],G('oxford','#4b2d1d')],{t:1})}</div>`);
 const gp=G('polo','#a2a6ab');$('hvs').innerHTML=[[[DM[0],gp,G('trouser','#644935'),DM[14]],1],[[null,gp,DM[11],DM[14]],0]].map(([w,t])=>{const v=judge(w,t);return`<div>${person({off:Object.keys(DRAW)},()=>fig(w,{t}))}<div><b>${v.n}/10</b><h3>${v.call}</h3><ul>${v.r.slice(0,2).map(li).join('')}</ul></div></div>`}).join('');
 const W=[[{tone:4},[null,DM[6],DM[13],G('loafer','#4b2d1d')],1],[{tone:0,hair:'Ponytail',hc:'Auburn'},[DM[2],G('tee','#f5f5f3'),G('trouser','#26365c'),DM[14]]],[{tone:3,hair:'Headscarf',cov:'#6a1f2b'},[null,G('kurta','#f3ead6'),G('linpant','#d8c3a0'),G('sandal','#6b4630')]],[{tone:7,hair:'Curly'},[null,G('sweater','#d9a321'),DM[11],DM[15]]],[{tone:3,hair:'Turban',beard:1,cov:'#26365c'},[DM[1],DM[3],DM[12],DM[14]]]];
 $('hweek').innerHTML=W.map(([m,w,t],i)=>`<div>${person(m,()=>fig(w,{t}))}${['Monday','Tuesday','Wednesday','Thursday','Friday'][i]}</div>`).join('')}

/* ---- today ---- */
let cur=null;
function todayView(){const d=today(),o=fill(d),l=logged(d),x=env=wxOf(d),lv=live(d);save();$('date').textContent=at(d).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
 $('tocc').innerHTML=Object.keys(OCC).filter(k=>!/All|day$/.test(k)||k==='Everyday').map(k=>`<button aria-pressed="${k===dayOcc(d)}">${k}</button>`).join('');
 $('twx').innerHTML=BANDS.map(b=>`<button data-b="${b}" aria-pressed="${b===x.band}">${b}</button>`).join('')+`<button data-r aria-pressed="${!!x.rain}">Rain</button>`+(FRAMED?'':`<button data-l>${st.wx?'Stop using my weather':'Use my weather'}</button>`);
 $('wxt').textContent=[lv?`Feels like ${Math.round(lv.lo)} to ${Math.round(lv.hi)}°C, ${Math.round(lv.p)}% chance of rain.`:'',x.rain?'Take an umbrella.':''].filter(Boolean).join(' ');
 const h=$('hero'),old=h._w;cur=o;for(const i of['wear','next','save','share','ban','tuck'])$(i).disabled=!o;$('accw').hidden=!o;$('share').hidden=FRAMED;
 if(!o){h.innerHTML='';h._w=null;$('score').textContent='';const m=missing();$('call').textContent=m?'Not enough clothes yet':'Nothing for this occasion';$('why').innerHTML=li(m?`Add ${m} on the <a href="#clothes">Clothes</a> page.`:`This needs ${NEED[dayOcc(d)]}.`);$('worn').innerHTML=$('acc').innerHTML='';return}
 h.innerHTML=fig(o.w,{t:o.t,ch:SL.filter((s,i)=>!old||old[i]!==o.w[i]?.id+''+o.w[i]?.c)});h._w=o.w.map(y=>y?.id+''+y?.c);
 const v=judge(o.w,o.t);$('score').textContent=v.n+'/10';$('call').textContent=v.call;$('why').innerHTML=(notes[d]?li(notes[d]):'')+v.r.map(li).join('');
 $('worn').innerHTML=SL.map((s,i)=>{const y=o.w[i],n=by(s).length;return!y&&(i||!n)?'':`<li><span class="dot" style="background:${y?y.c:'transparent'}"></span><div>${y?nm(y):'No jacket'}</div>${n>1||!i&&n?`<button data-s="${i}" aria-label="Swap ${s}">Swap</button>`:''}</li>`}).join('');
 const lea=/oxford|loafer|boot/.test(o.w[3].k);$('acc').innerHTML=(o.t&&/jeans|trouser|chino/.test(o.w[2]?.k)?`<li><span class="dot" style="background:${lea?o.w[3].c:'#2e2119'}"></span><div>Slim belt<small>Match it to your shoes when they are leather.</small></div></li>`:'')+accs(o.w,o.t).map(a=>`<li><span class="dot" style="background:${a.c}"></span><div>${a.n}<small>${a.y}</small></div><button data-a="${a.id}">${me.off.includes(a.id)?'Put on':'Take off'}</button></li>`).join('');
 $('wear').textContent=l&&l.w.join()===key(o.w)?'Wearing this today':'Wear this';$('wear').setAttribute('aria-pressed',!!l);$('tuck').hidden=!o.w[2]||/kurta/.test(o.w[1].k);$('tuck').setAttribute('aria-pressed',!!o.t);$('save').textContent=isFav(o)?'Saved':'Save'}
const isFav=o=>st.favs.some(f=>f.w.join()===key(o.w)),fav=o=>{st.favs=isFav(o)?st.favs.filter(f=>f.w.join()!==key(o.w)):[...st.favs,{w:ids(o.w),t:o.t}];save()};
const setDay=(d,o)=>Object.assign(st.plan[d]??={},{w:ids(o.w),t:o.t}),unlog=d=>st.log=st.log.filter(l=>l.d!==d);
const again=()=>{if(cur)seen.push(ids(cur.w));if(seen.length>12)seen.shift();unlog(today());fill(today(),1);todayView()};
$('next').onclick=again;
$('wear').onclick=()=>{const d=today(),l=logged(d);unlog(d);if(!l||l.w.join()!==key(cur.w)){st.log.push({d,w:ids(cur.w),t:cur.t});toast('Logged. These pieces will rest for a few days.')}for(const k of Object.keys(st.plan))if(k>d)st.plan[k].w=null;todayView()};
$('tuck').onclick=()=>{setDay(today(),{w:cur.w,t:cur.t?0:1});todayView()};$('save').onclick=()=>{fav(cur);todayView()};
$('ban').onclick=()=>{const u=snap();st.ban.push(key(cur.w));compute();again();toast('That combination is gone.',u)};
$('tocc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=today();(st.plan[d]??={}).occ=b.textContent;unlog(d);seen=[];fill(d,1);todayView()};
$('twx').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=today(),p=st.plan[d]??={};if('l'in b.dataset)return st.wx?(st.wx=null,save(),todayView()):locate(b);if(b.dataset.b)st.band=p.band=b.dataset.b;else st.rain=p.rain=wxOf(d).rain?0:1;unlog(d);seen=[];fill(d,1);todayView()};
$('worn').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.s,L=[...(i?[]:[null]),...by(SL[i])],w=[...cur.w];w[i]=L[(L.indexOf(w[i])+1)%L.length];if(i===1){if(w[1].k==='dress')w[2]=null;else if(!w[2]&&!(w[2]=by('bottom')[0]))return}unlog(today());notes={};setDay(today(),{w,t:tuckOf(w[1],w[2])});todayView()};
$('acc').onclick=e=>{const a=e.target.dataset.a;if(!a)return;me.off=me.off.includes(a)?me.off.filter(x=>x!==a):[...me.off,a];todayView()};

/* ---- weather (Open-Meteo, no key; see README before commercial use) ---- */
async function forecast(){if(!st.wx)return;const{lat,lon}=st.wx;const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=apparent_temperature_max,apparent_temperature_min,precipitation_probability_max&timezone=auto&forecast_days=8`);if(!r.ok)throw 0;const d=(await r.json()).daily,days={};d.time.forEach((t,i)=>{const v={hi:d.apparent_temperature_max[i],lo:d.apparent_temperature_min[i],rain:d.precipitation_probability_max[i]??0};if(Number.isFinite(v.hi)&&Number.isFinite(v.lo))days[t]=v});if(st.wx)st.wx={...st.wx,days,at:Date.now()}}
function locate(b){b.disabled=true;b.textContent='Finding your weather...';const bad=m=>{toast(m);todayView()};if(!navigator.geolocation)return bad('This browser cannot share a location. Set the weather by hand.');
 navigator.geolocation.getCurrentPosition(async p=>{st.wx={lat:Math.round(p.coords.latitude*10)/10,lon:Math.round(p.coords.longitude*10)/10,at:0,days:{}};try{await forecast();for(const[k,q]of Object.entries(st.plan)){delete q.band;delete q.rain;if(!logged(k))q.w=null}todayView()}catch{st.wx=null;bad('The forecast did not load. Set the weather by hand.')}},()=>bad('Location is off for this site. Set the weather by hand.'),{timeout:12000,maximumAge:36e5})}

/* ---- week ---- */
function planView(){const D=[...Array(7)].map((_,i)=>plus(today(),i)),m=missing();$('ptext').innerHTML=m?`Add ${m} on the <a href="#clothes">Clothes</a> page first.`:'Tops are spread out so you do not repeat one too soon. Change the occasion for any day.';$('replan').disabled=!!m;if(m)return $('week').innerHTML='';
 const O=D.map(d=>fill(d));save();$('week').innerHTML=D.map((d,i)=>{const o=O[i],l=live(d);env=wxOf(d);return`<div class="day${i?'':' on'}"><h3>${i?at(d).toLocaleDateString(undefined,{weekday:'long'}):'Today'}</h3><span>${at(d).toLocaleDateString(undefined,{day:'numeric',month:'short'})}${l?`, ${Math.round(l.lo)} to ${Math.round(l.hi)}°C${l.rain?', rain':''}`:''}</span><select id="po-${d}" data-d="${d}" aria-label="Occasion on ${d}">${['Work','Everyday','Evening','Sport'].map(k=>`<option${k===dayOcc(d)?' selected':''}>${k}</option>`).join('')}</select>${o?`<div class="f still">${fig(o.w,{t:o.t})}</div><p>${lines(o)}${notes[d]?`<br><i>${notes[d]}</i>`:''}</p><button data-d="${d}">Swap</button>`:`<p>This needs ${NEED[dayOcc(d)]}.</p>`}</div>`}).join('')}
$('week').onclick=e=>{const d=e.target.closest('button')?.dataset.d;if(!d)return;(planView.s??={});const s=planView.s[d]??=[];s.push(st.plan[d].w);seen=s;unlog(d);fill(d,1);seen=[];planView()};
$('week').onchange=e=>{const d=e.target.dataset.d;if(!d)return;st.plan[d].occ=e.target.value;unlog(d);seen=[];fill(d,1);planView()};
$('replan').onclick=()=>{const s=[];for(let i=0;i<7;i++){const d=plus(today(),i),p=st.plan[d];if(p?.w&&!logged(d)){s.push(p.w);p.w=null}}seen=s;for(let i=0;i<7;i++){const d=plus(today(),i);if(!logged(d))fill(d,1)}seen=[];planView()};

/* ---- clothes ---- */
const Q={top:[['tee','black'],['tee','white'],['tee','navy'],['tee','grey'],['tee','olive'],['vee','black'],['polo','black'],['polo','navy'],['polo','white'],['polo','grey'],['formal','white'],['formal','light blue'],['linen','white'],['shirt','blue'],['shirt','black'],['shirt','red'],['hoodie','black'],['hoodie','grey'],['sweater','navy'],['sweater','maroon'],['kurta','white'],['kurta','navy'],['blouse','white'],['blouse','black'],['tank','white'],['tank','black'],['dress','black'],['dress','red']],
bottom:[['jeans','blue'],['jeans','black'],['jeans','grey'],['chino','beige'],['chino','olive'],['trouser','black'],['trouser','navy'],['trouser','grey'],['trouser','brown'],['linpant','beige'],['linpant','white'],['shorts','beige'],['shorts','black'],['joggers','black'],['joggers','grey'],['leggings','black'],['skirt','black'],['skirt','navy']],
layer:[['leather','black'],['leather','brown'],['denim','blue'],['cloth','black'],['cloth','olive'],['cloth','brown'],['blazer','navy'],['blazer','black'],['blazer','grey'],['coat','camel'],['coat','black'],['cardigan','grey'],['open','red'],['open','olive']],
shoes:[['sneak','white'],['sneak','black'],['sneak','grey'],['run','black'],['run','grey'],['oxford','black'],['oxford','brown'],['loafer','brown'],['loafer','black'],['boot','brown'],['boot','black'],['sandal','brown'],['sandal','black'],['heel','black'],['heel','beige']]};
const QN={top:'Tops',bottom:'Bottoms',layer:'Jackets',shoes:'Shoes'};let qc='top',pick='#1d1e22';
const qhex=(k,c)=>k==='jeans'&&c==='blue'?'#3a5b8f':k==='denim'?'#4a6fa5':COL[c],owned=(k,h)=>st.demo?null:st.items.find(x=>x.k===k&&word(x.c)===word(h));
function quick(){$('qcat').innerHTML=Object.keys(Q).map(k=>{const n=st.demo?0:by(k,1).length;return`<button data-q="${k}" aria-pressed="${k===qc}">${QN[k]}${n?` (${n})`:''}</button>`}).join('');$('quick').innerHTML=Q[qc].map(([k,c],i)=>{const h=qhex(k,c);return`<button data-i="${i}" aria-pressed="${!!owned(k,h)}">${pic({k,c:h})}${nm({k,c:h})}</button>`}).join('')}
function put(ps,quiet){const L=ps.filter(p=>Object.hasOwn(K,p[0])&&HEX.test(p[1]));if(!L.length)return toast('No clothes found in that. Try "blue jeans, white shirt".');const u=snap();if(st.demo){const m=st.me,w=st.wx;st=fresh();st.me=m;st.wx=w;me=st.me}const A=[];for(const[k,c]of L)if(st.items.length<120&&!st.items.some(x=>x.k===k&&x.c===c)){const x={id:st.id++,k,c:c.toLowerCase(),w:0};st.items.push(x);A.push(x)}
 navigator.storage?.persist?.().catch(()=>{});changed();if(!quiet)toast(A.length?`Added ${A.length>3?A.length+' pieces':A.map(nm).join(', ')}.`:'You already have that.',A.length?u:null);return A.length}
const drop=id=>{st.items=st.items.filter(x=>x.id!==id);st.favs=st.favs.filter(f=>!f.w.includes(id));changed()};
function clothesView(){quick();const mine=!st.demo&&st.items.length;$('items').innerHTML=mine?'<h2 style="margin-top:40px">What you have added</h2>'+SL.map(s=>{const L=by(s,1);return L.length?`<h3>${SN[s]}</h3><div class="rack">${L.map(x=>{const n=cnt.get(x.id)||0,w=st.log.filter(l=>l.w.includes(x.id)),g=w.length?gapDays(today(),w[w.length-1].d):0;return`<div class="it${x.w?' off':''}">${pic(x)}<b>${nm(x)}</b><span class="small">${n?`In ${n} good outfit${n>1?'s':''}`:'No good match yet'}${w.length?`. Worn ${w.length} time${w.length>1?'s':''}, last ${g>1?g+' days ago':g?'yesterday':'today'}`:''}</span><div class="ctl"><input type="color" id="c-${x.id}" data-c="${x.id}" value="${x.c}" aria-label="Change colour of ${nm(x)}"><button data-u="${x.id}"${n?'':' disabled'}>Style it</button><button data-w="${x.id}" aria-pressed="false">${x.w?'Clean now':'In the wash'}</button><button data-x="${x.id}" aria-label="Remove ${nm(x)}">Remove</button></div></div>`}).join('')}</div>`:''}).join(''):'';
 const m=st.demo?'a top, a bottom and shoes':missing();$('needt').textContent=m?`Still needed: ${m}`:`${good.length} good outfit${good.length===1?'':'s'} from ${st.items.length} pieces`;$('needb').hidden=!!m;$('gap').hidden=!mine||!!m;if(mine&&!m)gaps()}
function gaps(){const run=(x,f)=>{const s=slot(x),q=z=>z===s?[x]:by(z,1);for(const w of combos(s==='layer'?[x]:[null,...by('layer',1)],q('top'),q('bottom'),q('shoes')))f(judge(w,tuckOf(w[1],w[2])))};
 $('buy').innerHTML=CAND.filter(([k,c])=>!st.items.some(x=>x.k===k&&fam(x.c)===fam(c))).map(([k,c])=>{const x={id:-9,k,c};let n=0;run(x,v=>n+=v.n>8);return{x,n,r:n/(1+by(slot(x),1).length)}}).filter(o=>o.n).sort((a,b)=>b.r-a.r).slice(0,3).map(o=>`<li>${pic(o.x)}<div>${nm(o.x)}</div><strong>+${o.n}<small>good outfits</small></strong></li>`).join('')||li('Nothing. Your wardrobe covers the basics.');
 $('idle').innerHTML=st.items.filter(x=>!cnt.get(x.id)).map(x=>{let b=null;run(x,v=>{if(!b||v.n>b.n)b=v});return li(`<b>${nm(x)}</b>: ${b?b.r[0]:'needs other pieces before it can be worn.'}`)}).join('')||li('None. Every piece works in at least one good outfit.')}
$('qcat').onclick=e=>{const q=e.target.closest('button')?.dataset.q;if(q){qc=q;quick()}};
$('quick').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=b.dataset.i,[k,c]=Q[qc][i],h=qhex(k,c),o=owned(k,h);if(o){const u=snap();drop(o.id);toast(`Removed ${nm(o)}.`,u)}else put([[k,h]],1);$('quick').querySelector(`[data-i="${i}"]`)?.focus({preventScroll:true})};
$('items').onclick=e=>{const d=e.target.dataset;if(d.u){near=+d.u;occ='All';shown=12;location.hash='outfits'}else if(d.w){const x=item(+d.w);x.w=x.w?0:1;changed()}else if(d.x){const u=snap(),x=item(+d.x);drop(x.id);toast(`Removed ${nm(x)}.`,u)}};
$('items').onchange=e=>{const x=item(+e.target.dataset.c);if(x&&HEX.test(e.target.value)){x.c=e.target.value;changed()}};
$('list').oninput=()=>{try{localStorage.setItem('wearthis-draft',$('list').value)}catch{}};
$('read').onclick=()=>{const v=$('list').value;if(!v.trim())return toast('Type a few pieces first, separated by commas.');if(put(parse(v))){$('list').value='';$('list').oninput()}};
$('type').innerHTML=SL.map(s=>`<optgroup label="${SN[s]}">${Object.keys(K).filter(k=>K[k][0]===s).map(k=>`<option value="${k}"${k==='tee'?' selected':''}>${cap(K[k][1])}</option>`).join('')}</optgroup>`).join('');
function sw(){$('sw').innerHTML=['black','white','grey','navy','blue','light blue','brown','beige','olive','green','red','maroon','pink','yellow'].map(c=>`<button data-h="${COL[c]}" style="background:${COL[c]}" aria-label="${c}" aria-pressed="${COL[c]===pick}"></button>`).join('');$('own').value=pick}
$('sw').onclick=e=>{const h=e.target.dataset.h;if(h){pick=h;sw()}};$('own').oninput=e=>{pick=e.target.value;sw()};$('one').onclick=()=>put([[$('type').value,pick]]);
/* the photo is drawn on a canvas here and never sent anywhere */
$('photo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const b=await createImageBitmap(f),q=Math.min(1,520/Math.max(b.width,b.height)),c=$('cv');c.width=b.width*q;c.height=b.height*q;c.getContext('2d',{willReadFrequently:true}).drawImage(b,0,0,c.width,c.height);$('ph').hidden=false}catch{toast('That photo could not be opened. Try a JPEG or PNG.')}};
$('cv').onclick=e=>{const c=$('cv'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height,D=c.getContext('2d').getImageData(Math.max(0,x-6),Math.max(0,y-6),13,13).data,s=[0,0,0];let n=0;for(let i=0;i<D.length;i+=4)if(D[i+3]){n++;s[0]+=D[i];s[1]+=D[i+1];s[2]+=D[i+2]}if(!n)return;pick='#'+s.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('');sw();toast(`Picked ${word(pick)}. Choose the type, then add it.`)};

/* ---- outfits ---- */
let occ='All',near=0,shown=12,list=[],open=null;
function rank(){if(occ==='Saved')return list=st.favs.map(out).filter(Boolean).reverse();const src=good.filter(o=>OCC[occ](o.w)&&(!near||o.w.some(x=>x?.id===near))),used=new Map,o2=[],pool=new Set(src);while(o2.length<Math.min(96,src.length)){let b=null,bs=-1e9;for(const o of pool){let q=o.n+hash(key(o.w))*.3+(flat(o.w[1].c)?.5:0);o.w.forEach((x,i)=>q-=(used.get(x?x.id:-1)||0)*[.45,.7,.45,.15][i]);if(q>bs){bs=q;b=o}}pool.delete(b);o2.push(b);for(const x of b.w){const i=x?x.id:-1;used.set(i,(used.get(i)||0)+1)}}list=o2}
function outfitsView(){const x=item(near);if(!x)near=0;rank();$('count').textContent=good.length?`${good.length} good outfit${good.length>1?'s':''} from ${st.items.length} pieces`:'Your outfits will appear here';
 $('occ').innerHTML=[...Object.keys(OCC),'Saved'].map(o=>`<button aria-pressed="${o===occ}">${o}</button>`).join('');$('around').hidden=!x;if(x)$('around').innerHTML=`<b>Only with: ${nm(x)}</b><button>Show everything</button>`;
 $('grid').innerHTML=list.slice(0,shown).map((o,i)=>`<button data-i="${i}"><div class="still">${fig(o.w,{t:o.t})}</div>${nm(o.w[1])}<small>${[o.w[2],o.w[0]].filter(Boolean).map(nm).join(', ')||nm(o.w[3])}</small></button>`).join('');$('more').hidden=list.length<=shown;
 const m=missing();$('none').innerHTML=list.length?'':occ==='Saved'?'Tap Save on any outfit to keep it here.':m?`Add ${m} on the <a href="#clothes">Clothes</a> page.`:`Nothing here yet. This needs ${NEED[occ]||'a different mix'}.`}
$('occ').onclick=e=>{const b=e.target.closest('button');if(b){occ=b.textContent;shown=12;outfitsView()}};$('around').onclick=e=>{if(e.target.closest('button')){near=0;outfitsView()}};$('more').onclick=()=>{shown+=12;outfitsView()};
$('grid').onclick=e=>{const b=e.target.closest('button');if(!b)return;open=list[b.dataset.i];const v=judge(open.w,open.t);$('dfig').innerHTML=fig(open.w,{t:open.t});$('dtxt').innerHTML=`<h2>${v.n}/10. ${v.call}</h2><ul>${v.r.map(li).join('')}</ul><p style="margin-top:8px">${lines(open)}</p>`;$('dsave').textContent=isFav(open)?'Saved':'Save';$('dlg').showModal()};
$('dx').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};$('dsave').onclick=()=>{fav(open);$('dsave').textContent=isFav(open)?'Saved':'Save';outfitsView()};
$('dwear').onclick=()=>{const d=today();unlog(d);notes={};setDay(d,open);save();$('dlg').close();location.hash='today'};

/* ---- you ---- */
function youView(){const G=[['Skin tone','tone',TONES.map((t,i)=>[i,t])],['Undertone','under',[[0,'Not sure'],[1,'Warm'],[2,'Cool']]],['Hair','hair',HAIR.map(h=>[h,h])],['Hair colour','hc',Object.keys(HC).map(h=>[h,h])],['Beard','beard',[[0,'No'],[1,'Yes']]],['Build','build',[[0,'Slim'],[1,'Medium'],[2,'Broad']]]];
 $('opts').innerHTML=G.map(([n,k,L])=>`<h3>${n}</h3><div class="row" role="group" aria-label="${n}">${L.map(([v,l],i)=>`<button data-g="${k}" data-i="${i}" aria-pressed="${me[k]===v}"${k==='tone'?` class="sk" style="background:${l}" aria-label="Skin tone ${i+1}"`:''}>${k==='tone'?'':l}</button>`).join('')}</div>`+(k==='under'?'<p class="small">Look at your inner wrist in daylight. Greenish veins suggest warm, bluish suggest cool. It is a rough guide.</p>':k==='hair'?`<p class="small">${HT[me.hair]}</p>`+(covd()?`<label class="ctl"><input type="color" id="cov" value="${me.cov}"><b>${me.hair} colour</b></label>`:''):'')).join('');
 const o=out(st.plan[today()]);$('yfig').innerHTML=o?fig(o.w,{t:o.t}):fig(SHOW[4]);
 const own=n=>st.demo?0:by('top',1).filter(x=>dist(x.c,COL[n])<48).length;$('best').innerHTML=best().map(n=>`<div><i style="background:${COL[n]}"></i>${cap(n)}<small>${own(n)?'You own '+own(n):'None yet'}</small></div>`).join('');
 const E=['beige','tan','brown','khaki','cream','orange','pink','dark brown'].filter(n=>blends(COL[n]));$('easy').innerHTML=E.map(n=>`<div><i style="background:${COL[n]}"></i>${cap(n)}</div>`).join('');$('easyp').textContent=E.length?'These are close to your skin tone, so your face gets lost above them.':me.hair==='Headscarf'?'Your headscarf separates your top from your face, so wear any colour.':'None. No common clothing colour blends into your skin tone.'}
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const g=b.dataset.g,i=+b.dataset.i;me[g]=g==='hair'?HAIR[i]:g==='hc'?Object.keys(HC)[i]:i;skin();changed();$('opts').querySelector(`[data-g=${g}][data-i="${i}"]`)?.focus({preventScroll:true})};
$('opts').onchange=e=>{if(e.target.id==='cov'){me.cov=e.target.value;changed()}};
const file=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};
const pack=()=>JSON.stringify({...st,wx:null}),adopt=t=>{let d=null;try{d=clean(JSON.parse(t))}catch{}if(!d)return toast('That is not a Wear This backup.');const u=snap();st=d;me=st.me;skin();changed();toast(`Loaded ${st.items.length} pieces.`,()=>{u();skin()})};
if(FRAMED)$('exp').hidden=true;$('exp').onclick=()=>file(new Blob([pack()],{type:'application/json'}),`wear-this-${today()}.json`);$('imp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)adopt(await f.text())};
$('copy').onclick=async()=>{const c=btoa(pack());$('code').value=c;try{await navigator.clipboard.writeText(c);toast('Code copied.')}catch{$('code').select();toast('Select the code and copy it.')}};$('load').onclick=()=>{let t='';try{t=atob($('code').value.trim())}catch{}adopt(t)};
$('wipe').onclick=()=>$('sure').hidden=false;$('no').onclick=()=>$('sure').hidden=true;$('yes').onclick=()=>{try{['wearthis2','wearthis1','wearthis-draft'].forEach(k=>localStorage.removeItem(k))}catch{}st=fresh();me=st.me;$('list').value=$('code').value='';skin();compute();$('sure').hidden=true;bar();location.hash='home';toast('Everything is deleted.')};

/* ---- share picture ---- */
$('share').onclick=async()=>{const o=cur;try{const cs=getComputedStyle(document.documentElement),svg=fig(o.w,{t:o.t}).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="1220" ').replace(/var\((--\w+)\)/g,(_,v)=>cs.getPropertyValue(v).trim()).replace(/<g class="lid">/g,'<g opacity="0">');
 const im=new Image;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');x.fillStyle='#ffd23f';x.fillRect(0,0,1080,1350);x.fillStyle='#f7bd1c';x.beginPath();x.arc(540,420,310,Math.PI,0);x.lineTo(850,1120);x.lineTo(230,1120);x.fill();x.drawImage(im,328,50,424,1078);x.fillStyle='#151515';x.textAlign='center';x.font='700 40px Familjen, sans-serif';x.fillText('Wear This',540,1310);x.font='600 32px Figtree, sans-serif';
 const n=o.w.filter(Boolean).map(nm),h=Math.ceil(n.length/2);x.fillText(n.slice(0,h).join(', '),540,1190,1000);x.fillText(n.slice(h).join(', '),540,1235,1000);const b=await new Promise(r=>c.toBlob(r,'image/png')),f=new File([b],'outfit.png',{type:'image/png'});if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{file(b,'outfit.png');toast('Picture saved.')}}catch(e){if(e?.name!=='AbortError')toast('The picture could not be made in this browser.')}};

/* ---- pages ---- */
const V={home,today:todayView,plan:planView,clothes:clothesView,outfits:outfitsView,you:youView,privacy(){}};let view='';
function render(){env={};V[view]();bar()}
function route(){const h=location.hash.slice(1);if(h==='main')return;const v=Object.hasOwn(V,h)?h:st.items.length?'today':'home';if(v!=='home')clearInterval(ht);const moved=v!==view;view=v;for(const k in V)$('v-'+k).hidden=k!==v;document.body.classList.toggle('app',!/home|privacy/.test(v)||st.items.length>0);document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if($('dlg').open)$('dlg').close();render();if(moved)scrollTo(0,0)}
$('try').onclick=()=>{if(!st.items.length){st.items=DEMO.map(([k,c])=>({id:st.id++,k,c,w:0}));st.demo=true;compute();save()}location.hash='today'};
addEventListener('hashchange',route);addEventListener('storage',e=>{if(e.key===KEY){st=read();me=st.me;skin();compute();V[view]()}});
let shownDay=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shownDay!==today()){shownDay=today();seen=[];render()}});
st=read();me=st.me;try{$('list').value=localStorage.getItem('wearthis-draft')||''}catch{}
skin();sw();compute();route();
if(st.wx&&Date.now()-st.wx.at>3*36e5)forecast().then(()=>{save();if(/today|plan/.test(view))V[view]()}).catch(()=>{});
if('serviceWorker'in navigator&&!FRAMED&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
