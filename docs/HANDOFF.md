# jp-furusato 專案交接

## 目標與使用情境
- 產品名稱：`ふるさと納税上限＆5団体表` / `Furusato Tax Cap & 5-City (JP)`（slug: `jp-furusato`）
- 地區分類：**（A）類硬法規／硬格式地區限定 App**，地區代碼 `JP`（`data-region="JP"`）。
- 核心使用情境：日本納稅人快速試算安全的ふるさと納税控除上限（含安全邊際、扶養、iDeCo、住宅ローン控除），追蹤年度寄付明細與 5 自治體ワンストップ特例額度，並倒數 1 月 10 日必着申請期限。

## 使用者已確認的偏好、專案例外及原因
- **語系豁免（(A) 類）**：依 `webapp-kit/languages.md`，產品內文 UI 僅實作目標國母語 `ja` 與英文 `en`（其餘語系自動回退 `en`）；`tools/directory-names.json` 仍補齊 18 語系簡短名稱並附註適用地區。
- **Beta 標記**：首版以 `v001 · Beta` 發布，頁首以不可點擊純文字顯示 `v001 · Beta by TaiOne`。
- **80/20 與分享二分（R053）**：屬個人財務試算／追蹤工具，分享按鈕收進「？」頂端且絕不夾帶個人薪資或寄付資料；主頁單一高強調主按鈕為「+ 寄付を追加 / + Add Donation」，危險清空／刪除操作具備 4–4.5 秒可點擊 Undo Toast（Top Layer `popover="manual"`）。
- **免責聲明**：於計算區與「？」說明頁清楚標示僅供本機參考，非正式稅務／法律意見，並載明所依據之 2025/2026（令和7/8年）税制概算假設。

## 檔案分工、資料保存、版本與快取機制
- `tax.js`：純計算引擎（給与所得控除、社會保險料概算、住民税所得割、住宅ローン控除調整、5 自治體去重統計、1/10 倒數）。
- `app.js`、`locales.js`、`index.html`、`style.css`、`site.js`、`sw.js`、`manifest.webmanifest`、`version.js`。
- 本機保存：`localStorage` 鍵 `jp-furusato.data.v1`（含 `schemaVersion: 1`，所有讀寫包在 `try/catch`）與 `jp-furusato.language`。
- 版號與快取：`version.js` 維持 `const RELEASE = 'v001';`，`sw.js` 分離 `browser` 與 `manual` 快取並已列入 `./tax.js`。

## 單檔離線版產生與驗收、授權和素材來源
- `offline.html` 由 `node tools/prepare-preview.mjs` 產生，內嵌 `style.css`、`version.js`、`locales.js`、`tax.js`、`app.js`、`LICENSE`（MIT © 2026 TaiOne），無外部 CDN、無 GoatCounter、僅白名單保留 `#feedback` 連結。
- 圖示 `icons/app-{180,192,512}.png` 由專案自製 `tools/icons.mjs` 生成。

## 本次更新的通用偏好與範本同步狀態
- 已對齊最新 `webapp-kit` 規範（`TASTE.md`、R053、R098 `popover="manual"` Toast、R099 Undo、R100 頂列減肥與語系收折於 `？`、回饋入口、`data-region="JP"`）。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- Local 清單：透過 `catalog.mjs --add jp-furusato` 登記並刷新。
- GitHub 公開目錄：透過 `publish-app.mjs jp-furusato --publish --queue` 投遞至 `directory_queue`（附註 `data-region="JP"`、(A) 類硬地區限定、`Beta` 標記），由 `webApps` 專屬窗口批次消化收錄。

## 本機預覽、測試、建置及發布指令
- `node tools/prepare-preview.mjs`
- `node --test tools/verify.mjs`
- `node tools/preview.mjs`
- 於 `webapp-kit`：`node tools/stability-lint.mjs jp-furusato`、`node tools/stability-smoke.mjs jp-furusato`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/jp-furusato`（public、`main` 分支根目錄 Pages）
- 正式網址：`https://peterkuo.github.io/jp-furusato/`

## 如何查核線上版本與本機待發布內容
- `git rev-parse HEAD` 與 `git ls-remote origin refs/heads/main` 比對，並確認 `https://peterkuo.github.io/jp-furusato/version.js` 與首頁版號一致。

## 已測項目與結果、實機待測項目
- `v002`（Wave 2 修繕）：補上全域 `[hidden] { display: none !important; }`（修復 `#mortgageYearRow` 與 `#donationList` 隱藏失效破版）、`#toast` 補預設 `display: none` 與 `:popover-open` 顯示防護（R154）、`?` 說明彈窗頁腳補 `#moreApps` 回主頁連結（R110，同步更新 `locales.js`、`tools/verify.mjs`、`tools/history.mjs` 白名單）、`copyTextFallback` 補 `execCommand('copy')` 與失敗提示（R151）、`body` `grid-template-columns: minmax(0, 1fr)` 與手機 `@media (max-width: 480px)` 重設 `.input-col` `flex-basis: auto`。
- `node tools/prepare-preview.mjs`：產生 `v002` 與 `offline.html`。
- `node --test tools/verify.mjs`：20/20 PASS。
- `node tools/stability-lint.mjs jp-furusato`：0 error(s), 0 warn(s) PASS。
- `node tools/stability-smoke.mjs jp-furusato`：8/8 gates PASS。
- 實機待測：iPhone Safari / 主畫面安裝、Android Chrome 安裝與實機體感；Beta 轉正式版前須完成 5 角色黑盒假人驗貨（Persona QA）。

## 已知限制與下一步
- 社會保險料以標準薪資級距約 14.7% 漸進概算，未納入醫療費控除、ふるさと納税以外的寄付金或特殊所得變動；已於介面與說明頁明確提醒。
- 本機 `gh` OAuth 憑證權限僅含 `repo`/`read:org`/`gist`（無 `workflow` scope），故首版未推送 `.github/workflows/verify.yml`；後續如需開啟 GitHub Actions 自動化 CI，可執行 `gh auth refresh -s workflow` 後補回。
- 下一步：依實機與使用者回饋打磨後，執行 Persona QA 畢業考並移除 `Beta` 標記。
