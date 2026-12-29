/* Draws every garment, accessory and person as SVG. No images are loaded.
   Add a garment: give it a line in K, then a shape in top2, pants2, shoes2 or layBody. */
/* garment types: slot, name, formality */
const K={
leather:['layer','leather jacket',2],denim:['layer','denim jacket',1],cloth:['layer','casual jacket',1],blazer:['layer','blazer',3],coat:['layer','long coat',3],cardigan:['layer','cardigan',2],open:['layer','overshirt',1],
tee:['top','t-shirt',1],vee:['top','V-neck t-shirt',1],polo:['top','polo',2],shirt:['top','casual shirt',2],linen:['top','linen shirt',2],formal:['top','formal shirt',4],blouse:['top','blouse',3],tank:['top','tank top',1],sweater:['top','sweater',2],hoodie:['top','hoodie',0],kurta:['top','kurta',2],dress:['top','dress',3],
jeans:['bottom','jeans',1],trouser:['bottom','trousers',3],chino:['bottom','chinos',2],linpant:['bottom','linen pants',2],skirt:['bottom','skirt',2],shorts:['bottom','shorts',0],joggers:['bottom','joggers',0],leggings:['bottom','leggings',0],
sneak:['shoes','sneakers',1],run:['shoes','running shoes',0],oxford:['shoes','formal shoes',4],loafer:['shoes','loafers',3],boot:['shoes','boots',2],heel:['shoes','heels',3],sandal:['shoes','sandals',1]};
const SL=['layer','top','bottom','shoes'],SN={layer:'Jackets and layers',top:'Tops and dresses',bottom:'Bottoms',shoes:'Shoes'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(h,t,a)=>'rgb('+rgb(h).map((v,i)=>Math.round(v+(t[i]-v)*a)).join()+')';
const lum=h=>{const[r,g,b]=rgb(h);return(r*3+g*6+b)/2550},dk=(h,a=.18)=>mix(h,[0,0,0],a),lt=(h,a=.18)=>mix(h,[255,255,255],a),det=h=>lum(h)<.3?lt(h,.3):dk(h,.28);
const FC={};
function fam(h){return FC[h]??=(()=>{const[r,g,b]=rgb(h).map(v=>v/255),M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m,s=d?d/(1-Math.abs(2*l-1)):0;
 if(l<.19)return'black';if(l>.9)return'white';if(s<.13)return'grey';
 const u=((M===r?(g-b)/d:M===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360;
 if(u<16||u>318)return l>.62?'pink':'red';if(u<42)return s>.72&&l>.42&&l<.72?'orange':l>.62?'beige':'brown';if(u<68)return s>.6&&l>.42?'yellow':l>.62?'beige':u<50?'brown':'green';return u<170?'green':u<260?'blue':'purple'})()}
const word=h=>{const f=fam(h),l=lum(h);return f==='blue'&&l<.26?'navy':f==='blue'&&l>.62?'light blue':f==='red'&&l<.27?'maroon':f==='green'&&rgb(h)[0]>rgb(h)[1]*.93?'olive':f};
const cap=s=>s[0].toUpperCase()+s.slice(1),nm=it=>cap(word(it.c)+' '+K[it.k][1]),slot=it=>K[it.k][0];

/* ---- figure ---- */
const SK='var(--sk)',SD='var(--sd)',P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,S=(d,c,w=1.6,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const both=h=>h+`<g transform="translate(300) scale(-1 1)">${h}</g>`;
function shoes(id){const c=id.c,k=id.k,d=det(c);
 return both(P('M109 540 C107 556 99 568 99 580 L146 580 C147 566 143 552 143 540Z',c)+S('M116 557 L136 557 M114 564 L138 564 M113 571 L139 571',d,2)
 +(k==='run'?P('M96 577 Q122 571 149 577 L150 588 Q122 593 95 588Z','#f4f4f2')+S('M97 583 L148 583','#c9cbd0',1.5):P('M98 578 L147 578 L147 587 L98 587Z',lum(c)>.8?'#fff':'#f1efe8')+S('M98 578 L147 578',d,1.2)))}
function pants(id,belt){const c=id.c,k=id.k==='linpant'?'linen':id.k==='chino'?'trouser':id.k,d=det(c),wide=k==='linen'?4:0;
 let h=P(`M110 282 L190 282 C198 325 ${200+wide} 360 ${199+wide} 400 L${195+wide} 553 L${156-wide/2} 553 L151 348 L149 348 L${144+wide/2} 553 L${105-wide} 553 L${101-wide} 400 C${100-wide} 360 102 325 110 282Z`,c)
 +P(`M150 300 L190 282 C198 325 ${200+wide} 360 ${199+wide} 400 L${195+wide} 553 L${181+wide} 553 L180 400 Q176 350 151 348Z`,'#000','opacity=".1"')
 +S('M150 296 L150 346',d)+both(S('M112 298 Q122 312 107 322',d));
 if(k==='jeans')h+=both(S('M106 545 L143 545',lum(c)<.2?lt(c,.35):'#d9a55b',1.4,'stroke-dasharray="4 3"')+P('M112 350 Q125 340 136 352 L134 450 Q124 460 114 450Z','#fff','opacity=".04"'));
 if(k==='trouser')h+=both(S('M126 325 L125 552',d,1.3));
 if(k==='linen')h+=S('M150 290 L143 314 M150 290 L158 312',dk(c,.35),2)+both(S('M112 420 L126 428 M118 480 L134 474',d,1.2));
 if(belt)h+=P('M109 281 L191 281 L192 293 L108 293Z',belt)+P('M142 279.500 h16 v15 h-16Z','#d7c48c')+P('M146 283.500 h8 v7 h-8Z',belt);
 return h}
const BODY={crew:'M129 105 C120 111 110 112 103 117 L109 190 L107 320 Q150 328 193 320 L191 190 L197 117 C190 112 180 111 171 105 Q150 128 129 105Z',
 vee:'M129 105 C120 111 110 112 103 117 L109 190 L107 320 Q150 328 193 320 L191 190 L197 117 C190 112 180 111 171 105 L150 150Z',
 open:'M129 103 C120 111 110 112 103 117 L109 190 L106 326 Q128 336 150 326 Q172 336 194 326 L191 190 L197 117 C190 112 180 111 171 103 L150 142Z'};
function topBody(id){const c=id.c,k=id.k,d=det(c);
 let b=k==='tee'||k==='sweater'?BODY.crew:k==='vee'||k==='blouse'?BODY.vee:k==='hoodie'?BODY.crew:k==='polo'?BODY.vee.replace('150 150','150 136'):BODY.open;
 let h=P(b,c)+P('M171 108 L197 117 L191 190 L193 320 Q182 323 172 324 Q182 220 171 108Z','#000','opacity=".1"')+S('M112 250 Q122 262 134 262 M188 276 Q176 288 164 286',d,1.3,'opacity=".5"');
 if(k==='tee')h+=S('M129 105 Q150 128 171 105',d,3);if(k==='vee')h+=S('M129 105 L150 150 L171 105',d,3);
 if(k==='polo')h+=S('M150 136 L150 170',d,2)+P('M128 101 L150 137 L135 148 L119 111Z',lum(c)<.3?lt(c,.12):dk(c,.08))+P('M172 101 L150 137 L165 148 L181 111Z',lum(c)<.3?lt(c,.12):dk(c,.08))+S('M119 111 L135 148 L150 137 L165 148 L181 111',d,1.5)+`<circle cx="153" cy="152" r="1.800" fill="${d}"/><circle cx="153" cy="163" r="1.800" fill="${d}"/>`;
 if(/shirt|linen|formal/.test(k)){h+=S('M150 142 L150 325',d,1.5)+[164,192,220,248,276,302].map(y=>`<circle cx="153.500" cy="${y}" r="1.900" fill="${d}"/>`).join('')+P('M128 99 L150 141 L133 150 L117 110Z',lt(c,.2))+P('M172 99 L150 141 L167 150 L183 110Z',lt(c,.2))+S('M117 110 L133 150 L150 141 L167 150 L183 110',d,1.5);if(k!=='linen')h+=S('M164 172 h20 v20 l-10 5 l-10 -5Z',d,1.3)}
 if(k==='hoodie')h+=P('M108 306 L192 306 L193 322 Q150 330 107 322Z',dk(c,.14))+S('M122 252 L178 252 L186 296 L114 296Z',d)+P('M127 100 Q112 112 124 128 Q138 146 150 146 Q162 146 176 128 Q188 112 173 100 Q168 128 150 130 Q132 128 127 100Z',dk(c,.12))+S('M140 142 L138 182 M160 142 L162 178',lt(c,.6),2.4);
 return h}
const HOOD=c=>P('M118 116 Q104 84 126 74 L174 74 Q196 84 182 116Z',dk(c,.3));
const LONG='M112 113 C94 117 88 134 84 165 C80 200 76 240 74 297 L101 300 C104 262 110 232 114 205 L121 150Z',SHORT='M112 113 C94 117 88 134 84 160 L80 199 L112 205 L121 150Z',ROLL='M112 113 C94 117 88 134 84 165 L77 232 L110 236 L121 150Z',JK='M110 109 C90 113 82 132 78 165 C73 205 70 245 68 294 L103 298 C106 262 113 232 117 205 L123 150Z';
function sleeve(id){const c=id.c,k=id.k,d=det(c);
 if(/tee|vee/.test(k))return P(SHORT,c)+S('M81 194 L112 200',d,1.3)+S('M112 205 L119 158',d,1.2);
 if(k==='polo')return P(SHORT,c)+S('M81 192 L112 198',d,3)+S('M112 205 L119 158',d,1.2);
 if(k==='hoodie'||k==='formal')return P(LONG,c)+S('M75 286 L102 289',d,k==='hoodie'?3:1.5)+S('M113 206 L119 158 M86 206 Q94 214 104 212',d,1.2);
 return P(ROLL,c)+P('M76 224 L112 228 L111 241 L75 237Z',lt(c,.15))+S('M76 224 L112 228',d,1.4)+S('M113 206 L119 158',d,1.2)}
function layBody(id){const c=id.c,k=id.k,d=det(c),long={open:20,blazer:28,coat:150,cardigan:14}[k]||0;
 let one=P(`M127 101 C118 109 108 110 100 114 L106 190 L102 ${310+long} L${134} ${314+long} L133 170 L127 101Z`,c)+S(`M133 170 L134 ${314+long}`,d,k==='leather'?2.6:1.5);
 if(k==='leather')one+=P('M127 99 L113 112 L107 142 L120 140 L133 178 L133 140Z',lum(c)<.3?lt(c,.13):lt(c,.1))+S('M113 112 L107 142 L120 140 L133 178',d,1.3)+S('M108 246 L124 236','#c9ccd2',2.4)+P('M103 300 L134 304 L134 314 L102 310Z',dk(c,.3))+P('M106 150 Q114 190 109 240 L106 240 L106 190Z','#fff','opacity=".12"');
 if(k==='denim')one+=P('M127 98 L112 110 L118 134 L132 148Z',lt(c,.12))+S('M112 110 L118 134 L132 148','#e3b56c',1.3)+S('M107 172 L133 172 M109 172 v8 l9 6 l9 -6 v-8 M112 186 L110 300 M124 186 L124 302','#e3b56c',1.3)+S('M103 300 L134 304','#e3b56c',1.3);
 if(k==='cloth')one+=P('M127 96 L117 108 L124 134 L132 140Z',dk(c,.2))+S('M109 240 L122 262',d,2.2)+P('M103 298 L134 302 L134 315 L102 311Z',dk(c,.25));
 if(k==='open')one+=P('M127 97 L113 110 L126 146 L133 138Z',lt(c,.12))+S('M113 110 L126 146',d,1.4)+S('M109 170 h16 v18 l-8 5 l-8 -5Z',d,1.3);
 if(k==='blazer'||k==='coat')one+=P('M127 98 L112 113 L119 134 L113 140 L133 202 L133 150Z',lum(c)<.3?lt(c,.12):lt(c,.14))+S('M112 113 L119 134 L113 140 L133 202',d,1.4)+S('M107 '+(k==='coat'?290:262)+' h20',d,2.4)+`<circle cx="129" cy="222" r="2.600" fill="${d}"/>`;
 if(k==='cardigan')one+=S(`M128 102 L131 170 L131 ${312+long}`,dk(c,.22),6)+S(`M104 ${304+long} L128 ${307+long}`,d,4)+[200,236,272].map(y=>`<circle cx="131" cy="${y}" r="2.400" fill="${lt(c,.5)}"/>`).join('')+S('M107 262 h18 v26',d,1.5);
 return both(one)}
function laySleeve(id){const c=id.c,k=id.k,d=det(c);if(k==='open')return P(ROLL.replace('M112 113','M110 109'),c)+P('M74 224 L113 228 L112 242 L73 238Z',lt(c,.15))+S('M74 224 L113 228 M114 206 L121 158',d,1.4);
 return P(JK,c)+S(k==='denim'?'M70 282 L104 286':'M69 284 L104 288',k==='denim'?'#e3b56c':d,k==='cloth'?3:1.6)+S('M115 206 L121 158 M80 204 Q92 216 106 212',d,1.3)}
const ARM=P('M100 122 C90 132 87 170 83 212 C80 245 79 275 79 300 L97 302 C99 270 104 240 107 212 L116 150Z',SK)+P('M79 296 L98 298 Q101 316 95 329 Q88 337 81 328 Q75 314 79 296Z',SK)+S('M96 306 Q104 314 99 322',SK,6);

const LEG=both(P('M111 288 L151 288 L149 350 L142 450 L139 556 L119 556 L111 450 C103 400 103 330 111 288Z',SK)),TORSO=P('M129 105 C120 111 110 112 103 117 L109 190 L110 300 L190 300 L191 190 L197 117 C190 112 180 111 171 105Z',SK);
function shoes2(it){const c=it.c,k=it.k,d=det(c);if(k==='sneak'||k==='run')return shoes(it);
 const foot=P('M116 540 C113 560 105 570 105 582 L143 582 C144 568 141 552 140 540Z',SK);
 return both(k==='sandal'?foot+P('M102 577 h45 v9 h-45Z',dk(c,.25))+S('M106 570 L144 566 M112 556 L141 553',c,7):k==='heel'?foot+P('M104 584 C104 566 112 560 124 560 C136 560 143 568 143 584 Q124 590 104 584Z',c)+P('M106 582 Q124 588 142 582 L142 588 L106 588Z',dk(c,.35))
 :k==='boot'?P('M108 500 L144 500 L145 552 C147 562 148 572 147 582 L98 582 C98 568 106 560 108 546Z',c)+P('M96 579 h53 v9 h-53Z',dk(c,.45))+S('M114 552 h26 M112 562 h29',d,2)
 :P('M109 540 C107 556 100 566 100 582 L146 582 C147 566 143 552 143 540Z',c)+P('M99 581 h48 v6 h-48Z',dk(c,.45))+(k==='loafer'?S('M107 562 Q125 552 143 562 M111 568 h28',d,2.4):S('M103 572 Q123 562 145 572 M118 550 h16 M117 556 h18',d,1.8)))}
function pants2(it,belt){const c=it.c,k=it.k,d=det(c);if(/jeans|trouser|chino|linpant/.test(k))return pants(it,belt);
 if(k==='skirt')return P('M111 282 L189 282 C196 330 206 390 210 440 Q150 456 90 440 C94 390 104 330 111 282Z',c)+P('M176 282 L189 282 C196 330 206 390 210 440 Q196 445 184 447 Q186 360 176 282Z','#000','opacity=".1"')+S('M111 290 Q150 296 189 290 M130 300 L118 446 M168 300 L178 447 M150 302 L149 450',d,1.4);
 if(k==='shorts')return P('M110 282 L190 282 C198 325 201 360 202 404 L155 410 L151 348 L149 348 L145 410 L98 404 C99 360 102 325 110 282Z',c)+S('M150 296 L150 346 M99 396 L145 402 M155 402 L201 396',d)+both(S('M112 298 Q122 312 107 322',d));
 const j=k==='joggers';return both(P(j?'M110 282 L151 282 L150 350 L143 470 L141 540 L118 540 L106 440 C99 380 102 325 110 282Z':'M111 282 L151 282 L149 350 L142 450 L139 552 L119 552 L110 450 C102 400 103 330 111 282Z',c)+(j?P('M116 534 h27 v16 h-27Z',dk(c,.22))+S('M112 298 Q122 312 107 322',d):S('M114 430 Q122 438 134 434',d,1.2)))+(j?S('M146 290 L143 316 M154 290 L158 314',lt(c,.6),2.2):'')+P('M151 300 L190 284 C198 330 199 400 190 450 L183 540 L176 540 Q184 420 151 348Z','#000','opacity=".08"')}
function top2(it){const c=it.c,k=it.k,d=det(c);
 if(k==='tank')return P('M132 103 C131 124 122 140 111 150 L109 190 L107 318 Q150 326 193 318 L191 190 L189 150 C178 140 169 124 168 103 L160 104 Q158 142 150 142 Q142 142 140 104Z',c)+S('M140 104 Q142 142 150 142 Q158 142 160 104 M112 250 Q122 262 134 262',d,1.6);
 if(k==='dress')return P('M130 103 C129 122 121 134 107 142 L116 234 C107 300 96 380 90 446 Q150 464 210 446 C204 380 193 300 184 234 L193 142 C179 134 171 122 170 103 Q150 146 130 103Z',c)+P('M193 142 L184 234 C193 300 204 380 210 446 Q198 451 184 453 Q186 330 172 240 L176 136Z','#000','opacity=".1"')+S('M116 234 Q150 244 184 234 M132 250 L118 450 M168 250 L180 451 M150 250 L149 456 M130 103 Q150 146 170 103',d,1.5);
 if(k==='kurta')return P('M129 103 C120 111 110 112 103 117 L109 190 L102 432 Q126 438 150 437 Q174 438 198 432 L191 190 L197 117 C190 112 180 111 171 103 L150 128Z',c)+P('M176 107 L197 117 L191 190 L198 432 L182 436 Q188 240 176 107Z','#000','opacity=".1"')+S('M129 103 L150 128 L171 103 M150 128 L150 212 M144 212 h12 M106 330 L110 336 M194 330 L190 336',d,2.2)+[146,164,182,200].map(y=>`<circle cx="150" cy="${y}" r="2.200" fill="${lt(c,.5)}" stroke="${d}"/>`).join('');
 let h=topBody(it);if(k==='sweater')h+=S('M129 105 Q150 128 171 105',d,5)+P('M107 306 Q150 314 193 306 L193 320 Q150 328 107 320Z',dk(c,.12))+S('M118 309 v11 M130 311 v11 M142 312 v11 M154 312 v11 M166 311 v11 M178 309 v11',d,1.1);if(k==='blouse')h+=S('M129 105 L150 150 L171 105 M150 150 L147 176 M150 150 L155 172',d,2.4);return h}
function sleeve2(it){const c=it.c,k=it.k,d=det(c);if(k==='tank'||k==='dress')return'';if(/sweater|blouse|kurta/.test(k))return P(LONG,c)+S('M75 286 L102 289',d,k==='sweater'?4:1.6)+S('M113 206 L119 158 M86 206 Q94 214 104 212',d,1.2);return sleeve(it)}
/* you */
const TONES=['#f6d9c2','#ebc19c','#dfae85','#c68f62','#b07a52','#956341','#74492f','#533424'],HC={Black:'#1a1514',Brown:'#4a2e20',Auburn:'#7d3b22',Blonde:'#c99a4b',Grey:'#9a9a9a'},HAIR=['Short','Side part','Quiff','Buzz cut','Bald','Curly','Wavy','Long','Ponytail','Bun','Headscarf','Turban'];
let me={tone:4,under:0,hc:'Black',hair:'Short',cov:'#2f6f78',beard:0,build:1,off:[]};
const HK='var(--hr)',capd='M120 58 C113 24 134 11 152 13 C176 10 188 28 180 58 Q176 48 173 42 Q160 46 148 38 Q136 47 127 44 Q122 50 120 58Z',part='M119 62 C112 24 132 12 150 12 C168 12 188 24 181 62 Q178 44 152 32 Q124 42 119 62Z';
function hair(){const h=me.hair;return h==='Short'?P(capd,HK):h==='Side part'?P('M120 58 C112 26 132 11 150 11 C176 9 188 28 180 58 Q178 48 174 41 Q150 41 135 25 Q131 42 120 58Z',HK):h==='Quiff'?P('M120 58 C115 38 119 27 127 21 C133 1 167 -4 181 12 C188 26 184 44 180 58 Q178 47 173 40 Q150 35 128 42 Q122 49 120 58Z',HK):h==='Buzz cut'||h==='Bald'?P('M122 50 C118 24 134 16 150 16 C166 16 182 24 178 50 Q150 32 122 50Z',SK)+(h==='Bald'?S('M134 28 Q140 22 148 21','#fff',3,'opacity=".25"'):P('M121 56 C116 24 134 14 150 14 C166 14 184 24 179 56 Q176 44 170 38 Q150 33 130 38 Q124 44 121 56Z',HK,'opacity=".6"')):h==='Wavy'?P(part,HK)+P('M121 46 Q108 58 116 68 Q107 80 116 92 Q124 98 127 88 Q120 78 126 66 Q120 58 124 48Z M179 46 Q192 58 184 68 Q193 80 184 92 Q176 98 173 88 Q180 78 174 66 Q180 58 176 48Z',HK):h==='Ponytail'?P(part,HK)+P('M178 58 Q196 90 188 132 Q182 152 174 158 Q178 120 174 92Z',HK):h==='Long'?P(part,HK)+P('M119 56 Q110 96 116 130 Q126 126 125 100 Q120 80 122 56Z M181 56 Q190 96 184 130 Q174 126 175 100 Q180 80 178 56Z',HK):h==='Bun'?`<circle cx="150" cy="9" r="13" fill="${HK}"/>`+P(part,HK):h==='Curly'?[[122,50,11],[121,36,12],[130,23,13],[146,16,14],[163,18,13],[176,29,12],[180,44,11],[150,32,13],[136,36,10],[166,34,10]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${HK}"/>`).join('')
 :h==='Turban'?P('M117 54 C108 18 134 2 151 3 C172 2 192 20 183 54 Q170 38 150 34 Q130 38 117 54Z',me.cov)+S('M118 44 Q146 34 176 12 M122 26 Q150 28 182 40 M150 34 Q146 18 158 5',dk(me.cov,.3),2):P('M150 6 C112 6 108 50 114 92 Q108 114 122 128 Q150 146 178 128 Q192 114 186 92 C192 50 188 6 150 6Z M150 38 C168 38 176 54 173 72 C170 90 160 96 150 96 C140 96 130 90 127 72 C124 54 132 38 150 38Z',me.cov,'fill-rule="evenodd"')+S('M116 96 Q142 124 178 104 M122 116 Q150 134 176 118',dk(me.cov,.3),2)}
const headg=()=>P('M138 82 L162 82 L163 108 Q150 122 137 108Z',SD)+(/Long|Wavy|Headscarf/.test(me.hair)?'':P('M121 60 q-7 -2 -6 7 q2 11 8 10Z',SK)+P('M179 60 q7 -2 6 7 q-2 11 -8 10Z',SD))+P('M122 48 C120 78 130 97 150 98 C170 97 180 78 178 48 Q150 20 122 48Z',SK)+P('M166 34 Q180 40 178 54 C179 80 168 97 150 98 Q172 84 166 34Z',SD,'opacity=".5"')
 +(me.beard?P('M122 58 C122 84 132 101 150 102 C168 101 178 84 178 58 Q175 72 168 75 Q150 71 132 75 Q125 72 122 58Z',HK)+P('M141 80 Q150 77 160 80 Q151 90 141 80Z','#8c4a3a'):S('M141 84 Q151 91 161 82','#5d2f20',2.2))+hair()
 +S('M131 56 Q137 52 143 55 M157 55 Q163 52 169 56',HK,2.6)+'<circle cx="137.500" cy="63" r="2.700" fill="#120d0c"/><circle cx="162.500" cy="63" r="2.700" fill="#120d0c"/>'+`<g class="lid">${P('M133 59 h9 v7 h-9Z',SK)+P('M158 59 h9 v7 h-9Z',SK)}</g>`+S('M150 64 L147 74 L152 75',SD,1.8);
const BEST=[['navy','maroon','dark green','blue','charcoal','wine'],['navy','white','maroon','teal','olive','light blue'],['white','light blue','yellow','red','teal','pink']],WARM=['olive','mustard','cream'],COOL=['blue','grey','pink'];
const HT={Short:'Shows your neck and collar, so round necks and open collars both work.','Side part':'Neat and classic. It suits collared shirts and blazers best.',Quiff:'Adds a little height. Keep the neckline simple.','Buzz cut':'Puts all the attention on your face, so the top colour matters more.',Bald:'Puts all the attention on your face, so the top colour matters more. Caps earn their place in the sun.',Curly:'Has plenty of texture already. Plain necklines balance it.',Wavy:'Covers your ears, so a necklace does more than earrings.',Long:'Covers your ears, so a necklace does more than earrings. Keep hoods down.',Ponytail:'Opens up your ears and neck, so small earrings show.',Bun:'Opens up your ears and neck, so small earrings show. Skip caps.',Headscarf:'Sits closest to your face, so its colour matters more than your top. Set it here.',Turban:'It is a strong colour block by itself. Set its colour here and keep the top plain.'};
const covd=()=>/Headscarf|Turban/.test(me.hair);
const dist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(...x.map((v,i)=>v-y[i]))};
const blends=c=>me.hair!=='Headscarf'&&/brown|beige|orange|pink/.test(fam(c))&&dist(c,TONES[me.tone])<62;
const depth=()=>me.tone<3?0:me.tone<6?1:2;
const best=()=>[...new Set([...(me.under===1?WARM:me.under===2?COOL:[]),...BEST[depth()]])].filter(n=>!blends(COL[n])).slice(0,6);
const flat=c=>me.hair!=='Headscarf'&&best().some(n=>dist(COL[n],c)<48);
/* weather for the day being drawn, so accessories make sense */
let env={};
/* up to three accessories, chosen from the outfit, hairstyle and undertone */
function accs([j,p,b,s],t){const A=[],J=j?j.k:'',T=p.k,B=b?b.k:'',lea=/oxford|loafer|boot|heel/.test(s.k),gold=me.under?me.under===1:[j,p,b,s].some(x=>x&&/brown|beige|orange|yellow/.test(fam(x.c))),metal=gold?'#d6a63a':'#c6cbd2',mn=gold?'Gold':'Silver',ad=(id,n,c,y)=>A.length<3&&A.push({id,n,c,y});
 const up=/Bun|Ponytail|Short|Buzz|Bald|Curly/.test(me.hair),hat=!covd()&&!/Bun|Ponytail/.test(me.hair),mw=me.under?`${mn} suits your undertone.`:gold?'Gold sits well with the warm colours here.':'Silver sits well with the cool colours here.',strap=lea?s.c:'#26272b';
 const hot=env.band!=='Cold'&&!env.rain&&!j&&(/linen|tank/.test(T)||/shorts|linpant/.test(B)||s.k==='sandal'),cold=J==='coat'||J==='leather'&&/hoodie|sweater/.test(T),sport=s.k==='run'&&/joggers|shorts|leggings/.test(B);
 if(sport){ad('watch','Sports watch','#26272b','The only accessory that belongs in a workout.');if(hat)ad('cap','Plain cap',fam(p.c)==='black'?'#8e9197':'#26272b','Keeps sun and hair off your face.');return A}
 if(cold){if(me.hair!=='Headscarf')ad('scarf','Wool scarf',fam(J==='coat'?j.c:p.c)==='grey'?'#26365c':'#8e9197','Fills the open neck and keeps the colours calm.');if(hat&&T!=='formal'&&J!=='blazer')ad('beanie','Beanie',fam(j.c)==='black'?'#4d5056':'#26272b',me.hair==='Bald'||me.hair==='Buzz cut'?'You lose heat fast with short hair.':'Casual, warm and hides a bad hair day.')}
 if(hot){ad('shades','Sunglasses','#1b1c20','The easiest upgrade for a light summer outfit.');if(hat&&/Bald|Buzz/.test(me.hair)&&B!=='trouser')ad('cap','Plain cap','#d8c3a0','Your scalp needs the shade.')}
 if(/dress|blouse|tank/.test(T)&&!J.match(/coat/)){if(up&&!covd())ad('ears',mn+' earrings',metal,`Your hair shows your ears. ${mw}`);else if(me.hair!=='Headscarf')ad('chain',mn+' necklace',metal,`Your hair hides your ears, so wear metal at the neck. ${mw}`)}
 ad('watch',lea?cap(word(s.c))+' leather watch':mn+' watch',lea?s.c:metal,lea?'Match the strap to your shoes.':mw);
 if(T==='formal'||J==='blazer'||B==='trouser'&&lea)ad('case','Leather work bag',strap,lea?'Same leather colour as your shoes.':'Dark leather makes sneakers look more dressed.');
 else if(T==='kurta')ad('case','Cloth tote','#d8c3a0','Soft and plain, so the kurta stays the focus.');
 else if(T!=='dress'||J)ad('bag','Small crossbody bag',lea?s.c:'#26272b','Empties your pockets, so the trousers hang straight.');
 if(T==='vee'||T==='linen')ad('chain','Thin '+mn.toLowerCase()+' chain',metal,'Fills the open neckline.');
 return A}
const metalOf=c=>dk(c,.25);
const DRAW={watch:c=>P('M78 296 L99 298 L98 307 L77 305Z',c)+`<circle cx="87" cy="301.500" r="6.500" fill="#f4f4f0" stroke="${dk(c,.3)}" stroke-width="2"/>`,
shades:c=>P('M129 57 h17 q1 13 -8 13 q-9 0 -9 -13Z M154 57 h17 q0 13 -9 13 q-9 0 -8 -13Z',c)+S('M146 59 h8 M129 58 l-8 -1 M171 58 l8 -1',c,2.4)+S('M133 60 l4 5 M158 60 l4 5','#fff',1.6,'opacity=".45"'),
cap:c=>P('M119 44 C115 4 185 4 181 44 Q150 34 119 44Z',c)+P('M121 40 Q150 29 179 40 Q188 52 181 52 Q150 42 119 52 Q112 52 121 40Z',dk(c,.25))+S('M150 14 L150 34',dk(c,.25),1.5),
beanie:c=>P('M119 42 C112 -2 188 -2 181 42Z',c)+P('M117 34 Q150 26 183 34 L183 48 Q150 40 117 48Z',dk(c,.2))+S('M128 34 v10 M139 32 v10 M150 31 v10 M161 32 v10 M172 34 v10',det(c),1.3),
ears:c=>`<circle cx="118" cy="80" r="3.600" fill="${c}" stroke="${metalOf(c)}"/><circle cx="182" cy="80" r="3.600" fill="${c}" stroke="${metalOf(c)}"/>`,
chain:c=>S('M134 108 Q136 146 150 150 Q164 146 166 108',c,2.2)+`<circle cx="150" cy="153" r="3.500" fill="${c}"/>`,
scarf:c=>P('M136 124 L160 128 L157 214 L134 210Z',dk(c,.12))+S('M136 210 v9 M142 211 v9 M149 212 v9 M155 213 v9',c,2)+P('M124 97 Q150 120 176 97 L184 117 Q150 148 116 117Z',c)+S('M120 108 Q150 136 180 108',dk(c,.2),1.6),
bag:c=>S('M178 110 L122 276',dk(c,.15),4)+P('M98 272 h46 q3 0 3 4 v32 q0 6 -6 6 h-40 q-6 0 -6 -6 v-32 q0 -4 3 -4Z',c)+P('M95 276 h52 v12 q-26 10 -52 0Z',lum(c)<.3?lt(c,.12):dk(c,.15))+S('M121 290 v6','#d0d2d6',3),
case:c=>S('M74 350 Q74 316 88 316 Q102 316 102 350',dk(c,.2),3.5)+P('M54 346 h68 l3 58 h-74Z',c)+S('M53 364 h70',det(c),1.5)+P('M84 360 h8 v9 h-8Z','#d0c08a')};
function fig(w,o={}){const AC=accs(w,o.t).filter(a=>!me.off.includes(a.id)),dr=(...n)=>AC.filter(a=>n.includes(a.id)).map(a=>DRAW[a.id](a.c)).join('');const[j,t,b,s]=w,ch=o.ch||[],a=x=>ch.includes(x)?` class="in-${x}"`:'',hood=t.k==='hoodie',over=/kurta|dress/.test(t.k),sc=[.9,1,1.13][me.build];
 const T=`<g${a('top')}>${top2(t)}</g>`,B=b?`<g${a('bottom')}>${pants2(b,o.t&&/jeans|trouser|chino/.test(b.k)&&(/oxford|loafer|boot/.test(s.k)?s.c:'#2e2119'))}</g>`:'';
 const arm=`${ARM}${!j&&/tank|dress/.test(t.k)?P('M97 128 a12 12 0 1 1 24 0 a12 12 0 1 1 -24 0Z',SK):''}<g${a('top')}>${sleeve2(t)}</g>${j?`<g${a('layer')}>${laySleeve(j)}</g>`:''}`;
 return `<svg class="fig" viewBox="30 -6 240 610" role="img" aria-label="${w.filter(Boolean).map(nm).join(', ')}"><ellipse cx="156" cy="589" rx="88" ry="9" fill="#000" opacity=".16"/><g transform="translate(${150-150*sc}) scale(${sc} 1)">${LEG}<g${a('shoes')}>${shoes2(s)}</g></g><g class="bob">${me.hair==='Long'?P('M120 40 Q104 100 112 158 Q150 172 188 158 Q196 100 180 40Z',HK):''}<g transform="translate(${150-150*sc}) scale(${sc} 1)">${hood?`<g${a('top')}>${HOOD(t.c)}</g>`:''}${TORSO}${P('M136 95 L164 95 L172 112 L150 160 L128 112Z',SD)}${o.t&&!over?T+B:B+T}</g><g class="head">${headg()}${dr('shades','cap','beanie','ears')}</g><g transform="translate(${150-150*sc}) scale(${sc} 1)">${hood?`<g${a('top')}>${S('M127 100 Q130 128 150 131 Q170 128 173 100',dk(t.c,.2),5)}</g>`:''}${dr('chain','scarf')}${j?`<g${a('layer')}>${layBody(j)}</g>`:''}${dr('bag')}<g class="arm">${arm}${dr('watch')}</g><g transform="translate(300) scale(-1 1)"><g class="arm r">${dr('case')}${arm}</g></g></g></g></svg>`}
function pic(it){const s=slot(it),k=it.k,[v,h]=s==='layer'?[k==='coat'?'50 90 200 390':'50 90 200 250',both(laySleeve(it))+layBody(it)]:s==='top'?[/kurta|dress/.test(k)?'50 90 200 380':'50 68 200 268',(k==='hoodie'?HOOD(it.c):'')+top2(it)+both(sleeve2(it))]:s==='bottom'?['80 274 140 288',pants2(it)]:['86 496 128 98',shoes2(it)];return `<svg viewBox="${v}" aria-hidden="true">${h}</svg>`}
