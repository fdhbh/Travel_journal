"""新功能測試（成員、首頁卡片、住宿、分帳、收藏、行李、外觀、左滑刪除）
pip install playwright && playwright install chromium && python tests/features.py"""
import http.server, threading, functools, pathlib, json, tempfile, re
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; TMP = pathlib.Path(tempfile.mkdtemp())
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
st = lambda i, n, t, q='': dict(id=i, n=n, t=t, stay=60, go=20, mode='步行', note='', q=q, lock=False, d=0, x=60 + 60 * int(i[1:]), y=120)
TRIP = dict(app='travel-journal', v=1, trip=dict(id='t2', name='東京', start='2027-03-01', dest='jp', rate=0.2, auto=False, mem=['阿明', '阿華', '阿美'],
    days=[dict(s=[st('s1', '淺草寺', 600, '淺草寺'), st('s2', '午餐', 780, '一蘭 淺草'), st('s3', '晴空塔', 900, '東京晴空塔')], ho=dict(n='範例飯店', a='淺草', ad='東京都台東區淺草1丁目', p=3, pr='NT$12,000', u='https://example.com/booking')), dict(s=[]), dict(s=[])],
    pack=[dict(n='護照', g='證件', who=[])]))
(TMP / 'trip.json').write_text(json.dumps(TRIP))
def eq(a, b, m): assert a == b, f'{m}: {a!r} != {b!r}'; print('ok', m)
def ok(c, m): assert c, m; print('ok', m)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 340, 'height': 760}, timezone_id='Asia/Tokyo'); ctx.add_init_script("localStorage.getItem('tabi-mapv')||localStorage.setItem('tabi-mapv','\"draw\"')")
    ctx.add_init_script('delete Navigator.prototype.share'); ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
    g = ctx.new_page(); g.set_default_timeout(8000); errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    g.clock.install(time='2027-03-01T03:00:00Z')  # 東京 12:00，旅程第 1 天
    nav = lambda n: (g.click(f'#nav [data-n={n}]'), g.wait_for_timeout(120))
    trip = lambda: json.loads(g.evaluate("localStorage.getItem('tabi-blank-v1')"))['trips']
    cur = lambda i='t2': next(t for t in trip() if t['id'] == i)
    wide = lambda m: eq(g.evaluate('document.documentElement.scrollWidth'), 340, m)
    g.goto(U, wait_until='domcontentloaded'); g.wait_for_timeout(300)
    # 1、2、3 建立旅程
    g.fill('#nn', '京都行'); g.select_option('#nw', 'jp'); g.fill('#nc', '京都、大阪'); g.fill('#ns', '2027-03-10'); g.fill('#ne', '4'); g.fill('#np', '3'); g.fill('#nm', '小明、小華')
    h0 = g.inner_html('.hero svg')
    g.click('#fn [data-a=theme][data-n=night]'); ok(g.inner_html('.hero svg') != h0, '選外觀時首頁插畫跟著換'); eq(g.evaluate('document.documentElement.dataset.theme'), 'night', '建立時選外觀')
    g.click('#fn .btn.p'); g.wait_for_timeout(200); t = trip()[0]
    eq(len(t['days']), 4, '設定 4 天就有 4 天'); eq(t['mem'], ['小明', '小華', '成員3'], '成員人數和名字'); eq([c['n'] for c in t['city']], ['京都', '大阪'], '多個城市')
    ok(any(x['g'] == '證件' for x in t['pack']) and any(x['n'] == '薄外套' for x in t['pack']), '依季節建議行李（三月春天）'); ok(any('Visit Japan Web' in x['n'] for x in t['todo']), '依目的地建議出發前待辦')
    g.reload(wait_until='domcontentloaded'); eq(g.evaluate('document.documentElement.dataset.theme'), 'night', '外觀只存在這支手機並保留')
    g.click('[data-a=shelf]') if g.locator('[data-a=shelf]').count() else None
    g.set_input_files('#up', TMP / 'trip.json'); g.wait_for_timeout(200)
    # 4、6、7、8 首頁
    eq(g.eval_on_selector_all('.hc', 'e=>e.map(x=>x.dataset.c)'), ['today', 'next', 'plan', 'stay', 'wx', 'fx', 'todo'], '首頁卡片')
    ok('第 1 天' in g.inner_text('[data-c=today]'), '今天卡顯示第幾天'); ok('午餐' in g.inner_text('[data-c=next]'), '下一站是 13:00 午餐')
    ok('destination=%E4%B8%80%E8%98%AD' in g.get_attribute('[data-c=next] a.btn.p', 'href'), '下一站一鍵導航')
    g.check('[data-ok="0"][data-k="0"]'); eq(cur()['days'][0]['s'][0]['ok'], True, '今日計畫打勾')
    r = g.get_attribute('[data-c=plan] a.btn', 'href'); ok('origin=' in r and 'waypoints=' in r and 'destination=' in r, '今天路線照順序開 Google 地圖')
    ok('範例飯店' in g.inner_text('[data-c=stay]') and g.locator('[data-c=stay] a[href="https://example.com/booking"]').count() == 1, '今晚住宿卡')
    # 25 卡片順序
    g.focus('.grip[data-g=today]'); g.keyboard.press('ArrowDown'); eq(g.evaluate("JSON.parse(localStorage.getItem('tabi-order'))")[:2], ['next', 'today'], '用鍵盤調整卡片順序')
    cards = lambda: g.eval_on_selector_all('.hc', 'e=>e.map(x=>x.dataset.c)'); i0 = cards().index('fx')
    g.locator('.grip[data-g=fx]').scroll_into_view_if_needed(); bx = g.locator('.grip[data-g=fx]').bounding_box(); up = bx['y'] + 10 - (lambda r: r['y'] + r['height'] / 2 - 20)(g.locator('[data-c=wx]').bounding_box())
    g.mouse.move(bx['x'] + 10, bx['y'] + 10); g.mouse.down(); g.mouse.move(bx['x'] + 10, bx['y'] + 10 - up, steps=12); g.mouse.up(); g.wait_for_timeout(100)
    eq(cards().index('fx'), i0 - 1, '按住拖曳調整卡片順序')
    wide('首頁不會橫向捲動')
    # 住宿：連住兩晚、擋奇怪的連結
    nav('plan'); g.click('[data-a=day][data-i="1"]'); g.click('.empty[data-a=ho]'); g.fill('#hn', '京都旅館'); g.fill('#hnn', '2'); g.fill('#hu', 'javascript:alert(1)'); g.click('#fh .btn.p')
    ok(g.is_visible('#he'), '訂房連結只收 http/https'); g.fill('#hu', ''); g.click('#fh .btn.p'); g.wait_for_timeout(100)
    eq([d['ho'] and d['ho']['n'] for d in cur()['days']], ['範例飯店', '京都旅館', '京都旅館'], '住宿連住兩晚')
    # 24 左滑刪除
    g.click('[data-a=day][data-i="0"]'); n0 = len(cur()['days'][0]['s']); g.locator('.cd2').nth(1).scroll_into_view_if_needed(); bx = g.locator('.cd2').nth(1).bounding_box()
    pm = g.locator('.cd2').nth(1).locator('p.mut').first.bounding_box(); g.mouse.move(pm['x'] + 100, pm['y'] + 8); g.mouse.down(); g.mouse.move(pm['x'] - 60, pm['y'] + 10, steps=10); g.mouse.up(); g.wait_for_timeout(100)
    eq(len(cur()['days'][0]['s']), n0 - 1, '行程卡左滑刪除'); g.click('#toast [data-a=undo]'); eq(len(cur()['days'][0]['s']), n0, '刪錯了可以復原')
    wide('行程頁不會橫向捲動')
    # 9、11、12、14、15 記帳分帳
    nav('log'); g.fill('#ea', '3000'); g.fill('#en', '晚餐'); g.select_option('#eb', '阿明'); g.uncheck('[name=esh][value=阿美]'); g.click('#fe .btn.p'); g.wait_for_timeout(100)
    g.fill('#ea', '1000'); g.select_option('#ec', 'TWD'); g.fill('#en', '網卡'); g.select_option('#eb', '阿華'); g.click('[data-a=cat][data-n=其他]'); g.click('#fe .btn.p'); g.wait_for_timeout(100)
    e = cur()['exp']; eq((e[1]['by'], e[1]['sh'], e[1]['cur']), ('阿明', ['阿明', '阿華'], ''), '記一筆：誰付、分攤成員'); eq(e[0]['cur'], 'TWD', '記一筆：幣別')
    ok('NT$1,600' in g.inner_text('.cols'), '總花費換成台幣'); ok('NT$533' in g.inner_text('.cols'), '平均每人')
    rows = g.eval_on_selector_all('.tb tbody tr', 'e=>e.map(r=>[...r.cells].map(c=>c.textContent))'); eq(rows[2], ['阿美', '0', '333', '−333'], '每人付了／應付／差額')
    tip = g.inner_text('.tip'); ok('阿美 付給 阿華 NT$333' in tip and '阿明 付給 阿華 NT$33' in tip, '結算建議')
    g.click('[data-a=eg][data-n=c]'); eq(g.eval_on_selector_all('#v .gh', 'e=>e.map(x=>x.firstChild.textContent)'), ['餐飲', '其他'], '明細依分類')
    g.click('[data-a=shareset]'); g.wait_for_timeout(200); ok('結算建議' in g.evaluate('navigator.clipboard.readText()'), '分享結算')
    wide('記帳頁不會橫向捲動')
    # 18、19、20 想去清單
    nav('fav'); g.fill('#fn2', '一蘭'); g.fill('#fa', '一蘭 新宿'); g.select_option('#ft2', '拉麵'); g.click('#ff .btn'); g.wait_for_timeout(100)
    g.fill('#fn2', '東京鐵塔'); g.select_option('#ft2', '景點'); g.select_option('#fd2', '1'); g.click('#ff .btn'); g.wait_for_timeout(100)
    g.click('[data-a=ftg][data-n=拉麵]'); eq(g.locator('.fv').count(), 1, '依分類篩選'); g.click('[data-a=ftg][data-n=""]')
    g.fill('#fq', '鐵塔'); eq(g.locator('.fv').count(), 1, '搜尋名稱'); eq(g.evaluate('document.activeElement.id'), 'fq', '搜尋時不會跳掉'); g.fill('#fq', '')
    g.click('[data-a=fdy][data-n="-1"]'); eq(g.locator('.fv').count(), 1, '依日期篩選'); ok(g.locator('.fv a[href*="maps/dir"]').count() == 1, '收藏可導航')
    g.click('[data-a=favplan]'); eq(g.input_value('#sn'), '一蘭', '排進行程時帶入名稱'); g.click('#fs .btn.p'); g.wait_for_timeout(100)
    ok(any(s['n'] == '一蘭' for s in cur()['days'][0]['s']) and next(f for f in cur()['fav'] if f['n'] == '一蘭')['di'] == 0, '一鍵排進行程')
    wide('想去頁不會橫向捲動')
    # 21、22、23 行李
    nav('more'); g.click('summary:has-text("行李")'); g.select_option('#mesel', '阿華'); g.check('[data-pk="0"]'); ok('1/3' in g.inner_text('.ckr:has([data-pk="0"])'), '每個人勾自己的行李')
    g.select_option('#mesel', '阿明'); eq(g.is_checked('[data-pk="0"]'), False, '別人勾的不影響自己'); eq(g.eval_on_selector_all('details .gh', 'e=>e.map(x=>x.textContent)')[:2], ['出發前待辦', '證件'], '行李分類')
    wide('更多頁不會橫向捲動')
    # 成員改名：記帳一起改
    g.click('[data-a=toggle]'); nav('home'); g.click('[data-a=trip]'); g.fill('#tm', '小明、阿華、阿美'); g.click('#ft .btn.p'); g.wait_for_timeout(100)
    eq(cur()['exp'][1]['by'], '小明', '成員改名後記帳跟著改')
    # 文件：只有編輯模式能加，修改文件的視窗裡可以刪除
    g.click('[data-a=toggle]'); nav('plan'); eq(g.locator('.cd2 [data-a=docadd]').count(), 0, '平常模式行程卡沒有加文件')
    n0 = len(cur()['docs']); g.click('[data-a=toggle]'); g.locator('.cd2 [data-a=docadd]').first.click(); g.fill('#on', '測試車票'); g.fill('#ou', 'https://drive.google.com/file/d/xyz'); g.click('#fo .btn.p'); g.wait_for_timeout(200)
    eq(len(cur()['docs']), n0 + 1, '編輯模式可以加文件'); g.click('[data-a=toggle]')
    g.locator('.cd2 [data-a=doced]').last.click(); g.click('#fo [data-a=docdel]'); g.wait_for_timeout(200)
    eq(len(cur()['docs']), n0, '修改文件視窗可以刪除文件'); eq(g.locator('#dlg[open]').count(), 0, '刪除後視窗關閉')
    eq(errs, [], '沒有程式錯誤')
