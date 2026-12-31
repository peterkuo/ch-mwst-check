# LAW-SPEC: Switzerland 2026 VAT (MWST — 8.1% / 2.6% / 3.8% & CHF 100,000 Threshold) (`ch-mwst-check`)

## 1. Metadata & Effective Window
- **App Slug**: `ch-mwst-check`
- **Jurisdiction**: Switzerland (CH — Eidgenössische Steuerverwaltung / ESTV)
- **Statute / Scheme**: MWSTG (Rates Valid 2024–2026: 8.1% Standard, 2.6% Reduced, 3.8% Lodging) & CHF 100,000 Annual Taxable Turnover Mandatory Registration Threshold
- **Active Law Window**: `2024-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: CHF; rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | Mehrwertsteuersätze ab 1. Januar 2024 (8,1 % Normalsatz, 2,6 % Reduziert, 3,8 % Beherbergung) | https://www.estv.admin.ch/estv/de/home/mehrwertsteuer/mwst-steuersaetze.html |
| S2 | Eidgenössische Steuerverwaltung (ESTV / Admin.ch) | MWST-Steuerpflicht — Umsatzgrenze CHF 100'000 (CHF 250'000 Gemeinnützige Vereine) | https://www.estv.admin.ch/estv/de/home/mehrwertsteuer/mwst-steuerpflicht.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountChf` | number | `>= 0` | `1000` | Net amount (`add_vat`) or gross VAT-inclusive amount (`extract_vat`). |
| `mode` | enum | `add_vat` \| `extract_vat` | `add_vat` | Direction of MWST calculation. |
| `mwstRatePct` | enum | `8.1` \| `2.6` \| `3.8` | `8.1` | Swiss statutory MWST rate percentage. |
| `annualTurnoverChf` | number | `>= 0` | `100000` | Annual taxable turnover tested against `CHF 100,000` registration threshold. |

### 3.2 Core Statutory Constants (2026 ESTV, S1, S2)
1. **MWST Rates**: Standard **`8.1%`**, Reduced **`2.6%`** (food, medicine, books), Lodging **`3.8%`** (hotels/accommodation).
2. **Registration Threshold**: **`CHF 100,000`** annual taxable turnover (`>= 100000` mandatory).

### 3.3 Exact Calculation Algorithm
```text
rate = mwstRatePct / 100
if mode == 'add_vat':
  netChf = round2(amountChf); vatChf = round2(netChf * rate); grossChf = round2(netChf + vatChf)
else:
  grossChf = round2(amountChf); netChf = round2(grossChf / (1 + rate)); vatChf = round2(grossChf - netChf)
mwstMandatory = (annualTurnoverChf >= 100000)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard 8.1% add MWST on CHF 1,000 net -> VAT CHF 81.00, gross CHF 1,081.00)**: `amountChf=1000, mode=add_vat, mwstRatePct=8.1, vatChf=81, grossChf=1081` (S1).
2. **Case 2 (Standard 8.1% extract MWST from CHF 1,081 gross -> net CHF 1,000.00, VAT CHF 81.00)**: `amountChf=1081, mode=extract_vat, mwstRatePct=8.1, netChf=1000, vatChf=81` (S1).
3. **Case 3 (Reduced 2.6% add MWST on CHF 1,000 net -> VAT CHF 26.00, gross CHF 1,026.00)**: `amountChf=1000, mode=add_vat, mwstRatePct=2.6, vatChf=26, grossChf=1026` (S1).
4. **Case 4 (Lodging 3.8% add MWST on CHF 500 net -> VAT CHF 19.00, gross CHF 519.00)**: `amountChf=500, mode=add_vat, mwstRatePct=3.8, vatChf=19, grossChf=519` (S1).
5. **Case 5 (Turnover CHF 100,000 -> mandatory registration true; CHF 99,999 -> exempt false)**: `turnover100kMandatory=true, turnover99999Mandatory=false` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Switzerland 2026 MWST rates (8.1% / 2.6% / 3.8%) and CHF 100,000 registration threshold across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (calc.js 8.1%/2.6%/3.8% MWST and CHF 100,000 threshold); upgraded to R0-VERIFIED. | S1, S2 |
