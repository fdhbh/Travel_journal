"""雲端硬碟同步測試：Google 登入、Drive API、Picker 全部用假的，不連網路。
pip install playwright && playwright install chromium && python tests/cloud.py"""
import http.server, threading, functools, pathlib, json, re, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'

GSI = """window.google=window.google||{};google.accounts={oauth2:{initTokenClient:o=>({requestAccessToken(){setTimeout(()=>o.callback({access_token:'tok-'+(++window.__n||(window.__n=1)),expires_in:3600}),10)}}),revoke(){}}};"""
GAPI = """window.google=window.google||{};window.gapi={load(n,o){google.picker={ViewId:{DOCS:1},DocsViewMode:{LIST:1},Action:{PICKED:'picked',CANCEL:'cancel'},
 DocsView:class{setMimeTypes(){return this}setMode(){return this}setOwnedByMe(){return this}},
 PickerBuilder:class{constructor(){this.c=null}setAppId(){return this}setOAuthToken(){return this}setDeveloperKey(){return this}setLocale(){return this}setTitle(){return this}addView(){return this}setCallback(c){this.c=c;return this}build(){const c=this.c;return{setVisible(){setTimeout(()=>c({action:'picked',docs:[{id:'shared1'}]}),10)}}}}};o.callback()}};"""

T = [0]
def stamp(): T[0] += 1; return f'2027-01-01T00:00:{T[0]:02d}.000Z'
def trip(i, n): return json.dumps({'app': 'travel-journal', 'v': 1, 'trip': {'id': i, 'name': n, 'start': '2027-03-01', 'dest': 'jp', 'days': [{'s': []}]}})
F = {'shared1': dict(id='shared1', name='沖繩.json', mimeType='application/json', parents=['x'], appProperties={}, ownedByMe=False, owners=[{'displayName': '小美'}], text=trip('ok1', '沖繩'), modifiedTime=stamp())}
DENY = [False]
def meta(f): return {k: f[k] for k in ('id', 'name', 'modifiedTime', 'ownedByMe', 'owners')} | {'capabilities': {'canEdit': True}, 'lastModifyingUser': {'displayName': '小美'}}
def drive(route):
    r = route.request; u = urlparse(r.url); q = parse_qs(u.query); p = u.path
    ok = lambda b, s=200: route.fulfill(status=s, content_type='application/json', body=json.dumps(b))
    if DENY[0]: return ok({'error': 'expired'}, 401)
    assert r.headers.get('authorization', '').startswith('Bearer tok-'), 'no token'
    m = re.match(r'^/(upload/)?drive/v3/files(?:/([^/]+))?$', p); up, fid = m.group(1), m.group(2)
    if r.method == 'GET' and fid:
        f = F.get(fid)
        if not f: return ok({}, 404)
        if q.get('alt') == ['media']: return route.fulfill(status=200, content_type='application/json', body=f['text'])
        return ok(meta(f) | {'trashed': False})
    if r.method == 'GET':
        qq = q['q'][0]
        if 'folder' in qq: return ok({'files': [{'id': k} for k, f in F.items() if f['mimeType'].endswith('folder')]})
        return ok({'files': [meta(f) for f in F.values() if f['appProperties'].get('tabi') == '1']})
    if r.method == 'POST' and not up:
        b = json.loads(r.post_data); i = f'folder{len(F)}'; F[i] = dict(id=i, mimeType=b['mimeType'], name=b['name'], appProperties={}, text=''); return ok({'id': i})
    if r.method == 'POST':
        bd = r.headers['content-type'].split('boundary=')[1]; parts = [x.split('\r\n\r\n', 1)[1].rstrip('\r\n') for x in r.post_data.split('--' + bd) if '\r\n\r\n' in x]
        md = json.loads(parts[0]); i = f'file{len(F)}'
        F[i] = dict(id=i, name=md['name'], mimeType=md['mimeType'], parents=md['parents'], appProperties=md['appProperties'], ownedByMe=True, owners=[{'displayName': '我'}], text=parts[1], modifiedTime=stamp())
        return ok(meta(F[i]))
    if r.method == 'PATCH':
        F[fid]['text'] = r.post_data; F[fid]['modifiedTime'] = stamp(); return ok(meta(F[fid]))
    return ok({}, 400)

