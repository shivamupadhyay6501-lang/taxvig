/**
 * Universal Column Mapper
 * Smart fuzzy matching for Excel columns with memory
 */

export interface MappingDictionary {
  [key: string]: string[];
}

// REAL-WORLD keyword dictionary - handles actual GST portal exports
export const MAPPING_DICTIONARY: MappingDictionary = {
  invoice_no: [
    // Common variations
    'invoice number', 'invoice no', 'inv no', 'bill no', 'bill number',
    'document number', 'doc no', 'voucher no', 'vch no',
    // GST Portal specific
    'invoice', 'bill', 'document', 'voucher',
    // Tally specific
    'ref', 'reference', 'vch', 'voucher number',
    // Short forms
    'inv', 'no', 'number', '#'
  ],
  invoice_date: [
    // Common variations
    'invoice date', 'bill date', 'date', 'doc date', 'document date',
    // GST Portal specific
    'date of invoice', 'invoice dt', 'bill dt',
    // Short forms
    'dt', 'period', 'dated'
  ],
  vendor_gstin: [
    // GST Portal exact headers
    'gstin/uin of supplier', 'gstin of supplier', 'supplier gstin',
    'gstin/uin', 'gstin', 'gst no', 'gst number', 'gstin no',
    // Tally variations
    'party gstin', 'vendor gstin', 'ledger gstin',
    'registration no', 'registration number', 'reg no',
    // Other variations
    'tax id', 'tin', 'pan', 'gst', 'uin',
    'supplier gst', 'vendor gst', 'party gst'
  ],
  vendor_name: [
    // GST Portal exact headers
    'trade/legal name of the supplier', 'trade name', 'legal name',
    'supplier name', 'name of supplier',
    // Tally variations
    'party name', 'vendor name', 'ledger name', 'account name',
    // Short forms
    'name', 'party', 'vendor', 'supplier', 'customer', 'ledger'
  ],
  taxable_value: [
    // GST Portal exact headers
    'taxable value', 'invoice value', 'value of supply',
    'taxable amount', 'assessed value',
    // Tally variations
    'value', 'amount', 'base amount', 'base value',
    // Short forms
    'taxable', 'ass value', 'ass amt', 'amt', 'val'
  ],
  cgst: [
    // GST Portal exact headers
    'central tax', 'cgst', 'cgst amount', 'central tax amount',
    // Variations
    'cgst amt', 'cgst value', 'central gst',
    // Short forms
    'central', 'ct'
  ],
  sgst: [
    // GST Portal exact headers
    'state/ut tax', 'state tax', 'sgst', 'sgst amount', 'ut tax',
    // Variations
    'sgst amt', 'sgst value', 'state gst', 'utgst',
    // Short forms
    'state', 'st', 'ut'
  ],
  igst: [
    // GST Portal exact headers
    'integrated tax', 'igst', 'igst amount', 'integrated tax amount',
    // Variations
    'igst amt', 'igst value', 'integrated gst',
    // Short forms
    'integrated', 'it'
  ],
  total_tax: [
    // Common variations
    'total tax', 'total gst', 'tax amount', 'gst amount',
    'total tax amount', 'total gst amount',
    // Short forms
    'tax', 'gst', 'total'
  ],
  total_amount: [
    // GST Portal exact headers
    'invoice value', 'total invoice value', 'gross amount',
    // Common variations
    'total amount', 'total', 'bill amount', 'grand total',
    // Short forms
    'gross', 'amount', 'value'
  ],
  pos: [
    // GST Portal exact headers
    'place of supply', 'pos', 'supply state', 'state of supply',
    // Variations
    'place', 'state', 'location'
  ],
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
