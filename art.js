// 各風格的首頁背景插圖（原創向量圖，經典風格的插圖在 app.js）
window.TABI_HEROES=(()=>{
const tree=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-2" width="6" height="26" rx="3" fill="#8D6E63"/><circle cy="-12" r="17" fill="${c}"/><circle cx="-6" cy="-17" r="5" fill="#fff" opacity=".35"/></g>`;
const house=(x,y,k,roof)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-17 20V0L0-13 17 0v20Z" fill="#FFF6EA" stroke="#5A3E2B" stroke-width="2.4" stroke-linejoin="round"/><path d="M-22 3 0-16 22 3" fill="none" stroke="${roof}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="-5" y="6" width="10" height="14" rx="5" fill="${roof}"/></g>`;
const book=`<svg viewBox="0 0 400 220" aria-hidden="true">
<g transform="translate(334 62)"><circle r="34" fill="#FFF3C4" opacity=".7"/><circle r="24" fill="#FFD166"/><path d="M-8 2q8 7 16 0" fill="none" stroke="#5A3E2B" stroke-width="2.4" stroke-linecap="round"/><circle cx="-8" cy="-5" r="2.4" fill="#5A3E2B"/><circle cx="8" cy="-5" r="2.4" fill="#5A3E2B"/><circle cx="-14" cy="3" r="4" fill="#F4A3A3" opacity=".7"/><circle cx="14" cy="3" r="4" fill="#F4A3A3" opacity=".7"/></g>
<g class="cl"><path d="M196 74a15 15 0 0 1 28-9 13 13 0 0 1 25 5 10 10 0 0 1-2 20h-49a9 9 0 0 1-2-16Z" fill="#fff"/><path d="M262 40a10 10 0 0 1 19-6 9 9 0 0 1 17 4 7 7 0 0 1-1 13h-34a6 6 0 0 1-1-11Z" fill="#fff" opacity=".85"/></g>
<path d="M-10 168Q70 118 160 152T300 140 410 150V230H-10Z" fill="#C9E4B4"/>
<path d="M-10 186Q110 146 220 182T410 170V230H-10Z" fill="#9BC59D"/>
<path d="M60 190Q160 170 250 188T410 186" fill="none" stroke="#5A3E2B" stroke-width="2.4" stroke-dasharray="2 9" stroke-linecap="round"/>
${tree(40,158,1,'#7FB77E')+tree(86,170,.8,'#F2A65A')+tree(372,150,1.1,'#7FB77E')+tree(300,168,.75,'#E07A5F')}
${house(160,150,1.1,'#E07A5F')+house(232,164,.9,'#6C9BD2')}
<g transform="translate(110 196)"><rect x="-30" y="-14" width="34" height="16" rx="6" fill="#E07A5F" stroke="#5A3E2B" stroke-width="2"/><rect x="8" y="-12" width="26" height="14" rx="5" fill="#FFD166" stroke="#5A3E2B" stroke-width="2"/><rect x="-24" y="-10" width="9" height="7" rx="2" fill="#FFF6EA"/><rect x="-11" y="-10" width="9" height="7" rx="2" fill="#FFF6EA"/><circle cx="-20" cy="4" r="4" fill="#5A3E2B"/><circle cx="-2" cy="4" r="4" fill="#5A3E2B"/><circle cx="20" cy="4" r="4" fill="#5A3E2B"/><circle cx="-30" cy="-22" r="5" fill="#fff" class="fl" style="animation-duration:5s"/></g>
${[[20,205,'#F4A3A3'],[140,206,'#FFD166'],[270,200,'#F4A3A3'],[340,204,'#fff'],[196,210,'#fff']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><circle r="4" fill="${c}"/><circle r="1.6" fill="#F2A65A"/></g>`).join('')}
</svg>`;
// 像素：8px 方格
const px=(x,y,w,h,c)=>`<rect x="${x*8}" y="${y*8}" width="${w*8}" height="${h*8}" fill="${c}"/>`;
const pixel=(()=>{let s='';
 const mt=[[0,10],[1,9],[2,8],[3,7],[4,6],[5,6],[6,7],[7,8],[8,9],[9,8],[10,7],[11,6],[12,5],[13,4],[14,4],[15,5],[16,6],[17,7],[18,8],[19,9],[20,10],[21,9],[22,8],[23,7],[24,6],[25,6],[26,7],[27,8],[28,9],[29,10],[30,11],[31,10],[32,9],[33,8],[34,8],[35,9],[36,10],[37,11],[38,11],[39,12],[40,12],[41,12],[42,13],[43,13],[44,13],[45,13],[46,13],[47,13],[48,13],[49,13]];
 for(const[x,h]of mt){s+=px(x,h,1,28-h,'#5C8F3A');if(h<8)s+=px(x,h,1,1,'#F4F9EE')}
 for(let x=0;x<50;x++){const h=19+Math.round(2*Math.sin(x/3.5));s+=px(x,h,1,28-h,'#7EC850');if(x%4===0)s+=px(x,h,1,1,'#9FDB6A')}
 s+=px(39,2,4,4,'#F3C613')+px(38,3,1,2,'#F3C613')+px(43,3,1,2,'#F3C613')+px(40,1,2,1,'#F3C613')+px(40,6,2,1,'#F3C613')+px(40,3,1,1,'#E4572E');
 s+=`<g class="cl">${px(22,4,5,1,'#fff')+px(21,5,8,2,'#fff')+px(30,2,3,1,'#fff')+px(29,3,5,1,'#fff')}</g>`;
 const tr=(x,y)=>px(x,y,1,3,'#7A4B25')+px(x-1,y-3,3,3,'#2E7D32')+px(x,y-4,1,1,'#2E7D32');
 s+=tr(4,20)+tr(9,21)+tr(45,20)+tr(36,21);
 const hs=(x,y,c)=>px(x,y,4,3,'#F4F9EE')+px(x-1,y-1,6,1,c)+px(x,y-2,4,1,c)+px(x+1,y-3,2,1,c)+px(x+1,y+1,1,2,'#1F1F1F')+px(x+3,y,1,1,'#2B59C3');
 s+=hs(17,20,'#E4572E')+hs(27,21,'#2B59C3');
 s+=px(0,26,50,2,'#1F1F1F');
 return`<svg viewBox="0 0 400 220" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`})();
// 素描：只用鉛筆線條和排線
const hatch=(x1,x2,y1,y2,n)=>Array.from({length:n},(_,i)=>{const x=x1+(x2-x1)*i/n;return`<path d="M${x} ${y2}l${(y2-y1)*.35} ${y1-y2}"/>`}).join('');
const sketch=`<svg viewBox="0 0 400 220" aria-hidden="true"><g fill="none" stroke="#3A3A3A" stroke-linecap="round" stroke-linejoin="round">
<circle cx="330" cy="58" r="20" stroke-width="1.4"/><circle cx="331" cy="57" r="21" stroke-width=".6" opacity=".6"/><path stroke-width="1" d="M330 26v-8M330 90v8M298 58h-8M362 58h8M308 36l-6-6M352 80l6 6M352 36l6-6M308 80l-6 6"/>
<path stroke-width="1.5" d="M-5 178 70 92l38 40 40-58 70 104"/><path stroke-width=".7" opacity=".6" d="M-3 180 71 95l37 40 41-58 71 104"/>
<path stroke-width="1.4" d="M170 180l90-96 60 62 30-28 55 62"/><path stroke-width=".7" opacity=".6" d="M172 182l89-95 60 62 30-28 54 62"/>
<g stroke-width=".8" opacity=".55">${hatch(74,104,130,178,9)}${hatch(150,214,120,178,14)}${hatch(262,318,140,178,12)}</g>
<path stroke-width="1.2" d="M-5 196c60-12 120-10 180 0s140 8 230-4"/><path stroke-width=".6" opacity=".5" d="M-5 199c60-12 120-10 180 0s140 8 230-4"/>
<path stroke-width="1.3" d="M100 196v-28l20-16 20 16v28M96 170l24-20 24 20M114 196v-12h12v12"/>
<path stroke-width="1.3" d="M236 198v-22h30v22M232 178l19-14 19 14M244 186h6v6h-6z"/>
<path stroke-width="1.2" d="M40 196c-2-14 2-24 6-34 4 10 8 20 6 34M46 162v34M360 194c-3-16 2-28 7-40 5 12 10 24 7 40M367 154v40"/>
<g class="cl" stroke-width="1"><path d="M190 62c4-10 18-10 22-2 8-4 18 2 16 10h-44c-4 0-6-8 6-8z"/></g>
<path stroke-width=".8" d="M150 48l6 3 6-3M170 40l5 2 5-2"/></g></svg>`;
// 手繪：水彩色塊加抖動線條
const hand=`<svg viewBox="0 0 400 220" aria-hidden="true"><defs><filter id="wob"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter><filter id="wash"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="12"/></filter></defs>
<g filter="url(#wash)" opacity=".85"><circle cx="330" cy="62" r="26" fill="#F2C14E"/><path d="M-10 168Q90 98 190 150T410 138V230H-10Z" fill="#B9D7A8"/><path d="M-10 190Q120 160 240 186T410 176V230H-10Z" fill="#8DB596"/><path d="M40 150l60-70 50 70Z" fill="#C9B79C"/><path d="M230 160l70-90 70 90Z" fill="#D8C3A5"/></g>
<g filter="url(#wob)" fill="none" stroke="#3B2E2A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M40 150l60-70 50 70M230 160l70-90 70 90M84 98l16-18 14 16M286 88l14-18 16 20"/><path d="M-10 186Q120 156 240 184T410 174"/><circle cx="330" cy="62" r="26"/>
<g class="cl"><path d="M150 40a16 16 0 0 1 32 0c10 0 10 12 0 12h-32c-10 0-10-12 0-12Z" fill="#FFFAEE"/></g>
<g transform="translate(196 92)"><path d="M0-34a22 24 0 0 1 22 24c0 12-14 22-22 30-8-8-22-18-22-30A22 24 0 0 1 0-34Z" fill="#C0623B"/><path d="M0-34c-8 10-8 44 0 54M0-34c8 10 8 44 0 54"/><path d="M-6 20h12v8h-12zM-6 20l-4-8M6 20l4-8"/></g>
<path d="M120 196v-24h28v24M116 174l18-14 18 14M130 196v-10h8v10"/><path d="M60 196c-6-18 0-30 6-40 6 10 12 22 6 40"/></g></svg>`;
// 星夜：旋轉的夜空、月亮和小鎮
const swirl=(x,y,r,t)=>{let d='';for(let i=0;i<=40;i++){const a=i/40*Math.PI*2*t,rr=r*(1-i/46);d+=`${i?'L':'M'}${(x+Math.cos(a)*rr).toFixed(1)} ${(y+Math.sin(a)*rr*.7).toFixed(1)}`}return d};
const night=`<svg viewBox="0 0 400 220" aria-hidden="true"><defs><radialGradient id="mg"><stop offset="0" stop-color="#FFE98A"/><stop offset=".55" stop-color="#FFD54A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD54A" stop-opacity="0"/></radialGradient></defs>
<g fill="none" stroke-linecap="round"><path d="${swirl(170,70,60,1.6)}" stroke="#7FA8E8" stroke-width="5" opacity=".55"/><path d="${swirl(170,70,48,1.4)}" stroke="#C9DBFF" stroke-width="2.5" opacity=".6" stroke-dasharray="10 8"/><path d="${swirl(60,40,34,1.3)}" stroke="#7FA8E8" stroke-width="4" opacity=".4"/><path d="M-10 120C60 96 120 130 190 112S320 90 410 110" stroke="#5B7FD6" stroke-width="6" opacity=".45"/><path d="M-10 132C70 110 130 142 200 124S330 104 410 124" stroke="#C9DBFF" stroke-width="2" opacity=".5" stroke-dasharray="14 10"/></g>
<circle cx="330" cy="58" r="44" fill="url(#mg)"/><circle cx="330" cy="58" r="20" fill="#FFE98A"/><circle cx="340" cy="52" r="17" fill="#1E3270"/>
${[[40,90,1],[250,30,1.2],[110,22,.8],[290,110,.7],[380,30,.9],[210,140,.6]].map(([x,y,k],i)=>`<g transform="translate(${x} ${y}) scale(${k})"><circle r="10" fill="#FFD54A" opacity=".25" class="tw" style="animation-delay:${-i*.7}s"/><circle r="3.4" fill="#FFF3B0"/></g>`).join('')}
<path d="M-10 186Q100 150 210 176T410 160V230H-10Z" fill="#14224A"/><path d="M-10 200Q140 178 260 196T410 188V230H-10Z" fill="#0E1838"/>
${[[150,170],[176,176],[206,168],[236,178],[264,172],[300,180]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path d="M-10 12V-2L0-10 10-2v14Z" fill="#22356E"/><rect x="-3" y="1" width="6" height="6" fill="#FFD54A"/></g>`).join('')}
<path d="M200 166v-20M196 150l4-12 4 12" stroke="#22356E" stroke-width="3" fill="none"/>
<path d="M52 214C40 170 44 120 60 70c16 50 20 100 8 144Z" fill="#0B1430"/><path d="M60 80c-6 30-8 60-4 100M60 100c6 30 8 60 2 100" stroke="#2A4290" stroke-width="2" fill="none"/>
</svg>`;
return{book,pixel,sketch,hand,night}})();
