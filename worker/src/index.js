// 旅行手帳雲端 API（Cloudflare Worker + D1）
// POST /api/trips            建立：{trip, view, edit} → {id, ver}
// GET  /api/trips/:id        讀取：標頭 X-Pass（看或改的密碼）→ {trip, ver, edit}
// PUT  /api/trips/:id        更新：標頭 X-Pass（改的密碼），{trip, ver} → {ver}；版本不同回 409 和雲端最新版
// 其他路徑交給靜態檔（測試站會一起放前端）。
const MAX = 900_000, ITER = 20_000, ORIGINS = ['https://fdhbh.github.io'];
const enc = new TextEncoder();
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
async function hash(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITER }, k, 256));
}
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const okPw = p => typeof p === 'string' && p.length >= 4 && p.length <= 64;
const okTrip = t => t && typeof t === 'object' && !Array.isArray(t) && typeof t.name === 'string';

function cors(req) {
  const o = req.headers.get('Origin') || '', h = { 'Vary': 'Origin' };
  if (ORIGINS.includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type,X-Pass', 'Access-Control-Max-Age': '86400' });
  return h;
}
const json = (req, body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(req) } });
const err = (req, status, msg) => json(req, { error: msg }, status);

async function body(req) {
  const t = await req.text();
  if (t.length > MAX) throw [413, '旅程太大，請先刪掉一些日記或照片連結'];
  try { return JSON.parse(t); } catch { throw [400, '資料格式不對']; }
}

// 打錯密碼太多次就暫停：同一個 IP 對同一趟旅程 10 次錯，鎖 15 分鐘
async function locked(env, k) { const r = await env.DB.prepare('SELECT n, until FROM fails WHERE k=?').bind(k).first(); return r && r.n >= 10 && r.until > Date.now(); }
async function fail(env, k) { const now = Date.now(); await env.DB.prepare('INSERT INTO fails (k,n,until) VALUES (?,1,?) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN until<? THEN 1 ELSE n+1 END, until=?').bind(k, now + 9e5, now, now + 9e5).run(); }

async function auth(req, env, id) {
  const row = await env.DB.prepare('SELECT * FROM trips WHERE id=?').bind(id).first();
  if (!row) throw [404, '找不到這趟旅程，連結可能打錯了'];
  const k = (req.headers.get('CF-Connecting-IP') || '?') + '|' + id;
  if (await locked(env, k)) throw [429, '密碼錯太多次，請 15 分鐘後再試'];
  const pw = req.headers.get('X-Pass') || '', h = await hash(pw, row.salt);
  const edit = same(h, row.edit_hash), view = edit || same(h, row.view_hash);
  if (!view) { await fail(env, k); throw [401, '密碼不對']; }
  return { row, edit };
}

async function api(req, env, path) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (path === '/api/trips' && req.method === 'POST') {
    const b = await body(req);
    if (!okTrip(b.trip)) throw [400, '資料格式不對'];
    if (!okPw(b.view) || !okPw(b.edit)) throw [400, '密碼要 4 到 64 個字'];
    if (b.view === b.edit) throw [400, '看的密碼和改的密碼要不一樣'];
    const id = rid(10), salt = rid(16), now = Date.now();
    await env.DB.prepare('INSERT INTO trips (id,data,ver,salt,view_hash,edit_hash,created,updated) VALUES (?,?,?,?,?,?,?,?)')
      .bind(id, JSON.stringify(b.trip), 1, salt, await hash(b.view, salt), await hash(b.edit, salt), now, now).run();
    return json(req, { id, ver: 1 }, 201);
  }
  const m = path.match(/^\/api\/trips\/([a-z0-9]{10})$/);
  if (!m) throw [404, '沒有這個功能'];
  if (req.method === 'GET') { const { row, edit } = await auth(req, env, m[1]); return json(req, { trip: JSON.parse(row.data), ver: row.ver, edit }); }
  if (req.method === 'PUT') {
    const { row, edit } = await auth(req, env, m[1]);
    if (!edit) throw [403, '這個密碼只能看，不能改'];
    const b = await body(req);
    if (!okTrip(b.trip)) throw [400, '資料格式不對'];
    if (b.ver !== row.ver) return json(req, { error: '雲端已經有別人更新過', trip: JSON.parse(row.data), ver: row.ver }, 409);
    const r = await env.DB.prepare('UPDATE trips SET data=?, ver=ver+1, updated=? WHERE id=? AND ver=?').bind(JSON.stringify(b.trip), Date.now(), m[1], row.ver).run();
    if (!r.meta.changes) throw [409, '雲端剛剛被更新，請再試一次'];
    return json(req, { ver: row.ver + 1 });
  }
  throw [405, '不支援'];
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path.startsWith('/api/')) {
      try { return await api(req, env, path); }
      catch (e) { return Array.isArray(e) ? err(req, e[0], e[1]) : (console.error(e), err(req, 500, '雲端出了點問題，請稍後再試')); }
    }
    return env.ASSETS ? env.ASSETS.fetch(req) : new Response('Not found', { status: 404 });
  }
};
