{
/* ───────── 1. 資料：一趟旅程＝一個 JSON 檔 ───────── */
const DEST={jp:['日本','Asia/Tokyo','JPY','¥','110','119'],kr:['韓國','Asia/Seoul','KRW','₩','112','119'],tw:['台灣','Asia/Taipei','TWD','$','110','119'],hk:['香港','Asia/Hong_Kong','HKD','HK$','999','999'],cn:['中國','Asia/Shanghai','CNY','¥','110','120'],th:['泰國','Asia/Bangkok','THB','฿','191','1669'],vn:['越南','Asia/Ho_Chi_Minh','VND','₫','113','115'],sg:['新加坡','Asia/Singapore','SGD','S$','999','995'],au:['澳洲東岸','Australia/Sydney','AUD','A$','000','000'],uk:['英國','Europe/London','GBP','£','999','999'],eu:['西歐（歐元區）','Europe/Paris','EUR','€','112','112'],uw:['美國西岸','America/Los_Angeles','USD','US$','911','911'],ue:['美國東岸','America/New_York','USD','US$','911','911']};
const COL=['#FFB9C6','#93D2F6','#6FD6B2','#FFCF4A','#CDBBFF'],BG={plain:'平原',coast:'海岸',bay:'海灣',river:'河流',snow:'雪山'};
const CATS={交通:'#93D2F6',住宿:'#CDBBFF',餐飲:'#FF7364',購物:'#FFCF4A',門票:'#6FD6B2',其他:'#FFB9C6'};
const JP=[['請問這個多少錢？','これはいくらですか？'],['可以刷卡嗎？','カードは使えますか？'],['我要兩位','二人です'],['請給我收據','レシートをください'],['廁所在哪裡？','トイレはどこですか？'],['身體不舒服，請幫我','具合が悪いです。助けてください']];
const FT=['美食','景點','拉麵','甜點','咖啡','居酒屋','購物','夜景','必去'],PG=['證件','衣物','電器','日用品','其他'];
const web=v=>{try{const u=new URL(String(v).trim());return['https:','http:'].includes(u.protocol)?u.href:''}catch{return''}};
const hotel=h=>h&&typeof h==='object'&&String(h.n??'').trim()?{n:str(h.n,60),a:str(h.a,40),ad:str(h.ad,120),p:int(h.p,0,99),pr:str(h.pr,30),u:web(h.u)}:null;
const names=v=>arr(v,12).map(m=>str(m,20).trim()).filter((m,i,a)=>m&&a.indexOf(m)===i);
const DOCK={air:['機票','#93D2F6'],ride:['車票','#FFCF4A'],stay:['住宿單','#CDBBFF'],tix:['門票、訂位','#6FD6B2'],ins:['保險、證件','#FFB9C6'],etc:['其他','#fff']};
// 只收 Google 雲端硬碟的 https 連結
const drive=v=>{try{const u=new URL(String(v).trim());return u.protocol==='https:'&&['drive.google.com','docs.google.com'].includes(u.hostname)?u.href:''}catch{return''}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const str=(v,n=300)=>String(v??'').slice(0,n),int=(v,a=0,b=1e9)=>Math.max(a,Math.min(b,Math.round(+v||0))),arr=(v,n=200)=>Array.isArray(v)?v.slice(0,n):[];
const newDay=()=>({title:'',bg:'plain',st:[],s:[],ho:null});
// 所有外來的檔案都先經過這裡：補齊欄位、擋掉奇怪的值
const llv=(v,m)=>v==null||v===''||!isFinite(+v)||Math.abs(+v)>m?null:+(+v).toFixed(6),geo=s=>{const la=llv(s.la,90),lo=llv(s.lo,180);return la==null||lo==null?{la:null,lo:null}:{la,lo}};
function norm(o){if(!o||typeof o!=='object'||!Array.isArray(o.days))throw Error('bad');
 const chk=v=>arr(v).map(x=>({n:str(x.n),ok:!!x.ok})),mem=names(o.mem);if(!mem.length)mem.push('我');
 return{id:str(o.id,40).replace(/[^\w-]/g,'')||uid(),name:str(o.name,60)||'未命名旅程',start:/^\d{4}-\d\d-\d\d$/.test(o.start)&&!isNaN(Date.parse(o.start))?o.start:iso(new Date()),dest:Object.hasOwn(DEST,o.dest)?o.dest:'jp',
 city:arr(o.city,3).map(c=>({n:str(c.n,30),la:c.la==null?null:+c.la||0,lo:c.lo==null?null:+c.lo||0})),rate:+o.rate>0?+o.rate:null,auto:o.auto!==false,rateAt:str(o.rateAt,30),budget:int(o.budget),mem,
 days:(o.days.length?arr(o.days,60):[newDay()]).map(d=>({title:str(d.title,40),ho:hotel(d.ho),bg:Object.hasOwn(BG,d.bg)?d.bg:'plain',st:arr(d.st,60).filter(t=>STK[t.k]).map(t=>({k:t.k,x:int(t.x,0,360),y:int(t.y,0,320),z:Math.max(.4,Math.min(2,+t.z||.8))})),
  s:arr(d.s,60).map(s=>({id:str(s.id,40)||uid(),n:str(s.n,40),t:int(s.t,0,1439),stay:int(s.stay,0,1440),go:int(s.go,0,1440),mode:str(s.mode,20),note:str(s.note),q:str(s.q,80),...geo(s),lock:!!s.lock,ok:!!s.ok,d:int(s.d,0,1440),x:int(s.x,14,346),y:int(s.y,20,290)})).sort((a,b)=>a.t-b.t)})),
 docs:arr(o.docs).map(d=>({id:str(d.id,40)||uid(),n:str(d.n,60)||'文件',k:Object.hasOwn(DOCK,d.k)?d.k:'etc',url:drive(d.url),sid:str(d.sid,40)})),
 todo:chk(o.todo),pack:arr(o.pack).map(x=>({n:str(x.n),g:PG.includes(x.g)?x.g:'其他',who:Array.isArray(x.who)?names(x.who).filter(w=>mem.includes(w)):x.ok?[mem[0]]:[]})),
 fav:arr(o.fav,500).map(f=>({id:str(f.id,40)||uid(),n:str(f.n,60)||'未命名',q:str(f.q,120),tag:FT.includes(f.tag)?f.tag:'景點',di:f.di==null||f.di===''||+f.di<0?-1:int(f.di,0,59),note:str(f.note,200)})),con:arr(o.con).map(c=>({n:str(c.n),t:str(c.t,40)})),phr:arr(o.phr).map(p=>({a:str(p.a),b:str(p.b)})),
 exp:arr(o.exp,3000).map(e=>({id:str(e.id,40)||uid(),n:str(e.n),a:int(e.a),c:Object.hasOwn(CATS,e.c)?e.c:'其他',d:str(e.d,40),by:mem.includes(e.by)?e.by:mem[0],cur:e.cur==='TWD'?'TWD':'',sh:(x=>x.length?x:[...mem])(Array.isArray(e.sh)?names(e.sh).filter(w=>mem.includes(w)):[]),m:str(e.m,200)})),dia:arr(o.dia,1000).map(e=>({id:str(e.id,40)||uid(),d:str(e.d,40),m:str(e.m,10),x:str(e.x,5000),...(/^data:image\/jpeg;base64,[\w+/=]+$/.test(e.img||'')?{img:e.img}:{})}))}}

/* ───────── 2. 儲存：旅程在 localStorage，PDF 在 IndexedDB ───────── */
const KEY='tabi-blank-v1';
let DB={trips:[],dirty:{}},S=null,loaded=false;
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch{toast('這台裝置的空間不足，請先匯出旅程')}};
const save=()=>{if(S)DB.dirty[S.id]=1;local();head()};
// 文件檔案：鍵是「旅程id/文件id」。只留在這台裝置，不會進匯出的旅程檔
const HAVE=new Set(),fkey=d=>S.id+'/'+d.id;
const idb=new Promise((ok,no)=>{try{const q=indexedDB.open('tabi-files',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}catch(e){no(e)}});idb.catch(()=>{});
const files=async(mode,fn)=>{const x=(await idb).transaction('f',mode),q=fn(x.objectStore('f'));return new Promise((ok,no)=>{x.oncomplete=()=>ok(q.result);x.onerror=x.onabort=()=>no(x.error)})};
async function loadFiles(){try{const keys=await files('readonly',o=>o.getAllKeys());const used=new Set(DB.trips.flatMap(t=>t.docs.map(d=>t.id+'/'+d.id)));
 for(const k of keys)if(used.has(k))HAVE.add(k);else if(loaded&&DB.trips.length)await files('readwrite',o=>o.delete(k));if(HAVE.size)draw()}catch{}}

const $=q=>document.querySelector(q),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const hm=s=>{const[a,b]=s.split(':');return a*60+ +b};
const fm=m=>{m=Math.round(m);const n=m>=1440;m=(m+1440)%1440;return(n?'翌日 ':'')+String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const num=n=>(Math.abs(n)<100&&n%1?+n.toFixed(2):Math.round(n)).toLocaleString('en-US');
const base=()=>Date.parse(S.start),dd=i=>new Date(base()+i*864e5),wd=i=>'日一二三四五六'[dd(i).getUTCDay()],dt=i=>(dd(i).getUTCMonth()+1)+'/'+dd(i).getUTCDate();
const C=()=>DEST[S.dest],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// 旅遊當地的牆上時間（用 IANA 時區，日光節約也會對）
const wall=ms=>{const p={};for(const x of new Intl.DateTimeFormat('en-CA',{timeZone:C()[1],hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(ms))p[x.type]=+x.value;return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)};
const utc=(i,m)=>{const w=base()+i*864e5+m*6e4;let u=w-(wall(w)-w);return w-(wall(u)-u)};
function now(){const w=wall(Date.now());return{day:Math.floor((w-base())/864e5),t:Math.floor(w%864e5/6e4)}}
const live=()=>{if(!S)return null;const n=now();return n.day>=0&&n.day<S.days.length?n:null};
let last=null,tt;
function toast(m,undo){const e=$('#toast');e.replaceChildren(Object.assign(document.createElement('span'),{textContent:m}));if(undo){last=undo;const b=document.createElement('button');b.textContent='復原';b.dataset.a='undo';e.append(b)}e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,undo?8000:5000)}
const snap=()=>JSON.stringify({trips:DB.trips,cur:S?.id,D});
const UND=[],remember=u=>{UND.push(u);if(UND.length>30)UND.shift()};
const change=(msg,fn)=>{if(ro())return askEdit();const u=snap();fn();remember(u);save();draw();if(msg)toast(msg,u)};
/* ───────── 3. 延誤順延計算 ─────────
   固定站前：延誤分鐘一路帶給後面的可調整站。
   固定站：永遠維持原訂時間；趕不上就回報衝突。
   固定站後：重新計算，真的來不及才順延。 */
function sched(list){let c=0,prev=null;return list.map(s=>{
  const early=prev?prev.A+prev.s.stay+prev.s.go:-1e9;let A=s.t,bad=0;
  if(s.lock){c=0;bad=Math.max(0,early-s.t)}else{c+=s.d;A=Math.max(s.t+c,early)}
  const r={s,A,sh:A-s.t,bad,prev,early};prev=r;return r})}
const day=i=>sched(S.days[i].s);
// 時間 t 時在哪裡：{i:站, f:往下一站的進度 0~1 或 null}
function at(L,t){let i=-1;L.forEach((r,k)=>{if(r.A<=t)i=k});if(i<0)return{i:0,f:null,pre:true};const n=L[i+1];if(!n)return{i,f:null};
  const go=Math.max(L[i].A,n.A-L[i].s.go);return{i,f:t>=go&&n.A>go?(t-go)/(n.A-go):null}}
const isDone=(p,k)=>k<p.i||(k===p.i&&p.f!=null);


/* ───────── 4. 套色手繪插圖 ───────── */
const art=(x,y,k,fill,line)=>`<g transform="translate(${x} ${y}) scale(${k})"><g transform="translate(2.5 2.5)">${fill}</g><path class="ln" d="${line}"/></g>`;
const P=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const A={
 house:(x,y,k=1)=>art(x,y,k,P('M0-30-27 4h54Z','#FFCF4A')+P('M-20 4h40v18h-40Z','#fff')+P('M-5 10H5v12H-5Z','#FF7364'),'M0-30Q-12-14-27 4H27Q12-14 0-30M-20 4v18h40V4M-5 22V10H5v12M-9-6H9'),
 pine:(x,y,k=1)=>art(x,y,k,P('M0-26-13 8h26Z','#6FD6B2')+P('M0-26-6-10 0-13 6-10Z','#fff'),'M0-26Q-5-10-13 8H13Q5-10 0-26M0 8v9'),
 tree:(x,y,k=1)=>art(x,y,k,P('M0-24a13 13 0 1 0 .1 0','#6FD6B2'),'M0-24C16-25 18 2 0 2-18 2-16-25 0-24M0 2v12M0-4l5-5'),
 mt:(x,y,k=1)=>art(x,y,k,P('M0-44-46 18h92Z','#8FB9E8')+P('M0-44-17-21-7-25 0-17 8-25 17-21Z','#fff'),'M-46 18Q-18-14 0-44 18-14 46 18M-17-21l10-4 7 8 8-8 9 4'),
 castle:(x,y,k=1)=>art(x,y,k,P('M-24 4h48v16h-48Z','#fff')+P('M-16-14h32v14h-32Z','#fff')+P('M-30 4l8-9h44l8 9Z','#48A98B')+P('M-20-14l8-9h24l8 9Z','#48A98B')+P('M-30 20h60l5 10h-70Z','#C9D6E4'),'M-30 4l8-9h44l8 9ZM-20-14l8-9h24l8 9ZM-15-14v9M15-14v9M-24 4v16M24 4v16M-35 30l5-10h60l5 10ZM-8 10v5M8 10v5M0 10v5'),
 torii:(x,y,k=1)=>art(x,y,k,P('M-26-20q26 7 52 0v8h-52ZM-17-12h7v34h-7ZM10-12h7v34h-7ZM-20-3h40v6h-40Z','#FF7364'),'M-26-20q26 7 52 0M-24-13h48M-16-13v35M14-13v35M-20-2h38'),
 tower:(x,y,k=1)=>art(x,y,k,P('M0-46-16 22h32Z','#FF7364')+P('M-10-14h20v8h-20Z','#fff'),'M0-58v12M0-46Q-4-4-16 22M0-46Q4-4 16 22M-10-14h20v8h-20ZM-12 8h24M-9-6 12 8M9-6-12 8'),
 plane:(x,y,k=1)=>art(x,y,k,P('M-30 0q30-12 58-4 6 5-2 8-30 4-56-4Z','#fff')+P('M-4 0-16 18h9L10 2Z','#FF7364')+P('M-30 0-34-13h7l8 11Z','#FF7364'),'M-30 0q30-12 58-4 6 5-2 8-30 4-56-4ZM-4 1-16 18h9L10 3M-30 0-34-13h7l8 10M16-3h5'),
 bus:(x,y,k=1)=>art(x,y,k,P('M-26-14h48q5 0 5 5v19h-53Z','#FFCF4A')+P('M-21-9h38v9h-38Z','#EAF6FE'),'M-26-14h48q5 0 5 5v19h-53ZM-21-9h38v9h-38ZM-8-9v9M5-9v9M-15 14a4 4 0 1 0 .1 0M14 14a4 4 0 1 0 .1 0'),
 train:(x,y,k=1)=>art(x,y,k,P('M-34-10h48q16 4 18 20h-66Z','#FF7364')+P('M-28-5h34v7h-34Z','#EAF6FE'),'M-34-10h48q16 4 18 20h-66ZM-28-5h34v7h-34ZM-16-5v7M-4-5v7M-38 16h74'),
 shop:(x,y,k=1)=>art(x,y,k,P('M-20-2h40v20h-40Z','#fff')+P('M-24-12h48l3 12h-54Z','#FF7364')+P('M-13-12h9v12h-11ZM4-12h9l2 12H4Z','#fff'),'M-24-12h48l3 12h-54ZM-20 0v18h40V0M-4 18V6h9v12M-4-12v12M4-12v12M-13-12l-2 12M13-12l2 12'),
 disc:(x,y,k=1)=>art(x,y,k,P('M-30 4a30 11 0 0 1 60 0v8a30 11 0 0 1-60 0Z','#fff')+P('M-12-2h24v-10h-24Z','#93D2F6'),'M-30 4a30 11 0 0 1 60 0a30 11 0 0 1-60 0v8a30 11 0 0 0 60 0v-8M-12 0v-12h24V0'),
 fish:(x,y,k=1)=>art(x,y,k,P('M-18 0Q0-16 16 0 0 16-18 0ZM14 0l12-9v18Z','#FF7364'),'M-18 0Q0-16 16 0 0 16-18 0ZM15 0l11-9v18ZM-10-2h.1M-3-6q4 6 0 12'),
 boat:(x,y,k=1)=>art(x,y,k,P('M-18 4h36l-7 11h-22Z','#FF7364')+P('M0-22v22h16Z','#fff'),'M-18 4h36l-7 11h-22ZM0 4v-26L16 0H0'),
 cloud:(x,y,k=1)=>art(x,y,k,P('M-24 8a10 10 0 0 1 4-19 14 14 0 0 1 27-2 11 11 0 0 1 16 21Z','#fff'),'M-24 8a10 10 0 0 1 4-19 14 14 0 0 1 27-2 11 11 0 0 1 16 21Z'),
 wave:(x,y)=>`<path class="ln" style="stroke:#fff" d="M${x} ${y}q6-6 12 0t12 0"/>`};
const water=d=>`<path d="${d}" fill="#93D2F6"/><path class="ln" d="${d}"/>`,river=d=>`<path d="${d}" fill="none" stroke="#17365A" stroke-width="17"/><path d="${d}" fill="none" stroke="#93D2F6" stroke-width="13"/>`,field=(d,c='#C5EACB')=>`<path d="${d}" fill="${c}"/>`;

Object.assign(A,{
 hotel:(x,y,k=1)=>art(x,y,k,P('M-16-24h32v44h-32Z','#CDBBFF')+P('M-5 8H5v12H-5Z','#FFCF4A'),'M-16-24h32v44h-32ZM-5 20V8H5v12M-9-16h5M4-16h5M-9-7h5M4-7h5M-9 1h5M4 1h5'),
 cup:(x,y,k=1)=>art(x,y,k,P('M-15-6h26v12q0 10-13 10t-13-10Z','#FFB9C6'),'M-15-6h26v12q0 10-13 10t-13-10ZM11-3q10 0 8 6t-10 5M-8-13q4-4 0-8M2-13q4-4 0-8'),
 bath:(x,y,k=1)=>art(x,y,k,P('M-24 2q24-12 48 0 0 16-24 16T-24 2Z','#93D2F6'),'M-24 2q24-12 48 0 0 16-24 16T-24 2ZM-10-8q5-6 0-13M0-9q5-6 0-13M10-8q5-6 0-13')});
const STK={hotel:'飯店',shop:'商店',cup:'咖啡',fish:'美食',bath:'溫泉',castle:'城堡',torii:'鳥居',tower:'高塔',disc:'美術館',house:'小屋',mt:'山',tree:'樹',pine:'松樹',train:'電車',bus:'巴士',plane:'飛機',boat:'船',cloud:'雲'};
const SCENE={plain:()=>field('M60 120Q160 70 280 120 330 220 220 250 90 260 60 120Z')+field('M-5 290Q120 240 365 300V330H-5Z'),
 coast:()=>field('M120 340Q180 270 360 300v40H120Z')+water('M-5-5H215C190 40 130 60 108 112 84 160 50 178-5 198Z')+A.wave(30,40)+A.wave(90,60)+A.wave(26,110),
 bay:()=>field('M100 60Q220 20 300 90 320 150 200 150 90 140 100 60Z')+water('M365 170C300 190 250 160 180 210 120 250 60 230-5 260V345H365Z')+A.wave(290,220)+A.wave(200,270)+A.wave(60,290),
 river:()=>field('M140 130Q200 100 270 140 300 220 220 226 140 216 140 130Z')+river('M365 152C300 140 290 30 160 28 100 26 70 10 60-8')+river('M365 318C270 296 130 322-5 286'),
 snow:()=>field('M60 60Q200-10 350 70 370 220 220 236 60 220 60 60Z','#F2FAFF')+A.mt(44,108,.8)+A.mt(318,70,.8)+A.mt(22,290,.9)+A.mt(334,296,1)};
const LOGO=`<svg class="ic" viewBox="0 0 28 28"><g transform="translate(2 2)"><path d="M14 3 3 17h22Z" fill="#FFCF4A"/><path d="M6 17h16v8H6Z" fill="#fff"/></g><path class="l" d="M14 3 3 17h22ZM6 17v8h16v-8M12 25v-5h4v5"/></svg>`;
const ICON={home:['<path d="M14 4 3 14h3v10h16V14h3Z" fill="#FFCF4A"/>','M14 4 3 14h3v10h16V14h3ZM11 24v-6h6v6'],plan:['<path d="M4 6h20v18H4Z" fill="#fff"/><path d="M4 6h20v6H4Z" fill="#FF7364"/>','M4 6h20v18H4ZM4 12h20M9 3v5M19 3v5M9 17h4M9 21h8'],map:['<path d="M3 6l7-2 8 3 7-2v17l-7 2-8-3-7 2Z" fill="#6FD6B2"/>','M3 6l7-2 8 3 7-2v17l-7 2-8-3-7 2ZM10 4v17M18 7v17'],log:['<path d="M6 4h17v21H6Z" fill="#93D2F6"/>','M6 4h17v21H6ZM10 4v21M14 10h5M14 14h5M3 9h5M3 15h5M3 21h5'],more:['<path d="M4 4h9v9H4ZM15 15h9v9h-9Z" fill="#FFB9C6"/>','M4 4h9v9H4ZM15 4h9v9h-9ZM4 15h9v9H4ZM15 15h9v9h-9Z'],
 sos:['<path d="M14 3 2 24h24Z" fill="#FF7364"/>','M14 3 2 24h24ZM14 11v6M14 21h.1'],bag:['<path d="M5 9h18v16H5Z" fill="#6FD6B2"/>','M5 9h18v16H5ZM10 9V4h8v5M10 14v6M18 14v6'],tick:['<path d="M3 8h22v12H3Z" fill="#FFCF4A"/>','M3 8h22v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4ZM17 8v12'],talk:['<path d="M3 5h22v15H13l-6 5v-5H3Z" fill="#fff"/>','M3 5h22v15H13l-6 5v-5H3ZM8 10h12M8 15h7'],user:['<path d="M14 4a5 5 0 1 0 .1 0M4 25q0-10 10-10t10 10Z" fill="#CDBBFF"/>','M14 4a5 5 0 1 0 .1 0M4 25q0-10 10-10t10 10Z'],
 lock:['<path d="M6 12h16v12H6Z" fill="#FFCF4A"/>','M6 12h16v12H6ZM9 12V9a5 5 0 0 1 10 0v3M14 17v3'],open:['<path d="M6 12h16v12H6Z" fill="#fff"/>','M6 12h16v12H6ZM9 12V8a5 5 0 0 1 9-3M14 17v3'],pin:['<path d="M14 3a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8Z" fill="#FF7364"/>','M14 3a8 8 0 0 0-8 8c0 6 8 14 8 14s8-8 8-14a8 8 0 0 0-8-8ZM14 8a3 3 0 1 0 .1 0'],play:['','M10 6v16l12-8Z'],pause:['','M10 7v14M18 7v14']};
const gmap=q=>'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(q);
const ic=k=>{const t=window.TABI_ICONS?.[theme()];return t?.k[k]?`<svg class="ic ti" viewBox="${t.vb}" ${t.a} aria-hidden="true">${t.k[k]}</svg>`:icC(k)};
const icC=k=>`<svg class="ic" viewBox="0 0 28 28" aria-hidden="true"><g transform="translate(2 2)">${ICON[k][0]}</g><path class="l" d="${ICON[k][1]}"/></svg>`;
const ME=`<g class="b"><path d="M0 0C-8-14-24-22-24-42a24 24 0 0 1 48 0C24-22 8-14 0 0Z" fill="#fff" stroke="#17365A" stroke-width="3"/><circle cy="-42" r="18" fill="#93D2F6"/><path d="M-15-32q15-8 30 0-5 8-15 8t-15-8Z" fill="#6FD6B2"/><circle cy="-41" r="11" fill="#FFE3CF" stroke="#17365A" stroke-width="2"/><path d="M-12-43q0-14 12-14t12 14Z" fill="#FF7364" stroke="#17365A" stroke-width="2"/><circle cy="-58" r="4" fill="#fff" stroke="#17365A" stroke-width="2"/><path d="M-4-39h.1M4-39h.1M-3-35q3 2 6 0" stroke="#17365A" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>`;


ICON.fav=['<path d="M14 24S4 17 4 10a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 7-10 14-10 14Z" fill="#FF7364"/>','M14 24S4 17 4 10a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 7-10 14-10 14Z'];ICON.doc=['<path d="M6 3h11l6 6v16H6Z" fill="#fff"/><path d="M6 15h17v6H6Z" fill="#FF7364"/>','M6 3h11l6 6v16H6ZM17 3v6h6M10 11h5M10 18h9'];ICON.pen=['','M6 22l2-6L19 5l4 4-11 11ZM16 8l4 4'];

/* ───────── 5. 畫面 ───────── */
let V='shelf',EDIT=false,D=0,T=600,isLive=false,sel=null,ss=null,logTab='exp',cat='餐飲',amt='',tax=false,play=0,WX={};
const open=t=>{S=t;const l=live();D=l?l.day:0;T=l?l.t:day(D)[0]?.A??540;isLive=!!l;sel=ss=null;amt='';tax=false;V='home';WX={};draw();scrollTo(0,0);online();cauto()};
const dayName=i=>S.days[i].title||`第 ${i+1} 天`;
const dayChips=()=>`<div class="days" role="group" aria-label="選擇日期">${S.days.map((d,i)=>`<button data-a="day" data-i="${i}" aria-pressed="${i===D}" style="--c:${COL[i%5]}">第 ${i+1} 天<small>${dt(i)} ${wd(i)}</small></button>`).join('')}${EDIT?'<button data-a="addday" style="flex-basis:72px;border-style:dashed">加一天</button>':''}</div>`;
const conflicts=L=>L.filter(r=>r.bad).map(r=>`<div class="warn" role="alert"><b>時間衝突：會晚 ${r.bad} 分到「${esc(r.s.n)}」</b><p>「${esc(r.prev.s.n)}」${fm(r.prev.A+r.prev.s.stay)} 結束，${r.prev.s.go?'交通 '+r.prev.s.go+' 分，':''}${fm(r.early)} 才到；固定時間是 ${fm(r.s.t)}。可以縮短停留、恢復原訂或改搭其他班次。</p></div>`).join('');
const W={sun:'<g fill="#FFCF4A"><circle cx="22" cy="22" r="9"/></g><path class="ln" d="M20 11a9 9 0 1 0 .1 0M20 3v3M20 34v3M3 20h3M34 20h3M8 8l2 2M30 30l2 2M8 32l2-2M30 10l2-2"/>',cloud:A.cloud(20,22,.75),rain:A.cloud(20,18,.7)+'<path class="ln" style="stroke:#1C74C4" d="M12 30l-2 5M20 30l-2 5M28 30l-2 5"/>',snow:A.cloud(20,18,.7)+'<path class="ln" style="stroke-width:4" d="M11 32h.1M20 35h.1M28 32h.1"/>'};
const wc=c=>c<2?['晴天','sun']:c<50?['多雲','cloud']:(c>=71&&c<=77)||c===85||c===86?['下雪','snow']:['下雨','rain'];
const wxH=()=>S.city.length?`<div class="wx" style="grid-template-columns:repeat(${S.city.length},1fr)">${S.city.map((c,i)=>{const w=WX[c.n];const[a,k]=w?wc(w[0]):['連線後顯示','cloud'];return`<div style="background:${['#D3ECFB','#fff','#FFF1C4'][i]}">${esc(c.n)}<svg viewBox="0 0 40 40" aria-hidden="true">${W[k]}</svg>${w?`<b class="num">${w[1]}°</b>`:''}<span class="mut">${a}${w?`<br><span class="num">${w[2]}° / ${w[3]}°</span>`:''}</span></div>`}).join('')}</div>`:'<button class="empty" data-a="trip">加入城市，就會顯示當地天氣</button>';
function countdown(){const l=live();if(l)return`<b>第 ${l.day+1} 天</b><span>${esc(S.days[l.day].title)}</span>`;
 const ms=utc(0,day(0)[0]?.A??0)-Date.now();if(ms<0)return'<b>回憶</b><span>旅程已結束</span>';const m=ms/6e4|0;
 return`<b class="num">${m/1440|0}</b><span>天</span><b class="num">${(m%1440)/60|0}</b><span>時</span><b class="num">${m%60}</b><span>分</span>`}
const flakes=Array.from({length:12},(_,i)=>`<circle class="fl" style="animation-delay:${-i*1.3}s" cx="${18+i*33}" cy="${60+(i*47)%70}" r="${2+i%3}" fill="#fff"/>`).join('');
const hero=()=>window.TABI_HEROES?.[theme()]||heroC();
const heroC=()=>`<svg viewBox="0 0 400 220" aria-hidden="true"><g transform="translate(340 62)"><circle cx="3" cy="3" r="26" fill="#FFCF4A"/><circle r="26" class="ln"/></g><g class="cl">${A.cloud(220,74,.9)}</g>${A.mt(70,170,1.9)+A.mt(310,172,2.1)+A.mt(190,180,1.5)}<path d="M-5 196Q100 160 210 186T405 176V225H-5Z" fill="#fff"/><path class="ln" d="M-5 196Q100 160 210 186T405 176"/>${A.pine(30,178,1.2)+A.pine(372,172,1.3)+A.pine(268,184,.9)+A.house(98,172,1.15)+A.house(176,190,.95)+A.house(316,188,1.2)+A.pine(226,196,1)}${flakes}</svg>`;
const opts=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}" ${k===v?'selected':''}>${Array.isArray(n)?n[0]:n}</option>`).join('');
const rates=()=>({JPY:[1000,3000,5000,10000,30000],KRW:[10000,30000,50000,100000],VND:[50000,100000,500000],THB:[100,500,1000,3000]}[C()[2]]||[10,20,50,100]);
function mapIn(L){const pts=L.map(r=>r.s);return(SCENE[S.days[D].bg])()+S.days[D].st.map((t,i)=>`<g class="stk ${EDIT&&ss===i?'on':''}" data-i="${i}" transform="translate(${t.x} ${t.y})">${EDIT?`<circle class="hit" r="${Math.max(20,30*t.z)}"/>`:''}${A[t.k](0,0,t.z)}</g>`).join('')
 +pts.slice(1).map((b,i)=>{const a=pts[i],dx=b.x-a.x,dy=b.y-a.y,g=i%2?-.16:.16,d=`M${a.x} ${a.y}Q${(a.x+b.x)/2-dy*g} ${(a.y+b.y)/2+dx*g} ${b.x} ${b.y}`;return`<path d="${d}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#17365A" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><path class="w" d="${d}" fill="none" stroke="#FF5A49" stroke-width="5" stroke-linecap="round"/>`}).join('')
 +pts.map((s,k)=>{const w=Math.min(170,s.n.length*7.2);return`<g class="sp1" tabindex="0" role="button" ${EDIT?'':'data-a="sel"'} data-k="${k}" aria-label="${esc(s.n)}"><circle class="r" cx="${s.x}" cy="${s.y}" r="20"/><circle class="c" cx="${s.x}" cy="${s.y}" r="8"/><text x="${Math.min(360-w,Math.max(w,s.x))}" y="${s.y+26}">${esc(s.n)}</text></g>`}).join('')
 +(EDIT||!L.length?'':`<g class="me" id="me" style="pointer-events:none">${ME}</g>`)}
const stopOf=id=>{for(const[i,d]of S.days.entries()){const s=d.s.find(x=>x.id===id);if(s)return[i,s]}};
const docChips=(id,ed)=>{const L=S.docs.filter(d=>d.sid===id);return L.length?`<div class="dl">${L.map(d=>docBtn(d,'dc',`${ic('doc')}${esc(d.n)}`)+(ed?`<button class="x" data-a="doced" data-n="${esc(d.id)}" aria-label="修改 ${esc(d.n)}">${ic('pen')}</button>${EDIT?`<button class="x" data-a="docdel" data-n="${esc(d.id)}" aria-label="刪除 ${esc(d.n)}">✕</button>`:''}`:'')).join('')}</div>`:''};
const docBtn=(d,c,h)=>!HAVE.has(fkey(d))&&d.url?`<a class="${c}" target="_blank" rel="noopener" href="${esc(d.url)}">${h}</a>`:`<button class="${c}" data-a="doc" data-n="${esc(d.id)}">${h}</button>`;
const docRow=d=>{const at=stopOf(d.sid),have=HAVE.has(fkey(d));return`<div class="li"><span class="sw" style="background:${DOCK[d.k][1]}"></span><div>${docBtn(d,'dn',esc(d.n))}<span class="mut">${DOCK[d.k][0]}${at?`，${dt(at[0])} ${esc(at[1].n)}`:''}<br>${have?'已存在手機，離線可看':d.url?'開啟 Google 雲端硬碟，需要網路':'這台裝置還沒有檔案'}</span></div><button class="x" data-a="doced" data-n="${esc(d.id)}" aria-label="修改 ${esc(d.n)}">${ic('pen')}</button>${EDIT?`<button class="x" data-a="docdel" data-n="${esc(d.id)}" aria-label="刪除 ${esc(d.n)}">✕</button>`:''}</div>`};
const PAGES={
shelf(){return`<section class="hero"><div class="tx"><h1>下一趟去哪裡？</h1></div>${hero()}</section>
 ${DB.trips.length?`<section class="sec"><h2>我的旅程</h2>${DB.trips.map(t=>`<div class="li"><button class="trip" data-a="open" data-n="${t.id}"><b>${esc(t.name)}</b><span class="mut num">${esc(t.start.replaceAll('-','/'))}，${t.days.length} 天</span></button><button class="x" data-a="deltrip" data-n="${t.id}" aria-label="刪除 ${esc(t.name)}">✕</button></div>`).join('')}</section>`:''}
 <section class="sec"><h2>建立新旅程</h2><form class="form" id="fn"><label>旅程名稱<input id="nn" required maxlength="60" placeholder="例如：2027 春天京都"></label><label>目的地<select id="nw">${opts(DEST,'jp')}</select></label><label>要去哪些城市（最多 3 個，用逗號分開）<input id="nc" maxlength="90" placeholder="例如：東京、京都"></label><div class="g2"><label>出發日<input id="ns" type="date" required value="${iso(new Date())}"></label><label>天數<input id="ne" type="number" min="1" max="60" inputmode="numeric" required value="5"></label></div><div class="g2"><label>成員人數<input id="np" type="number" min="1" max="12" inputmode="numeric" value="1"></label><label>名字（選填）<input id="nm" maxlength="200" placeholder="小明、小華"></label></div><fieldset><legend>外觀（每支手機可以各自換）</legend>${thChips()}</fieldset><label class="ck nl"><input type="checkbox" id="nk" checked><span>帶一份建議行李清單（依目的地和季節）</span></label><button class="btn p">建立旅程</button></form></section>
 <section class="sec"><h2>上傳旅程檔</h2><p class="mut" style="margin:4px 0 10px">從「檔案」裡的 Google 雲端硬碟選旅程檔（.json），就會加進我的旅程。</p><label class="btn y" style="width:100%">選擇檔案<input type="file" id="up" accept=".json,application/json,text/plain" class="vh"></label><button class="lnk" data-a="paste">沒有檔案？改用貼上內容</button></section>`},
home(){return`
 <section class="hero"><div class="tx"><h1>${live()?'旅途中':'出發倒數'}</h1><div class="cd" id="cd">${countdown()}</div></div>${hero()}</section>
 ${EDIT?`<section class="sec"><button class="btn" style="width:100%" data-a="trip">旅程設定：名稱、日期、成員、城市、預算</button></section>`:''}
 ${(h=>order().map(k=>{const c=HCARD[k](h);return c?`<section class="sec hc" data-c="${k}">${c}</section>`:''}).join(''))(hday())}`},
plan(){const L=day(D),lv=live(),p=lv?.day===D&&L.length?at(L,lv.t):null,n=L.filter(r=>r.sh).length;return dayChips()+`
 <section class="sec" style="padding-top:14px">${EDIT?`<div class="g2" style="grid-template-columns:1fr auto;align-items:end"><label>這天的標題<input id="dt" maxlength="40" value="${esc(S.days[D].title)}" placeholder="例如：抵達、市區散步"></label>${S.days.length>1?'<button class="btn" data-a="delday">刪除這天</button>':''}</div>`:`<div class="row sp wrap"><div><h2>${esc(dayName(D))}</h2><p class="mut">${C()[0]}時間${L.length?n?`，已順延 ${n} 站`:'，照原訂時間':''}</p></div>${S.days[D].s.some(s=>s.d)?'<button class="btn" data-a="resetday">全部恢復原訂</button>':''}</div>`}</section>${conflicts(L)}
 ${L.length?'':`<div class="sec"><div class="blank"><svg viewBox="-70 -40 140 80" style="width:200px" aria-hidden="true">${A.train(0,0,1.2)+A.pine(-54,0,.9)+A.tree(56,2,.9)}</svg><h3>這天還沒有行程</h3><p class="mut">加入第一站，時間軸和地圖會一起出現。</p></div></div>`}
 <div class="tl">${L.map((r,k)=>{const s=r.s,nw=p&&!p.pre&&p.i===k&&p.f==null,nx=L[k+1];return`<div class="st ${r.sh?'sh':''} ${s.lock?'lk':''} ${p&&!p.pre&&isDone(p,k)?'dn':''} ${nw?'nw':''}"><div class="tm num"><b>${fm(r.A).replace('翌日 ','翌日<br>')}</b>${r.sh?`<s>${fm(s.t)}</s><br><span class="tag late" style="padding:1px 6px">+${r.sh} 分</span>`:''}</div><div class="rail"><i></i></div>
 <div><div class="swb"><div class="cd2" data-k="${k}"><div class="row"><h3><button data-a="edit" data-k="${k}" aria-label="編輯「${esc(s.n)}」">${esc(s.n)}</button></h3>${s.q?`<a class="lock pin" target="_blank" rel="noopener" href="${gmap(s.q)}" aria-label="在 Google 地圖搜尋 ${esc(s.q)}">${ic('pin')}</a>`:''}<button class="lock" data-a="lock" data-k="${k}" aria-pressed="${s.lock}" aria-label="${s.lock?'固定行程，點一下改成可調整':'可調整，點一下固定時間'}">${ic(s.lock?'lock':'open')}</button></div>
 <p class="mut">${esc(s.note)}${s.stay?`${s.note?'，':''}停留 ${s.stay} 分`:''}</p>${EDIT?`<div class="dl"><button data-a="edit" data-k="${k}">編輯</button><button data-a="copys" data-k="${k}">複製</button><button data-a="docadd" data-n="${esc(s.id)}">加文件</button><button data-a="dels" data-k="${k}">刪除</button></div>`:s.lock?`<p class="mut">固定時間，不順延</p><div class="dl"><button data-a="edit" data-k="${k}">編輯</button></div>`:`<div class="dl"><button data-a="edit" data-k="${k}">編輯</button><button data-a="late" data-k="${k}" data-n="15">延誤15分</button><button data-a="late" data-k="${k}" data-n="30">延誤30分</button>${s.d?`<button class="rs" data-a="reset" data-k="${k}">恢復原訂</button>`:''}</div>`}${docChips(s.id,1)}</div></div>
 ${nx?`<div class="go ${nx.bad?'bad':''}">${esc(s.mode||'移動')} ${s.go} 分${nx.bad?`，趕不上 ${fm(nx.s.t)}`:''}</div>`:''}</div></div>`}).join('')}</div>
 ${EDIT||!L.length?`<div class="sec"><button class="btn y" style="width:100%" data-a="add">新增一站</button></div>`:''}
 ${!EDIT&&route(D)?`<div class="sec">${ext(route(D),'照順序開 Google 地圖路線','btn wide')}</div>`:''}
 ${L.length&&!EDIT?'<p class="mut" style="padding:10px 18px 0">行程卡往左滑可以刪除，刪錯了按「復原」。</p>':''}
 <section class="sec"><h2>這晚住宿</h2>${stayBox(D,'這晚')}</section>`},
fav(){return favHTML()},
map(){const L=day(D);if(MV==='real')return dayChips()+mvSeg()+realMap(L);return dayChips()+mvSeg()+`<div class="map"><svg id="m" class="${EDIT?'ed':''}" viewBox="0 0 360 320" role="group" aria-label="${esc(dayName(D))}手繪地圖">${mapIn(L)}</svg></div>`+(EDIT?`
 <section class="sec" style="padding-top:14px"><p class="mut">拖動站點和圖案來擺位置。點站點可以改內容，點圖案可以調大小。</p>${S.days[D].st[ss]?`<div class="chips"><button data-a="size" data-n="1.2">放大</button><button data-a="size" data-n=".83">縮小</button><button data-a="delst">刪除圖案</button></div>`:''}
 <button class="btn y" style="width:100%;margin-top:12px" data-a="add">新增一站</button>
 <h3 style="margin-top:20px">地形</h3><div class="chips">${Object.entries(BG).map(([k,n])=>`<button data-a="bg" data-n="${k}" aria-pressed="${S.days[D].bg===k}">${n}</button>`).join('')}</div>
 <h3 style="margin-top:20px">貼上圖案</h3><div class="pal">${Object.entries(STK).map(([k,n])=>`<button data-a="stk" data-n="${k}"><svg viewBox="-40 -40 80 80" aria-hidden="true">${A[k](0,k==='tower'?14:4,.85)}</svg>${n}</button>`).join('')}</div></section>`:!L.length?`<div class="sec"><div class="blank"><h3>這天還沒有站點</h3><p class="mut">新增站點後，小頭像會照時間在地圖上走。</p><button class="btn y" style="margin-top:12px" data-a="add">新增一站</button></div></div>`:`
 <div class="key"><span><svg viewBox="0 0 34 8"><path d="M3 4h28" stroke="#FF5A49" stroke-width="5" stroke-linecap="round"/></svg>走過了</span><span><svg viewBox="0 0 34 8"><path d="M3 4h28" stroke="#17365A" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/></svg>還沒走</span><span>依行程時間推算，非 GPS</span></div>
 <div class="ctl"><div class="row"><button class="play" data-a="play" id="pl" aria-label="播放當天行程">${ic('play')}</button><div style="flex:1"><div class="row wrap" style="gap:0 10px;align-items:baseline"><span class="t num" id="tx"></span><span class="mut" id="md"></span></div><div id="wh"></div></div></div>
 <input type="range" id="sl" step="5" min="${Math.floor(L[0].A/30)*30-30}" max="${Math.ceil(Math.max(...L.map(r=>r.A+r.s.stay))/30)*30+30}" aria-label="拖動時間預覽">${live()?'<button class="lnk" data-a="live">回到現在時間</button>':''}</div>
 <div class="strip" id="str">${L.map((r,k)=>`<button data-a="sel" data-k="${k}"><span class="num ${r.sh?'sh':''}">${fm(r.A)}${r.sh?` +${r.sh}`:''}</span><br>${esc(r.s.n)}</button>`).join('')}</div>${conflicts(L)}<div class="det" id="det" aria-live="polite"></div>`)},
log(){return`<div class="seg"><button data-a="tab" data-n="exp" aria-pressed="${logTab==='exp'}">記帳</button><button data-a="tab" data-n="dia" aria-pressed="${logTab==='dia'}">日記</button></div>`+(logTab==='exp'?expHTML():`
 <section class="sec"><form id="fd" class="form" style="margin:0"><label>今天記什麼<textarea id="dx" rows="3" required></textarea></label><div class="g2"><label>日期<select id="dd"><option>行前</option>${S.days.map((d,i)=>`<option ${live()?.day===i?'selected':''}>${dt(i)} ${esc(d.title)}</option>`).join('')}</select></label><label>心情<select id="dm"><option>開心</option><option>感動</option><option>好吃</option><option>期待</option><option>好累</option></select></label></div><label>照片（選填）<input type="file" id="dp" accept="image/*"></label><button class="btn p">存成日記</button></form></section>
 <section class="sec"><h2>旅行日記</h2>${S.dia.map(e=>`<article class="dia">${e.img?`<img src="${e.img}" alt="">`:''}<div class="p"><div class="row sp"><span><span class="tag">${esc(e.d)}</span> <span class="tag" style="background:var(--sun)">${esc(e.m)}</span></span><button class="x" data-a="deld" data-n="${esc(e.id)}" aria-label="刪除這篇">✕</button></div><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(e.x)}</p></div></article>`).join('')||'<p class="mut">還沒有日記。</p>'}</section>`)},
more(){const tk=S.days.flatMap((d,i)=>d.s.filter(s=>s.lock).map(s=>[i,s])),c=C(),x=(k,i)=>EDIT?`<button class="x" data-a="dell" data-n="${k}" data-k="${i}" aria-label="刪除">✕</button>`:'';return`<section class="sec"><h2>更多</h2>
 <details open><summary>${ic('doc')}機票、車票、住宿單</summary><div>${S.docs.map(docRow).join('')||'<p class="mut" style="margin:6px 0 12px">把 Google 雲端硬碟裡的 PDF 放進來，要用時不必再翻找。</p>'}<button class="btn y" style="width:100%;margin-top:12px" data-a="docadd">加入文件</button></div></details>
 <details><summary>${ic('sos')}緊急資訊</summary><div><div class="sos"><a href="tel:${c[4]}"><b>${c[4]}</b>警察</a><a href="tel:${c[5]}"><b>${c[5]}</b>救護車</a></div>
 ${(S.dest==='tw'?[]:[{n:'外交部緊急聯絡中心',t:'+886-800-085-095'}]).map(o=>`<div class="li"><div>${o.n}<br><a class="num" style="color:var(--blue)" href="tel:${o.t}">${o.t}</a></div></div>`).join('')}${S.con.map((o,i)=>`<div class="li"><div>${esc(o.n)}<br><a class="num" style="color:var(--blue)" href="tel:${esc(o.t.replace(/[^\d+#*]/g,''))}">${esc(o.t)}</a></div>${x('con',i)}</div>`).join('')}
 ${EDIT?`<form class="form" data-pair="con"><div class="g2"><input aria-label="聯絡人" placeholder="例如：飯店、信用卡"><input aria-label="電話" placeholder="電話" inputmode="tel"></div><button class="btn y">加入電話</button></form>`:''}</div></details>
 <details><summary>${ic('tick')}固定班次與訂位</summary><div><p class="mut">行程裡上鎖的項目會自動列在這裡</p>${tk.map(([i,s])=>`<div class="tk"><span class="num">${dt(i)} ${fm(s.t)}</span><br>${esc(s.n)}<br><span class="mut">${esc(s.note)}</span></div>`).join('')}</div></details>
 <details><summary>${ic('bag')}行李與出發前待辦</summary><div>${packHTML()}</div></details>
 <details><summary>${ic('user')}外觀（只改這支手機）</summary><div>${thChips()}</div></details>
 <details><summary>${ic('talk')}常用會話</summary><div>${S.phr.map((p,i)=>`<div class="li"><div><span class="mut">${esc(p.a)}</span><br><span style="font-size:20px">${esc(p.b)}</span></div>${x('phr',i)}</div>`).join('')||'<p class="mut">按右上角的編輯，就能加入會話。</p>'}${EDIT?`<form class="form" data-pair="phr"><input aria-label="中文" placeholder="中文"><input aria-label="當地語言" placeholder="當地語言"><button class="btn y">加入會話</button></form>`:''}</div></details>
 <details><summary>${ic('user')}旅程檔案</summary><div><div class="chips"><button data-a="export">匯出旅程</button><button data-a="trip">旅程設定</button><button data-a="shelf">我的旅程</button></div></div></details></section>`}};
const checks=k=>S[k].map((x,i)=>`<div class="ckr"><label class="ck"><input type="checkbox" data-ck="${k}" data-i="${i}" ${x.ok?'checked':''}><span>${esc(x.n)}</span></label>${EDIT?`<button class="x" data-a="dell" data-n="${k}" data-k="${i}" aria-label="刪除 ${esc(x.n)}">✕</button>`:''}</div>`).join('');
const adder=(k,p)=>`<form class="row" data-add="${k}" style="margin-top:12px"><input aria-label="${p}" placeholder="${p}"><button class="btn y" style="white-space:nowrap">加入</button></form>`;
const PRE0={todo:['護照效期確認','機票','飯店','旅平險','網卡／eSIM','換外幣','信用卡海外刷卡設定'],pack:['護照','錢包與信用卡','換洗衣物','充電器與轉接頭','行動電源','常備藥','折疊傘']};
const NAV=[['home','首頁'],['plan','行程'],['map','地圖'],['fav','想去'],['log','記帳'],['more','更多']];
function head(){const d=S&&DB.dirty[S.id];$('#hd').innerHTML=S?`<button class="bk" data-a="shelf" aria-label="回到我的旅程">${LOGO}</button><b>${esc(S.name)}</b><button class="hb" data-a="export">${d?'<i class="dirty" title="有尚未匯出的修改"></i>':''}匯出</button>${UND.length?'<button class="hb ub" data-a="undo" aria-label="還原上一步" title="還原上一步">↶</button>':''}<button class="hb ${EDIT?'on':''}" data-a="toggle" aria-pressed="${EDIT}">${EDIT?'完成':'編輯'}</button>`:`${LOGO}<b>旅行手帳</b>`}
function draw(){if(!S)V='shelf';else if(V==='shelf')V='home';if(S)D=Math.min(D,S.days.length-1);
 const op=[...document.querySelectorAll('details')].map(d=>d.open);head();$('#v').innerHTML=PAGES[V]();if(V==='more'&&op.length===document.querySelectorAll('details').length)document.querySelectorAll('details').forEach((d,i)=>d.open=op[i]);
 $('#nav').hidden=!S;$('#nav').innerHTML=NAV.map(([k,n])=>`<button data-a="nav" data-n="${k}" ${k===V?'aria-current="page"':''}>${ic(k)}${n}</button>`).join('');if(V==='map')MV==='real'?rmap():upd();if(V==='home')fx('j')}

/* ───────── 5b. 成員、住宿、收藏、分帳、行李建議、外觀 ───────── */
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// 「我是誰」、外觀、首頁卡片順序：只存在這支手機
const me=()=>{const m=ls.get('tabi-me',{})[S.id];return S.mem.includes(m)?m:S.mem[0]};
const TH={classic:'經典',book:'繪本',pixel:'像素',sketch:'素描',hand:'手繪',night:'星夜'};
let THM=null;const theme=()=>THM??=(t=>Object.hasOwn(TH,t)?t:'classic')(ls.get('tabi-theme','classic'));
function setTheme(k){if(!Object.hasOwn(TH,k))return;THM=k;ls.set('tabi-theme',k);document.documentElement.dataset.theme=k;document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--sky').trim()||'#93D2F6')}
const thChips=()=>`<div class="chips th">${Object.entries(TH).map(([k,n])=>`<button type="button" data-a="theme" data-n="${k}" aria-pressed="${k===theme()}"><i class="sw2 t-${k}"></i>${n}</button>`).join('')}</div>`;
// 行李建議：依目的地和出發月份
function season(){const m=+S.start.slice(5,7),mm=S.dest==='au'?(m+5)%12+1:m;return['th','vn','sg'].includes(S.dest)?'夏':[12,1,2].includes(mm)?'冬':mm<=5?'春':mm<=8?'夏':'秋'}
const rainy=()=>({jp:[6,7],tw:[5,6],th:[6,7,8,9,10],vn:[6,7,8,9],kr:[7],hk:[5,6,7,8],cn:[6,7]}[S.dest]||[]).includes(+S.start.slice(5,7));
function suggest(){const s=season(),P=[],add=(g,a)=>a.forEach(n=>P.push({n,g,who:[]}));
 add('證件',['護照','機票／電子機票','信用卡','當地貨幣']);
 add('衣物',['換洗衣物','好走的鞋',...{冬:['羽絨外套','圍巾、手套、毛帽','發熱衣'],夏:['短袖衣物','帽子','太陽眼鏡'],春:['薄外套'],秋:['薄外套','長袖衣物']}[s]]);
 add('電器',['手機充電器','行動電源','萬用轉接頭']);
 add('日用品',['牙刷牙膏','常備藥',...{冬:['暖暖包','保濕乳液','護唇膏'],夏:['防曬乳','隨身小電扇','防蚊液'],春:['口罩'],秋:['保濕乳液']}[s],rainy()?'折疊傘、輕便雨衣':'折疊傘']);return P}
const preTodo=()=>['護照效期確認（至少 6 個月）','旅平險',...({jp:['填寫 Visit Japan Web','準備 Suica／ICOCA 交通卡'],kr:['確認是否需要 K-ETA','準備 T-money 交通卡'],th:['確認入境卡（TDAC）'],sg:['填寫 SG Arrival Card'],au:['確認簽證（ETA）'],uk:['確認簽證（ETA）'],uw:['申請 ESTA'],ue:['申請 ESTA'],eu:['確認是否需要 ETIAS']}[S.dest]||[]),'網卡／eSIM','線上報到（起飛前 24 小時）','換外幣','信用卡海外刷卡設定'].map(n=>({n,ok:false}));
// 分帳：有匯率就用台幣結算，沒有就用當地貨幣
const loc=()=>C()[2],bcur=()=>loc()==='TWD'||S.rate?'TWD':loc(),sym=k=>k==='TWD'?'NT$':C()[3],mny=(v,k=bcur())=>sym(k)+num(Math.round(v));
const inBase=e=>loc()==='TWD'?e.a:e.cur==='TWD'?(S.rate?e.a:null):S.rate?e.a*S.rate:e.a;
const inLoc=e=>e.cur!=='TWD'||loc()==='TWD'?e.a:S.rate?e.a/S.rate:0;
function settle(){const P={},O={};let tot=0,skip=0;
 for(const e of S.exp){const v=inBase(e);if(v==null){skip++;continue}tot+=v;P[e.by]=(P[e.by]||0)+v;e.sh.forEach(m=>O[m]=(O[m]||0)+v/e.sh.length)}
 const bal=S.mem.map(m=>({m,p:P[m]||0,o:O[m]||0,d:(P[m]||0)-(O[m]||0)})),cr=bal.filter(x=>x.d>.5).map(x=>({...x})),db=bal.filter(x=>x.d<-.5).map(x=>({...x,d:-x.d})),pay=[];
 cr.sort((a,b)=>b.d-a.d);db.sort((a,b)=>b.d-a.d);let i=0,j=0;
 while(i<db.length&&j<cr.length){const v=Math.min(db[i].d,cr[j].d);if(v>=1)pay.push([db[i].m,cr[j].m,v]);db[i].d-=v;cr[j].d-=v;if(db[i].d<.5)i++;if(cr[j].d<.5)j++}
 return{tot,bal,pay,skip}}
const setText=()=>{const t=settle(),n=S.mem.length;return`${S.name} 分帳結算\n總花費 ${mny(t.tot)}，平均每人 ${mny(t.tot/n)}\n\n${t.bal.map(x=>`${x.m}：付了 ${mny(x.p)}，應付 ${mny(x.o)}，${x.d>=0?'應收':'應付'} ${mny(Math.abs(x.d))}`).join('\n')}\n\n結算建議：\n${t.pay.map(([a,b,v])=>`${a} 付給 ${b} ${mny(v)}`).join('\n')||'大家都付清了'}`};
// 導航與路線（Google 地圖網址）
const nav2=q=>'https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(q);
function route(i){const L=S.days[i].s.map(s=>s.q||s.n).filter(Boolean);if(L.length<2)return'';const w=L.slice(1,-1).slice(0,9);
 return'https://www.google.com/maps/dir/?api=1&amp;origin='+encodeURIComponent(L[0])+'&amp;destination='+encodeURIComponent(L.at(-1))+(w.length?'&amp;waypoints='+encodeURIComponent(w.join('|')):'')}
const ext=(h,t,c='btn')=>`<a class="${c}" target="_blank" rel="noopener" href="${h}">${t}</a>`;
// 首頁卡片
const GRIP='<svg viewBox="0 0 12 20" width="12" height="20" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="4" r="1.7"/><circle cx="9" cy="4" r="1.7"/><circle cx="3" cy="10" r="1.7"/><circle cx="9" cy="10" r="1.7"/><circle cx="3" cy="16" r="1.7"/><circle cx="9" cy="16" r="1.7"/></g></svg>';
const HC=['today','next','plan','stay','wx','fx','todo'];
const order=()=>{const o=ls.get('tabi-order',[]).filter(k=>HC.includes(k));return[...new Set([...o,...HC])]};
const hh=(t,k,x='')=>`<div class="row hh"><h2>${t}</h2>${x}<button class="grip" data-g="${k}" aria-label="按住拖曳，或用上下鍵調整「${t}」的位置">${GRIP}</button></div>`;
function hday(){const l=live();if(l)return{i:l.day,l};const pre=utc(0,0)>Date.now();return{i:pre?0:S.days.length-1,pre}}
const wxi=w=>`<svg viewBox="0 0 40 40" aria-hidden="true">${W[wc(w[0])[1]]}</svg>`;
const hoBody=o=>`<b class="n2">${esc(o.n)}</b><dl class="kv">${o.a?`<dt>地區</dt><dd>${esc(o.a)}</dd>`:''}${o.ad?`<dt>地址</dt><dd>${esc(o.ad)}</dd>`:''}${o.p?`<dt>人數</dt><dd>${o.p} 人</dd>`:''}${o.pr?`<dt>價格</dt><dd>${esc(o.pr)}</dd>`:''}</dl>`;
const stayBox=(i,w)=>{const o=S.days[i].ho;return o?`<div class="card">${hoBody(o)}<div class="chips">${o.ad?ext(nav2(o.ad),'導航','btn p'):''}${o.u?ext(esc(o.u),'訂房連結'):''}<button data-a="ho" data-i="${i}">修改</button></div></div>`:`<button class="empty" data-a="ho" data-i="${i}">加入${w}住宿</button>`};
const HCARD={
 today(h){const i=h.i,c=S.city[0],w=c&&WX[c.n],t=S.days[i].title;return hh(h.l?'今天':h.pre?'第一天':'最後一天','today')+`<div class="card tdy"><div><b class="big">${h.l?`第 ${i+1} 天`:h.pre?'還沒出發':'旅程結束'}</b><span class="num">${dt(i)}（${wd(i)}）</span>${t?`<br><span>${esc(t)}</span>`:''}</div>${w?`<div class="wxs">${wxi(w)}<div><b class="num">${w[1]}°</b><br><span class="num mut">${w[2]}° / ${w[3]}°</span><br><span class="mut">${esc(c.n)}</span></div></div>`:''}</div>`},
 next(h){const L=day(h.i),l=h.l,k=l?L.findIndex(r=>r.A>l.t):0,r=L[k];
  if(!r)return hh('下一站','next')+(L.length?'<div class="card"><p>今天的行程都走完了</p></div>':'<button class="empty" data-a="first">還沒有行程，新增第一站</button>');
  const c=S.city[0],w=c&&WX[c.n];return hh(l?'下一站':'第一站','next')+`<div class="card nx2"><div class="row" style="align-items:flex-start"><span class="num t2">${fm(r.A)}</span><div style="flex:1"><b class="n2">${esc(r.s.n)}</b>${r.sh?` <span class="tag late">+${r.sh} 分</span>`:''}<br><span class="mut">${dt(h.i)}，${C()[0]}時間${w?`，${esc(c.n)} ${wc(w[0])[0]} ${w[1]}°`:''}</span></div></div><div class="chips">${ext(nav2(r.s.q||r.s.n),'導航','btn p')}<button data-a="goto" data-i="${h.i}" data-k="${k}">看地圖</button></div>${docChips(r.s.id)}</div>`},
 plan(h){const L=day(h.i),u=route(h.i);return hh(h.l?'今日計畫':`${dt(h.i)} 的計畫`,'plan',`<span class="num mut">${L.filter(r=>r.s.ok).length} / ${L.length}</span>`)+`<div class="card">${L.map((r,k)=>`<label class="ck"><input type="checkbox" data-ok="${h.i}" data-k="${k}" ${r.s.ok?'checked':''}><span><span class="num">${fm(r.A)}</span> ${esc(r.s.n)}</span></label>`).join('')||'<p class="mut">這天還沒有行程</p>'}<div class="chips"><button data-a="seeday" data-i="${h.i}">看今天完整行程</button>${u?ext(u,'路線開 Google 地圖'):''}</div></div>`},
 stay(h){return hh(h.l?'今晚住宿':`${dt(h.i)} 住宿`,'stay')+stayBox(h.i,h.l?'今晚':'這晚')},
 wx(){return hh('現在的天氣','wx')+wxH()+(S.city.length?'<p class="mut" style="margin-top:6px">資料來源 Open-Meteo</p>':'')},
 fx(){const cur=C()[2];return cur==='TWD'?'':hh('匯率換算','fx')+`<label class="row mut" style="white-space:nowrap;margin-top:8px">${C()[3]}1 = NT$<input id="rate" inputmode="decimal" style="width:92px" placeholder="0.00" value="${S.rate??''}"></label>
 <div class="fx"><label>${cur}<input id="amt" inputmode="decimal" placeholder="${num(rates()[0])}" value="${amt}"></label><span style="padding-bottom:14px;text-align:center">⇄</span><label>台幣 NT$<input id="twd" inputmode="decimal" placeholder="${S.rate?num(rates()[0]*S.rate):'先填匯率'}"></label></div>
 <div class="chips">${rates().map(n=>`<button data-a="yen" data-n="${n}">${C()[3]}${num(n)}</button>`).join('')}</div>
 ${S.dest==='jp'?`<label class="ck nl"><input type="checkbox" id="tax" ${tax?'checked':''}><span>標價未稅，幫我加 10%</span></label>`:''}<label class="ck nl"><input type="checkbox" id="auto" ${S.auto?'checked':''}><span>每天自動更新匯率${S.rateAt?'，'+esc(S.rateAt):''}</span></label>`},
 todo(){const done=S.todo.filter(x=>x.ok).length;return hh('出發前待辦','todo',`<span class="num mut">${done} / ${S.todo.length}</span>`)+`<div class="bar" style="margin:10px 0 6px"><i style="width:${S.todo.length?done/S.todo.length*100:0}%;background:var(--mint)"></i></div>${checks('todo')}${S.todo.length?'':'<button class="lnk" data-a="preset" data-n="todo">放入建議待辦</button>'}${adder('todo','新增待辦')}`}};
function moveCard(k,to){const vis=[...document.querySelectorAll('.hc')].map(x=>x.dataset.c).filter(x=>x!==k);to=Math.max(0,Math.min(vis.length,to));vis.splice(to,0,k);ls.set('tabi-order',[...vis,...order().filter(x=>!vis.includes(x))]);draw();document.querySelector(`.grip[data-g="${k}"]`)?.focus({preventScroll:true})}
// 行李（每個人勾自己的）
function packHTML(){const m=me(),many=S.mem.length>1;return`${many?`<label class="row" style="margin:6px 0">我是<select id="mesel" style="width:auto">${S.mem.map(x=>`<option ${x===m?'selected':''}>${esc(x)}</option>`).join('')}</select></label><p class="mut">每個人勾自己的，右邊是已經準備好的人數。</p>`:''}
 <h3 class="gh">出發前待辦</h3>${checks('todo')}${S.todo.length?'':'<button class="lnk" data-a="preset" data-n="todo">放入建議待辦</button>'}
 ${PG.map(g=>{const L=S.pack.map((x,i)=>[x,i]).filter(([x])=>x.g===g);return L.length?`<h3 class="gh">${g}</h3>${L.map(([x,i])=>`<div class="ckr"><label class="ck"><input type="checkbox" data-pk="${i}" ${x.who.includes(m)?'checked':''}><span>${esc(x.n)}</span></label>${many?`<span class="num mut">${x.who.length}/${S.mem.length}</span>`:''}${EDIT?`<button class="x" data-a="dell" data-n="pack" data-k="${i}" aria-label="刪除 ${esc(x.n)}">✕</button>`:''}</div>`).join('')}`:''}).join('')}
 ${S.pack.length?'':`<button class="lnk" data-a="preset" data-n="pack">放入${season()}天的建議行李</button>`}
 <form class="row" data-add="pack" style="margin-top:12px"><select id="pkg" aria-label="分類" style="width:98px;flex:none">${PG.map(g=>`<option>${g}</option>`).join('')}</select><input aria-label="新增物品" placeholder="新增物品"><button class="btn y" style="white-space:nowrap">加入</button></form>`}
// 記帳頁
let eg='d';
function expHTML(){const t=settle(),y=C()[3],many=S.mem.length>1,sumL=S.exp.reduce((a,e)=>a+inLoc(e),0),l=live();
 const groups={};for(const e of S.exp)(groups[eg==='d'?e.d:e.c]??=[]).push(e);
 const keys=eg==='d'?['行前',...S.days.map((_,i)=>dt(i))].filter(k=>groups[k]).concat(Object.keys(groups).filter(k=>k!=='行前'&&!S.days.some((_,i)=>dt(i)===k))):Object.keys(CATS).filter(k=>groups[k]);
 return`<section class="sec"><div class="cols"><div><span class="mut">總花費</span><b class="num">${mny(t.tot)}</b></div><div><span class="mut">平均每人（${S.mem.length} 人）</span><b class="num">${mny(t.tot/S.mem.length)}</b></div></div>
 ${t.skip?`<p class="mut" style="margin-top:6px">有 ${t.skip} 筆台幣花費還沒算進去，到首頁填匯率就會合併。</p>`:''}<p class="mut" style="margin:8px 0 10px">${S.budget?`預算 ${y}${num(S.budget)}，${sumL>S.budget?`已超過 ${y}${num(sumL-S.budget)}`:`還剩 ${y}${num(S.budget-sumL)}`}`:'還沒設定預算，可到旅程設定填寫'}</p>
 <div class="bar" style="height:26px">${Object.entries(CATS).map(([c,k])=>`<i style="width:${S.exp.filter(e=>e.c===c).reduce((a,e)=>a+inLoc(e),0)/Math.max(S.budget,sumL,1)*100}%;background:${k}"></i>`).join('')}</div></section>
 <section class="sec"><h2>記一筆</h2><form id="fe" class="form"><div class="g2"><label>金額<input id="ea" inputmode="decimal" required></label><label>幣別<select id="ec">${loc()!=='TWD'?`<option value="">${loc()} ${y}</option>`:''}<option value="TWD">TWD NT$</option></select></label></div>
 <label>品項<input id="en" required maxlength="60" placeholder="例如：午餐、車票"></label>
 <div class="g2">${many?`<label>誰付的<select id="eb">${S.mem.map(m=>`<option ${m===me()?'selected':''}>${esc(m)}</option>`).join('')}</select></label>`:''}<label>日期<select id="edd"><option>行前</option>${S.days.map((d,i)=>`<option value="${dt(i)}" ${l?.day===i?'selected':''}>${dt(i)} 第 ${i+1} 天</option>`).join('')}</select></label></div>
 ${many?`<fieldset><legend>分攤的人</legend><div class="chips" style="margin:0">${S.mem.map(m=>`<label class="pill"><input type="checkbox" name="esh" value="${esc(m)}" checked><span>${esc(m)}</span></label>`).join('')}</div></fieldset>`:''}
 <div class="chips" style="margin:0">${Object.entries(CATS).map(([c,k])=>`<button type="button" data-a="cat" data-n="${c}" style="--c:${k}" aria-pressed="${c===cat}">${c}</button>`).join('')}</div>
 <label>備註（選填）<input id="em" maxlength="200"></label><button class="btn p">記一筆</button></form></section>
 ${many?`<section class="sec"><div class="row sp"><h2>分帳結算</h2><button class="btn" data-a="shareset">分享結算</button></div>
 <table class="tb"><thead><tr><th>成員</th><th>付了</th><th>應付</th><th>差額</th></tr></thead><tbody>${t.bal.map(x=>`<tr><td>${esc(x.m)}</td><td class="num">${num(Math.round(x.p))}</td><td class="num">${num(Math.round(x.o))}</td><td class="num ${x.d>=0?'pos':'neg'}">${x.d>=0?'+':'−'}${num(Math.abs(Math.round(x.d)))}</td></tr>`).join('')}</tbody></table><p class="mut">金額單位 ${sym(bcur())}</p>
 <div class="tip"><b>結算建議</b>${t.pay.map(([a,b,v])=>`<p>${esc(a)} 付給 ${esc(b)} <span class="num">${mny(v)}</span></p>`).join('')||'<p class="mut">大家都付清了</p>'}</div></section>`:''}
 <section class="sec"><div class="row sp"><h2>支出明細</h2><div class="seg2"><button data-a="eg" data-n="d" aria-pressed="${eg==='d'}">依日期</button><button data-a="eg" data-n="c" aria-pressed="${eg==='c'}">依分類</button></div></div>
 ${keys.map(k=>`<h3 class="gh">${esc(k)}<span class="num mut">${mny(groups[k].reduce((a,e)=>a+(inBase(e)??0),0))}</span></h3>${groups[k].map(e=>`<div class="li"><span class="sw" style="background:${CATS[e.c]}"></span><div>${esc(e.n)}<br><span class="mut">${eg==='d'?esc(e.c):esc(e.d)}${many?`，${esc(e.by)} 付${e.sh.length<S.mem.length?`，${e.sh.map(esc).join('、')} 分`:''}`:''}${e.m?`，${esc(e.m)}`:''}</span></div><span class="num">${sym(e.cur||loc())}${num(e.a)}</span><button class="x" data-a="dele" data-n="${esc(e.id)}" aria-label="刪除 ${esc(e.n)}">✕</button></div>`).join('')}`).join('')||'<p class="mut">還沒有花費，從上面記第一筆。</p>'}</section>`}
// 想去清單
let fq='',ftg='',fdy='all';
function favHTML(){const q=fq.toLowerCase(),L=S.fav.filter(f=>(!ftg||f.tag===ftg)&&(fdy==='all'||String(f.di)===fdy)&&(!q||(f.n+' '+f.q+' '+f.note).toLowerCase().includes(q)));
 return`<section class="sec"><h2>想去的地方</h2><input id="fq" type="search" placeholder="搜尋名稱、地址" value="${esc(fq)}" aria-label="搜尋收藏" style="margin-top:10px">
 <div class="chips">${['',...FT].map(t=>`<button data-a="ftg" data-n="${t}" aria-pressed="${t===ftg}">${t||'全部'}</button>`).join('')}</div>
 <div class="days fdays">${[['all','所有日期'],['-1','還沒排'],...S.days.map((_,i)=>[String(i),dt(i)])].map(([k,n])=>`<button data-a="fdy" data-n="${k}" aria-pressed="${k===fdy}" style="--c:var(--sun)">${n}</button>`).join('')}</div></section>
 <section class="sec">${L.map(f=>`<div class="fv"><div class="row sp"><span class="tag">${esc(f.tag)}</span><span class="mut">${f.di>=0&&S.days[f.di]?`${dt(f.di)} 第 ${f.di+1} 天`:'還沒排進行程'}</span></div><b class="n2">${esc(f.n)}</b>${f.q?`<p class="mut">${esc(f.q)}</p>`:''}${f.note?`<p class="mut">${esc(f.note)}</p>`:''}<div class="chips">${ext(gmap(f.q||f.n),'地圖上看')}${ext(nav2(f.q||f.n),'導航')}<button data-a="favplan" data-n="${esc(f.id)}">排進行程</button><button data-a="favdel" data-n="${esc(f.id)}" aria-label="刪除 ${esc(f.n)}">刪除</button></div></div>`).join('')||`<p class="mut">${S.fav.length?'沒有符合的收藏。':'還沒有收藏，從下面加入想吃、想去的地方。'}</p>`}</section>
 <section class="sec"><h2>加入收藏</h2><form class="form" id="ff"><label>名稱<input id="fn2" required maxlength="60" placeholder="例如：拉麵店、展望台"></label><label>地址或 Google 地圖搜尋字（選填）<input id="fa" maxlength="120"></label><div class="g2"><label>分類<select id="ft2">${FT.map(t=>`<option>${t}</option>`).join('')}</select></label><label>想哪天去<select id="fd2"><option value="-1">還沒決定</option>${S.days.map((_,i)=>`<option value="${i}">${dt(i)} 第 ${i+1} 天</option>`).join('')}</select></label></div><label>備註（選填）<input id="fm2" maxlength="200"></label><button class="btn y">加入收藏</button></form></section>`}
function hoDlg(i){const o=S.days[i].ho||{n:'',a:'',ad:'',p:S.mem.length,pr:'',u:''};
 dlg.innerHTML=`<h2>${dt(i)} 的住宿</h2><form class="form" id="fh" data-i="${i}"><label>飯店名稱<input id="hn" required maxlength="60" value="${esc(o.n)}"></label><div class="g2"><label>地區<input id="ha" maxlength="40" value="${esc(o.a)}" placeholder="例如：淺草"></label><label>人數<input id="hp" type="number" min="0" max="99" inputmode="numeric" value="${o.p||''}"></label></div><label>地址<input id="had" maxlength="120" value="${esc(o.ad)}"></label><div class="g2"><label>價格<input id="hpr" maxlength="30" value="${esc(o.pr)}" placeholder="NT$12,000"></label><label>連住幾晚<input id="hnn" type="number" min="1" max="60" inputmode="numeric" value="1"></label></div><label>訂房連結（選填）<input id="hu" type="url" inputmode="url" value="${esc(o.u)}" placeholder="https://"></label><p class="err" id="he" role="alert" hidden></p><div class="row wrap"><button class="btn p">儲存</button>${S.days[i].ho?`<button type="button" class="btn" data-a="hodel" data-i="${i}">移除</button>`:''}<button type="button" class="btn" data-a="close">取消</button></div></form>`;dlg.showModal()}
// 成員改名：照順序對應，把記帳和行李裡的名字一起換掉
function remem(old,nw){const map={};old.forEach((m,i)=>map[m]=nw[i]??null);const f=m=>nw.includes(m)?m:map[m]&&nw.includes(map[m])?map[m]:null;
 S.mem=nw;S.exp.forEach(e=>{e.by=f(e.by)??nw[0];e.sh=[...new Set(e.sh.map(f).filter(Boolean))];if(!e.sh.length)e.sh=[...nw]});S.pack.forEach(x=>x.who=[...new Set(x.who.map(f).filter(Boolean))])}

/* ───────── 6. 地圖：頭像、實線、滑桿、拖曳擺放 ───────── */
function upd(){const L=day(D),sl=$('#sl');if(!sl)return;T=Math.max(+sl.min,Math.min(+sl.max,T));const p=at(L,T);
 sl.value=T;sl.style.setProperty('--p',(T-sl.min)/(sl.max-sl.min)*100+'%');sl.setAttribute('aria-valuetext',fm(T));$('#tx').textContent=fm(T);$('#md').textContent=C()[0]+(isLive?'現在時間':'時間，預覽中');
 $('#wh').textContent=p.pre?`還沒開始，先在${L[0].s.n}`:p.f!=null?`往${L[p.i+1].s.n}途中`:`預計在${L[p.i].s.n}`;
 let x=L[p.i].s.x,y=L[p.i].s.y;
 document.querySelectorAll('#m .w').forEach((w,i)=>{const l=w.getTotalLength(),f=p.pre?0:i<p.i?1:i===p.i&&p.f!=null?p.f:0;w.style.strokeDasharray=`${l} ${l}`;w.style.strokeDashoffset=l*(1-f);w.style.display=f?'':'none';if(i===p.i&&p.f!=null){const q=w.getPointAtLength(l*p.f);x=q.x;y=q.y}});
 const me=$('#me');me.setAttribute('transform',`translate(${x} ${Math.max(y-7,64)}) scale(.92)`);me.classList.toggle('mv',p.f!=null);
 if(sel!=null&&!L[sel])sel=null;const s=sel??p.i;
 for(const q of ['#m .sp1','#str button'])document.querySelectorAll(q).forEach((e,k)=>{e.classList.toggle('dn',!p.pre&&isDone(p,k));e.classList.toggle('nw',!p.pre&&k===p.i&&p.f==null);e.classList.toggle('sel',k===s)});
 const st=$('#str'),b=st.children[s];if(st.dataset.s!=s){st.dataset.s=s;st.scrollTo({left:b.offsetLeft-st.offsetLeft-18,behavior:still?'auto':'smooth'})}
 const r=L[s],key=D+'-'+s+'-'+r.A;if($('#det').dataset.k===key)return;$('#det').dataset.k=key;
 $('#det').innerHTML=`<div class="row sp"><h2>${esc(r.s.n)}</h2>${ic(r.s.lock?'lock':'open')}</div><p class="num" style="font-size:18px;${r.sh?'color:var(--late)':''}">${fm(r.A)}${r.s.stay?' 到 '+fm(r.A+r.s.stay):' 出發'}${r.sh?` <span class="tag late">+${r.sh} 分</span>`:''}</p><p class="mut">${esc(r.s.note)}</p>${docChips(r.s.id)}<div class="chips"><button data-a="jump" data-k="${s}">頭像移到這站</button><a class="btn" style="box-shadow:none;border-radius:99px" target="_blank" rel="noopener" href="${gmap(r.s.q||r.s.n)}">Google 地圖</a></div>`}
function setT(t){isLive=false;T=t;sel=null;upd()}
function stop(){cancelAnimationFrame(play);play=0;const b=$('#pl');if(b){b.innerHTML=ic('play');b.setAttribute('aria-label','播放當天行程')}}
function run(to,speed){stop();const b=$('#pl');b.innerHTML=ic('pause');b.setAttribute('aria-label','暫停');isLive=false;sel=null;let t0=performance.now();const dir=Math.sign(to-T)||1;
 const f=n=>{if(!$('#sl'))return stop();T+=dir*Math.max(0,n-t0)/1000*speed;t0=n;if((to-T)*dir<=0){T=to;upd();return stop()}upd();play=requestAnimationFrame(f)};play=requestAnimationFrame(f)}
let drag=null;
document.addEventListener('pointerdown',e=>{const m=e.target.closest?.('#m.ed');if(!m)return;const g=e.target.closest('.sp1,.stk');if(!g){if(ss!=null){ss=null;draw()}return}
 e.preventDefault();const isS=g.classList.contains('sp1'),o=isS?day(D)[g.dataset.k].s:S.days[D].st[g.dataset.i],pt=p2(m,e);drag={m,o,isS,i:+(isS?g.dataset.k:g.dataset.i),dx:o.x-pt.x,dy:o.y-pt.y,sx:e.clientX,sy:e.clientY,mv:false};try{m.setPointerCapture(e.pointerId)}catch{}});
const p2=(m,e)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(m.getScreenCTM().inverse());
document.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.mv&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<5)return;drag.mv=true;const p=p2(drag.m,e);drag.o.x=int(p.x+drag.dx,14,346);drag.o.y=int(p.y+drag.dy,20,290);drag.m.innerHTML=mapIn(day(D))});
const drop=e=>{if(!drag)return;const g=drag;drag=null;if(g.mv)save();else if(e.type==='pointerup'){if(g.isS)return edit(g.i);ss=g.i}if(!g.isS)ss=g.i;draw()};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
let gd=null,sw=null;
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('.grip');if(g){e.preventDefault();const c=g.closest('.hc');gd={c,y:e.clientY};c.classList.add('drag');try{g.setPointerCapture(e.pointerId)}catch{}return}
 const c=e.target.closest?.('.cd2');if(c&&V==='plan'&&!e.target.closest('a,input,select,.lock,.dl button,.dc,.x'))sw={c,x:e.clientX,y:e.clientY,k:+c.dataset.k,dx:0,on:false}});
