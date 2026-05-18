// @ts-nocheck
// Custom hook for depreciation logic (IAS 16)
import { useState } from 'react';
import { calculateDepreciation } from './depreciationEngine';

// React hook for depreciation engine (ERP-grade)
export function useDepreciation() {
  const [schedule, setSchedule] = useState([]);
  const [summary, setSummary] = useState({});
  const [validation, setValidation] = useState([]);

  /**
   * Calculate and update depreciation state
   * @param {import('./depreciationEngine').AssetInput} params
   * @returns {{ schedule: any[], summary: any, validation: string[] }}
   */
  const calculate = (params) => {
    const result = calculateDepreciation(params);
    setSchedule(result.schedule);
    setSummary(result.summary);
    setValidation(result.validation);
    return result;
  };

  return { schedule, summary, validation, calculate };
}
