'use strict';

// Japanese Furusato Nozei cap & One-Stop 5-municipality pure calculation module.
// Based on 2025/2026 (Reiwa 7/8) standard salary income deduction & tax brackets.

const SALARY_DEDUCTION_FLOOR = 650000;
const RESIDENT_BASIC_DEDUCTION = 430000;
const RESIDENT_TAX_RATE = 0.10;
const RESIDENT_ADJUSTMENT_CREDIT = 2500;
const RECONSTRUCTION_RATE = 1.021;
const MORTGAGE_RESIDENT_CAP = 97500;
const SELF_BURDEN_YEN = 2000;
const ONESTOP_MAX_CITIES = 5;

function clampInt(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function calcSalaryDeduction(salaryYen) {
  if (salaryYen <= 0) return 0;
  if (salaryYen <= 1900000) return Math.min(salaryYen, SALARY_DEDUCTION_FLOOR);
  if (salaryYen <= 3600000) return Math.floor(salaryYen * 0.3 + 80000);
  if (salaryYen <= 6600000) return Math.floor(salaryYen * 0.2 + 440000);
  if (salaryYen <= 8500000) return Math.floor(salaryYen * 0.1 + 1100000);
  return 1950000;
}

function estimateSocialInsurance(salaryYen) {
  if (salaryYen <= 0) return 0;
  // Standard health + pension (~14.7%) up to pension cap (7.8M), then health+emp (~5.5%) up to 16.68M, then emp (0.55%).
  const tier1 = Math.min(salaryYen, 7800000) * 0.147;
  const tier2 = Math.max(0, Math.min(salaryYen, 16680000) - 7800000) * 0.055;
  const tier3 = Math.max(0, salaryYen - 16680000) * 0.0055;
  return Math.floor(tier1 + tier2 + tier3);
}

function calcIncomeBasicDeduction(totalIncome) {
  // 2025/2026 Reiwa 7/8 basic deduction schedule for income tax.
  if (totalIncome <= 1320000) return 950000;
  if (totalIncome <= 3360000) return 880000;
  if (totalIncome <= 4890000) return 680000;
  if (totalIncome <= 6550000) return 630000;
  if (totalIncome <= 23500000) return 580000;
  if (totalIncome <= 24000000) return 480000;
  if (totalIncome <= 24500000) return 320000;
  if (totalIncome <= 25000000) return 160000;
  return 0;
}

function calcSpouseDeduction(totalIncome) {
  if (totalIncome > 10000000) return { income: 0, resident: 0 };
  if (totalIncome > 9500000) return { income: 130000, resident: 110000 };
  if (totalIncome > 9000000) return { income: 260000, resident: 220000 };
  return { income: 380000, resident: 330000 };
}

function incomeTaxBracket(taxableIncome) {
  if (taxableIncome <= 0) return { rate: 0, deduction: 0 };
  if (taxableIncome <= 1949000) return { rate: 0.05, deduction: 0 };
  if (taxableIncome <= 3299000) return { rate: 0.10, deduction: 97500 };
  if (taxableIncome <= 6949000) return { rate: 0.20, deduction: 427500 };
  if (taxableIncome <= 8999000) return { rate: 0.23, deduction: 636000 };
  if (taxableIncome <= 17999000) return { rate: 0.33, deduction: 1536000 };
  if (taxableIncome <= 39999000) return { rate: 0.40, deduction: 2796000 };
  return { rate: 0.45, deduction: 4796000 };
}

function calcFurusatoCap(rawInput = {}) {
  const salaryYen = clampInt(rawInput.salaryYen ?? 5000000, 0, 100000000);
  const hasSpouse = Boolean(rawInput.hasSpouse);
  const generalDeps = clampInt(rawInput.generalDeps ?? 0, 0, 10);
  const specificDeps = clampInt(rawInput.specificDeps ?? 0, 0, 10);
  const idecoYen = clampInt(rawInput.idecoYen ?? 0, 0, 1000000);
  const mortgageYen = clampInt(rawInput.mortgageYen ?? 0, 0, 1000000);
  const mortgageFirstYear = Boolean(rawInput.mortgageFirstYear);
  const safetyRatio = [0.85, 0.9, 0.95, 1].includes(Number(rawInput.safetyRatio))
    ? Number(rawInput.safetyRatio)
    : 0.9;

  if (salaryYen <= 1000000) {
    return {
      salaryYen,
      theoreticalCap: 0,
      safeCap: 0,
      safetyRatio,
      residentLevy: 0,
      marginalRate: 0,
      mortgageReduced: false,
      needsTaxReturnForMortgage: mortgageYen > 0 && mortgageFirstYear
    };
  }

  const salaryDeduction = calcSalaryDeduction(salaryYen);
  const salaryIncome = Math.max(0, salaryYen - salaryDeduction);
  const socialIns = estimateSocialInsurance(salaryYen);
  const spouse = hasSpouse ? calcSpouseDeduction(salaryIncome) : { income: 0, resident: 0 };

  const incomeBasic = calcIncomeBasicDeduction(salaryIncome);
  const incomeDeps = generalDeps * 380000 + specificDeps * 630000;
  const residentDeps = generalDeps * 330000 + specificDeps * 450000;

  const incomeTaxableRaw = Math.max(
    0,
    salaryIncome - socialIns - incomeBasic - spouse.income - incomeDeps - idecoYen
  );
  const incomeTaxable = Math.floor(incomeTaxableRaw / 1000) * 1000;

  const residentTaxableRaw = Math.max(
    0,
    salaryIncome - socialIns - RESIDENT_BASIC_DEDUCTION - spouse.resident - residentDeps - idecoYen
  );
  const residentTaxable = Math.floor(residentTaxableRaw / 1000) * 1000;

  const residentLevyBeforeMortgage = Math.max(
    0,
    Math.floor(residentTaxable * RESIDENT_TAX_RATE) - RESIDENT_ADJUSTMENT_CREDIT
  );

  if (residentLevyBeforeMortgage <= 0) {
    return {
      salaryYen,
      theoreticalCap: 0,
      safeCap: 0,
      safetyRatio,
      residentLevy: 0,
      marginalRate: 0,
      mortgageReduced: false,
      needsTaxReturnForMortgage: mortgageYen > 0 && mortgageFirstYear
    };
  }

  const bracket = incomeTaxBracket(incomeTaxable);
  const incomeTaxBeforeMortgage = Math.max(
    0,
    Math.floor((incomeTaxable * bracket.rate - bracket.deduction) * RECONSTRUCTION_RATE)
  );

  let effectiveCap = Math.floor(
    (residentLevyBeforeMortgage * 0.2) / (0.9 - bracket.rate * RECONSTRUCTION_RATE) + SELF_BURDEN_YEN
  );

  let mortgageReduced = false;
  if (mortgageYen > 0) {
    const unusedIncomeMortgage = Math.max(0, mortgageYen - incomeTaxBeforeMortgage);
    const mortgageOnResident = Math.min(
      unusedIncomeMortgage,
      MORTGAGE_RESIDENT_CAP,
      Math.floor(residentTaxable * 0.05)
    );
    const remainingResidentLevy = Math.max(0, residentLevyBeforeMortgage - mortgageOnResident);

    if (mortgageFirstYear) {
      // Under Kakutei Shinkoku, Furusato lowers income taxable first; if mortgage already consumes
      // income tax + the 97.5k resident cap, extra Furusato shifts unused mortgage out of credit range.
      const maxTaxCreditAvailable = incomeTaxBeforeMortgage + mortgageOnResident;
      if (mortgageYen >= maxTaxCreditAvailable && bracket.rate > 0) {
        const safeCeilingByMortgage = Math.max(
          0,
          Math.floor(remainingResidentLevy / (1 - bracket.rate * RECONSTRUCTION_RATE)) + SELF_BURDEN_YEN
        );
        if (safeCeilingByMortgage < effectiveCap) {
          effectiveCap = safeCeilingByMortgage;
          mortgageReduced = true;
        }
      } else if (remainingResidentLevy + SELF_BURDEN_YEN < effectiveCap) {
        effectiveCap = Math.max(0, remainingResidentLevy + SELF_BURDEN_YEN);
        mortgageReduced = true;
      }
    } else {
      // One-Stop Exception: 100% credited from resident tax, capped by remaining resident tax.
      const maxByRemaining = remainingResidentLevy > 0 ? remainingResidentLevy + SELF_BURDEN_YEN : 0;
      if (maxByRemaining < effectiveCap) {
        effectiveCap = maxByRemaining;
        mortgageReduced = true;
      }
    }
  }

  const theoreticalCap = effectiveCap <= SELF_BURDEN_YEN ? 0 : Math.floor(effectiveCap / 1000) * 1000;
  const safeCap = theoreticalCap <= SELF_BURDEN_YEN
    ? 0
    : Math.max(0, Math.floor((theoreticalCap * safetyRatio) / 1000) * 1000);

  return {
    salaryYen,
    theoreticalCap,
    safeCap,
    safetyRatio,
    residentLevy: residentLevyBeforeMortgage,
    marginalRate: bracket.rate,
    mortgageReduced,
    needsTaxReturnForMortgage: mortgageYen > 0 && mortgageFirstYear
  };
}

function normalizeCityName(name) {
  return String(name ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
}

function summarizeDonations(donations = [], taxYear = null) {
  const list = Array.isArray(donations) ? donations : [];
  const filtered = taxYear == null
    ? list
    : list.filter(item => Number(item?.year) === Number(taxYear));

  const cityMap = new Map();
  let totalAmount = 0;
  let pendingCount = 0;
  let submittedCount = 0;
  let completedCount = 0;

  for (const item of filtered) {
    if (!item || typeof item !== 'object') continue;
    const city = normalizeCityName(item.city);
    const amount = Math.max(0, Math.round(Number(item.amount) || 0));
    const status = ['pending', 'submitted', 'done'].includes(item.status) ? item.status : 'pending';
    totalAmount += amount;
    if (status === 'pending') pendingCount++;
    else if (status === 'submitted') submittedCount++;
    else completedCount++;

    if (city) {
      const key = city.toLowerCase();
      const prev = cityMap.get(key) || { name: city, count: 0, amount: 0, pending: 0 };
      prev.count += 1;
      prev.amount += amount;
      if (status === 'pending') prev.pending += 1;
      cityMap.set(key, prev);
    }
  }

  const cities = [...cityMap.values()];
  const uniqueCities = cities.length;
  return {
    donationCount: filtered.length,
    totalAmount,
    uniqueCities,
    remainingSlots: Math.max(0, ONESTOP_MAX_CITIES - uniqueCities),
    overOneStopLimit: uniqueCities > ONESTOP_MAX_CITIES,
    pendingCount,
    submittedCount,
    completedCount,
    cities
  };
}

function getDeadlineCountdown(now = new Date()) {
  const d = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();
  const inEarlyJan = m === 0 && day <= 10;
  const targetYear = inEarlyJan ? y : y + 1;
  const donationYear = targetYear - 1;
  const todayMidnight = Date.UTC(y, m, day);
  const targetMidnight = Date.UTC(targetYear, 0, 10);
  const daysLeft = Math.max(0, Math.round((targetMidnight - todayMidnight) / 86400000));
  return {
    donationYear,
    deadlineYear: targetYear,
    deadlineLabel: `${targetYear}-01-10`,
    daysLeft,
    isUrgent: daysLeft <= 20
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    ONESTOP_MAX_CITIES,
    calcSalaryDeduction,
    calcFurusatoCap,
    normalizeCityName,
    summarizeDonations,
    getDeadlineCountdown
  };
}