document.addEventListener('pointermove',e=>{if(gd){gd.py=e.clientY;gd.c.style.transform=`translateY(${e.clientY-gd.y}px)`}
 if(sw){const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(dx>-12)return;sw.on=true;sw.c.classList.add('swp')}sw.dx=Math.min(0,dx);sw.c.style.transform=`translateX(${sw.dx}px)`;sw.c.parentElement.classList.toggle('del',sw.dx<-90)}});
const gEnd=()=>{if(gd){const g=gd;gd=null;if(g.py==null){g.c.classList.remove('drag');return}const mid=g.py,to=[...document.querySelectorAll('.hc')].filter(x=>x!==g.c&&(r=>r.top+r.height/2)(x.getBoundingClientRect())<mid).length;g.c.style.transform='';g.c.classList.remove('drag');moveCard(g.c.dataset.c,to)}
 if(sw){const s=sw;sw=null;s.c.style.transform='';s.c.classList.remove('swp');s.c.parentElement.classList.remove('del');if(s.on){noClick=[Date.now(),s.c];if(s.dx<-90)ACT.dels({dataset:{k:s.k}})}}};
let noClick=[0,null];document.addEventListener('click',e=>{if(Date.now()-noClick[0]<500&&noClick[1]?.contains(e.target)){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('pointerup',gEnd);document.addEventListener('pointercancel',gEnd);

/* ───────── 7. 匯率、天氣（直接連線，離線就用手填） ───────── */
const val=q=>parseFloat(($(q)?.value||'').replace(/,/g,''));
function fx(from){if(!$('#amt'))return;const k=S.rate*(tax?1.1:1);if(from==='j'){const v=val('#amt');amt=isNaN(v)?'':v;$('#twd').value=isNaN(v)||!k?'':num(v*k)}else{const v=val('#twd');amt=isNaN(v)||!k?'':+(v/k).toFixed(k<1?0:2);$('#amt').value=amt}}
const idle=()=>V==='home'&&!$('#v').contains(document.activeElement);
async function online(){const s=S;if(!s)return;
 if(s.auto&&C()[2]!=='TWD')try{const r=await(await fetch('https://open.er-api.com/v6/latest/'+C()[2])).json(),v=+r.rates.TWD;if(v>0&&s.auto&&S===s){s.rate=+v.toPrecision(4);const d=new Date();s.rateAt=`已更新 ${d.getMonth()+1}/${d.getDate()}`;local();if(idle())draw()}}catch{}
 for(const c of s.city)if(c.la==null)try{const r=(await(await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=zh&name='+encodeURIComponent(c.n))).json()).results?.[0];if(r){c.la=+r.latitude;c.lo=+r.longitude;if(S===s)save()}}catch{}
 for(const c of s.city)if(c.la!=null)try{const o=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c.la}&longitude=${c.lo}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`)).json();WX[c.n]=[+o.current.weather_code,Math.round(o.current.temperature_2m),Math.round(o.daily.temperature_2m_min[0]),Math.round(o.daily.temperature_2m_max[0])];if(S===s&&idle())draw()}catch{}}

/* ───────── 7b. 真實地圖（Leaflet + OpenStreetMap）───────── */
// 依每站的「Google 地圖搜尋字」（沒填用名稱）向 OpenStreetMap 的 Nominatim 找座標，存在站點的 la/lo。
// Nominatim 規定一秒最多一次，所以排隊慢慢找；找過的字記在這台裝置（tabi-geo），找不到的不再重找。
let MV=ls.get('tabi-mapv','real'),LM=null,GQ=false;const NOGEO=new Set();
const mvSeg=()=>`<div class="seg2 mv" role="group" aria-label="地圖種類">${[['real','真實地圖'],['draw','手繪地圖']].map(([k,n])=>`<button data-a="mv" data-n="${k}" aria-pressed="${MV===k}">${n}</button>`).join('')}</div>`;
const cc=()=>({uk:'gb'})[S.dest]||(/^(eu|uw|ue)$/.test(S.dest)?'':S.dest);
const gq=s=>(s.q||s.n).trim();
function realMap(L){const miss=L.filter(r=>r.s.la==null);return`<div class="rmap" id="rm" role="region" aria-label="${esc(dayName(D))}真實地圖"></div><p class="mut" id="rms" style="margin:8px 20px 0">${miss.length?`${miss.length} 站還沒有位置，正在依搜尋字找`:''}</p>
 ${L.length?`<ol class="rl">${L.map((r,k)=>`<li><button data-a="rpin" data-k="${k}"><b class="rn">${k+1}</b><span class="num">${fm(r.A)}</span> ${esc(r.s.n)}${r.s.la==null?' <span class="mut">（還沒有位置）</span>':''}</button>${EDIT&&r.s.la==null?`<button class="chip" data-a="pinhere" data-k="${k}">放到地圖中間</button>`:''}</li>`).join('')}</ol>`:'<div class="sec"><div class="blank"><h3>這天還沒有站點</h3><button class="btn y" style="margin-top:12px" data-a="add">新增一站</button></div></div>'}
 ${EDIT?'<p class="mut" style="margin:8px 20px">位置不對？拖動號碼標記就能修正。改「Google 地圖搜尋字」也會重新找。</p>':''}<p class="mut" style="margin:8px 20px 16px;font-size:12px">地圖 © OpenStreetMap 貢獻者，位置搜尋 Nominatim</p>`}
let LFP=null;const leaf=()=>window.L?Promise.resolve(window.L):LFP??=new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css';document.head.append(c);const j=document.createElement('script');j.src='vendor/leaflet/leaflet.js';j.onload=()=>ok(window.L);j.onerror=()=>{LFP=null;no()};document.head.append(j)});
let PINS=[];
async function rmap(){const el=$('#rm');if(!el)return;let LF;
 try{LF=await leaf()}catch{el.innerHTML='<p class="mut" style="padding:20px">地圖載入失敗，請確認有網路，或切到手繪地圖。</p>';return}
 if($('#rm')!==el)return;if(LM){LM.remove();LM=null}
 LM=LF.map(el,{zoomControl:true,tap:true});LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(LM);
 pins(LF,true);geoRun()}
function pins(LF,fit){if(!LM)return;PINS.forEach(m=>m.remove());PINS=[];const rows=day(D),pts=[];
 rows.forEach((r,k)=>{const s=r.s;if(s.la==null)return;
  const m=LF.marker([s.la,s.lo],{icon:LF.divIcon({className:'rpin'+(s.lock?' lk':''),html:`<b>${k+1}</b>`,iconSize:[32,32],iconAnchor:[16,16],popupAnchor:[0,-14]}),draggable:EDIT,title:s.n,keyboard:true}).addTo(LM);
  m.bindPopup(`<b>${esc(s.n)}</b><br><span class="num">${fm(r.A)}</span>${s.note?`<br>${esc(s.note)}`:''}<br><a target="_blank" rel="noopener" href="${gmap(s.q||s.n)}">在 Google 地圖打開</a>`);
  if(EDIT)m.on('dragend',()=>{const p=m.getLatLng(),id=s.id;change('位置已更新',()=>{const t=S.days[D].s.find(x=>x.id===id);if(t){t.la=+p.lat.toFixed(6);t.lo=+p.lng.toFixed(6)}})});
  m.k=k;PINS.push(m);pts.push([s.la,s.lo])});
 if(pts.length>1)PINS.push(LF.polyline(pts,{color:getComputedStyle(document.body).color||'#17365A',weight:3,opacity:.75,dashArray:'6 8'}).addTo(LM));
 if(fit){if(pts.length)LM.fitBounds(pts,{padding:[40,40],maxZoom:15});else{const c=S.city.find(c=>c.la!=null);LM.setView(c?[c.la,c.lo]:[25.03,121.56],c?11:4)}}
 const miss=rows.filter(r=>r.s.la==null).length,st=$('#rms');if(st)st.textContent=!miss?'':GQ?`${miss} 站還沒有位置，正在依搜尋字找`:`${miss} 站找不到位置，可以改搜尋字${EDIT?'，或按「放到地圖中間」再拖到正確位置':'，或進編輯模式手動放'}`}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function geoRun(){if(GQ)return;GQ=true;const tid=S.id;
 try{for(;;){if(!S||S.id!==tid||V!=='map'||MV!=='real')break;
  const s=S.days.flatMap(d=>d.s).sort((a,b)=>(S.days[D].s.includes(b))-(S.days[D].s.includes(a))).find(s=>s.la==null&&gq(s)&&!NOGEO.has(gq(s)));if(!s)break;
  const q=gq(s),memo=ls.get('tabi-geo',{});let hit=memo[q];
  if(hit===undefined){if(!navigator.onLine)break;
   try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=zh-TW&q=${encodeURIComponent(q)}${cc()?'&countrycodes='+cc():''}`);if(!r.ok)throw 0;const j=await r.json();hit=j[0]?[+(+j[0].lat).toFixed(6),+(+j[0].lon).toFixed(6)]:0}catch{break}
   const m2=ls.get('tabi-geo',{}),ks=Object.keys(m2);if(ks.length>500)delete m2[ks[0]];m2[q]=hit;ls.set('tabi-geo',m2);await sleep(1100)}
  if(!S||S.id!==tid)break;
  if(hit){S.days.flatMap(d=>d.s).filter(x=>x.la==null&&gq(x)===q).forEach(x=>{x.la=hit[0];x.lo=hit[1]});DB.dirty[S.id]=1;local();head()}else NOGEO.add(q);
  if(V==='map'&&MV==='real'&&window.L)pins(window.L,true)}}
 finally{GQ=false;if(V==='map'&&MV==='real'&&window.L&&LM)pins(window.L,false)}}

/* ───────── 8. 匯出、上傳 ───────── */
const fileOf=t=>JSON.stringify({app:'travel-journal',v:1,trip:t},null,1);
const safe=s=>(s.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'旅程')+'.json';
function imp(text){let t;try{const o=JSON.parse(text);t=norm(o.trip||o)}catch{return toast('這不是旅程檔，請選擇從這裡匯出的 .json 檔')}
 const u=snap(),i=DB.trips.findIndex(x=>x.id===t.id);i<0?DB.trips.push(t):DB.trips[i]=t;if(dlg.open)dlg.close();EDIT=false;open(t);save();toast(i<0?`已加入「${t.name}」`:`已用檔案更新「${t.name}」`,u)}
const tfile=()=>new File([fileOf(S)],safe(S.name),{type:'application/json'}),shareable=()=>{try{return!window.claude&&navigator.canShare({files:[tfile()]})}catch{return false}};
const share=()=>navigator.share({files:[tfile()]}).then(()=>{delete DB.dirty[S.id];local();head();dlg.close()},e=>{if(e.name!=='AbortError'){dlg.close();toast('無法分享，請改用下載')}});
async function dl(){const name=safe(S.name),text=fileOf(S),done=()=>{delete DB.dirty[S.id];local();head();if(dlg.open)dlg.close();toast('已匯出 '+name)};
 if(window.claude?.use){const d=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(r,8000,null))]);if(d)try{await d.save({filename:name,data:text});return done()}catch{return toast('沒有下載，可以改用複製內容')}return toast('這裡無法下載，請改用複製內容')}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);done()}

