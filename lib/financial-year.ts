/**
 * Financial Year Utilities
 * Indian FY runs from April 1 to March 31
 */

/**
 * Get current financial year
 * Returns format: "2025-26" for FY 2025-26
 */
export function getCurrentFinancialYear(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 1-12

  // If month is Jan-Mar, FY is previous year
  // If month is Apr-Dec, FY is current year
  if (month >= 4) {
    // Apr-Dec: FY 2025-26 (if year is 2025)
    return `${year}-${String(year + 1).slice(-2)}`;
  } else {
    // Jan-Mar: FY 2024-25 (if year is 2025)
    return `${year - 1}-${String(year).slice(-2)}`;
  }
}

/**
 * Get financial year for a specific date
 */
export function getFinancialYearForDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;

  if (month >= 4) {
    return `${year}-${String(year + 1).slice(-2)}`;
  } else {
    return `${year - 1}-${String(year).slice(-2)}`;
  }
}

/**
 * Get list of recent financial years
 */
export function getRecentFinancialYears(count: number = 5): string[] {
  const current = getCurrentFinancialYear();
  const [startYear] = current.split('-').map(Number);
  
  const years: string[] = [];
  for (let i = 0; i < count; i++) {
    const year = startYear - i;
    years.push(`${year}-${String(year + 1).slice(-2)}`);
  }
  
  return years;
}

/**
 * Format financial year for display
 * "2025-26" → "FY 2025-26"
 */
export function formatFinancialYear(fy: string): string {
  return `FY ${fy}`;
}

/**
 * Get financial year start and end dates
 */
export function getFinancialYearDates(fy: string): { start: Date; end: Date } {
  const [startYear] = fy.split('-').map(y => parseInt(y.length === 2 ? `20${y}` : y));
  
  return {
    start: new Date(startYear, 3, 1), // April 1
    end: new Date(startYear + 1, 2, 31), // March 31
  };
}
