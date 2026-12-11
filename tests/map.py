# Google 地圖內嵌測試：maps.google.com 用假頁面，不連外
import sys, json, http.server, threading, functools, pathlib
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
bad = []
def ok(c, m): print(('ok ' if c else 'FAIL ') + m); c or bad.append(m)
st = lambda i, n, t, q='': dict(id=i, n=n, t=t, stay=60, go=20, mode='步行', note='', q=q, lock=False, d=0, x=60, y=120)
T = dict(id='t9', name='地圖測試', start='2027-03-01', dest='jp', days=[dict(s=[st('s1', '淺草寺', 600), st('s2', '午餐', 780, '一蘭 淺草'), st('s3', '晴空塔', 900)]), dict(s=[st('s4', '東京車站', 600)]), dict(s=[])])
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    c.route('https://maps.google.com/**', lambda r: r.fulfill(content_type='text/html', body='<body style="background:#cde">map</body>'))
    g.goto(U); g.evaluate('t=>localStorage.setItem("tabi-blank-v1",JSON.stringify({trips:[t],dirty:{}}))', T); g.reload(); g.wait_for_timeout(200)
    g.click('.trip') if g.locator('.trip').count() else None
    g.click('#nav [data-n=map]'); g.wait_for_selector('#gm')
    src = lambda: parse_qs(urlparse(g.get_attribute('#gm', 'src')).query)
    ok(g.locator('[data-a=mv][data-n=real][aria-pressed=true]').count() == 1, '預設是 Google 地圖')
    q = src(); ok(q.get('output') == ['embed'] and 'key' not in q, '免金鑰內嵌')
    ok(q.get('saddr') == ['淺草寺'] and q.get('daddr') == ['一蘭 淺草 to:晴空塔'], '整天路線照順序，用搜尋字')
    g.click('[data-a=gsel][data-k="1"]'); ok(src().get('q') == ['一蘭 淺草'], '點清單只看那一站')
    g.click('[data-a=gsel][data-k="-1"]'); ok('saddr' in src(), '可以回到整天路線')
    ok(g.get_attribute('.rl li:nth-child(2) a.chip', 'href').startswith('https://www.google.com/maps/search/'), '每站可以開 Google 地圖 App')
    g.click('.days button >> nth=1'); g.wait_for_selector('#gm'); ok(src().get('q') == ['東京車站'], '換天數，只有一站就顯示那站')
    g.click('.days button >> nth=2'); ok(g.locator('#gm').count() == 1 and '還沒有站點' in g.inner_text('#v'), '沒有站點也顯示地圖')
    g.click('.days button >> nth=0'); g.click('[data-a=mv][data-n=draw]'); ok(g.locator('svg#m').count() == 1 and g.locator('#gm').count() == 0, '可以切回手繪地圖')
    g.reload(); g.wait_for_timeout(200); g.click('.trip') if g.locator('.trip').count() else None; g.click('#nav [data-n=map]'); ok(g.locator('svg#m').count() == 1, '記住上次選的地圖')
    g.click('[data-a=mv][data-n=real]'); g.wait_for_timeout(300); g.screenshot(path='/tmp/map_real.png')
    ok(not errs, f'沒有程式錯誤 {errs}')
    b.close()
sys.exit(1 if bad else 0)