/* ───────── 8b. 雲端分享（Cloudflare）───────── */
// 旅程放在 Cloudflare D1，用「連結 + 密碼」分享。看的密碼只能讀，改的密碼可以上傳。
// 連結、密碼和雲端版本只存在這台裝置（tabi-cloud），不會進匯出的旅程檔。PDF 和圖片不上雲端。
const API=/\.workers\.dev$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)?'':(window.TABI_API||null),CK='tabi-cloud';
const cl=()=>ls.get(CK,{}),cme=id=>cl()[id],cset=(id,o)=>{const m=cl();o?m[id]=o:delete m[id];ls.set(CK,m)};
const clink=c=>location.origin+location.pathname+'#c='+c.id;
async function capi(path,o={}){if(API==null)throw new Error('雲端還沒設定好');let r;
 try{r=await fetch(API+'/api/trips'+path,{method:o.m||'GET',headers:{'Content-Type':'application/json',...(o.pw!=null?{'X-Pass':o.pw}:{})},body:o.b&&JSON.stringify(o.b)})}catch{throw new Error('連不上雲端，請確認有網路')}
 const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'雲端出了點問題');e.st=r.status;e.j=j;throw e}return j}
const busy=(b,on)=>{if(b){b.disabled=on;b.setAttribute('aria-busy',on)}};
function cloudBox(){const c=cme(S.id);
 if(API==null)return'<p class="mut">雲端還在準備中，先用下面的檔案備份。</p>';
 if(!c)return`<form class="form" id="fcl"><p class="mut" style="margin:0">上傳後會拿到一個連結。給旅伴連結和密碼，他們就能打開同一份行程。PDF 和照片不會上傳。</p><div class="g2"><label>看的密碼（只能看）<input id="cv" required minlength="4" maxlength="64" autocomplete="off"></label><label>改的密碼（可以改）<input id="ce" required minlength="4" maxlength="64" autocomplete="off"></label></div><p class="err" id="cerr" hidden></p><button class="btn y">上傳到雲端</button></form>`;
 return`<div class="card"><p style="margin:0 0 6px">${c.ed?'這趟已在雲端，你可以修改。':'這趟是別人分享的，你只能看。'}</p><input readonly value="${esc(clink(c))}" aria-label="分享連結" onclick="this.select()"><div class="chips"><button data-a="clcopy">複製連結</button>${c.ed?'<button data-a="clpush">上傳我的修改</button>':''}<button data-a="clpull">取回雲端最新版</button><button data-a="clforget">這台不再同步</button></div><p class="mut" style="margin:6px 0 0">密碼請另外告訴旅伴，不要和連結放在同一則訊息。</p></div>`}
