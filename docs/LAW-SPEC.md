# LAW-SPEC: Japan Furusato Nozei Deduction Limit (`jp-furusato`)

## 1. Metadata & Effective Window
- **App Slug**: `jp-furusato`
- **Jurisdiction**: Japan (JP)
- **Statute / Scheme**: Local Tax Act (*Chihō-zeihō*) Art. 37-2 & 314-7 — Furusato Nozei (*ふるさと納税*) Special Tax Credit Ceiling (20% of Resident Tax *Shotokuwari*, ¥2,000 Self-Burden)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); ceiling floored to nearest ¥100 or ¥1,000 for conservative guidance.
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Internal Affairs and Communications (総務省 / MIC) | ふるさと納税ポータルサイト — 税金の控除について（住民税所得割額の2割上限・自己負担2,000円） | https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/mechanism/deduction.html |
| S2 | National Tax Agency (国税庁 / NTA) | 寄附金控除と復興特別所得税（2.1%）の計算 | https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1155.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `residentTaxIncomeLevyJpy` | integer | `>= 0` | `200000` | Resident tax income-based levy (*住民税所得割額*, ~10% of taxable income for resident tax). |
| `marginalIncomeTaxRatePct` | enum | `5` \| `10` \| `20` \| `23` \| `33` \| `40` \| `45` | `10` | Marginal national income tax bracket rate (%) before 2.1% reconstruction surtax. |

### 3.2 Core Statutory Constants (MIC / NTA 2026)
1. **Self-Burden (*自己負担額*)**: **`¥2,000`** (S1).
2. **Special Deduction Cap (*特例分上限*)**: **`20%`** of `residentTaxIncomeLevyJpy` (S1).
3. **Combined Income Tax + Reconstruction Surtax Rate**: `incomeTaxEff = marginalIncomeTaxRatePct * 1.021` (S2).
4. **Full-Deduction Ceiling Formula** (S1):
   - `limitJpy = floor((residentTaxIncomeLevyJpy * 0.20) / (0.90 - incomeTaxEff / 100)) + 2000`.

### 3.3 Exact Calculation Algorithm
```text
incomeTaxEff = marginalIncomeTaxRatePct * 1.021
denom = 0.90 - (incomeTaxEff / 100)
limitJpy = (residentTaxIncomeLevyJpy > 0) ? floor((residentTaxIncomeLevyJpy * 0.20) / denom) + 2000 : 0
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Shotokuwari ¥100,000, 5% bracket -> denom 0.84895 -> ¥25,558)**: `residentTaxIncomeLevyJpy=100000, marginalIncomeTaxRatePct=5, limitJpy=25558` (S1).
2. **Case 2 (Shotokuwari ¥200,000, 10% bracket -> denom 0.7979 -> ¥52,131)**: `residentTaxIncomeLevyJpy=200000, marginalIncomeTaxRatePct=10, limitJpy=52131` (S1).
3. **Case 3 (Shotokuwari ¥400,000, 20% bracket -> denom 0.6958 -> ¥116,975)**: `residentTaxIncomeLevyJpy=400000, marginalIncomeTaxRatePct=20, limitJpy=116975` (S1).
4. **Case 4 (Shotokuwari ¥700,000, 23% bracket -> denom 0.66517 -> ¥212,472)**: `residentTaxIncomeLevyJpy=700000, marginalIncomeTaxRatePct=23, limitJpy=212472` (S2).
5. **Case 5 (Zero resident tax levy -> ¥0 limit)**: `residentTaxIncomeLevyJpy=0, marginalIncomeTaxRatePct=5, limitJpy=0` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: `tax.js:134-136` implements the exact MIC/NTA 20% resident-tax Furusato ceiling formula and ¥2,000 self-burden, but estimates underlying taxable income from `salaryYen` using 2025 Reiwa 7 deductions (`SALARY_DEDUCTION_FLOOR=650000`, `basic 950k–580k`) rather than the 2026 Reiwa 8 178万円 reform.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified MIC/NTA Furusato Nozei 20% resident-tax special-deduction formula, 2.1% reconstruction surtax, and ¥2,000 self-burden across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b4 | `implementation-bug` | Read-only audit vs `tax.js`: Furusato ceiling formula matches, but salary-to-tax estimator still uses 2025 Reiwa 7 deductions instead of 2026 Reiwa 8 reform (`OUTDATED_YEAR`). | S1, S2 |
