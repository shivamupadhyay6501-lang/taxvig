import * as XLSX from 'xlsx';
import { TallyInvoice, GSTR2BInvoice } from '@/types';

export interface ColumnMapping {
  invoiceNumber: string;
  invoiceDate: string;
  vendorGSTIN: string;
  vendorName: string;
  taxableValue: string;
  cgst: string;
  sgst: string;
  igst: string;
  totalTax?: string;
  totalAmount?: string;
}

/**
 * REAL-WORLD Excel Parser
 * Handles messy GST portal exports with:
 * - Merged cells
 * - Empty rows
 * - Header rows with formatting
 * - Multiple sheets
 * - Date formatting issues
 * - Special characters
 * - Currency symbols
 */
export function parseExcelFile(file: File): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { 
          type: 'array',
          cellDates: true,
          cellNF: false,
          cellText: false,
          raw: false, // Convert to strings
        });
        
        console.log(`📊 Excel file has ${workbook.SheetNames.length} sheets:`, workbook.SheetNames);
        
        // Try to find the sheet with actual data (skip summary sheets)
        let targetSheet = workbook.Sheets[workbook.SheetNames[0]];
        let targetSheetName = workbook.SheetNames[0];
        
        // Look for sheets with keywords like "B2B", "GSTR", "Purchase", "Sales", "Invoice"
        for (const sheetName of workbook.SheetNames) {
          const lowerName = sheetName.toLowerCase();
          if (lowerName.includes('b2b') || 
              lowerName.includes('gstr') || 
              lowerName.includes('purchase') ||
              lowerName.includes('invoice') ||
              lowerName.includes('register') ||
              lowerName.includes('data')) {
            targetSheet = workbook.Sheets[sheetName];
            targetSheetName = sheetName;
            console.log(`✅ Using sheet: "${sheetName}"`);
            break;
          }
        }
        
        // Parse with aggressive cleaning
        const jsonData = XLSX.utils.sheet_to_json(targetSheet, { 
          raw: false, // Convert everything to strings first
          defval: '', // Default empty cells to empty string
          blankrows: false, // Skip blank rows
        });
        
        console.log(`📄 Parsed ${jsonData.length} rows from "${targetSheetName}"`);
        
        if (jsonData.length === 0) {
          console.warn('⚠️ No data found in sheet, trying first sheet with data...');
          // Try all sheets until we find one with data
          for (const sheetName of workbook.SheetNames) {
            const sheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { 
              raw: false,
              defval: '',
              blankrows: false,
            });
            if (data.length > 0) {
              console.log(`✅ Found data in sheet: "${sheetName}" (${data.length} rows)`);
              resolve(cleanExcelData(data));
              return;
            }
          }
          reject(new Error('No data found in any sheet'));
          return;
        }
        
        resolve(cleanExcelData(jsonData));
        
      } catch (error) {
        console.error('❌ Excel parsing failed:', error);
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file); // Use ArrayBuffer instead of deprecated BinaryString
  });
}

/**
 * Clean messy Excel data from GST portal AND Tally exports
 * Handles:
 * - Company headers in first 4-5 rows
 * - Journal entries (JRN) with negative values
 * - Sub-totals and empty lines
 * - Debit/Credit notes
 */