async function cpush(b){const c=cme(S.id);busy(b,true);
 try{const j=await capi('/'+c.id,{m:'PUT',pw:c.pw,b:{trip:S,ver:c.ver}});cset(S.id,{...c,ver:j.ver});delete DB.dirty[S.id];local();head();if(dlg.open)dlg.close();toast('已上傳到雲端')}
 catch(e){if(e.st===409)toast('雲端已經有旅伴更新過，請先「取回雲端最新版」，再改一次');else toast(e.message)}finally{busy(b,false)}}
function ctake(t,c,ver,msg){const u=snap();t=norm(t);const i=DB.trips.findIndex(x=>x.id===t.id);i<0?DB.trips.push(t):DB.trips[i]=t;cset(t.id,{...c,ver});delete DB.dirty[t.id];if(dlg.open)dlg.close();EDIT=false;remember(u);open(t);local();toast(msg)}
async function cpull(b){const c=cme(S.id);busy(b,true);
 try{const j=await capi('/'+c.id,{pw:c.pw});ctake(j.trip,{...c,ed:j.edit},j.ver,j.ver===c.ver?'已經是最新版':'已取回雲端最新版')}catch(e){toast(e.message)}finally{busy(b,false)}}
function cjoin(id){dlg.innerHTML=`<h2>打開分享的旅程</h2><form class="form" id="fcj" data-n="${esc(id)}"><label>密碼<input id="cj" type="password" required maxlength="64" autocomplete="off"></label><p class="err" id="cerr" hidden></p><div class="row"><button class="btn p">打開</button><button type="button" class="btn" data-a="close">取消</button></div></form>`;dlg.showModal()}
const ro=()=>!!S&&cme(S.id)?.ed===false;
function askEdit(){dlg.innerHTML=`<h2>需要改的密碼</h2><p class="mut" style="margin:6px 0 12px">這趟是用「看的密碼」打開的，只能看。輸入「改的密碼」就能修改。</p><form class="form" id="fcu"><label>改的密碼<input id="cu" type="password" required maxlength="64" autocomplete="off"></label><p class="err" id="cerr" hidden></p><div class="row"><button class="btn p">確定</button><button type="button" class="btn" data-a="close">取消</button></div></form>`;if(!dlg.open)dlg.showModal();$('#cu').focus()}
const cerr=m=>{const e=$('#cerr');if(e){e.textContent=m;e.hidden=false}else toast(m)};
async function csubmit(f){const b=f.querySelector('button:not([type=button])');busy(b,true);
 try{if(f.id==='fcl'){const view=$('#cv').value,edit=$('#ce').value;if(view===edit)return cerr('看的密碼和改的密碼要不一樣');
   const j=await capi('',{m:'POST',b:{trip:S,view,edit}});cset(S.id,{id:j.id,pw:edit,ed:true,ver:j.ver});delete DB.dirty[S.id];local();head();ACT.export();toast('已上傳，複製連結給旅伴吧')}
  else if(f.id==='fcu'){const c=cme(S.id),pw=$('#cu').value,j=await capi('/'+c.id,{pw});if(!j.edit)return cerr('這是看的密碼，請輸入改的密碼');ctake(j.trip,{...c,pw,ed:true},j.ver,'已解鎖，現在可以修改了')}
  else{const id=f.dataset.n,pw=$('#cj').value,j=await capi('/'+id,{pw});history.replaceState(null,'',location.pathname);ctake(j.trip,{id,pw,ed:j.edit},j.ver,j.edit?'已打開，你可以修改':'已打開，你只能看')}}
 catch(e){cerr(e.message)}finally{busy(b,false)}}
