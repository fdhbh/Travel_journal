# 真實地圖測試：Nominatim 和地圖圖磚都用假資料，不連外
import sys, json, http.server, threading, functools, io, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
bad = []
def ok(c, m): print(('ok ' if c else 'FAIL ') + m); c or bad.append(m)
GEO = {'淺草寺': (35.7148, 139.7967), '一蘭 淺草': (35.7101, 139.7950), '晴空塔': (35.7101, 139.8107)}
PNG = bytes.fromhex('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c63f8cfc0f01f0005000201a5f6b2a10000000049454e44ae426082')
st = lambda i, n, t, q='': dict(id=i, n=n, t=t, stay=60, go=20, mode='步行', note='', q=q, lock=False, d=0, x=60, y=120)
T = dict(id='t9', name='地圖測試', start='2027-03-01', dest='jp', days=[dict(s=[st('s1', '淺草寺', 600), st('s2', '午餐', 780, '一蘭 淺草'), st('s3', '晴空塔', 900), st('s4', '不存在的地方xyz', 1000)])])
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}); g = c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    calls = []
    def nomi(route):
        from urllib.parse import urlparse, parse_qs
        q = parse_qs(urlparse(route.request.url).query); calls.append(q['q'][0])
        hit = GEO.get(q['q'][0]); route.fulfill(content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps([{'lat': str(hit[0]), 'lon': str(hit[1])}] if hit else []))
    c.route('https://nominatim.openstreetmap.org/**', nomi)
    c.route('https://tile.openstreetmap.org/**', lambda r: r.fulfill(content_type='image/png', body=PNG))
    g.goto(U); g.evaluate('t=>localStorage.setItem("tabi-blank-v1",JSON.stringify({trips:[t],dirty:{}}))', T); g.reload(); g.wait_for_timeout(200)
    g.click('.trip') if g.locator('.trip').count() else None
    g.click('#nav [data-n=map]'); g.wait_for_selector('#rm .leaflet-container, #rm.leaflet-container')
    ok(g.locator('[data-a=mv][data-n=real][aria-pressed=true]').count() == 1, '預設是真實地圖')
    g.wait_for_function('document.querySelectorAll(".rpin").length>=3', timeout=12000)
    ok(g.locator('.rpin').count() == 3, '找到 3 站的位置並標上號碼')
    g.wait_for_timeout(1500)
    ok('找不到位置' in g.inner_text('#rms'), '找不到的站會提示')
    ok(calls.count('淺草寺') == 1 and 'countrycodes=jp' not in ''.join(calls), '每個搜尋字只找一次')
    t = json.loads(g.evaluate("localStorage.getItem('tabi-blank-v1')"))['trips'][0]
    ok(t['days'][0]['s'][0]['la'] == 35.7148, '座標存進行程')
    ok(g.locator('.leaflet-overlay-pane path').count() == 1, '依順序連線')
    g.click('[data-a=rpin][data-k="1"]'); g.wait_for_timeout(400); pop = g.inner_text('.leaflet-popup-content')
    ok('午餐' in pop and g.get_attribute('.leaflet-popup-content a', 'href').startswith('https://www.google.com/maps/search/'), '點清單會跳到標記，可開 Google 地圖')
    # 重新整理不會再找已找過的字
    n = len(calls); g.reload(); g.wait_for_timeout(300); g.click('.trip') if g.locator('.trip').count() else None
    g.click('#nav [data-n=map]'); g.wait_for_function('document.querySelectorAll(".rpin").length>=3'); g.wait_for_timeout(500); ok(len(calls) == n, '找過的位置會記住')
    # 編輯模式：把找不到的站放到地圖中間，拖動修正
    g.click('#hd [data-a=toggle]'); g.wait_for_selector('.rpin'); g.click('[data-a=pinhere]'); g.wait_for_timeout(300)
    ok(g.locator('.rpin').count() == 4, '放到地圖中間')
    pin = g.locator('.rpin').nth(3).bounding_box(); g.mouse.move(pin['x'] + 16, pin['y'] + 16); g.mouse.down(); g.mouse.move(pin['x'] + 80, pin['y'] + 50, steps=8); g.mouse.up(); g.wait_for_timeout(300)
    t2 = json.loads(g.evaluate("localStorage.getItem('tabi-blank-v1')"))['trips'][0]['days'][0]['s'][3]
    ok(t2['la'] is not None and '位置已更新' in g.inner_text('#toast'), '拖動標記修正位置')
    g.click('[data-a=mv][data-n=draw]'); ok(g.locator('svg#m').count() == 1, '可以切回手繪地圖')
    g.click('#hd [data-a=toggle]'); g.screenshot(path='/tmp/map_draw.png')
    g.click('[data-a=mv][data-n=real]'); g.wait_for_selector('.rpin'); g.wait_for_timeout(300); g.screenshot(path='/tmp/map_real.png')
    ok(not errs, f'沒有程式錯誤 {errs}')
    b.close()
sys.exit(1 if bad else 0)
