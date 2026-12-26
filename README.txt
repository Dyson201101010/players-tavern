遊戲吧 Players’ Tavern 網站檔案
網址：https://dyson201101010.github.io/players-tavern/

【上傳方式】
1. 解壓縮 zip。
2. 在 GitHub 儲存庫按 Add file → Upload files，把「所有檔案和資料夾」一起拖進去（包含 .github、assets、i18n、scripts 資料夾），按 Commit changes。
   - 這次網站拆成多個檔案，index.html 不再是單一檔案，所以一定要整包上傳。
   - Windows 檔案總管預設看不到 .github（開頭是點的資料夾）。請先開「檢視 → 顯示 → 隱藏的項目」再拖曳；
     若仍無法上傳，改用 Add file → Create new file，檔名輸入 .github/workflows/xxx.yml（輸入斜線會自動建立資料夾），再貼上內容。
3. 等 1～3 分鐘，用 Ctrl+F5 強制重新整理網站。

【重要：之後更新網站時，不要覆蓋你自己的資料】
- 這些檔案會被你或 GitHub Actions 改動，更新網站時請「不要上傳」它們，否則會把你新增的公告蓋回舊版：
  news.json、rules-updates.json、feed.xml、feed-en.xml
- 另外 index.html 與 sitemap.xml 的公告區塊也會由 Actions 自動更新；若整包重傳，請先確認 news.json 沒被覆蓋。
- 要改公告，只用公告編輯器產生 news.json 再貼到 GitHub（上面的流程），貼完前請確認最後一個字元是 ]。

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
.github/workflows/build-feed.yml    news.json 變更時，自動重建 RSS、首頁預先產生的公告、sitemap 與公告結構化資料
.github/workflows/lighthouse.yml    每週與每次更新後，檢測效能與無障礙分數
首次使用請確認：Settings → Actions → General 允許執行；Settings → General 勾選 Issues。
build-feed 會自動 commit，需要 Settings → Actions → General → Workflow permissions 設為 Read and write permissions。

【如果更換邀請連結、YouTube 或 Facebook 網址】
請同步修改 scripts/check-links.mjs 最上方的設定，並告訴我更新網站內的連結與 QR Code。

【本次新增功能】
- 公告封存與篩選：預設顯示最新 5 則，其餘可展開；超過 5 則時出現搜尋框與年份篩選。每則公告與每條規則本來就有專屬連結（🔗），現在連到較舊的公告會自動展開並閃一下標示。
- 離線／重新連線提示、網站有新版本提示（原本就有）。
- 無障礙：新增「連結一律加底線」「放大按鈕與點擊範圍」，並納入設定備份與還原（舊備份仍可匯入）。
- 工具箱新增「倒數計時器」與「隨機排序」。
- 搜尋引擎：首頁公告由 Actions 預先寫入 HTML、加入 WebSite 與公告的結構化資料、sitemap 加入 lastmod 與圖片、明確選語言時分頁標題會跟著語言。
- 開場動畫：每次開啟網站會先顯示品牌動畫頁，同時把網站內容、語言檔、公告與 Discord 人數都載入完成，再淡出進入網站，進去後不必再等。右下角有「略過」按鈕（也可按 Esc）；同一個分頁重新整理時會縮短；偏好減少動態效果的使用者只會看到簡短靜態版；最久 9 秒一定放行，避免卡住。網址加上 ?splash=0 可略過動畫；自動化測試工具（如 Lighthouse）會自動略過。若想完全移除，刪除 index.html 裡 <!--splash--> 開頭的 script，以及 <div id="splash"> 到後面緊接的 <script> 即可。
- 版面：修正 320px 以下小手機標題列溢出、橫向手機首頁被標題列遮住、公告連結按鈕太小；平板預設字級放大；超寬螢幕（1920／2560）自動放大字級與版面寬度；觸控平板的導覽列加大點擊範圍。
- 速度：繁中語言檔與主程式並行載入、公告改為背景載入不阻擋互動、Service Worker 與 Discord 人數延後到頁面載入完成後、關閉分頁時不再輪詢、圖示與分享圖壓縮。

版本代碼：f4a9c01d

【3D 與捲動動畫】assets/fx.js 由 scripts/fx.src.js 打包（gsap 3.13.0、lenis 1.3.4、three 0.170.0，esbuild --bundle --minify）。要完全關閉：刪除 index.html 中載入 fx.js 的那一行，網站會顯示靜態圖示。