def eq(a, b, m): assert a == b, f'{m}: {a!r} != {b!r}'; print('ok', m)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 340, 'height': 760}); g = ctx.new_page(); g.set_default_timeout(8000)
    errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    ctx.route('https://accounts.google.com/gsi/client', lambda r: r.fulfill(body=GSI, content_type='text/javascript'))
    ctx.route('https://apis.google.com/js/api.js', lambda r: r.fulfill(body=GAPI, content_type='text/javascript'))
    ctx.route('https://www.googleapis.com/**', drive)
    cloud = lambda: [f for f in F.values() if f['appProperties'].get('tabi') == '1' and f['ownedByMe']]
    hd = lambda: g.inner_text('#hd [data-a=gsave]')
    wide = lambda m: eq(g.evaluate('document.documentElement.scrollWidth'), 340, m)
    g.goto(U, wait_until='domcontentloaded'); g.wait_for_timeout(300)
    g.click('[data-a=glogin]'); g.wait_for_selector('[data-a=gpick]'); g.wait_for_selector('#cl >> text=雲端還沒有旅程'); print('ok 登入後顯示雲端區')
    wide('首頁不會橫向捲動')
    # 建立旅程並存到雲端
    g.fill('#nn', '京都'); g.click('#fn .btn.p'); g.wait_for_timeout(200)
    g.click('#nav [data-n=more]'); g.click('summary:has-text("旅程檔案")'); g.click('#v [data-a=gsave]'); g.wait_for_selector('#hd >> text=已存')
    eq(len(cloud()), 1, '存到雲端建立一個檔'); f = cloud()[0]
    eq(F[f['parents'][0]]['name'], '旅行手帳', '放在旅行手帳資料夾'); eq(json.loads(f['text'])['trip']['name'], '京都', '檔案內容是旅程')
    wide('有雲端按鈕時不會橫向捲動')
    # 自動存檔
    g.click('#nav [data-n=plan]'); g.click('[data-a=addday]'); eq(hd().strip(), '未存', '修改後標示未存')
    g.wait_for_selector('#hd >> text=已存', timeout=6000); eq(len(json.loads(f['text'])['trip']['days']), 6, '自動存回雲端')
    # 旅伴改過：衝突時讓使用者選
    o = json.loads(f['text']); o['trip']['name'] = '京都（小美改）'; f['text'] = json.dumps(o); f['modifiedTime'] = stamp()
    g.click('[data-a=addday]'); g.wait_for_selector('dialog >> text=雲端有比較新的版本', timeout=6000); print('ok 衝突時不直接覆蓋')
    eq(json.loads(f['text'])['trip']['name'], '京都（小美改）', '雲端版本沒被蓋掉')
    g.click('[data-a=cpull]'); g.wait_for_selector('#hd >> text=京都（小美改）'); eq(g.inner_text('#hd [data-a=gsave]').strip(), '已存', '改用雲端版本')
    # 回到 App 時載入旅伴的修改
    o['trip']['name'] = '京都二版'; f['text'] = json.dumps(o); f['modifiedTime'] = stamp()
    g.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); g.wait_for_selector('#hd >> text=京都二版'); print('ok 回到 App 自動載入雲端新版')
    # 登入過期
    DENY[0] = True; g.click('[data-a=addday]'); g.wait_for_selector('#hd >> text=登入', timeout=6000); print('ok 權杖過期提示重新登入'); DENY[0] = False
    g.click('#hd [data-a=gsave]'); g.wait_for_selector('#hd >> text=已存', timeout=6000); eq(len(json.loads(f['text'])['trip']['days']), 7, '重新登入後存回')
    # 旅伴：開啟共用旅程
    g.click('#hd [data-a=shelf]'); g.click('[data-a=gpick]'); g.wait_for_selector('#hd >> text=沖繩'); print('ok 開啟共用旅程')
    g.click('#hd [data-a=shelf]'); g.wait_for_selector('#cl >> text=京都'); eq(g.locator('#cl .trip').count(), 1, '雲端清單'); eq(g.locator('.li >> text=雲端同步').count(), 2, '我的旅程標示雲端同步')
    # 重新整理後仍記得連結
    g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(300); g.click('.trip >> text=京都二版'); g.wait_for_selector('#hd >> text=已存'); print('ok 重新整理後保留雲端連結')
    g.click('#hd [data-a=shelf]'); g.click('[data-a=glogout]'); g.wait_for_selector('[data-a=glogin]'); print('ok 登出')
    eq(errs, [], '沒有程式錯誤')