// 打開有同步的旅程時，若雲端有新版且這台沒有未上傳的修改，就自動換成新版
async function cauto(){const c=S&&cme(S.id),id=S?.id;if(!c||DB.dirty[id]||!navigator.onLine)return;
 try{const j=await capi('/'+c.id,{pw:c.pw});if(S?.id===id&&j.ver!==c.ver&&!DB.dirty[id])ctake(j.trip,{...c,ed:j.edit},j.ver,'已取回旅伴的最新修改')}catch{}}

/* ───────── 9. 操作 ───────── */
const dlg=$('#dlg'),LS=()=>S.days[D].s;
function docDlg(id,sid=''){const d=S.docs.find(x=>x.id===id)||{n:'',k:'air',url:'',sid},have=id&&HAVE.has(fkey(d));
 dlg.innerHTML=`<h2>${id?'修改文件':'加入文件'}</h2><form class="form" id="fo" data-n="${esc(id||'')}"><div class="g2"><label>種類<select id="ok">${opts(DOCK,d.k)}</select></label><label>名稱<input id="on" maxlength="60" value="${esc(d.n)}" placeholder="例如：去程機票"></label></div>
 <label>用在哪一站（選填）<select id="os"><option value="">整趟旅程</option>${S.days.map((x,i)=>x.s.length?`<optgroup label="${dt(i)} ${esc(dayName(i))}">${x.s.map(s=>`<option value="${esc(s.id)}" ${s.id===d.sid?'selected':''}>${fm(s.t)} ${esc(s.n)}</option>`).join('')}</optgroup>`:'').join('')}</select></label>
 <label>選 PDF 或圖片，離線也能看<input type="file" id="of" accept="application/pdf,image/*"></label><p class="mut">${have?'已存一份在這台裝置，重選會換掉。':'在「檔案」裡選 Google 雲端硬碟，就能拿到 PDF。檔案只存在這台裝置。'}</p>
 <label>雲端硬碟連結，換裝置也能開<input id="ou" type="url" inputmode="url" value="${esc(d.url)}" placeholder="https://drive.google.com/..."></label><p class="mut">在雲端硬碟 App 按檔案的「⋯」，選「複製連結」。不必公開，有權限的帳號才打得開。</p>
 <p class="err" id="oe" role="alert" hidden></p><div class="row wrap"><button class="btn p">儲存</button><button type="button" class="btn" data-a="close">取消</button>${id?`<button type="button" class="btn del" data-a="docdel" data-n="${esc(id)}">刪除文件</button>`:''}</div></form>`;dlg.showModal()}
