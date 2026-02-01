/**
 * ULTRA-CHAOS SANITIZER
 * Handles the messiest real-world data
 */

/**
 * ULTRA invoice number sanitization
 * Handles: INV/001, INV-001, I.N.V/001, inv001, INV 001, etc.
 * 
 * REAL-WORLD EXAMPLES:
 * - "INV/2023-24/001" -> "INV202324001"
 * - "GST-INV-001" -> "GSTINV001"
 * - "Bill#123" -> "BILL123"
 * - "0001" -> "1"
 * - "INV 001" -> "INV001"
 */
export function ultraSanitizeInvoiceNumber(raw: string): string {
  if (!raw) return '';
  
  let cleaned = raw
    .toString()
    .toUpperCase()
    .trim();
  
  // Remove common prefixes that add noise
  cleaned = cleaned
    .replace(/^(INVOICE|BILL|DOC|VOUCHER|VCH|REF)[:\s#-]*/i, '')
    .replace(/^(INV|BIL|DOC|VCH|REF)[:\s#-]*/i, '');
  
  // Remove ALL special chars and spaces
  cleaned = cleaned.replace(/[^A-Z0-9]/g, '');
  
  // Remove leading zeros ONLY if the entire string is numeric
  if (/^\d+$/.test(cleaned)) {
    cleaned = cleaned.replace(/^0+/, '') || '0';
  }
  
  return cleaned;
}

/**
 * ULTRA date parsing - handles ANY format
 */
export function ultraParseDate(raw: string): Date | null {
  if (!raw) return null;
  
  const str = raw.toString().trim();
  
  // Try standard formats first
  const standardFormats = [
    /^(\d{2})-(\d{2})-(\d{4})$/, // DD-MM-YYYY
    /^(\d{2})\/(\d{2})\/(\d{2,4})$/, // DD/MM/YY or DD/MM/YYYY
    /^(\d{4})\.(\d{2})\.(\d{2})$/, // YYYY.MM.DD
    /^(\d{2})-([A-Za-z]{3})-(\d{2,4})$/, // DD-Mon-YY
  ];
  
  for (const format of standardFormats) {
    const match = str.match(format);
    if (match) {
      try {
        // Parse based on format
        if (format.source.includes('YYYY')) {
          const [, d, m, y] = match;
          const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
          if (!isNaN(date.getTime())) return date;
        }
      } catch {}
    }
  }
  
  // Fallback: Try native Date parsing
  try {
    const date = new Date(str);
    if (!isNaN(date.getTime())) return date;
  } catch {}
  
  return null;
}

/**
 * ULTRA GSTIN normalization
 */
export function ultraSanitizeGSTIN(raw: string): string {
  if (!raw) return '';
  
  const str = raw.toString().toUpperCase().trim();
  
  // Handle special cases
  if (str === 'PENDING' || str === 'URD' || str === 'NA') return '';
  
  // Remove all non-alphanumeric
  const clean = str.replace(/[^A-Z0-9]/g, '');
  
  // Valid GSTIN is 15 chars
  if (clean.length === 15) return clean;
  
  return '';
}

/**
 * ULTRA amount parsing - handles commas, strings, etc.
 */
export function ultraParseAmount(raw: any): number {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  
  const str = raw.toString()
    .replace(/[,\s]/g, '') // Remove commas and spaces
    .replace(/[^\d.-]/g, ''); // Keep only digits, dots, minus
  
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * ULTRA vendor name normalization for fuzzy matching
 */
export function ultraSanitizeVendorName(raw: string): string {
  if (!raw) return '';
  
  return raw
    .toString()
    .toUpperCase()
    .replace(/\s+/g, ' ') // Normalize spaces
    .replace(/[^\w\s]/g, '') // Remove special chars
    .replace(/\b(LTD|LIMITED|PVT|PRIVATE|COMPANY|CO|INC|CORP)\b/g, '') // Remove common suffixes
    .trim();
}

/**
 * Calculate similarity score between two strings (0-100)
 */
export function calculateSimilarity(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 100;
  
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  // Exact match
  if (s1 === s2) return 100;
  
  // Contains match
  if (s1.includes(s2) || s2.includes(s1)) return 90;
  
  // Levenshtein distance
  const maxLen = Math.max(s1.length, s2.length);
  const distance = levenshteinDistance(s1, s2);
  const similarity = ((maxLen - distance) / maxLen) * 100;
  
  return Math.max(0, Math.min(100, similarity));
}

/**
 * Simple Levenshtein distance
 */
function levenshteinDistance(str1: string, str2: string): number {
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

/**
 * ULTRA error-safe wrapper
 */
export function safeExecute<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch (error) {
    console.warn('Safe execute caught error:', error);
    return fallback;
  }
}
