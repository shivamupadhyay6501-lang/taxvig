/**
 * Universal Column Mapper
 * Smart fuzzy matching for Excel columns with memory
 */

export interface MappingDictionary {
  [key: string]: string[];
}

// Professional keyword dictionary for instant recognition
export const MAPPING_DICTIONARY: MappingDictionary = {
  invoice_no: ['inv', 'bill', 'doc', 'voucher', 'vch', 'number', 'no', 'invoice'],
  invoice_date: ['date', 'dt', 'period', 'invoice date', 'bill date', 'doc date'],
  vendor_gstin: ['gstin', 'gst no', 'gst number', 'gstin no', 'vendor gstin', 'party gstin', 'supplier gstin', 'registration no', 'registration number', 'tax id', 'tin'],
  vendor_name: ['name', 'party name', 'supplier name', 'vendor name', 'party', 'vendor', 'supplier', 'customer name', 'ledger name'],
  taxable_value: ['taxable', 'value', 'ass', 'amount', 'amt', 'base', 'assessed', 'taxable value', 'taxable amount'],
  cgst: ['cgst', 'central', 'cgst amount', 'cgst amt'],
  sgst: ['sgst', 'state', 'sgst amount', 'sgst amt'],
  igst: ['igst', 'integrated', 'igst amount', 'igst amt'],
  total_tax: ['tax', 'total tax', 'gst', 'total gst', 'tax amount'],
  total_amount: ['total', 'gross', 'total amount', 'invoice value', 'bill amount'],
  pos: ['pos', 'place of supply', 'state', 'supply state'],
};

export interface FieldMapping {
  taxvigField: string;
  excelColumn: string;
  confidence: number; // 0-100
}

export interface SavedMapping {
  id?: string;
  user_id: string;
  client_id: string;
  file_type: 'tally' | 'gstr2b';
  mapping: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

/**
 * Fuzzy match a header against keywords
 * Returns confidence score 0-100
 */
export function fuzzyMatchHeader(header: string, keywords: string[]): number {
  const normalizedHeader = header.toLowerCase().trim();
  
  // Exact match = 100
  if (keywords.some(kw => normalizedHeader === kw.toLowerCase())) {
    return 100;
  }
  
  // Contains keyword = 80
  if (keywords.some(kw => normalizedHeader.includes(kw.toLowerCase()))) {
    return 80;
  }
  
  // Keyword contains header = 60
  if (keywords.some(kw => kw.toLowerCase().includes(normalizedHeader))) {
    return 60;
  }
  
  // Partial word match = 40
  const headerWords = normalizedHeader.split(/[\s_-]+/);
  const hasPartialMatch = keywords.some(kw => 
    headerWords.some(word => kw.toLowerCase().includes(word) || word.includes(kw.toLowerCase()))
  );
  
  if (hasPartialMatch) {
    return 40;
  }
  
  return 0;
}

/**
 * Auto-map Excel headers to TaxVig fields using fuzzy logic
 * Can accept custom dictionary with user's keywords
 */
export function autoMapColumns(
  excelHeaders: string[],
  customDictionary?: MappingDictionary
): Record<string, FieldMapping> {
  const mappings: Record<string, FieldMapping> = {};
  const dictionary = customDictionary || MAPPING_DICTIONARY;
  
  Object.entries(dictionary).forEach(([taxvigField, keywords]) => {
    let bestMatch = { column: '', confidence: 0 };
    
    excelHeaders.forEach(header => {
      const confidence = fuzzyMatchHeader(header, keywords);
      if (confidence > bestMatch.confidence) {
        bestMatch = { column: header, confidence };
      }
    });
    
    mappings[taxvigField] = {
      taxvigField,
      excelColumn: bestMatch.column,
      confidence: bestMatch.confidence,
    };
  });
  
  return mappings;
}

/**
 * Get sample data from first row for preview
 */
export function getSampleData(rawData: any[], columnName: string): string {
  if (!rawData || rawData.length === 0) return '';
  const value = rawData[0][columnName];
  if (value === undefined || value === null) return '';
  return String(value).substring(0, 50); // Truncate long values
}

/**
 * Validate that all required fields are mapped
 */
export function validateMapping(
  mapping: Record<string, string>,
  requiredFields: string[]
): { valid: boolean; missing: string[] } {
  const missing = requiredFields.filter(field => !mapping[field] || mapping[field] === '');
  return {
    valid: missing.length === 0,
    missing,
  };
}

/**
 * Convert mapping to standard format for processing
 */
export function convertToStandardFormat(
  rawData: any[],
  mapping: Record<string, string>
): any[] {
  return rawData.map(row => {
    const standardRow: any = {};
    Object.entries(mapping).forEach(([taxvigField, excelColumn]) => {
      if (excelColumn) {
        standardRow[taxvigField] = row[excelColumn];
      }
    });
    return standardRow;
  });
}

/**
 * Get field display name for UI
 */
export function getFieldDisplayName(field: string): string {
  const displayNames: Record<string, string> = {
    invoice_no: 'Invoice Number',
    invoice_date: 'Invoice Date',
    vendor_gstin: 'Vendor GSTIN',
    vendor_name: 'Vendor Name',
    taxable_value: 'Taxable Value',
    cgst: 'CGST Amount',
    sgst: 'SGST Amount',
    igst: 'IGST Amount',
    total_tax: 'Total Tax',
    total_amount: 'Total Amount',
    pos: 'Place of Supply',
  };
  return displayNames[field] || field;
}

/**
 * Get required fields for each file type
 */
export function getRequiredFields(fileType: 'tally' | 'gstr2b'): string[] {
  const commonFields = ['invoice_no', 'invoice_date', 'vendor_gstin', 'taxable_value'];
  
  if (fileType === 'tally') {
    return [...commonFields, 'vendor_name'];
  }
  
  return [...commonFields];
}