async function saveDoc(f){const id=f.dataset.n,err=m=>{$('#oe').textContent=m;$('#oe').hidden=false},raw=$('#ou').value.trim(),url=drive(raw),file=$('#of').files[0],old=S.docs.find(x=>x.id===id),key=old&&fkey(old);
 if(raw&&!url)return err('連結要是 Google 雲端硬碟的網址，開頭是 https://drive.google.com/ 或 https://docs.google.com/');
 if(!file&&!url&&!(old&&HAVE.has(key)))return err('請選一個檔案，或貼上雲端硬碟連結');
 if(file&&file.type!=='application/pdf'&&!file.type.startsWith('image/'))return err('只支援 PDF 和圖片');
 if(file&&file.size>30*1048576)return err('檔案超過 30 MB，請改用連結');
 const o={id:id||uid(),n:$('#on').value.trim()||file?.name.replace(/\.\w+$/,'').slice(0,60)||DOCK[$('#ok').value][0],k:$('#ok').value,url,sid:$('#os').value};
 if(file)try{const buf=await file.arrayBuffer();await files('readwrite',x=>x.put({buf,type:file.type},fkey(o)));HAVE.add(fkey(o))}catch{return err('這台裝置存不下這個檔案，請改用連結')}
 dlg.close();change(old?'文件已更新':'文件已加入',()=>{const d=S.docs.find(x=>x.id===id);d?Object.assign(d,o):S.docs.push(o)})}