function cleanExcelData(jsonData: any[]): any[] {
  console.log(`🧹 Cleaning ${jsonData.length} raw rows...`);
  
  // STEP 1: Find where actual data starts (skip company headers)
  let dataStartIndex = 0;
  for (let i = 0; i < Math.min(10, jsonData.length); i++) {
    const row = jsonData[i];
    const values = Object.values(row);
    const firstValue = String(values[0] || '').toLowerCase();
    
    // Check if this looks like a header row (has "invoice", "voucher", "date", etc.)
    const headerKeywords = ['invoice', 'voucher', 'date', 'party', 'gstin', 'amount', 'vch'];
    const hasHeaderKeyword = headerKeywords.some(kw => firstValue.includes(kw));
    
    if (hasHeaderKeyword) {
      dataStartIndex = i + 1; // Data starts after this header row
      console.log(`📍 Found header row at index ${i}, data starts at ${dataStartIndex}`);
      break;
    }
  }
  
  // If no header found, assume data starts at row 0
  if (dataStartIndex === 0) {
    console.log(`📍 No header row found, assuming data starts at row 0`);
  }
  
  // STEP 2: Clean and filter data
  const cleanedData = jsonData
    .slice(dataStartIndex) // Skip header rows
    .map((row: any, index: number) => {
      const cleanedRow: any = {};
      
      for (const [key, value] of Object.entries(row)) {
        // Clean column names - remove extra spaces, special chars
        const cleanKey = key
          .replace(/^\uFEFF/, '') // Remove BOM
          .replace(/\r\n/g, ' ') // Replace line breaks
          .replace(/\s+/g, ' ') // Normalize whitespace
          .trim();
        
        // Skip if key is empty or just numbers (Excel artifact)
        if (!cleanKey || /^__EMPTY/.test(cleanKey)) {
          continue;
        }
        
        // Clean values
        if (value === null || value === undefined || value === '') {
          cleanedRow[cleanKey] = '';
        } else if (typeof value === 'string') {
          // Remove extra whitespace, BOM, special characters
          const cleaned = value
            .replace(/^\uFEFF/, '') // Remove BOM
            .replace(/\r\n/g, ' ') // Replace line breaks
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
          cleanedRow[cleanKey] = cleaned;
        } else {
          cleanedRow[cleanKey] = String(value);
        }
      }
      
      return cleanedRow;
    })
    .filter((row, index) => {
      // Filter out completely empty rows
      const values = Object.values(row);
      const hasData = values.some(v => v !== '' && v !== null && v !== undefined);
      
      if (!hasData) {
        return false;
      }
      
      // Filter out sub-total rows (contain "total", "sub total", "grand total")
      const firstValue = String(values[0] || '').toLowerCase();
      if (firstValue.includes('total') || 
          firstValue.includes('sub-total') ||
          firstValue.includes('grand') ||
          firstValue === 'total:') {
        console.log(`🚫 Skipping sub-total row at index ${index}: "${firstValue}"`);
        return false;
      }
      
      // Filter out header rows that might have been included
      const headerKeywords = ['invoice number', 'voucher no', 'date', 'party name'];
      const looksLikeHeader = headerKeywords.some(kw => firstValue.includes(kw));
      if (looksLikeHeader) {
        console.log(`🚫 Skipping header row at index ${index}: "${firstValue}"`);
        return false;
      }
      
      // Filter out Journal entries (JRN) - these are not purchase invoices
      const voucherType = String(values[1] || '').toUpperCase();
      if (voucherType === 'JRN' || voucherType === 'JOURNAL') {
        console.log(`🚫 Skipping Journal entry at index ${index}`);
        return false;
      }
      
      // Keep Debit/Credit notes but log them
      if (voucherType === 'DBN' || voucherType === 'CRN' || 
          voucherType === 'DEBIT NOTE' || voucherType === 'CREDIT NOTE') {
        console.log(`⚠️ Including Debit/Credit note at index ${index}`);
      }
      
      return true;
    });
  
  console.log(`✅ Cleaned to ${cleanedData.length} valid rows (removed ${jsonData.length - cleanedData.length} rows)`);
  
  // Log first few rows for debugging
  if (cleanedData.length > 0) {
    console.log('📋 First row columns:', Object.keys(cleanedData[0]));
    console.log('📋 First row sample:', cleanedData[0]);
    if (cleanedData.length > 1) {
      console.log('📋 Second row sample:', cleanedData[1]);
    }
  }
  
  return cleanedData;
}

export function getExcelHeaders(file: File): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Find the sheet with data (same logic as parseExcelFile)
        let targetSheet = workbook.Sheets[workbook.SheetNames[0]];
        
        for (const sheetName of workbook.SheetNames) {
          const lowerName = sheetName.toLowerCase();
          if (lowerName.includes('b2b') || 
              lowerName.includes('gstr') || 
              lowerName.includes('purchase') ||
              lowerName.includes('invoice') ||
              lowerName.includes('register') ||
              lowerName.includes('data')) {
            targetSheet = workbook.Sheets[sheetName];
            break;
          }
        }
        
        const jsonData = XLSX.utils.sheet_to_json(targetSheet, { 
          header: 1,
          raw: false,
          blankrows: false,
        });
        
        // Find the first non-empty row (actual headers)
        let headers: string[] = [];
        for (const row of jsonData) {
          const rowArray = row as any[];
          const cleanHeaders = rowArray
            .map(h => String(h || '').trim())
            .filter(h => h && !/^__EMPTY/.test(h));
          
          if (cleanHeaders.length > 0) {
            headers = cleanHeaders;
            break;
          }
        }
        
        console.log(`📋 Found ${headers.length} headers:`, headers);
        resolve(headers);
      } catch (error) {
        console.error('❌ Header extraction failed:', error);
        reject(error);
      }
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parse amount from string - handles currency symbols, commas, negatives
 */
