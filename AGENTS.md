# jp-furusato 專案規則

此為獨立的 GitHub Pages Web App（`jp-furusato`）。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區分類與語系例外

- **分類**：**(A) 類硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`JP`（`index.html` 標記 `data-region="JP"`，公開清單 `webApps` 標記 `data-region="JP"`）
- **分類依據**：綁定日本《地方稅法》《所得稅法》ふるさと納税（故鄉稅）控除上限公式（給与所得控除、住民税所得割 20% 特例分上限、住宅ローン控除、iDeCo、令和7/8年税制改正基礎控除），以及ワンストップ特例制度（年間 5 自治體上限、1 月 10 日必着期限）。
- **介面語系豁免條款**：依 `../webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI **僅提供目標國母語（`ja`）與英文（`en`）**，其餘瀏覽器語系安全回退至 `en`（`ja-*` 進入 `ja`）。公開清單用的 `tools/directory-names.json` 仍完整填齊 18 語系簡短名稱並附註適用地區。
- **Beta 標記**：首版以 `v001 · Beta` 發表（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。轉正前須補齊實機驗收與 5 角色黑盒假人驗貨（Persona QA）。

## 檔案與開發指令

- 計算與規則核心：`tax.js`（純函式無 DOM 依賴）
- 介面與狀態保存：`index.html`、`style.css`、`app.js`、`locales.js`、`site.js`、`sw.js`、`version.js`
- 每次修改後先執行：
  1. `node tools/prepare-preview.mjs`
  2. `node --test tools/verify.mjs`
  3. 於 `../webapp-kit` 執行 `node tools/stability-lint.mjs jp-furusato` 與 `node tools/stability-smoke.mjs jp-furusato`
- 規範與知識紀錄：遵守 `../webapp-kit/docs/KNOWLEDGE.md` 與 `收尾` SOP；動手前先取得專案鎖。