let pdf=null,zoom=1,vt=0;
async function view(id){const d=S.docs.find(x=>x.id===id);if(!d)return;if(!HAVE.has(fkey(d)))return docDlg(id);
 const my=++vt;dlg.className='view';zoom=1;dlg.innerHTML=`<div class="vh2"><h2>${esc(d.n)}</h2><button class="hb" data-a="zoom" data-n="-.5" aria-label="縮小">－</button><button class="hb" data-a="zoom" data-n=".5" aria-label="放大">＋</button><button class="hb" data-a="close">關閉</button></div><div class="pg" id="pg"><p class="mut" id="ps">開啟中</p></div>${d.url?`<a class="lnk" style="padding:10px 0" target="_blank" rel="noopener" href="${esc(d.url)}">在 Google 雲端硬碟開啟</a>`:''}`;dlg.showModal();
 try{const f=await files('readonly',o=>o.get(fkey(d)));if(my!==vt)return;
  if(f.type.startsWith('image/')){const i=new Image;i.alt=d.n;i.src=URL.createObjectURL(new Blob([f.buf],{type:f.type}));pdf=i;$('#pg').replaceChildren(i);return}
  const lib=await import(new URL('vendor/pdf.js',document.baseURI));lib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.js',document.baseURI).href;
  const p=await lib.getDocument({data:f.buf.slice(0),isEvalSupported:false,cMapUrl:new URL('vendor/cmaps/',document.baseURI).href,cMapPacked:true}).promise;if(my!==vt)return p.destroy();pdf=p;await pages(my)}
 catch{if(my===vt)$('#pg').innerHTML='<p>這個檔案打不開。可以按鉛筆重新選檔，或改用雲端硬碟連結。</p>'}}
