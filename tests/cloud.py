# 雲端分享測試：需要先跑 Worker（cd worker && npx wrangler dev --local），或用 TABI_URL 指到測試站
import os, sys
from playwright.sync_api import sync_playwright
U = os.environ.get('TABI_URL', 'http://127.0.0.1:8787/')
bad = []
def ok(c, m): print(('ok ' if c else 'FAIL ') + m); c or bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    def page():
        c = b.new_context(viewport={'width': 390, 'height': 844}, permissions=['clipboard-read', 'clipboard-write']); g = c.new_page()
        g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e))); return g
    toast = lambda g: g.inner_text('#toast')
    a = page(); a.goto(U); a.wait_for_timeout(300)
    a.fill('#nn', '雲端測試'); a.fill('#ne', '3'); a.click('#fn .btn.p'); a.wait_for_timeout(300)
    a.click('#hd [data-a=export]'); ok(a.locator('#fcl').count() == 1, '匯出畫面有上傳到雲端')
    a.fill('#cv', 'look1'); a.fill('#ce', 'look1'); a.click('#fcl .btn.y'); ok('不一樣' in a.inner_text('#cerr'), '兩個密碼一樣會擋')
    a.fill('#ce', 'edit1'); a.click('#fcl .btn.y'); a.wait_for_timeout(800)
    link = a.input_value('[aria-label=分享連結]'); ok('#c=' in link, '上傳後拿到連結')
    a.click('[data-a=close]')
    # 用看的密碼打開
    v = page(); v.goto(link); v.wait_for_timeout(300); v.fill('#cj', 'wrong'); v.click('#fcj .btn.p'); v.wait_for_timeout(500)
    ok('密碼不對' in v.inner_text('#cerr'), '密碼錯會提示')
    v.fill('#cj', 'look1'); v.click('#fcj .btn.p'); v.wait_for_timeout(800)
    ok('雲端測試' in v.inner_text('#hd'), '看的密碼可以打開'); v.click('#hd [data-a=export]')
    ok(v.locator('[data-a=clpush]').count() == 0 and '只能看' in v.inner_text('#dlg'), '看的密碼不能上傳'); v.click('[data-a=close]')
    v.click('#hd [data-a=toggle]'); ok(v.locator('#fcu').count() == 1, '只能看時按編輯會要改的密碼')
    v.fill('#cu', 'look1'); v.click('#fcu .btn.p'); v.wait_for_timeout(600); ok('看的密碼' in v.inner_text('#cerr'), '輸入看的密碼會擋')
    v.fill('#cu', 'edit1'); v.click('#fcu .btn.p'); v.wait_for_timeout(800); ok('解鎖' in toast(v), '輸入改的密碼就能改')
    v.click('#hd [data-a=toggle]'); ok(v.locator('#fcu').count() == 0, '解鎖後可以進編輯'); v.click('#hd [data-a=toggle]')
    # 用改的密碼打開，修改後上傳
    e = page(); e.goto(link); e.wait_for_timeout(300); e.fill('#cj', 'edit1'); e.click('#fcj .btn.p'); e.wait_for_timeout(800)
    e.click('#hd [data-a=export]'); ok(e.locator('[data-a=clpush]').count() == 1, '改的密碼可以上傳'); e.click('[data-a=close]')
    e.evaluate("()=>{const k='tabi-blank-v1',o=JSON.parse(localStorage.getItem(k));o.trips[0].name='雲端測試改';localStorage.setItem(k,JSON.stringify(o))}")
    e.reload(); e.wait_for_timeout(300); e.click('.trip') if e.locator('.trip').count() else None; e.wait_for_timeout(500)
    e.click('#hd [data-a=export]'); e.click('[data-a=clpush]'); e.wait_for_timeout(800); ok('已上傳' in toast(e), '上傳修改')
    # 看的人取回
    v.click('#hd [data-a=export]'); v.click('[data-a=clpull]'); v.wait_for_timeout(800); ok('雲端測試改' in v.inner_text('#hd'), '取回最新版')
    # 原本的人沒取回就上傳 → 衝突
    a.click('#hd [data-a=export]'); a.click('[data-a=clpush]'); a.wait_for_timeout(800); ok('旅伴更新過' in toast(a), '版本衝突會提示')
    # 重新打開旅程會自動取回
    a.click('[data-a=close]') if a.locator('#dlg[open]').count() else None
    a.click('#hd [data-a=shelf]'); a.wait_for_timeout(200); a.click('.trip'); a.wait_for_timeout(1000); ok('雲端測試改' in a.inner_text('#hd'), '打開旅程自動取回旅伴的修改')
    for g, n in ((a, 'A'), (v, 'V'), (e, 'E')): ok(not g.errs, f'{n} 沒有程式錯誤 {g.errs}')
    b.close()
sys.exit(1 if bad else 0)
