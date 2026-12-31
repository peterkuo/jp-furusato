# LAW-SPEC: Japan Furusato Nozei Deduction Limit (`jp-furusato`)

> **Truth-First Constitution**:
> 1. Every statutory parameter and formula is verified against primary Japanese government sources (MIC, NTA, Kyokai Kenpo, MHLW).
> 2. Independent Oracle test cases are derived by hand from primary statutory formulas.

## 1. Metadata & Effective Window
- **App Slug**: `jp-furusato`
- **Primary Model / Region**: `M05` · `JP` (`timeZone`: `Asia/Tokyo`, `currency`: `JPY / ¥`)
- **Statute / Scheme**: Local Tax Act (*Chihō-zeihō*) Art. 37-2 & 314-7 — Furusato Nozei (*ふるさと納税*) Special Tax Credit Ceiling (20% of Resident Tax *Shotokuwari*, ¥2,000 Self-Burden) + 2026 Reiwa 8 (*令和8年分*) Income Tax Reform (Salary Income Deduction ¥740,000 floor / Basic Deduction ¥1,040,000–¥620,000)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); exact MIC ceiling floored to whole yen (`exactLimitJpy`), and conservative safety-buffered guidance floored to ¥1,000 (`safeLimitJpy`).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-31`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Effective Window | Status | Official URL |
|---|---|---|---|---|---|
| S1 | Ministry of Internal Affairs and Communications (総務省 / MIC) | ふるさと納税ポータルサイト — 税金の控除について（住民税所得割額の2割上限・自己負担2,000円・ワンストップ特例5自治体上限） | `2026-01-01` – `2026-12-31` | `in-force` | https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/mechanism/deduction.html |
| S2 | National Tax Agency (国税庁 / NTA) | 寄附金控除・所得税速算表・復興特別所得税（2.1%）及び令和8年分所得税改正（基礎控除104万/67万/62万・給与所得控除最低保障74万円） | `2026-01-01` – `2026-12-31` | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1155.htm |
| S3 | National Tax Agency (国税庁 / NTA) | No.1199 基礎控除・No.1410 給与所得控除（令和8年分改正：基礎控除104万円/67万円/62万円・給与所得控除74万円〜195万円） | `2026-01-01` – `2026-12-31` | `in-force` | https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm |
| S4 | 全国健康保険協会（協会けんぽ東京支部）・厚生労働省（MHLW） | 令和8年度社会保険料率（健保4.925%＋子ども・子育て支援金0.115%＝5.04%上限月139万、厚生年金9.15%上限月65万、雇用保険0.50%） | `2026-04-01` – `2027-03-31` | `in-force` | https://www.kyoukaikenpo.or.jp/g7/cat330/sb3150/r08/r8ryougakuhyou3gatukara/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `calcMode` | enum | `salary` \| `direct` | `salary` | `salary`: estimate from 2026 Reiwa 8 gross salary & deductions; `direct`: exact MIC ceiling from Resident Tax Notice (*住民税決定通知書*). |
| `annualSalaryJpy` | money (JPY) | `0`..`100000000` | `5000000` | Annual gross employment salary in whole JPY (used in `salary` mode). |
| `filingType` | enum | `single` \| `spouse_deduction` | `single` | Whether taxpayer claims full Spouse Deduction (*配偶者控除*, phased out >¥9M total income). |
| `generalDependents` | integer | `0`..`10` | `0` | General dependents aged 16–18 or 23–69 (¥380,000 income tax / ¥330,000 resident tax each). |
| `specificDependents` | integer | `0`..`10` | `0` | Specific dependents aged 19–22 (¥630,000 income tax / ¥450,000 resident tax each). |
| `idecoAnnualJpy` | money (JPY) | `0`..`1000000` | `0` | Annual iDeCo / Small Enterprise Mutual Aid (*小規模企業共済等掛金控除*) contribution in whole JPY. |
| `directResidentLevyJpy` | money (JPY) | `0`..`50000000` | `200000` | Direct Resident Tax Income Levy (*住民税所得割額*, used in `direct` mode). |
| `directMarginalRatePct` | enum | `5` \| `10` \| `20` \| `23` \| `33` \| `40` \| `45` | `10` | Marginal national income tax rate (%) before 2.1% reconstruction surtax (used in `direct` mode). |
| `safetyBufferPct` | enum | `85` \| `90` \| `95` \| `100` | `90` | Conservative buffer applied before flooring to ¥1,000 for `safeLimitJpy` (90% recommended). |

### 3.2 Core Statutory Constants (MIC / NTA 2026 Reiwa 8)
1. **Self-Burden (*自己負担額*)**: **`¥2,000`** when `residentTaxIncomeLevyJpy > 0` (S1).
2. **Special Deduction Cap (*特例分上限*)**: **`20%`** of `residentTaxIncomeLevyJpy` (S1).
3. **Reconstruction Surtax (*復興特別所得税*)**: **`2.1%`** (`rate * 1.021`, exact scaled integer `rate * 1021 / 100000`, S2).
4. **2026 Reiwa 8 Salary Income Deduction (*給与所得控除*, S3)**:
   - `<= ¥2,200,000`: `min(annualSalaryJpy, ¥740,000)` (raised from ¥650,000 in 2025)
   - `<= ¥3,600,000`: `floor(annualSalaryJpy * 30%) + ¥80,000`
   - `<= ¥6,600,000`: `floor(annualSalaryJpy * 20%) + ¥440,000`
   - `<= ¥8,500,000`: `floor(annualSalaryJpy * 10%) + ¥1,100,000`
   - `> ¥8,500,000`: `¥1,950,000`
5. **2026 Reiwa 8 Income Tax Basic Deduction (*所得税基礎控除*, S3)**:
   - Total income `<= ¥4,890,000`: **`¥1,040,000`** (base ¥620k + Reiwa 8/9 special +¥420k)
   - `<= ¥6,550,000`: **`¥670,000`** (base ¥620k + special +¥50k)
   - `<= ¥23,500,000`: **`¥620,000`**
   - `<= ¥24,000,000`: `¥480,000`; `<= ¥24,500,000`: `¥320,000`; `<= ¥25,000,000`: `¥160,000`; `> ¥25,000,000`: `¥0`.
6. **Resident Tax Basic Deduction (*住民税基礎控除*)**: `¥430,000` (`<= ¥24M`), `¥290,000` (`<= ¥24.5M`), `¥150,000` (`<= ¥25M`), `¥0` (`> ¥25M`); Adjustment Credit (*調整控除*): `¥2,500` (`<= ¥25M total income`, `¥0` above).
7. **2026 Standard Social Insurance Estimate (S4, under-40 Tokyo baseline)**:
   - Health (4.925%) + Child Support Levy (0.115%, new 2026-04) = `5.04%` up to `¥16,680,000/yr`
   - Employees' Pension = `9.15%` up to `¥7,800,000/yr`
   - Employment Insurance (2026-04 general) = `0.50%` uncapped.
8. **Spouse Deduction (*配偶者控除*)**: `¥380k` inc / `¥330k` res (`<= ¥9M`), `¥260k` / `¥220k` (`<= ¥9.5M`), `¥130k` / `¥110k` (`<= ¥10M`), `¥0` (`> ¥10M`).
9. **One-Stop Exception (*ワンストップ特例*)**: Up to **5 municipalities** per calendar year (filing deadline Jan 10 of following year, S1).

### 3.3 Exact Calculation Algorithm (Exact BigInt Whole JPY)
```text
// Salary mode (2026 Reiwa 8):
salaryDedJpy = min(annualSalaryJpy, salDedTier(annualSalaryJpy))
salaryIncomeJpy = max(0, annualSalaryJpy - salaryDedJpy)
socialInsJpy = floor(min(annualSalaryJpy, 16680000) * 504 / 10000)
             + floor(min(annualSalaryJpy, 7800000) * 915 / 10000)
             + floor(annualSalaryJpy * 50 / 10000)
