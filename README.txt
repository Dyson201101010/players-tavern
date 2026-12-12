遊戲吧 Players’ Tavern 網站檔案
網址：https://dyson201101010.github.io/players-tavern/

【上傳方式】
1. 解壓縮 zip。
2. 在 GitHub 儲存庫按 Add file → Upload files，把「所有檔案和資料夾」一起拖進去（包含 .github、assets、i18n、scripts 資料夾），按 Commit changes。
   - 這次網站拆成多個檔案，index.html 不再是單一檔案，所以一定要整包上傳。
   - Windows 檔案總管預設看不到 .github（開頭是點的資料夾）。請先開「檢視 → 顯示 → 隱藏的項目」再拖曳；
     若仍無法上傳，改用 Add file → Create new file，檔名輸入 .github/workflows/xxx.yml（輸入斜線會自動建立資料夾），再貼上內容。
3. 等 1～3 分鐘，用 Ctrl+F5 強制重新整理網站。

【之後怎麼更新公告？】
- 開啟 https://dyson201101010.github.io/players-tavern/admin.html （公告編輯器，不會出現在搜尋引擎）。
- 新增公告、按「複製 news.json」，到儲存庫開啟 news.json 的編輯頁，整個取代內容後 Commit。
- RSS 訂閱檔（feed.xml、feed-en.xml）會由 GitHub Actions 自動更新。
- 規則改版時，在編輯器的「規則更新紀錄」分頁新增一版。

【檔案說明】
index.html                    網站本體（已預先產生繁體中文內容，利於搜尋引擎）
assets/style.css, app.js      樣式與程式（拆開後可被瀏覽器快取，載入更快）
i18n/*.json                   七種內建語言的文字，只會載入目前使用的語言
news.json                     公告內容（編輯它就能更新公告）
rules-updates.json            規則更新紀錄
feed.xml, feed-en.xml         公告 RSS 訂閱檔（自動產生）
admin.html                    公告編輯器
404.html                      自訂 404 頁面
sw.js, manifest.webmanifest   離線快取與「安裝成 App」
icon-*.png, favicon.ico, og-image.png   圖示與分享預覽圖
robots.txt, sitemap.xml       搜尋引擎用

【GitHub Actions（在 Actions 分頁可手動執行）】
.github/workflows/link-check.yml    每天檢查 Discord／YouTube／Facebook／網站連結
.github/workflows/i18n-check.yml    更新語言檔或公告時，自動檢查七種語言是否完整
.github/workflows/build-feed.yml    news.json 變更時，自動重建 RSS
.github/workflows/lighthouse.yml    每週與每次更新後，檢測效能與無障礙分數
首次使用請確認：Settings → Actions → General 允許執行；Settings → General 勾選 Issues。
build-feed 會自動 commit，需要 Settings → Actions → General → Workflow permissions 設為 Read and write permissions。

【如果更換邀請連結、YouTube 或 Facebook 網址】
請同步修改 scripts/check-links.mjs 最上方的設定，並告訴我更新網站內的連結與 QR Code。

版本代碼：ab1c2c4c
