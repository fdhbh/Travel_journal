# 旅行手帳：交接給 Claude Code

## 使用者決定
- 方案 A：純前端放 GitHub Pages，**不用 Firebase、GAS、Google Sites，也不用 Google 登入**。旅程匯出成 JSON，使用者手動放進／選自己的 Google 雲端硬碟。
- 方案 B（Google 登入、drive.file 權限、自動存檔）之後才做，現在不要做。
- 只供私人使用。程式碼可公開，**旅程 JSON、PDF、訂位資料絕對不能 commit**。
- 介面用繁體中文，淡藍底配活潑色，輕微動畫，手機優先。

## 部署目標
- 儲存庫 `fdhbh/MytravelAPP`（公開）。根目錄是使用者的舊版 App（v2.5，使用 Firebase），**一個字都不要改、不要刪**。
- 新 App 放在子資料夾 `journal/`，從新分支開 PR。PR 合併由使用者自己按，不要自動合併，不要直接推 main。
- 若儲存庫的 GitHub Pages 是「從 main 根目錄部署」，合併後網址是 https://fdhbh.github.io/MytravelAPP/journal/ 。不確定 Pages 是否開啟時，在回覆說明怎麼開，不要新增會蓋掉現有設定的 workflow。
- `.gitignore` 加 `journal/*.json` 的例外寫法：忽略旅程檔與 PDF，但保留 `journal/manifest.json`。

## 檔案
- `index.html`、`style.css`、`app.js`：全部程式，無建置步驟
- `sw.js`：離線快取。改版時把 `C='tabi-v1'` 加一
- `manifest.json`、`icons/`：加入主畫面
- `vendor/pdf.js`、`vendor/pdf.worker.js`：pdfjs-dist 4.10.38 的 `legacy/build/pdf.min.mjs`、`pdf.worker.min.mjs` 改名（Apache-2.0）。
- `vendor/cmaps/`：**要補**，從 `npm pack pdfjs-dist@4.10.38` 的 `package/cmaps/` 整個複製。沒有它，未內嵌字型的中日文 PDF 會缺字。也把 pdfjs 的 `LICENSE` 放進 `vendor/`。
- `tests/smoke.py`：Playwright 手機版測試，24 項，交接時全部通過

## 資料
- 旅程在 localStorage `tabi-blank-v1`；PDF／圖片在 IndexedDB `tabi-files`（鍵：旅程id/文件id），只留本機、不進匯出檔。改結構時要能讀舊資料，鍵名不要改。
- 匯入一律經過 `norm()` 清洗；顯示使用者內容一律 `esc()`。雲端硬碟連結只收 drive.google.com、docs.google.com。
- `sched()` 延誤順延規則：固定站前一路帶延誤；固定站不動、來不及就顯示衝突；固定站後有需要才順延。不可自動取消、縮短或改固定行程。
- 時間用目的地的 IANA 時區，不是手機時區。

## 完成條件
1. `python tests/smoke.py` 全過
2. PR 只新增 `journal/` 和 `.gitignore`，舊檔 diff 為零
3. 回覆使用者：PR 連結、合併後網址、iPhone 加入主畫面的步驟

## 方案 B（已完成）：Google 登入與雲端硬碟同步
- `cloud.js`：Google Identity Services 權杖登入，只用 `drive.file`。旅程存在使用者雲端硬碟「旅行手帳」資料夾，檔案帶 `appProperties.tabi=1`。
- 旅程與檔案的對應存在 localStorage `tabi-blank-v1` 的 `cloud`（旅程id → 檔案id、modifiedTime）。
- 儲存前比對 modifiedTime，不同就讓使用者選；不自動覆蓋。
- iPhone 主畫面 App（`navigator.standalone`）改用整頁跳轉登入，需要在 OAuth 用戶端的「已授權的重新導向 URI」加入 `https://fdhbh.github.io/Travel_journal/`。
- `tests/cloud.py`：用假的 Google 服務測試，不連網路。
