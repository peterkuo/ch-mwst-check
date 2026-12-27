# ch-mwst-check 專案交接

## 目標與使用情境
- **產品名稱**：CH MWST / VAT Calculator（中文：瑞士 MWST 增值稅拆算）
- **Slug / 預計儲存庫**：`ch-mwst-check` / `peterkuo/ch-mwst-check`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼：**`CH`**（Switzerland），公開清單 `webApps` 標記 `data-region="CH"`。
- **目前版本**：`v002 · Beta`（`version.js` 為 `v002`，頁首低調純文字顯示 `v002 · Beta by TaiOne`；已封存 `history/v001.html`）。
- **核心功能**：瑞士 MWST 淨額／含稅額雙向拆算（8.1% Normalsatz / 2.6% Reduziert / 3.8% Beherbergung）與 CHF 100,000（及「？」內可切 CHF 250,000 非營利／體育文化團體）年度強制納稅門檻試算。

## 使用者已確認的偏好、專案例外及原因
- **語系 policy**：依 `(A)` 類硬地區 Beta 規範，產品內文 UI 支援 `de` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並附瑞士地區標註。
- **雙導流按鈕**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 並只放「？」彈窗底部；依 R053 純個人試算工具將 `#share` 放「？」彈窗頂端，主頁保持極簡。
- **無強制引導與零上傳**：100% 本機試算，狀態保存於 `localStorage`（鍵 `ch-mwst-check.state.v1` 與 `ch-mwst-check.language`），離線單檔與瀏覽器皆完整可用。

## 檔案分工、資料保存、版本與快取機制
- `calc.js`：純函數瑞士 MWST 拆算與門檻檢核引擎。
- `locales.js`：`de` / `en` 介面字典與語系回退邏輯。
- `app.js`：UI 渲染、SVG 門檻量表、`localStorage` 容錯讀寫、剪貼簿複製、Reset + Undo Toast、分享與「？」快捷鍵。
- `site.js`、`sw.js`、`download.js`、`versions.js`、`version.js`：依 `webapp-kit` 標準雙軌快取（`browser` / `manual`）、手動更新、離線下載與 GoatCounter 公開瀏覽計數（`/ch-mwst-check/`）。

## 單檔離線版產生與驗收、授權和素材來源
- 執行 `node tools/icons.mjs` 產生 PNG 圖示，`node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留精確白名單外部連結 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`），並內嵌完整 MIT License。
- 素材授權紀錄見 `docs/RIGHTS.md`。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-mwst-check --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-mwst-check
```

## GitHub 儲存庫、Pages 與發布解耦狀態
- **目前狀態**：已完成功能實作、全數本機自動化驗收、乾淨本機 Git 提交（`main` 分支）與 Local `catalog.mjs` 登記；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（嚴格遵守單線發布解耦，本對話未執行 `gh repo create` 或 `git push`）。
- **預計儲存庫**：`https://github.com/peterkuo/ch-mwst-check`（Public，`main` `/` 根目錄）
- **預計正式網址**：`https://peterkuo.github.io/ch-mwst-check/`
- **公開清單投遞建議**：`data-region="CH"`、`Beta` 標籤、18 語系名稱取自 `tools/directory-names.json`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`, `192.png`, `512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 8.1%/2.6%/3.8% 拆算與 CHF 100k/250k 門檻單元測試、`(A)` 類 `de`+`en` 語系回退測試、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ch-mwst-check --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ch-mwst-check`：PASS（5/5 gates，已於 `concurrency-gate.mjs` 槽位保護下實測完成並釋放）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`de`/`en`、`file://offline.html`、拆算雙向與稅率切換、CHF 100k/250k 門檻跨界、Reset+Undo、`?` 彈窗 `#share` 與 `#moreApps`）：PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 已知限制與下一步
- 本工具採 ESTV 2025–2026 年度標準稅率（8.1% / 2.6% / 3.8%）與 Art. 10 MWSTG 門檻（CHF 100k / 250k），未涵蓋 Saldo- / Pauschalsteuersätze（淨稅率法）或跨國個別免稅申報細節，結果區與「？」說明頁均已明示免責聲明。
- 下一步：由「GH 發布員」依序排隊建倉、推送 `main`、啟用 Pages、線上煙霧驗收並投遞 `directory-queue`；日後轉正（移除 `Beta`）前補齊全 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T22:24:47.446Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ch-mwst-check（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ch-mwst-check/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ch-mwst-check --sync --queue` 投遞至 `webApps` 待合批收錄。

## Wave 3 底線修繕紀錄（v002）
- 補齊全域 `[hidden] { display: none !important; }`（R105）與 `#toast:not(:popover-open):not(.show) { display: none }`（R154）。
- 將 `app.js` 兩處 `.replace('{rate}', ...)` 改為 `.replaceAll('{rate}', ...)`（R128/R149）。
- 封存 `v001`（`1f4614f`）至 `history/v001.html`，重建 `offline.html`；`verify.mjs` 19/19 PASS、`stability-lint` 0 error、`stability-smoke` 8/8 gates PASS。
