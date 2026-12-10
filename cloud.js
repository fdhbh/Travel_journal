// Google 雲端硬碟同步（方案 B）
// 只用 drive.file 權限：App 只看得到自己建立的檔，和使用者在 Google 選擇器裡選的檔。
// 旅程存成雲端硬碟「旅行手帳」資料夾裡的 JSON，可以用雲端硬碟的「共用」分享給旅伴。
// 用戶端 ID 和 API 金鑰本來就會送到瀏覽器，不是密碼；金鑰已限制只能用 Picker API、只能從 fdhbh.github.io 使用。
window.TabiCloud=(()=>{
const CID='145802820146-f5kplfllo929612huj6nls163nj33md3.apps.googleusercontent.com';
const KEY='AIzaSyBFocGBGO6VgL_yvXemAeVpEb-pCWEefOA',APP='145802820146';
const SCOPE='https://www.googleapis.com/auth/drive.file';
const API='https://www.googleapis.com/drive/v3/files',UP='https://www.googleapis.com/upload/drive/v3/files';
const FIELDS='id,name,modifiedTime,ownedByMe,owners(displayName),lastModifyingUser(displayName),capabilities(canEdit)';
const TK='tabi-token',FK='tabi-folder',SK='tabi-state';
let tok=null,back=false;
const ss={get:k=>{try{return sessionStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch{}}};
function keep(a,s){tok={a,exp:Date.now()+(+s||3600)*1e3};ss.set(TK,JSON.stringify(tok))}
try{const t=JSON.parse(ss.get(TK));if(t&&t.exp>Date.now()+60e3)tok=t}catch{}
// iPhone 主畫面 App 用整頁跳轉登入：回來時權杖在網址 # 後面
{const h=new URLSearchParams(location.hash.slice(1));if(h.get('access_token')){const ok=h.get('state')&&h.get('state')===ss.get(SK);ss.set(SK,null);history.replaceState(null,'',location.pathname+location.search);if(ok){keep(h.get('access_token'),h.get('expires_in'));back=true}}}

const ok=()=>!!tok&&tok.exp>Date.now()+30e3;
const iosApp=()=>navigator.standalone===true;
const S={};
const load=src=>S[src]||(S[src]=new Promise((y,n)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=y;s.onerror=()=>{delete S[src];s.remove();n(Object.assign(Error('net'),{net:1}))};document.head.append(s)}));
const GSI='https://accounts.google.com/gsi/client',GAPI='https://apis.google.com/js/api.js';
// 先載入登入程式：按鈕按下去時才能立刻開出登入視窗（不然 Safari 會擋）
const prep=()=>{if(!iosApp())load(GSI).catch(()=>{})};
const err=(m,o)=>Object.assign(Error(m),o);

function signIn(){
 if(iosApp()){const st=Math.random().toString(36).slice(2)+Date.now().toString(36);ss.set(SK,st);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:CID,redirect_uri:location.origin+location.pathname.replace(/[^/]*$/,''),response_type:'token',scope:SCOPE,state:st,include_granted_scopes:'true'}));
  return new Promise(()=>{})}
 const go=()=>new Promise((y,n)=>{const c=google.accounts.oauth2.initTokenClient({client_id:CID,scope:SCOPE,
  callback:r=>r&&r.access_token?(keep(r.access_token,r.expires_in),y()):n(err(r?.error||'denied',{denied:1})),
  error_callback:e=>n(err(e?.type||'popup',{popup:e?.type==='popup_failed_to_open'}))});
  c.requestAccessToken({prompt:''})});
 return window.google?.accounts?.oauth2?go():load(GSI).then(go)}
function signOut(){const a=tok?.a;tok=null;ss.set(TK,null);try{localStorage.removeItem(FK)}catch{}if(a)try{google.accounts.oauth2.revoke(a,()=>{})}catch{}}

async function api(u,o={}){if(!ok())throw err('auth',{auth:1});let r;
 try{r=await fetch(u,{...o,headers:{Authorization:'Bearer '+tok.a,...o.headers}})}catch{throw err('net',{net:1})}
 if(r.status===401){tok=null;ss.set(TK,null);throw err('auth',{auth:1})}
 if(!r.ok)throw err('http '+r.status,{status:r.status});return r}
const j=async(u,o)=>(await api(u,o)).json(),F='fields='+encodeURIComponent(FIELDS);

async function folder(){let id=null;try{id=localStorage.getItem(FK)}catch{}
 if(id)try{const m=await j(`${API}/${id}?fields=id,trashed`);if(!m.trashed)return id}catch(e){if(!e.status)throw e}
 const q=`mimeType='application/vnd.google-apps.folder' and name='旅行手帳' and trashed=false and 'me' in owners`;
 id=(await j(`${API}?q=${encodeURIComponent(q)}&fields=files(id)`)).files?.[0]?.id||
  (await j(API+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'旅行手帳',mimeType:'application/vnd.google-apps.folder'})})).id;
 try{localStorage.setItem(FK,id)}catch{}return id}
// 這個 App 存過、或使用者用選擇器開過的旅程檔
const list=async()=>(await j(`${API}?q=${encodeURIComponent("appProperties has { key='tabi' and value='1' } and trashed=false")}&orderBy=modifiedTime desc&pageSize=100&fields=${encodeURIComponent('files('+FIELDS+')')}`)).files||[];
const meta=id=>j(`${API}/${encodeURIComponent(id)}?${F}`);
async function read(id){const m=await meta(id),t=await(await api(`${API}/${encodeURIComponent(id)}?alt=media`)).text();return{meta:m,text:t}}
async function create(name,text){const p=await folder(),b='tabi'+Math.random().toString(36).slice(2),h='Content-Type: application/json; charset=UTF-8\r\n\r\n';
 const body=`--${b}\r\n${h}${JSON.stringify({name,parents:[p],mimeType:'application/json',appProperties:{tabi:'1'}})}\r\n--${b}\r\n${h}${text}\r\n--${b}--`;
 return j(`${UP}?uploadType=multipart&${F}`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})}
const update=(id,text)=>j(`${UP}/${encodeURIComponent(id)}?uploadType=media&${F}`,{method:'PATCH',headers:{'Content-Type':'application/json; charset=UTF-8'},body:text});
// 旅伴用：從「與我共用」選一個旅程檔。選了之後 App 才有權限讀寫這個檔
async function pick(){if(!ok())throw err('auth',{auth:1});await load(GAPI);await new Promise((y,n)=>gapi.load('picker',{callback:y,onerror:()=>n(err('net',{net:1}))}));
 return new Promise(y=>{const P=google.picker,v=o=>{const x=new P.DocsView(P.ViewId.DOCS).setMimeTypes('application/json').setMode(P.DocsViewMode.LIST);return o==null?x:x.setOwnedByMe(o)};
  new P.PickerBuilder().setAppId(APP).setOAuthToken(tok.a).setDeveloperKey(KEY).setLocale('zh-TW').setTitle('選擇旅程檔')
   .addView(v(false).setLabel?.('與我共用')||v(false)).addView(v(true)).setCallback(d=>{if(d.action===P.Action.PICKED)y(d.docs[0].id);else if(d.action===P.Action.CANCEL)y(null)}).build().setVisible(true)})}
const view=id=>'https://drive.google.com/file/d/'+encodeURIComponent(id)+'/view';
return{ok,iosApp,prep,signIn,signOut,list,meta,read,create,update,pick,view,back:()=>{const b=back;back=false;return b}}})();
