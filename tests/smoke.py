"""手機版煙霧測試：pip install playwright reportlab && playwright install chromium && python tests/smoke.py"""
import http.server, threading, functools, pathlib, json, tempfile
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; TMP = pathlib.Path(tempfile.mkdtemp())
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f'http://127.0.0.1:{srv.server_port}/'
from reportlab.pdfgen import canvas
c = canvas.Canvas(str(TMP/'ticket.pdf')); c.setFont('Helvetica', 30); c.drawString(80, 700, 'BOARDING PASS TEST'); c.showPage(); c.drawString(80, 700, 'Page 2'); c.save()
(TMP/'bad.txt').write_text('x')
stop = lambda i, n, t, stay, go, lock=False: dict(id=i, n=n, t=t, stay=stay, go=go, mode='步行', note='', q='', lock=lock, d=0, x=60+40*int(i[1:]), y=100)
TRIP = dict(app='travel-journal', v=1, trip=dict(id='t1', name='測試', start='2027-03-01', dest='jp', days=[dict(title='', bg='plain', st=[dict(k='torii', x=100, y=200, z=.8)], s=[dict(stop('s1','午餐',720,60,20), q='東京鐵塔'), stop('s2','展望台',800,45,20), stop('s3','巴士',880,0,60,True), stop('s4','車站',960,30,0)])]))
(TMP/'trip.json').write_text(json.dumps(TRIP))
def eq(a, b, m): assert a == b, f'{m}: {a!r} != {b!r}'; print('ok', m)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width':390,'height':844}); ctx.add_init_script("localStorage.getItem('tabi-mapv')||localStorage.setItem('tabi-mapv','\"draw\"')")  # 手繪地圖的測試
    g = ctx.new_page(); g.set_default_timeout(8000)
    errs = []; g.on('pageerror', lambda e: errs.append(str(e)))
    nav = lambda n: (g.click(f'#nav [data-n={n}]'), g.wait_for_timeout(150))
    times = lambda: g.eval_on_selector_all('.tm b', 'e=>e.map(x=>x.textContent)')
    def go(): g.goto(U, wait_until='domcontentloaded'); g.wait_for_timeout(500)
    go(); g.set_input_files('#up', TMP/'trip.json'); g.wait_for_timeout(200)
    nav('plan'); eq(times(), ['12:00','13:20','14:40','16:00'], '原訂時間')
    eq(g.locator('.cd2 a.pin').count(), 1, '只有填搜尋字的站有定位')
    eq(g.locator('.cd2 a.pin').get_attribute('href'), 'https://www.google.com/maps/search/?api=1&query=%E6%9D%B1%E4%BA%AC%E9%90%B5%E5%A1%94', '定位連到 Google 地圖搜尋')
    g.click('[data-a=late][data-k="0"][data-n="30"]'); eq(times(), ['12:30','13:50','14:40','16:00'], '延誤：固定站不動'); eq(g.locator('.warn').count(), 1, '衝突提醒')
    go(); g.click('.trip'); nav('plan'); eq(times()[0], '12:30', '重新整理後保留')
    g.click('[data-a=resetday]'); eq(g.locator('[data-a=lock][aria-pressed=true]').count(), 1, '恢復原訂保留鎖定')
    # 文件
    nav('more'); g.click('[data-a=docadd]'); g.click('#fo .p'); eq(g.is_visible('#oe'), True, '空白文件被擋')
    g.fill('#ou', 'https://evil.example/x.pdf'); g.click('#fo .p'); eq(g.inner_text('#oe')[:4], '連結要是', '非雲端硬碟連結被擋')
    g.fill('#ou', ''); g.set_input_files('#of', TMP/'bad.txt'); g.click('#fo .p'); eq(g.inner_text('#oe'), '只支援 PDF 和圖片', '檔案類型檢查')
    g.set_input_files('#of', TMP/'ticket.pdf'); g.select_option('#os', 's3'); g.fill('#ou', 'https://drive.google.com/file/d/abc/view'); g.click('#fo .p'); g.wait_for_selector('.dn'); eq(g.inner_text('.dn'), 'ticket', '文件已加入')
    g.click('[data-a=docadd]'); g.fill('#on', '飯店'); g.fill('#ou', 'https://drive.google.com/file/d/h/view'); g.click('#fo .p'); eq(g.locator('a.dn').get_attribute('href'), 'https://drive.google.com/file/d/h/view', '只有連結時開雲端硬碟')
    g.screenshot(path=TMP/'docs.png')
    nav('plan'); eq(g.locator('.cd2 [data-a=doced]').count(), 1, '行程卡可直接改文件')
    g.click('.cd2 [data-a=doced]'); g.fill('#on', '登機證'); g.click('#fo .p'); g.wait_for_timeout(150); eq(g.inner_text('.cd2 .dc'), '登機證', '行程卡改文件名稱')
    g.click('.dc'); g.wait_for_selector('.pg canvas >> nth=1'); eq(g.locator('.pg canvas').count(), 2, 'PDF 兩頁'); g.screenshot(path=TMP/'pdf.png')
    w = g.locator('.pg canvas').first.bounding_box()['width']; g.click('[data-a=zoom] >> nth=1'); g.wait_for_timeout(500); assert g.locator('.pg canvas').first.bounding_box()['width'] > w*1.4; print('ok 放大'); g.click('[data-a=close]')
    nav('map'); g.click('#m .sp1 >> nth=2 >> .c', force=True); eq(g.locator('#det .dc').count(), 1, '地圖站點附文件')
    g.click('[data-a=export]')
    with g.expect_download() as d: g.click('[data-a=dl]')
    j = json.loads(pathlib.Path(d.value.path()).read_text()); eq(len(j['trip']['docs']), 2, '匯出帶文件清單'); assert 'buf' not in json.dumps(j); print('ok 匯出不含 PDF 內容')
    # 離線
    g.evaluate('navigator.serviceWorker.ready'); go(); ctx.set_offline(True); g.reload(wait_until='domcontentloaded'); g.wait_for_timeout(600); g.click('.trip'); nav('more'); g.click('button.dn'); g.wait_for_selector('.pg canvas'); print('ok 離線開 PDF'); g.click('[data-a=close]'); ctx.set_offline(False)
    g.set_viewport_size({'width':340,'height':700})
    g.click('[data-a=toggle]')
    for n in 'home plan map log more'.split(): nav(n); eq(g.evaluate('document.documentElement.scrollWidth'), 340, f'{n} 不會橫向捲動')
    # 別台裝置：沒有檔案但有連結
    c2 = b.new_context(viewport={'width':390,'height':844}); c2.add_init_script("localStorage.getItem('tabi-mapv')||localStorage.setItem('tabi-mapv','\"draw\"')"); q = c2.new_page(); q.goto(U, wait_until='domcontentloaded'); q.set_input_files('#up', d.value.path()); q.wait_for_timeout(300); q.click('#nav [data-n=more]'); eq(q.locator('a.dn').count(), 2, '換裝置改用連結')
    # 旅途中：日本時間
    c3 = b.new_context(viewport={'width':390,'height':844}, timezone_id='America/New_York'); c3.add_init_script("localStorage.getItem('tabi-mapv')||localStorage.setItem('tabi-mapv','\"draw\"')"); q = c3.new_page(); q.clock.install(time='2027-03-01T03:10:00Z'); q.goto(U, wait_until='domcontentloaded'); q.set_input_files('#up', TMP/'trip.json'); q.wait_for_timeout(300); q.click('#nav [data-n=map]'); eq(q.inner_text('#tx'), '12:10', '用日本時間')
    eq(errs, [], '沒有程式錯誤'); print('截圖在', TMP)
