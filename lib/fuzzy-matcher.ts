/**
 * Fuzzy Matching Engine for GST Invoice Reconciliation
 * Handles typos, formatting differences, and partial matches
 */

// Clean string for comparison (remove special chars, spaces, lowercase)
export function cleanString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\/\-_\s]/g, '')
    .trim();
}

// Compare two invoice numbers with fuzzy logic
export function matchInvoiceNumber(inv1: string, inv2: string): boolean {
  const clean1 = cleanString(inv1);
  const clean2 = cleanString(inv2);
  return clean1 === clean2;
}

// Compare amounts with tolerance (handles rounding differences)
export function matchAmount(amount1: number, amount2: number, tolerance = 1): boolean {
  return Math.abs(amount1 - amount2) <= tolerance;
}

// Compare dates (handles different formats)
export function matchDate(date1: string, date2: string): boolean {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return d1.getTime() === d2.getTime();
}

// Levenshtein distance for fuzzy string matching
export function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}

// Calculate similarity percentage
export function calculateSimilarity(str1: string, str2: string): number {
  const distance = levenshteinDistance(cleanString(str1), cleanString(str2));
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 100 : ((maxLength - distance) / maxLength) * 100;
}
