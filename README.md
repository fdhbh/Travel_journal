# Travel_journal 旅行手帳

純前端的旅行手帳 PWA，網址：https://fdhbh.github.io/Travel_journal/

- 行程、手繪地圖和內嵌 Google 地圖、想去清單、行李、分帳記帳、日記、文件（PDF 只存在自己的手機）
- 六種外觀；圖示來自 Phosphor、Pixelarticons、Tabler、Lucide（授權見 `vendor/ICONS-LICENSES.txt`）
- 雲端分享：`worker/` 是 Cloudflare Worker + D1，用「連結 + 看的密碼／改的密碼」分享旅程

## 部署
- 前端：GitHub Pages（main 根目錄）
- 雲端：main 更新時 `.github/workflows/cloudflare.yml` 自動部署 Worker `tabi`
- 測試站 `tabi-test`：平常關閉。到 Actions → Cloudflare → Run workflow，選分支和 `deploy-test` 開啟，測完選 `close-test` 關閉

## 測試
`tests/smoke.py`、`tests/features.py`、`tests/map.py` 用 Python Playwright 跑；`tests/cloud.py` 要先在 `worker/` 跑 `npx wrangler dev --local`。
