// @ts-nocheck
// Depreciation Engine for Fixed Assets (ERP-grade, IFRS-compliant)
// Supports: straight_line, declining_balance, double_declining, units_of_production, exponential_decline
// Pure, modular, API-ready. No UI logic. High precision. Scalable for monthly/yearly.

/**
 * @typedef {Object} AssetInput
 * @property {number} cost
 * @property {number} residualValue
 * @property {number} usefulLife
 * @property {string} method
 * @property {number} [rate]
 * @property {number} [totalUnits]
 * @property {{year:number, units:number}[]} [yearlyUsage]
 */

/**
 * @typedef {Object} DepreciationRow
 * @property {number} period
 * @property {number} depreciation
 * @property {number} accumulatedDepreciation
 * @property {number} bookValue
 * @property {number} [unitsUsed]
 */

/**
 * Main depreciation engine
 * @param {AssetInput} input
 * @returns {{ schedule: DepreciationRow[], summary: Object, validation: string[] }}
 */
export function calculateDepreciation(input) {
  const {
    cost,
    residualValue,
    usefulLife,
    method,
    rate,
    totalUnits,
    yearlyUsage = [],
  } = input;
  const schedule = [];
  const validation = [];
  let accumulatedDepreciation = 0;
  let bookValue = cost;
  let totalDepreciation = 0;
  let remainingUnits = totalUnits || 0;
  let completionPercentage = 0;
  let periods = usefulLife;
  let stop = false;

  // Helper: round to 2 decimals
  const round = v => Math.round((v + Number.EPSILON) * 100) / 100;

  // Units of Production
  if (method === 'units_of_production') {
    if (!totalUnits || !Array.isArray(yearlyUsage)) {
      validation.push('Missing totalUnits or yearlyUsage for units_of_production');
      return { schedule: [], summary: {}, validation };
    }
    const depreciationPerUnit = (cost - residualValue) / totalUnits;
    let usedUnits = 0;
    for (let i = 0; i < yearlyUsage.length; ++i) {
      const { year, units } = yearlyUsage[i];
      usedUnits += units;
      if (usedUnits > totalUnits) {
        validation.push('Units exceed total capacity');
        break;
      }
      let depreciation = round(units * depreciationPerUnit);
      accumulatedDepreciation = round(accumulatedDepreciation + depreciation);
      bookValue = round(cost - accumulatedDepreciation);
      if (bookValue < residualValue) {
        // Clamp to residual
        depreciation -= (residualValue - bookValue);
        bookValue = residualValue;
        stop = true;
      }
      schedule.push({
        period: year,
        depreciation,
        accumulatedDepreciation,
        bookValue,
        unitsUsed: units,
      });
      if (stop) break;
    }
    remainingUnits = totalUnits - usedUnits;
    completionPercentage = (usedUnits / totalUnits) * 100;
    totalDepreciation = accumulatedDepreciation;
    return {
      schedule,
      summary: {
        totalDepreciation,
        remainingDepreciation: round((cost - residualValue) - accumulatedDepreciation),
        bookValue,
        remainingUnits,
        completionPercentage: round(completionPercentage),
      },
      validation,
    };
  }

  // Exponential Decline (advanced)
  if (method === 'exponential_decline') {
    const expRate = 1 - Math.pow(residualValue / cost, 1 / usefulLife);
    for (let i = 1; i <= periods; ++i) {
      if (bookValue <= residualValue) {
        bookValue = residualValue;
        break;
      }
      let depreciation = round(bookValue * expRate);
      if (i === periods || bookValue - depreciation < residualValue) {
        depreciation = round(bookValue - residualValue);
        bookValue = residualValue;
      } else {
        bookValue = round(bookValue - depreciation);
      }
      accumulatedDepreciation = round(accumulatedDepreciation + depreciation);
      schedule.push({
        period: i,
        depreciation,
        accumulatedDepreciation,
        bookValue,
      });
      if (bookValue <= residualValue) break;
    }
    totalDepreciation = accumulatedDepreciation;
    return {
      schedule,
      summary: {
        totalDepreciation,
        remainingDepreciation: round((cost - residualValue) - accumulatedDepreciation),
        bookValue,
      },
      validation,
    };
  }

  // Declining Balance (manual rate)
  if (method === 'declining_balance') {
    if (!rate) {
      validation.push('Missing rate for declining_balance');
      return { schedule: [], summary: {}, validation };
    }
    for (let i = 1; i <= periods; ++i) {
      if (bookValue <= residualValue) {
        bookValue = residualValue;
        break;
      }
      let depreciation = round(bookValue * rate);
      if (i === periods || bookValue - depreciation < residualValue) {
        depreciation = round(bookValue - residualValue);
        bookValue = residualValue;
      } else {
        bookValue = round(bookValue - depreciation);
      }
      accumulatedDepreciation = round(accumulatedDepreciation + depreciation);
      schedule.push({
        period: i,
        depreciation,
        accumulatedDepreciation,
        bookValue,
      });
      if (bookValue <= residualValue) break;
    }
    totalDepreciation = accumulatedDepreciation;
    return {
      schedule,
      summary: {
        totalDepreciation,
        remainingDepreciation: round((cost - residualValue) - accumulatedDepreciation),
        bookValue,
      },
      validation,
    };
  }

  // Double Declining
  if (method === 'double_declining') {
    const dRate = (1 / usefulLife) * 2;
    for (let i = 1; i <= periods; ++i) {
      if (bookValue <= residualValue) {
        bookValue = residualValue;
        break;
      }
      let depreciation = round(bookValue * dRate);
      if (i === periods || bookValue - depreciation < residualValue) {
        depreciation = round(bookValue - residualValue);
        bookValue = residualValue;
      } else {
        bookValue = round(bookValue - depreciation);
      }
      accumulatedDepreciation = round(accumulatedDepreciation + depreciation);
      schedule.push({
        period: i,
        depreciation,
        accumulatedDepreciation,
        bookValue,
      });
      if (bookValue <= residualValue) break;
    }
    totalDepreciation = accumulatedDepreciation;
    return {
      schedule,
      summary: {
        totalDepreciation,
        remainingDepreciation: round((cost - residualValue) - accumulatedDepreciation),
        bookValue,
      },
      validation,
    };
  }

  // Straight Line
  if (method === 'straight_line' || method === 'straight') {
    const dep = round((cost - residualValue) / usefulLife);
    for (let i = 1; i <= periods; ++i) {
      if (bookValue <= residualValue) {
        bookValue = residualValue;
        break;
      }
      let depreciation = dep;
      if (i === periods || bookValue - depreciation < residualValue) {
        depreciation = round(bookValue - residualValue);
        bookValue = residualValue;
      } else {
        bookValue = round(bookValue - depreciation);
      }
      accumulatedDepreciation = round(accumulatedDepreciation + depreciation);
      schedule.push({
        period: i,
        depreciation,
        accumulatedDepreciation,
        bookValue,
      });
      if (bookValue <= residualValue) break;
    }
    totalDepreciation = accumulatedDepreciation;
    return {
      schedule,
      summary: {
        totalDepreciation,
        remainingDepreciation: round((cost - residualValue) - accumulatedDepreciation),
        bookValue,
      },
      validation,
    };
  }

  validation.push('Unknown depreciation method');
  return { schedule: [], summary: {}, validation };
}
