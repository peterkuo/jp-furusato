# HANDOFF — jp-furusato

- **Status**: `PUBLISHED_LEGACY_UPGRADED` (`v003`, 2026 Reiwa 8 statutory fix + `calculator-kit v1.2` upgrade)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs jp-furusato`
- **Independent Jury 2.2 Audit**: `96/100 PASS` (Round 1, 0 P0 / 0 P1)

## Summary of 2026 Statutory Upgrade
- Replaced 2025 Reiwa 7 salary/basic deduction estimator (`tax.js`) with 2026 Reiwa 8 enacted NTA deductions (salary deduction floor ¥740,000 up to ¥2.2M, cap ¥1.95M; income tax basic deduction ¥1,040,000 / ¥670,000 / ¥620,000 + high-income phase-out; 2026-04 Tokyo Kyokai Kenpo 5.04% + Pension 9.15% + Emp Ins 0.50%).
- Added **Direct Resident Tax Notice Mode** (*住民税決定通知書から精密計算*) alongside **2026 Salary Estimate Mode**, backed by single-source-of-truth `tools/calculator-kit/descriptor.json` + compiled `calc.js` + 34 independent hand-calculated Oracles.
