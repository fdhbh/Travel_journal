// 離線：同網域檔案先走網路（3 秒），失敗用快取；字型用快取。天氣、匯率不快取。
const C='tabi-v11',SHELL=['./','style.css','app.js','icons.js','art.js','manifest.json','icons/icon-192.png','icons/icon-180.png','vendor/pdf.js','vendor/pdf.worker.js'];
const FONT=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// 只刪自己（tabi- 開頭）的舊快取：同網域還有別的 App
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tabi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=async(q,r)=>{if(r.ok){const c=await caches.open(C);await c.put(q,r.clone())}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 if(FONT.test(q.url))return e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>keep(q,r))));
 if(!q.url.startsWith(self.registration.scope)||new URL(q.url).pathname.startsWith('/api/'))return;
 const opt=q.mode==='navigate'?{ignoreSearch:true}:{};
 e.respondWith((async()=>{const net=fetch(q).then(r=>keep(q,r));net.catch(()=>{});try{const r=await Promise.race([net,new Promise((_,n)=>setTimeout(n,3000,'slow'))]);return r}catch{const h=await caches.match(q,opt)||(q.mode==='navigate'&&await caches.match('./'));return h||net}})())});