function parseAmount(value: any): number {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  
  const str = String(value)
    .replace(/[₹$,\s]/g, '') // Remove currency symbols and commas
    .replace(/\(/g, '-') // Convert (100) to -100
    .replace(/\)/g, '')
    .trim();
  
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Parse date from various formats including Tally's DD-Mon-YY
 */
function parseDate(value: any): string {
  if (!value) return '';
  
  const str = String(value).trim();
  
  // Already in YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.split(' ')[0]; // Remove time if present
  }
  
  // Try DD-Mon-YY (Tally format: 17-Jan-24)
  const ddMonYY = str.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{2})$/);
  if (ddMonYY) {
    const [, day, month, year] = ddMonYY;
    const months: { [key: string]: string } = {
      'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04', 'may': '05', 'jun': '06',
      'jul': '07', 'aug': '08', 'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
    };
    const monthNum = months[month.toLowerCase()];
    const fullYear = parseInt(year) < 50 ? `20${year}` : `19${year}`;
    return `${fullYear}-${monthNum}-${day.padStart(2, '0')}`;
  }
  
  // Try DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
  const ddmmyyyy = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (ddmmyyyy) {
    const [, day, month, year] = ddmmyyyy;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  
  // Try MM/DD/YYYY
  const mmddyyyy = str.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (mmddyyyy) {
    const [, month, day, year] = mmddyyyy;
    // Assume DD/MM/YYYY for Indian data
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  
  // Try parsing as Date object
  try {
    const date = new Date(str);
    if (!isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (e) {
    // Ignore
  }
  
  return str; // Return as-is if can't parse
}

export function mapDataToTallyInvoices(
  rawData: any[],
  mapping: ColumnMapping
): TallyInvoice[] {
  return rawData.map((row, index) => {
    try {
      const taxableValue = parseAmount(row[mapping.taxableValue]);
      const cgst = parseAmount(row[mapping.cgst]);
      const sgst = parseAmount(row[mapping.sgst]);
      const igst = parseAmount(row[mapping.igst]);
      const totalTax = mapping.totalTax 
        ? parseAmount(row[mapping.totalTax]) || (cgst + sgst + igst)
        : cgst + sgst + igst;
      const totalAmount = mapping.totalAmount
        ? parseAmount(row[mapping.totalAmount]) || (taxableValue + totalTax)
        : taxableValue + totalTax;

      return {
        invoiceNumber: String(row[mapping.invoiceNumber] || '').trim(),
        invoiceDate: parseDate(row[mapping.invoiceDate]),
        vendorGSTIN: String(row[mapping.vendorGSTIN] || '').trim().toUpperCase(),
        vendorName: String(row[mapping.vendorName] || '').trim(),
        taxableValue,
        cgst,
        sgst,
        igst,
        totalTax,
        totalAmount,
      };
    } catch (error) {
      console.error(`❌ Error mapping row ${index}:`, error, row);
      // Return a minimal valid invoice to avoid breaking the entire import
      return {
        invoiceNumber: String(row[mapping.invoiceNumber] || `ERROR-${index}`),
        invoiceDate: '',
        vendorGSTIN: '',
        vendorName: '',
        taxableValue: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        totalAmount: 0,
      };
    }
  });
}

export function mapDataToGSTR2B(
  rawData: any[],
  mapping: ColumnMapping & { pos?: string }
): GSTR2BInvoice[] {
  return rawData.map((row, index) => {
    try {
      const taxableValue = parseAmount(row[mapping.taxableValue]);
      const cgst = parseAmount(row[mapping.cgst]);
      const sgst = parseAmount(row[mapping.sgst]);
      const igst = parseAmount(row[mapping.igst]);
      const totalTax = mapping.totalTax 
        ? parseAmount(row[mapping.totalTax]) || (cgst + sgst + igst)
        : cgst + sgst + igst;

      return {
        invoiceNumber: String(row[mapping.invoiceNumber] || '').trim(),
        invoiceDate: parseDate(row[mapping.invoiceDate]),
        supplierGSTIN: String(row[mapping.vendorGSTIN] || '').trim().toUpperCase(),
        supplierName: String(row[mapping.vendorName] || '').trim(),
        taxableValue,
        cgst,
        sgst,
        igst,
        totalTax,
        pos: mapping.pos ? String(row[mapping.pos] || '').trim() : '',
      };
    } catch (error) {
      console.error(`❌ Error mapping row ${index}:`, error, row);
      // Return a minimal valid invoice
      return {
        invoiceNumber: String(row[mapping.invoiceNumber] || `ERROR-${index}`),
        invoiceDate: '',
        supplierGSTIN: '',
        supplierName: '',
        taxableValue: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        pos: '',
      };
    }
  });
}
