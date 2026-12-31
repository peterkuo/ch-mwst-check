# ch-mwst-check 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `ch-mwst-check` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為瑞士（`CH`）自由工作者、小微企業與旅客提供一秒可用的離線瑞士增值稅（MWST / VAT）雙向拆算與 CHF 100,000 強制納稅門檻試算工具。

### 🏛️ 不可動憲法原則
- **品格與極簡（TASTE.md）**：零廉價 emoji、等寬數字不抖動、首屏 1 秒可用、手機單手 ≥ 44×44px、零外部 CDN、零上傳隱私底線。
- **(A) 類硬地區規範**：`data-region="CH"`，介面與「？」說明頁清楚標示適用瑞士（Switzerland / `CH`）、2025–2026 官方常數來源與免責聲明。
- **雙導流固定位置**：`#moreApps` 只放「？」底部（指向 `https://peterkuo.github.io/webApps/`），純個人試算工具將 `#share` 放「？」頂端（R053）。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：由「國家特化 App 發想員（第二期）」批次產線派工，首版標記 `v001 · Beta`，完成本機驗收與乾淨提交後交由 GH 發布員單線建倉發布。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜稅額四捨五入對帳｜瑞士實務發票對帳要求 `Net + MWST = Gross` 至分位（0.01 CHF），因此在 `Gross → Net` 拆算時先算出四捨五入後的淨額 `net = roundCents(gross / (1 + rate/100))`，再令 `vat = roundCents(gross - net)`，確保兩欄加總永遠精確等於原含稅額、不出現 0.01 CHF 尾差。
- `2026-12-27`｜雙門檻簡化取捨｜主頁聚焦一般企業「CHF 100,000」強制納稅門檻（Art. 10 Abs. 2 Bst. a MWSTG），將較少用的非營利體育／文化與公益機構「CHF 250,000」門檻切換收進「？」彈窗設定，維持主頁 80/20 克制。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策（為何這樣做）
- `2027-01-01`｜A 軌 `calculator-kit` 單一引擎同位取代（`v003`）｜以 `docs/LAW-SPEC.md`（`R0-VERIFIED`）為唯一法規來源撰寫 `tools/calculator-kit/descriptor.json` 與 `tools/oracles/index.json`，`calc.js` 改為零公式重複薄殼，並以 `storageAdapter`（逐個 `try/catch` 封裝 `localStorage.getItem/setItem/removeItem`）達成 `v1 <-> v2` 無損遷移回退與 `history.mjs` `fixedHTML` 封存隔離；`stability-lint` 達 `0 error / 0 warn`。
- `2027-01-01`｜SVG 門檻軸對齊滑桿上限 `150k`｜一般企業 `turnoverRange` `upper` 為 `150000`（`phase6` `CH-MWST-CHECK-P1-001`），將 `#thresholdSvg` `maxAxis` 自 `140000` 對齊至 `150000`，消除桌機視覺上滑桿圓點與 `CHF 100k` 紅線錯位問題。
- `2026-12-27`｜首版語系 `[de, en]`｜依 Beta 期 `(A)` 類硬地區精簡規範先提供德文與英文（首選不支援回退 `en`），`tools/directory-names.json` 仍補齊全 18 語系；未來轉正前補全 18 語系 UI。

### 踩坑與解法
- `2027-01-01`｜`history.mjs` `fixedHTML` 與 `stability-lint` `unguarded-storage-write` 雙重約束｜`fixedHTML` 會拒絕任何非 `localStorage.getItem/setItem/removeItem(` 呼叫的裸 `localStorage` 識別字（例如直接傳入 `migrateLegacyStorage(localStorage)`），而 `stability-lint` 亦會警示未包 `try/catch` 的 `localStorage.setItem()`；解法是在 `app.js` 定義每個方法皆包 `try/catch` 的 `storageAdapter` 物件再傳給遷移函式。
- `2027-01-01`｜`checkLawReviewDue()` 回傳欄位名為 `{ due, localDate }`（非 `reviewRequired`）｜對接 `calc-kit.js` 的 `LAW_META.reviewDue` 檢查時須直接讀取 `.due`。

### 🚫 故意不做／已否決方案
- `2026-12-27`｜不做餘額稅率法（Saldosteuersatz）表格｜瑞士各行業 Saldosteuersatz 細項繁多且屬會計申報專業範疇，主頁硬塞會破壞 1 秒拆算體驗。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