taxableIncJpy = floor1000(max(0, salaryIncomeJpy - socialInsJpy - incBasicDedJpy - spouseIncDedJpy - depIncDedJpy - idecoAnnualJpy))
taxableResJpy = floor1000(max(0, salaryIncomeJpy - socialInsJpy - resBasicDedJpy - spouseResDedJpy - depResDedJpy - idecoAnnualJpy))
adjCreditJpy = (salaryIncomeJpy <= 25000000) ? 2500 : 0
estResidentLevyJpy = (taxableResJpy > 0) ? max(0, floor(taxableResJpy * 10 / 100) - adjCreditJpy) : 0
estMarginalRatePct = ntaBracketRate(taxableIncJpy)  // 0, 5, 10, 20, 23, 33, 40, 45

// Active mode selection:
residentTaxIncomeLevyJpy = (calcMode == "direct") ? directResidentLevyJpy : estResidentLevyJpy
marginalIncomeTaxRatePct = (calcMode == "direct") ? directMarginalRatePct : estMarginalRatePct

// MIC/NTA Exact Ceiling Formula:
denomScaled = 90000 - marginalIncomeTaxRatePct * 1021
specialBaseJpy = floor((residentTaxIncomeLevyJpy * 20000) / denomScaled)
exactLimitJpy = (residentTaxIncomeLevyJpy > 0) ? (specialBaseJpy + 2000) : 0
selfBurdenJpy = (exactLimitJpy > 0) ? 2000 : 0
taxCreditTotalJpy = max(0, exactLimitJpy - selfBurdenJpy)
incomeTaxRefundJpy = floor((taxCreditTotalJpy * marginalIncomeTaxRatePct * 1021) / 100000)
residentBasicCreditJpy = floor((taxCreditTotalJpy * 10) / 100)
residentSpecialCreditJpy = max(0, taxCreditTotalJpy - incomeTaxRefundJpy - residentBasicCreditJpy)
safeLimitJpy = (exactLimitJpy > 2000) ? floor(floor(exactLimitJpy * safetyBufferPct / 100) / 1000) * 1000 : 0
```

## 4. Independent Ground-Truth Spot Checks (9 Cases)
1. **Case 1 (Direct — Shotokuwari ¥100,000, 5% bracket -> denom 0.84895 -> ¥25,558)**: `calcMode=direct, directResidentLevyJpy=100000, directMarginalRatePct=5, exactLimitJpy=25558` (S1).
2. **Case 2 (Direct — Shotokuwari ¥200,000, 10% bracket -> denom 0.7979 -> ¥52,131)**: `calcMode=direct, directResidentLevyJpy=200000, directMarginalRatePct=10, exactLimitJpy=52131` (S1).
3. **Case 3 (Direct — Shotokuwari ¥400,000, 20% bracket -> denom 0.6958 -> ¥116,975)**: `calcMode=direct, directResidentLevyJpy=400000, directMarginalRatePct=20, exactLimitJpy=116975` (S1).
4. **Case 4 (Direct — Shotokuwari ¥700,000, 23% bracket -> denom 0.66517 -> ¥212,472)**: `calcMode=direct, directResidentLevyJpy=700000, directMarginalRatePct=23, exactLimitJpy=212472` (S2).
5. **Case 5 (Direct — Zero resident tax levy -> ¥0 limit)**: `calcMode=direct, directResidentLevyJpy=0, directMarginalRatePct=5, exactLimitJpy=0, safeLimitJpy=0` (S1).
6. **Case 6 (Salary — 2026 Reiwa 8 Default ¥5,000,000 single -> basic ded ¥1,040,000, 5% bracket, levy ¥237,000)**: `calcMode=salary, annualSalaryJpy=5000000, exactLimitJpy=57833, safeLimitJpy=52000` (S1, S2, S3, S4).
7. **Case 7 (Salary — 2026 Reiwa 8 ¥7,000,000 single -> basic ded ¥670,000, 20% bracket, levy ¥371,600)**: `calcMode=salary, annualSalaryJpy=7000000, exactLimitJpy=108812, safeLimitJpy=97000` (S1, S2, S3, S4).
8. **Case 8 (Salary — 2026 Reiwa 8 ¥10,000,000 single -> salary ded cap ¥1,950,000, basic ded ¥620,000, pension capped, 20% bracket, levy ¥632,700)**: `calcMode=salary, annualSalaryJpy=10000000, exactLimitJpy=183862, safeLimitJpy=165000` (S1, S2, S3, S4).
9. **Case 9 (Salary — 2026 Reiwa 8 178万円 Income Tax Wall ¥1,780,000 single -> income tax 0%, resident levy ¥32,300)**: `calcMode=salary, annualSalaryJpy=1780000, marginalIncomeTaxRatePct=0, exactLimitJpy=9177, safeLimitJpy=8000` (S1, S3, S4).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified MIC/NTA Furusato Nozei 20% resident-tax special-deduction formula, 2.1% reconstruction surtax, and ¥2,000 self-burden across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b4 | `implementation-bug` | Read-only audit vs `tax.js`: Furusato ceiling formula matches, but salary-to-tax estimator still uses 2025 Reiwa 7 deductions instead of 2026 Reiwa 8 reform (`OUTDATED_YEAR`). | S1, S2 |
| 2026-12-31 | t1-upgrade-builder | `verified-enacted-in-force` | Upgraded to 2026 Reiwa 8 enacted deductions (salary deduction floor ¥740k up to ¥2.2M, basic deduction ¥1,040k/¥670k/¥620k + phase-out, 2026-04 social insurance 5.04%/9.15%/0.50%), added Direct Shotokuwari mode + 2026 Salary mode in `calculator-kit v1.2`, verified 9 spot checks + 34 independent Oracles, promoted to `R0-VERIFIED`. | S1, S2, S3, S4 |