async function pages(my){const box=$('#pg'),w=box.clientWidth*zoom,out=[];
 for(let n=1;n<=Math.min(pdf.numPages,30);n++){const p=await pdf.getPage(n);if(my!==vt)return;const b=p.getViewport({scale:1}),r=Math.min(2,devicePixelRatio||1),v=p.getViewport({scale:w/b.width*r}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.width=w+'px';c.setAttribute('role','img');c.setAttribute('aria-label',`第 ${n} 頁`);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;if(my!==vt)return;out.push(c);if(n===1)box.replaceChildren(c);else box.append(c)}}
dlg.addEventListener('close',()=>{vt++;if(pdf instanceof Image)URL.revokeObjectURL(pdf.src);else pdf?.destroy?.();pdf=null;dlg.className='';dlg.innerHTML=''});
const spot=()=>{const P=[...LS(),...S.days[D].st];const free=[[60,90],[165,76],[275,104],[292,186],[180,166],[72,186],[92,262],[200,258],[300,268]].find(([x,y])=>P.every(s=>Math.hypot(s.x-x,s.y-y)>44));if(free)return free;let b=[60,80],m=-1;for(let x=60;x<=300;x+=20)for(let y=70;y<=270;y+=20){const d=P.length?Math.min(...P.map(s=>Math.hypot(s.x-x,s.y-y))):(x===60&&y===90?1:0);if(d>m){m=d;b=[x,y]}}return b};
function edit(k,pre){const L=day(D),e=L.at(-1),s=k==null?{n:'',t:e?Math.min(1435,Math.ceil((e.s.t+e.s.stay+e.s.go)/5)*5):540,stay:60,go:15,mode:'步行',note:'',q:'',lock:false,...pre}:LS()[k];
 dlg.innerHTML=`<h2>${k==null?'新增一站':'編輯這一站'}</h2><form class="form" id="fs" data-k="${k??''}" data-f="${esc(pre?.fav||'')}"><label>名稱<input id="sn" required maxlength="40" value="${esc(s.n)}" placeholder="景點、餐廳或車站"></label><div class="g2"><label>抵達時間<input id="st" type="time" required value="${fm(s.t)}"></label><label>停留（分）<input id="sy" type="number" inputmode="numeric" min="0" max="1440" value="${s.stay}"></label><label>怎麼到下一站<input id="sm" maxlength="20" value="${esc(s.mode)}" list="ml"></label><label>交通（分）<input id="sg" type="number" inputmode="numeric" min="0" max="1440" value="${s.go}"></label></div><datalist id="ml"><option>步行<option>電車<option>地下鐵<option>公車<option>計程車<option>開車</datalist><label>備註<input id="so" value="${esc(s.note)}" placeholder="訂位編號、想吃的、集合地點"></label><label>Google 地圖搜尋字（選填）<input id="sq" maxlength="80" value="${esc(s.q)}" placeholder="沒填就用名稱"></label><label>日期<select id="sd">${S.days.map((d,i)=>`<option value="${i}" ${i===D?'selected':''}>${dt(i)} ${esc(dayName(i))}</option>`).join('')}</select></label><label class="ck nl"><input type="checkbox" id="sl2" ${s.lock?'checked':''}><span>固定時間（車票、訂位），不順延</span></label><div class="row wrap"><button class="btn p">儲存</button><button type="button" class="btn" data-a="close">取消</button></div></form>`;dlg.showModal()}
function tripDlg(){const c=S.city;dlg.innerHTML=`<h2>旅程設定</h2><form class="form" id="ft"><label>旅程名稱<input id="tn" required maxlength="60" value="${esc(S.name)}"></label><div class="g2"><label>出發日<input id="ts" type="date" required value="${S.start}"></label><label>預算（${C()[2]}）<input id="tb" inputmode="numeric" value="${S.budget||''}"></label></div><label>目的地<select id="tw">${opts(DEST,S.dest)}</select></label><label>成員（用逗號分開，最多 12 人）<input id="tm" maxlength="200" value="${esc(S.mem.join('、'))}"></label><fieldset><legend>看哪些城市的天氣（最多 3 個）</legend>${[0,1,2].map(i=>`<input id="tc${i}" aria-label="城市 ${i+1}" maxlength="30" value="${esc(c[i]?.n)}" placeholder="城市 ${i+1}">`).join('')}</fieldset><div class="row wrap"><button class="btn p">儲存</button><button type="button" class="btn" data-a="close">取消</button></div></form>`;dlg.showModal()}
const ACT={
 docadd(b){docDlg(null,b.dataset.n)},doced(b){docDlg(b.dataset.n)},doc(b){view(b.dataset.n)},docdel(b){if(dlg.open)dlg.close();change('文件已移除，雲端硬碟裡的檔案還在',()=>S.docs=S.docs.filter(d=>d.id!==b.dataset.n))},
 zoom(b){zoom=Math.max(1,Math.min(3,zoom+ +b.dataset.n));if(pdf instanceof Image)pdf.style.width=zoom*100+'%';else if(pdf)pages(++vt)},
 nav(b){stop();V=b.dataset.n;ss=null;draw();scrollTo(0,0)},toggle(){stop();EDIT=!EDIT;ss=null;draw()},shelf(){stop();S=null;EDIT=false;draw();scrollTo(0,0)},
 open(b){EDIT=false;open(DB.trips.find(t=>t.id===b.dataset.n))},deltrip(b){const id=b.dataset.n,n=DB.trips.find(t=>t.id===id).name,u=snap();DB.trips=DB.trips.filter(t=>t.id!==id);delete DB.dirty[id];remember(u);local();draw();toast(`已刪除「${n}」`,u)},
 trip(){tripDlg()},first(){EDIT=true;V='plan';draw();edit()},
 mv(b){MV=b.dataset.n;ls.set('tabi-mapv',MV);if(LM){LM.remove();LM=null}draw()},rpin(b){const m=PINS.find(m=>m.k===+b.dataset.k);if(m&&LM){LM.setView(m.getLatLng(),Math.max(LM.getZoom(),15));m.openPopup();$('#rm').scrollIntoView({block:'nearest',behavior:'smooth'})}},pinhere(b){if(!LM)return;const c=LM.getCenter(),id=day(D)[+b.dataset.k].s.id;change('已放到地圖中間，拖到正確位置吧',()=>{const t=S.days[D].s.find(x=>x.id===id);t.la=+c.lat.toFixed(6);t.lo=+c.lng.toFixed(6)})},
 export(){dlg.innerHTML=`<h2>分享與備份</h2><h3 style="margin:12px 0 8px">雲端分享</h3>${cloudBox()}<h3 style="margin:18px 0 8px">存成檔案</h3><p class="mut" style="margin:0 0 10px">「${esc(S.name)}」的行程、清單、記帳和日記會存成一個 .json 檔，可以留一份備份。${S.docs.length?"存在手機的 PDF 不會一起帶走。":""}</p><div class="form">${shareable()?'<button class="btn" data-a="share">分享檔案</button>':""}<button class="btn" data-a="dl">下載旅程檔</button><button class="btn" data-a="copy">複製內容</button><button class="btn" data-a="close">關閉</button></div>`;dlg.showModal()},dl,share,clcopy(){navigator.clipboard?.writeText(clink(cme(S.id))).then(()=>toast('已複製連結'),()=>toast('無法複製，請長按連結自己複製'))},clpush:b=>cpush(b),clpull:b=>cpull(b),clforget(){cset(S.id,null);ACT.export();toast('這台裝置不再同步這趟，雲端的資料還在')},
 copy(){navigator.clipboard?.writeText(fileOf(S)).then(()=>{delete DB.dirty[S.id];local();head();dlg.close();toast('已複製，可貼到備忘錄或文字檔')},()=>toast('無法複製，請改用下載'))},
 paste(){dlg.innerHTML=`<h2>貼上旅程內容</h2><form class="form" id="fp"><textarea id="px" rows="6" required aria-label="旅程內容"></textarea><div class="row"><button class="btn p">讀取</button><button type="button" class="btn" data-a="close">取消</button></div></form>`;dlg.showModal()},
 day(b){stop();D=+b.dataset.i;sel=ss=null;const l=live();isLive=l?.day===D;T=isLive?l.t:day(D)[0]?.A??540;draw()},
 addday(){change('已加一天',()=>{S.days.push(newDay());D=S.days.length-1})},delday(){change(`已刪除 ${dt(D)} 這天`,()=>{S.days.splice(D,1);D=Math.max(0,D-1)})},
 late(b){const s=LS()[b.dataset.k],n=+b.dataset.n;change(`「${s.n}」延誤 ${n} 分`,()=>s.d+=n)},reset(b){const s=LS()[b.dataset.k];change(`「${s.n}」已恢復原訂`,()=>s.d=0)},resetday(){change('這天已恢復原訂，鎖定保留',()=>LS().forEach(s=>s.d=0))},
 lock(b){const s=LS()[b.dataset.k];change(s.lock?`「${s.n}」改成可調整`:`「${s.n}」固定在 ${fm(s.t)}`,()=>{s.lock=!s.lock;if(s.lock)s.d=0})},
 edit(b){edit(+b.dataset.k)},add(){edit()},close(){dlg.close()},dels(b){const k=+b.dataset.k;change(`已刪除「${LS()[k].n}」`,()=>LS().splice(k,1))},copys(b){const s=LS()[b.dataset.k],[x,y]=spot();change(`已複製「${s.n}」`,()=>LS().splice(+b.dataset.k+1,0,{...s,id:uid(),d:0,lock:false,x,y}))},
 bg(b){change('',()=>S.days[D].bg=b.dataset.n)},stk(b){const[x,y]=spot();change('',()=>{S.days[D].st.push({k:b.dataset.n,x,y,z:.8});ss=S.days[D].st.length-1});$('#m').scrollIntoView({block:'center',behavior:still?'auto':'smooth'})},
 size(b){const t=S.days[D].st[ss];change('',()=>t.z=Math.max(.4,Math.min(2,t.z*b.dataset.n)))},delst(){change('已刪除圖案',()=>{S.days[D].st.splice(ss,1);ss=null})},
 sel(b){stop();sel=+b.dataset.k;upd()},jump(b){const t=day(D)[b.dataset.k].A;still?setT(t):run(t,Math.max(60,Math.abs(t-T)/1.5))},
 play(){if(play)return stop();const sl=$('#sl');if(T>=+sl.max-5)T=+sl.min;run(+sl.max,45)},live(){stop();const l=live();if(l){D=l.day;T=l.t;isLive=true;sel=null;draw()}},
 goto(b){D=+b.dataset.i;sel=+b.dataset.k;const l=live();isLive=l?.day===D;T=isLive?l.t:day(D)[sel].A;V='map';EDIT=false;draw();scrollTo(0,0)},
 yen(b){$('#amt').value=b.dataset.n;fx('j');if(!S.rate)toast('先在右上方填匯率')},tab(b){logTab=b.dataset.n;draw()},cat(b){cat=b.dataset.n;document.querySelectorAll('[data-a=cat]').forEach(e=>e.setAttribute('aria-pressed',e===b))},
 dele(b){change('已刪除這筆花費',()=>S.exp=S.exp.filter(e=>e.id!==b.dataset.n))},deld(b){change('已刪除這篇日記',()=>S.dia=S.dia.filter(e=>e.id!==b.dataset.n))},dell(b){change('已刪除',()=>S[b.dataset.n].splice(b.dataset.k,1))},
 preset(b){const k=b.dataset.n;change('已放入，可按編輯刪掉不要的',()=>S[k]=k==='pack'?suggest():preTodo())},
 seeday(b){stop();D=+b.dataset.i;V='plan';EDIT=false;sel=ss=null;draw();scrollTo(0,0)},ho(b){hoDlg(+b.dataset.i)},hodel(b){const i=+b.dataset.i;dlg.close();change('已移除住宿',()=>S.days[i].ho=null)},
 theme(b){setTheme(b.dataset.n);if(b.closest('#fn')){document.querySelectorAll('[data-a=theme]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.n===b.dataset.n));const h=$('.hero svg');if(h)h.outerHTML=hero()}else draw()},eg(b){eg=b.dataset.n;draw()},
 shareset(){const t=setText();if(navigator.share&&!window.claude)navigator.share({text:t}).catch(()=>{});else navigator.clipboard?.writeText(t).then(()=>toast('結算已複製，可以貼到群組'),()=>toast('無法複製'))},
 ftg(b){ftg=b.dataset.n;draw()},fdy(b){fdy=b.dataset.n;draw()},favdel(b){const f=S.fav.find(x=>x.id===b.dataset.n);change(`已刪除「${f.n}」`,()=>S.fav=S.fav.filter(x=>x!==f))},
 favplan(b){const f=S.fav.find(x=>x.id===b.dataset.n);if(f.di>=0)D=Math.min(f.di,S.days.length-1);edit(null,{n:f.n.slice(0,40),q:f.q.slice(0,80),note:f.note,fav:f.id})},
 undo(){const u=UND.pop();if(!u)return;const o=JSON.parse(u);DB.trips=o.trips.flatMap(t=>{try{return[norm(t)]}catch{return[]}});S=DB.trips.find(t=>t.id===o.cur)||null;D=o.D;ss=null;if(S)DB.dirty[S.id]=1;local();draw();toast(UND.length?`已還原上一步，還可以再還原 ${UND.length} 步`:'已還原上一步')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&ro()&&['toggle','edit','add','docadd','doced','docdel','ho','trip','lock'].includes(b.dataset.a))return askEdit();if(b)ACT[b.dataset.a](b);else if(e.target===dlg)dlg.close()});
document.addEventListener('keydown',e=>{const gp=e.target.closest?.('.grip');if(gp&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const vis=[...document.querySelectorAll('.hc')].map(x=>x.dataset.c);moveCard(gp.dataset.g,vis.indexOf(gp.dataset.g)+(e.key==='ArrowUp'?-1:1));return}
 if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.sp1')){e.preventDefault();EDIT?edit(+e.target.dataset.k):ACT.sel(e.target)}
 const g=EDIT&&e.target.matches?.('.sp1')&&{ArrowLeft:[-6,0],ArrowRight:[6,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(g){e.preventDefault();const k=e.target.dataset.k,s=LS()[k];s.x=int(s.x+g[0],14,346);s.y=int(s.y+g[1],20,290);save();draw();document.querySelector(`.sp1[data-k="${k}"]`).focus()}});
document.addEventListener('input',e=>{const i=e.target.id;if(i==='sl'){stop();setT(+e.target.value)}if(i==='amt')fx('j');if(i==='twd')fx('t');if(i==='dt'){S.days[D].title=e.target.value;save()}if(i==='fq'){fq=e.target.value;const c=e.target.selectionStart;draw();const q=$('#fq');q.focus();q.setSelectionRange(c,c)}if(i==='rate'){const v=val('#rate');if(v>0){S.rate=v;S.auto=false;S.rateAt='';$('#auto').checked=false;save();fx('j')}}});
document.addEventListener('change',async e=>{const t=e.target;if(t.id==='up'&&t.files[0]){const x=await t.files[0].text();t.value='';return imp(x)}
 if(t.dataset.ok!=null){const x=S.days[t.dataset.ok].s[t.dataset.k];x.ok=t.checked;save();draw();document.querySelector(`[data-ok="${t.dataset.ok}"][data-k="${t.dataset.k}"]`)?.focus({preventScroll:true});return}
 if(t.dataset.pk!=null){const x=S.pack[t.dataset.pk],m=me();x.who=t.checked?[...new Set([...x.who,m])]:x.who.filter(w=>w!==m);save();draw();document.querySelector(`[data-pk="${t.dataset.pk}"]`)?.focus({preventScroll:true});return}
 if(t.id==='mesel'){const o=ls.get('tabi-me',{});o[S.id]=t.value;ls.set('tabi-me',o);return draw()}
 if(t.dataset.ck){const u=t.dataset;S[u.ck][u.i].ok=t.checked;save();if(V==='home'){draw();document.querySelector(`[data-ck="${u.ck}"][data-i="${u.i}"]`)?.focus({preventScroll:true})}}if(t.id==='tax'){tax=t.checked;fx('j')}if(t.id==='auto'){S.auto=t.checked;save();online()}});
const shrink=f=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>{const k=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/jpeg',.7))};i.onerror=no;i.src=URL.createObjectURL(f)});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,v=q=>$(q).value.trim();
 if(f.id==='fcl'||f.id==='fcj'||f.id==='fcu')return csubmit(f);if(ro()&&!['fp','fn'].includes(f.id))return askEdit();
 if(f.id==='fn'){const st=v('#ns'),n=Math.floor(+v('#ne')),kit=$('#nk').checked;if(!(n>=1))return toast('天數至少 1 天');if(n>60)return toast('一趟最多 60 天');
  const nm=v('#nm').split(/[,，、]+/).map(x=>x.trim()).filter(Boolean),cnt=Math.max(int(v('#np'),1,12),Math.min(nm.length,12)),mem=Array.from({length:cnt},(_,i)=>nm[i]||(i?`成員${i+1}`:'我'));
  const t=norm({name:v('#nn'),start:st,dest:v('#nw'),mem,city:v('#nc').split(/[,，、]+/).map(x=>x.trim()).filter(Boolean).slice(0,3).map(n=>({n,la:null,lo:null})),days:Array.from({length:n},newDay),phr:v('#nw')==='jp'?JP.map(([a,b])=>({a,b})):[]});
  DB.trips.push(t);EDIT=true;open(t);if(kit){S.pack=suggest();S.todo=preTodo()}save();draw();toast('旅程已建立，從「行程」開始填')}
 if(f.id==='fh'){const i=+f.dataset.i,raw=$('#hu').value.trim(),u=web(raw);if(raw&&!u){$('#he').textContent='訂房連結要是 http 或 https 開頭的網址';$('#he').hidden=false;return}
  const o=hotel({n:v('#hn'),a:v('#ha'),ad:v('#had'),p:v('#hp'),pr:v('#hpr'),u}),k=int(v('#hnn'),1,60);dlg.close();change(k>1?`住宿已套用到 ${Math.min(k,S.days.length-i)} 晚`:'住宿已儲存',()=>{for(let j=i;j<Math.min(S.days.length,i+k);j++)S.days[j].ho={...o}})}
 if(f.id==='ff'){const o={id:uid(),n:v('#fn2'),q:v('#fa'),tag:v('#ft2'),di:int(v('#fd2'),-1,59),note:v('#fm2')};change(`已收藏「${o.n}」`,()=>S.fav.unshift(o))}
 if(f.id==='fp')imp(v('#px'));if(f.id==='fo')saveDoc(f);
 if(f.dataset.add){const n=f.querySelector('input').value.trim(),k=f.dataset.add;if(n){S[k].push(k==='pack'?{n,g:$("#pkg").value,who:[]}:{n,ok:false});save();draw();document.querySelector(`[data-add="${k}"] input`)?.focus({preventScroll:true})}}
 if(f.dataset.pair){const[a,b]=[...f.querySelectorAll('input')].map(x=>x.value.trim());if(a&&b)change('已加入',()=>S[f.dataset.pair].push(f.dataset.pair==='con'?{n:a,t:b}:{a,b}));else toast('兩格都要填')}
 if(f.id==='fe'){const a=val('#ea'),n=v('#en'),sh=[...f.querySelectorAll('[name=esh]:checked')].map(x=>x.value);if(!(a>0))return toast('金額要大於 0');if(S.mem.length>1&&!sh.length)return toast('至少選一個分攤的人');
  change('已記一筆',()=>S.exp.unshift({id:uid(),n,a:Math.round(a),c:cat,d:$('#edd').value,by:$('#eb')?.value||S.mem[0],cur:$('#ec').value==='TWD'?'TWD':'',sh:sh.length?sh:[...S.mem],m:v('#em')}))}
 if(f.id==='fd'){const o={id:uid(),x:v('#dx'),d:v('#dd'),m:v('#dm')},p=$('#dp').files[0];if(p)try{o.img=await shrink(p)}catch{return toast('這張照片無法讀取，換一張試試')}change('日記已儲存',()=>S.dia.unshift(o))}
 if(f.id==='ft'){const nm=names(v('#tm').split(/[,，、]+/));if(nm.join()!==S.mem.join()&&nm.length)remem(S.mem,nm);const old=S.city,o={name:v('#tn'),start:v('#ts'),dest:v('#tw'),budget:int(val('#tb')),city:[0,1,2].map(i=>v('#tc'+i)).filter(Boolean).map(n=>old.find(c=>c.n===n)||{n,la:null,lo:null})};dlg.close();change('旅程設定已儲存',()=>{if(o.dest!==S.dest){S.rate=null;S.rateAt='';S.auto=true;amt=''}Object.assign(S,o)});online()}
 if(f.id==='fs'){const k=f.dataset.k,to=+v('#sd'),o={n:v('#sn'),t:hm(v('#st')),stay:int(v('#sy'),0,1440),go:int(v('#sg'),0,1440),mode:v('#sm'),note:v('#so'),q:v('#sq'),lock:$('#sl2').checked};dlg.close();
  change('已儲存',()=>{let s;if(k!=='')s=LS().splice(+k,1)[0];const back=D;D=to;if(!s){const[x,y]=spot();s={id:uid(),d:0,x,y}}else if(to!==back)[s.x,s.y]=spot();if(s.la!=null&&(s.q||s.n)!==(o.q||o.n))s.la=s.lo=null;Object.assign(s,o);if(s.lock)s.d=0;LS().push(s);LS().sort((a,b)=>a.t-b.t);const fv=S.fav.find(x=>x.id===f.dataset.f);if(fv)fv.di=to})}});
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)DB={trips:arr(o.trips).flatMap(t=>{try{return[norm(t)]}catch{return[]}}),dirty:o.dirty||{}};loaded=true}catch{}
setTheme(theme());draw();
{const m=location.hash.match(/^#c=([a-z0-9]{10})$/);if(m){const t=DB.trips.find(t=>cme(t.id)?.id===m[1]);if(t){history.replaceState(null,'',location.pathname);open(t)}else cjoin(m[1])}}
loadFiles();navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&!window.claude&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
setInterval(()=>{if(!S)return;if(V==='home')$('#cd').innerHTML=countdown();const l=live();if(isLive&&l&&V==='map'&&MV!=='real'&&!EDIT){T=l.t;if(l.day!==D){D=l.day;draw()}else upd()}},20000);

}
