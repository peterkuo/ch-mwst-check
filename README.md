# CH MWST / VAT Calculator (`ch-mwst-check`)

**Live App**: https://peterkuo.github.io/ch-mwst-check/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator built specifically for **Switzerland (`CH`)**. Quickly split Net (excl. MWST) and Gross (incl. MWST) amounts across Switzerland's three statutory 2025–2026 VAT rates (**8.1%** standard, **2.6%** reduced, **3.8%** accommodation) and check annual taxable turnover against the **CHF 100,000** mandatory VAT registration threshold (Art. 10 MWSTG).

> **Disclaimer**: For local estimation reference only — not official tax, legal, or financial advice. Rates follow the Swiss Federal Tax Administration (ESTV) statutory rates effective 1 January 2024–2026 (8.1% Normalsatz, 2.6% Reduziert, 3.8% Beherbergung) and Art. 10 Abs. 2 MWSTG registration limits (CHF 100,000 standard; CHF 250,000 non-profit sports/cultural & charitable institutions).

## Features

- **Net / Gross Split**: Toggle seamlessly between **Gross → Net** (*Inkl. → Exkl.*) and **Net → Gross** (*Exkl. → Inkl.*) across **8.1%**, **2.6%**, and **3.8%** with exact Rappen (0.01 CHF) reconciliation (`Net + MWST = Gross`), quick CHF presets, and one-tap summary copy.
- **CHF 100k Registration Threshold Check**: Visual meter and headroom readout against the **CHF 100,000** annual taxable turnover limit (with an option in **?** Help for the **CHF 250,000** non-profit sports/cultural/charity limit).
- **100% Local & Offline**: Preferences and inputs are stored locally in your browser's `localStorage`. Zero external runtime CDNs, zero uploads.
- **Languages**: Supports German (`de`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`CH`), falling back to `en` for unsupported primary languages.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ch-mwst-check/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
