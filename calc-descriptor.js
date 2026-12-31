'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "jp-furusato",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "JP",
    "jurisdiction": "Japan",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "総務省 (MIC)・国税庁 (NTA 令和8年分所得税改正)・協会けんぽ東京支部 (2026)",
    "officialUrl": "https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/mechanism/deduction.html",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Tokyo",
    "sources": [
      "総務省（MIC）ふるさと納税ポータルサイト — 住民税所得割額の2割上限・自己負担2,000円・ワンストップ特例5自治体上限。",
      "国税庁（NTA）— 令和8年分（2026年）所得税改正（給与所得控除最低保障74万円・基礎控除104万円/67万円/62万円・復興特別所得税2.1%）。",
      "協会けんぽ東京支部・厚生労働省 — 令和8年度社会保険料率（健保＋子ども支援金5.04%・厚生年金9.15%・雇用保険0.50%）。"
    ],
    "exclusions": [
      "Salary-estimate mode excludes housing loan tax credits (住宅ローン控除), medical expense deductions, age 40–64 nursing care insurance (介護保険), and non-Tokyo prefecture health rates. Use Direct Shotokuwari mode with your Resident Tax Notice for exact personal limits."
    ],
    "assumptions": [
      "Furusato Nozei ceiling uses exact MIC/NTA formula floor((residentTaxIncomeLevy * 20%) / (90% - marginalRate * 1.021)) + ¥2,000.",
      "Salary-estimate mode applies enacted 2026 Reiwa 8 NTA deductions (¥740,000 salary deduction floor up to ¥2.2M; ¥1,040,000 / ¥670,000 / ¥620,000 income tax basic deduction).",
      "Safe recommended limit applies the selected safety margin (default 90%) and floors to ¥1,000."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "jp-mic-nta-furusato-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "jp2026"
    }
  ],
  "format": {
    "currency": "JPY",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "FLOOR"
  },
  "inputs": [
    {
      "id": "calcMode",
      "type": "enum",
      "options": [
        "salary",
        "direct"
      ],
      "default": "salary",
      "privacy": "public",
      "required": true
    },
    {
      "id": "annualSalaryJpy",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "5000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "filingType",
      "type": "enum",
      "options": [
        "single",
        "spouse_deduction"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "generalDependents",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "specificDependents",
      "type": "integer",
      "min": "0",
      "max": "10",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "idecoAnnualJpy",
      "type": "money",
      "min": "0",
      "max": "1000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "directResidentLevyJpy",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "200000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "directMarginalRatePct",
      "type": "enum",
      "options": [
        "5",
        "10",
        "20",
        "23",
        "33",
        "40",
        "45"
      ],
      "default": "10",
      "privacy": "private",
      "required": true
    },
    {
      "id": "safetyBufferPct",
      "type": "enum",
      "options": [
        "85",
        "90",
        "95",
        "100"
      ],
      "default": "90",
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "jp2026": {
      "zero": "0",
      "ten": "10",
      "hundred": "100",
      "thousand": "1000",
      "tenThousand": "10000",
      "twentyThousand": "20000",
      "ninetyThousand": "90000",
      "hundredThousand": "100000",
      "selfBurdenJpy": "2000",
      "surtaxScale": "1021",
      "adjCreditJpy": "2500",
      "adjCreditIncomeCap": "25000000",
      "healthCapAnnual": "16680000",
      "pensionCapAnnual": "7800000",
      "healthChildRateNum": "504",
      "pensionRateNum": "915",
      "empInsRateNum": "50",
      "genDepIncUnit": "380000",
      "specDepIncUnit": "630000",
      "genDepResUnit": "330000",
      "specDepResUnit": "450000",
      "directRateTable": {
        "5": "5",
        "10": "10",
        "20": "20",
        "23": "23",
        "33": "33",
        "40": "40",
        "45": "45"
      },
      "safetyPctTable": {
        "85": "85",
        "90": "90",
        "95": "95",
        "100": "100"
      },
      "salDedTiers": [
        {
          "upTo": "2200000",
          "rateNum": "0",
          "fixedMinor": "740000"
        },
        {
          "upTo": "3600000",
          "rateNum": "30",
          "fixedMinor": "80000"
        },
        {
          "upTo": "6600000",
          "rateNum": "20",
          "fixedMinor": "440000"
        },
        {
          "upTo": "8500000",
          "rateNum": "10",
          "fixedMinor": "1100000"
        },
        {
          "upTo": null,
          "rateNum": "0",
          "fixedMinor": "1950000"
        }
      ],
      "incBasicDedRanges": [
        {
          "min": "0",
          "max": "4890000",
          "value": "1040000"
        },
        {
          "min": "4890001",
          "max": "6550000",
          "value": "670000"
        },
        {
          "min": "6550001",
          "max": "23500000",
          "value": "620000"
        },
        {
          "min": "23500001",
          "max": "24000000",
          "value": "480000"
        },
        {
          "min": "24000001",
          "max": "24500000",
          "value": "320000"
        },
        {
          "min": "24500001",
          "max": "25000000",
          "value": "160000"
        },
        {
          "min": "25000001",
          "max": null,
          "value": "0"
        }
      ],
      "resBasicDedRanges": [
        {
          "min": "0",
          "max": "24000000",
          "value": "430000"
        },
        {
          "min": "24000001",
          "max": "24500000",
          "value": "290000"
        },
        {
          "min": "24500001",
          "max": "25000000",
          "value": "150000"
        },
        {
          "min": "25000001",
          "max": null,
          "value": "0"
        }
      ],
      "spouseIncRanges": [
        {
          "min": "0",
          "max": "9000000",
          "value": "380000"
        },
        {
          "min": "9000001",
          "max": "9500000",
          "value": "260000"
        },
        {
          "min": "9500001",
          "max": "10000000",
          "value": "130000"
        },
        {
          "min": "10000001",
          "max": null,
          "value": "0"
        }
      ],
      "spouseResRanges": [
        {
          "min": "0",
          "max": "9000000",
          "value": "330000"
        },
        {
          "min": "9000001",
          "max": "9500000",
          "value": "220000"
        },
        {
          "min": "9500001",
          "max": "10000000",
          "value": "110000"
        },
        {
          "min": "10000001",
          "max": null,
          "value": "0"
        }
      ],
      "marginalRateRanges": [
        {
          "min": "0",
          "max": "0",
          "value": "0"
        },
        {
          "min": "1",
          "max": "1949000",
          "value": "5"
        },
        {
          "min": "1950000",
          "max": "3299000",
          "value": "10"
        },
        {
          "min": "3300000",
          "max": "6949000",
          "value": "20"
        },
        {
          "min": "6950000",
          "max": "8999000",
          "value": "23"
        },
        {
          "min": "9000000",
          "max": "17999000",
          "value": "33"
        },
        {
          "min": "18000000",
          "max": "39999000",
          "value": "40"
        },
        {
          "min": "40000000",
          "max": null,
          "value": "45"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "isDirectMode",
      "op": "logic.eq",
      "args": [
        "$in.calcMode",
        {
          "literal": "direct"
        }
      ]
    },
    {
      "id": "hasSpouse",
      "op": "logic.eq",
      "args": [
        "$in.filingType",
        {
          "literal": "spouse_deduction"
        }
      ]
    },
    {
      "id": "salDedRaw",
      "op": "tier.whole",
      "rateDenominator": "100",
      "rounding": "FLOOR",
      "args": [
        "$in.annualSalaryJpy",
        "$p.salDedTiers"
      ]
    },
    {
      "id": "salaryDedJpy",
      "op": "math.min",
      "args": [
        "$in.annualSalaryJpy",
        "$n.salDedRaw"
      ]
    },
    {
      "id": "salaryIncomeRaw",
      "op": "math.sub",
      "args": [
        "$in.annualSalaryJpy",
        "$n.salaryDedJpy"
      ]
    },
    {
      "id": "salaryIncomeJpy",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.salaryIncomeRaw"
      ]
    },
    {
      "id": "healthBase",
      "op": "math.min",
      "args": [
        "$in.annualSalaryJpy",
        "$p.healthCapAnnual"
      ]
    },
    {
      "id": "pensionBase",
      "op": "math.min",
      "args": [
        "$in.annualSalaryJpy",
        "$p.pensionCapAnnual"
      ]
    },
    {
      "id": "healthChildJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.healthBase",
        "$p.healthChildRateNum",
        "$p.tenThousand"
      ]
    },
    {
      "id": "pensionJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.pensionBase",
        "$p.pensionRateNum",
        "$p.tenThousand"
      ]
    },
    {
      "id": "empInsJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$in.annualSalaryJpy",
        "$p.empInsRateNum",
        "$p.tenThousand"
      ]
    },
    {
      "id": "socialInsJpy",
      "op": "agg.sum",
      "args": [
        "$n.healthChildJpy",
        "$n.pensionJpy",
        "$n.empInsJpy"
      ]
    },
    {
      "id": "incBasicDedRaw",
      "op": "lookup.range",
      "args": [
        "$p.incBasicDedRanges",
        "$n.salaryIncomeJpy"
      ]
    },
    {
      "id": "incBasicDedJpy",
      "op": "math.add",
      "args": [
        "$n.incBasicDedRaw",
        "$p.zero"
      ]
    },
    {
      "id": "resBasicDedJpy",
      "op": "lookup.range",
      "args": [
        "$p.resBasicDedRanges",
        "$n.salaryIncomeJpy"
      ]
    },
    {
      "id": "spouseIncRaw",
      "op": "lookup.range",
      "args": [
        "$p.spouseIncRanges",
        "$n.salaryIncomeJpy"
      ]
    },
    {
      "id": "spouseIncDedJpy",
      "op": "logic.if",
      "args": [
        "$n.hasSpouse",
        "$n.spouseIncRaw",
        "$p.zero"
      ]
    },
    {
      "id": "spouseResRaw",
      "op": "lookup.range",
      "args": [
        "$p.spouseResRanges",
        "$n.salaryIncomeJpy"
      ]
    },
    {
      "id": "spouseResDedJpy",
      "op": "logic.if",
      "args": [
        "$n.hasSpouse",
        "$n.spouseResRaw",
        "$p.zero"
      ]
    },
    {
      "id": "genDepIncJpy",
      "op": "math.mul",
      "args": [
        "$in.generalDependents",
        "$p.genDepIncUnit"
      ]
    },
    {
      "id": "specDepIncJpy",
      "op": "math.mul",
      "args": [
        "$in.specificDependents",
        "$p.specDepIncUnit"
      ]
    },
    {
      "id": "depIncDedJpy",
      "op": "math.add",
      "args": [
        "$n.genDepIncJpy",
        "$n.specDepIncJpy"
      ]
    },
    {
      "id": "genDepResJpy",
      "op": "math.mul",
      "args": [
        "$in.generalDependents",
        "$p.genDepResUnit"
      ]
    },
    {
      "id": "specDepResJpy",
      "op": "math.mul",
      "args": [
        "$in.specificDependents",
        "$p.specDepResUnit"
      ]
    },
    {
      "id": "depResDedJpy",
      "op": "math.add",
      "args": [
        "$n.genDepResJpy",
        "$n.specDepResJpy"
      ]
    },
    {
      "id": "incDedSum",
      "op": "agg.sum",
      "args": [
        "$n.socialInsJpy",
        "$n.incBasicDedJpy",
        "$n.spouseIncDedJpy",
        "$n.depIncDedJpy",
        "$in.idecoAnnualJpy"
      ]
    },
    {
      "id": "taxableIncRaw",
      "op": "math.sub",
      "args": [
        "$n.salaryIncomeJpy",
        "$n.incDedSum"
      ]
    },
    {
      "id": "taxableIncNonNeg",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.taxableIncRaw"
      ]
    },
    {
      "id": "taxableIncJpy",
      "op": "round.clamp",
      "step": "1000",
      "rounding": "FLOOR",
      "args": [
        "$n.taxableIncNonNeg"
      ]
    },
    {
      "id": "resDedSum",
      "op": "agg.sum",
      "args": [
        "$n.socialInsJpy",
        "$n.resBasicDedJpy",
        "$n.spouseResDedJpy",
        "$n.depResDedJpy",
        "$in.idecoAnnualJpy"
      ]
    },
    {
      "id": "taxableResRaw",
      "op": "math.sub",
      "args": [
        "$n.salaryIncomeJpy",
        "$n.resDedSum"
      ]
    },
    {
      "id": "taxableResNonNeg",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.taxableResRaw"
      ]
    },
    {
      "id": "taxableResJpy",
      "op": "round.clamp",
      "step": "1000",
      "rounding": "FLOOR",
      "args": [
        "$n.taxableResNonNeg"
      ]
    },
    {
      "id": "hasTaxableRes",
      "op": "logic.gt",
      "args": [
        "$n.taxableResJpy",
        "$p.zero"
      ]
    },
    {
      "id": "resLevyGross",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.taxableResJpy",
        "$p.ten",
        "$p.hundred"
      ]
    },
    {
      "id": "eligibleAdjCredit",
      "op": "logic.lte",
      "args": [
        "$n.salaryIncomeJpy",
        "$p.adjCreditIncomeCap"
      ]
    },
    {
      "id": "adjCreditApplied",
      "op": "logic.if",
      "args": [
        "$n.eligibleAdjCredit",
        "$p.adjCreditJpy",
        "$p.zero"
      ]
    },
    {
      "id": "resLevyAfterAdjRaw",
      "op": "math.sub",
      "args": [
        "$n.resLevyGross",
        "$n.adjCreditApplied"
      ]
    },
    {
      "id": "resLevyAfterAdj",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.resLevyAfterAdjRaw"
      ]
    },
    {
      "id": "estResidentLevyJpy",
      "op": "logic.if",
      "args": [
        "$n.hasTaxableRes",
        "$n.resLevyAfterAdj",
        "$p.zero"
      ]
    },
    {
      "id": "estMarginalRatePct",
      "op": "lookup.range",
      "args": [
        "$p.marginalRateRanges",
        "$n.taxableIncJpy"
      ]
    },
    {
      "id": "directRateNum",
      "op": "lookup.exact",
      "args": [
        "$p.directRateTable",
        "$in.directMarginalRatePct"
      ]
    },
    {
      "id": "residentLevyRaw",
      "op": "logic.if",
      "args": [
        "$n.isDirectMode",
        "$in.directResidentLevyJpy",
        "$n.estResidentLevyJpy"
      ]
    },
    {
      "id": "residentTaxIncomeLevyJpy",
      "op": "math.add",
      "args": [
        "$n.residentLevyRaw",
        "$p.zero"
      ]
    },
    {
      "id": "marginalRateRaw",
      "op": "logic.if",
      "args": [
        "$n.isDirectMode",
        "$n.directRateNum",
        "$n.estMarginalRatePct"
      ]
    },
    {
      "id": "marginalIncomeTaxRatePct",
      "op": "math.add",
      "args": [
        "$n.marginalRateRaw",
        "$p.zero"
      ]
    },
    {
      "id": "hasResidentLevy",
      "op": "logic.gt",
      "args": [
        "$n.residentTaxIncomeLevyJpy",
        "$p.zero"
      ]
    },
    {
      "id": "rateTimesSurtax",
      "op": "math.mul",
      "args": [
        "$n.marginalIncomeTaxRatePct",
        "$p.surtaxScale"
      ]
    },
    {
      "id": "denomScaled",
      "op": "math.sub",
      "args": [
        "$p.ninetyThousand",
        "$n.rateTimesSurtax"
      ]
    },
    {
      "id": "specialBaseJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.residentTaxIncomeLevyJpy",
        "$p.twentyThousand",
        "$n.denomScaled"
      ]
    },
    {
      "id": "exactLimitIfPos",
      "op": "math.add",
      "args": [
        "$n.specialBaseJpy",
        "$p.selfBurdenJpy"
      ]
    },
    {
      "id": "exactLimitRaw",
      "op": "logic.if",
      "args": [
        "$n.hasResidentLevy",
        "$n.exactLimitIfPos",
        "$p.zero"
      ]
    },
    {
      "id": "exactLimitJpy",
      "op": "math.add",
      "args": [
        "$n.exactLimitRaw",
        "$p.zero"
      ]
    },
    {
      "id": "selfBurdenRaw",
      "op": "logic.if",
      "args": [
        "$n.hasResidentLevy",
        "$p.selfBurdenJpy",
        "$p.zero"
      ]
    },
    {
      "id": "selfBurdenAppliedJpy",
      "op": "math.add",
      "args": [
        "$n.selfBurdenRaw",
        "$p.zero"
      ]
    },
    {
      "id": "taxCreditRaw",
      "op": "math.sub",
      "args": [
        "$n.exactLimitJpy",
        "$n.selfBurdenAppliedJpy"
      ]
    },
    {
      "id": "taxCreditTotalJpy",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.taxCreditRaw"
      ]
    },
    {
      "id": "incomeTaxRefundJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.taxCreditTotalJpy",
        "$n.rateTimesSurtax",
        "$p.hundredThousand"
      ]
    },
    {
      "id": "residentBasicCreditJpy",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.taxCreditTotalJpy",
        "$p.ten",
        "$p.hundred"
      ]
    },
    {
      "id": "incPlusBasicCredit",
      "op": "math.add",
      "args": [
        "$n.incomeTaxRefundJpy",
        "$n.residentBasicCreditJpy"
      ]
    },
    {
      "id": "resSpecialRaw",
      "op": "math.sub",
      "args": [
        "$n.taxCreditTotalJpy",
        "$n.incPlusBasicCredit"
      ]
    },
    {
      "id": "residentSpecialCreditJpy",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.resSpecialRaw"
      ]
    },
    {
      "id": "safetyBufferNum",
      "op": "lookup.exact",
      "args": [
        "$p.safetyPctTable",
        "$in.safetyBufferPct"
      ]
    },
    {
      "id": "safeLimitRaw",
      "op": "math.mulDivRound",
      "rounding": "FLOOR",
      "args": [
        "$n.exactLimitJpy",
        "$n.safetyBufferNum",
        "$p.hundred"
      ]
    },
    {
      "id": "safeLimitFloored",
      "op": "round.clamp",
      "step": "1000",
      "rounding": "FLOOR",
      "args": [
        "$n.safeLimitRaw"
      ]
    },
    {
      "id": "hasAboveSelfBurden",
      "op": "logic.gt",
      "args": [
        "$n.exactLimitJpy",
        "$p.selfBurdenJpy"
      ]
    },
    {
      "id": "safeLimitChosen",
      "op": "logic.if",
      "args": [
        "$n.hasAboveSelfBurden",
        "$n.safeLimitFloored",
        "$p.zero"
      ]
    },
    {
      "id": "safeLimitJpy",
      "op": "math.add",
      "args": [
        "$n.safeLimitChosen",
        "$p.zero"
      ]
    },
    {
      "id": "isZeroLimit",
      "op": "logic.eq",
      "args": [
        "$n.exactLimitJpy",
        "$p.zero"
      ]
    },
    {
      "id": "isZeroIncomeTax",
      "op": "logic.eq",
      "args": [
        "$n.marginalIncomeTaxRatePct",
        "$p.zero"
      ]
    },
    {
      "id": "stSalarySub",
      "op": "logic.if",
      "args": [
        "$n.isZeroIncomeTax",
        {
          "literal": "INCOME_TAX_ZERO_WALL"
        },
        {
          "literal": "SALARY_ESTIMATE_2026"
        }
      ]
    },
    {
      "id": "stNonZero",
      "op": "logic.if",
      "args": [
        "$n.isDirectMode",
        {
          "literal": "DIRECT_EXACT"
        },
        "$n.stSalarySub"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.isZeroLimit",
        {
          "literal": "NO_TAX_CAPACITY"
        },
        "$n.stNonZero"
      ]
    }
  ],
  "outputs": [
    {
      "id": "status",
      "ref": "$n.status",
      "type": "text",
      "primary": false
    },
    {
      "id": "exactLimitJpy",
      "ref": "$n.exactLimitJpy",
      "type": "money",
      "primary": true
    },
    {
      "id": "safeLimitJpy",
      "ref": "$n.safeLimitJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "selfBurdenAppliedJpy",
      "ref": "$n.selfBurdenAppliedJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxCreditTotalJpy",
      "ref": "$n.taxCreditTotalJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "incomeTaxRefundJpy",
      "ref": "$n.incomeTaxRefundJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "residentBasicCreditJpy",
      "ref": "$n.residentBasicCreditJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "residentSpecialCreditJpy",
      "ref": "$n.residentSpecialCreditJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "residentTaxIncomeLevyJpy",
      "ref": "$n.residentTaxIncomeLevyJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "marginalIncomeTaxRatePct",
      "ref": "$n.marginalIncomeTaxRatePct",
      "type": "integer",
      "primary": false
    },
    {
      "id": "salaryDedJpy",
      "ref": "$n.salaryDedJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "incBasicDedJpy",
      "ref": "$n.incBasicDedJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "socialInsJpy",
      "ref": "$n.socialInsJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableIncJpy",
      "ref": "$n.taxableIncJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableResJpy",
      "ref": "$n.taxableResJpy",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
