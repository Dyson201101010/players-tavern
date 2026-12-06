遊戲吧 Players’ Tavern 網站檔案
網址：https://dyson201101010.github.io/players-tavern/

上傳方式
1. 解壓縮 zip。
2. 在 GitHub 儲存庫按 Add file → Upload files，把「所有檔案和資料夾」一起拖進去（包含 .github 與 scripts 資料夾），按 Commit changes。
   - Windows 檔案總管預設可能看不到 .github（以點開頭的資料夾）。若拖不進去，請改用下面的「手動建立」方式。
3. 等 1～3 分鐘，用 Ctrl+F5 強制重新整理網站。

連結健康檢查（GitHub Actions）
- 檔案：.github/workflows/link-check.yml 與 scripts/check-links.mjs
- 每天 09:00（台灣時間）自動檢查 Discord 邀請連結、YouTube、Facebook、網站本身與分享預覽圖。
- 有必要連結失效時，會自動在儲存庫開一個 Issue（GitHub 也會寄信通知你）；恢復後自動關閉。
- 手動執行：儲存庫 → Actions → Link health check → Run workflow。
- 若 .github 資料夾無法上傳，可在 GitHub 按 Add file → Create new file，檔名輸入
  .github/workflows/link-check.yml （輸入斜線會自動建立資料夾），貼上檔案內容；
  再建立 scripts/check-links.mjs 貼上內容。
- 第一次使用請確認：儲存庫 Settings → Actions → General 允許執行 Actions；Settings → General 勾選 Issues。
- 如果之後更換 Discord 邀請連結、YouTube 或 Facebook 網址，請同步修改 scripts/check-links.mjs 最上方的設定。

（選用）訪客統計：在 index.html 搜尋 const ANALYTICS，填入 provider（cloudflare 或 goatcounter）與 token。留空代表不啟用。

檔案說明
index.html            網站本體（已預先產生繁體中文的靜態內容，利於搜尋引擎）
404.html              自訂 404 頁面
manifest.webmanifest  PWA 設定（安裝成 App）
sw.js                 離線快取（版本 pt-v2）
icon-192.png / icon-512.png / apple-touch-icon.png / favicon.ico   圖示
og-image.png          分享預覽圖（1200×630）
robots.txt / sitemap.xml   搜尋引擎用
.github/workflows/link-check.yml, scripts/check-links.mjs   連結健康檢查
