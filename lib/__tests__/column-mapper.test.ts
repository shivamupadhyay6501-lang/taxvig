/**
 * Test cases for Universal Column Mapper
 * Run with: npm test (if you have Jest configured)
 */

import { fuzzyMatchHeader, autoMapColumns, MAPPING_DICTIONARY } from '../column-mapper';

describe('Universal Column Mapper', () => {
  describe('fuzzyMatchHeader', () => {
    it('should return 100 for exact match', () => {
      const score = fuzzyMatchHeader('GSTIN', MAPPING_DICTIONARY.vendor_gstin);
      expect(score).toBe(100);
    });

    it('should return 80 for contains match', () => {
      const score = fuzzyMatchHeader('Vendor GSTIN', MAPPING_DICTIONARY.vendor_gstin);
      expect(score).toBe(80);
    });

    it('should return 60 for partial match', () => {
      const score = fuzzyMatchHeader('GST', MAPPING_DICTIONARY.vendor_gstin);
      expect(score).toBe(60);
    });

    it('should return 0 for no match', () => {
      const score = fuzzyMatchHeader('Random Column', MAPPING_DICTIONARY.vendor_gstin);
      expect(score).toBe(0);
    });
  });

  describe('autoMapColumns - Tally Format', () => {
    it('should auto-map Tally export columns', () => {
      const tallyHeaders = [
        'Vch No',
        'Date',
        'Party GSTIN',
        'Party Name',
        'Taxable Value',
        'CGST Amt',
        'SGST Amt',
        'IGST Amt',
      ];

      const mappings = autoMapColumns(tallyHeaders);

      expect(mappings.invoice_no.excelColumn).toBe('Vch No');
      expect(mappings.invoice_no.confidence).toBeGreaterThanOrEqual(60);
      
      expect(mappings.invoice_date.excelColumn).toBe('Date');
      expect(mappings.invoice_date.confidence).toBe(100);
      
      expect(mappings.vendor_gstin.excelColumn).toBe('Party GSTIN');
      expect(mappings.vendor_gstin.confidence).toBeGreaterThanOrEqual(80);
    });
  });

  describe('autoMapColumns - GSTR-2B Format', () => {
    it('should auto-map GSTR-2B columns', () => {
      const gstr2bHeaders = [
        'Invoice Number',
        'Invoice Date',
        'Supplier GSTIN',
        'Supplier Name',
        'Taxable Value',
        'CGST',
        'SGST',
        'IGST',
        'Place of Supply',
      ];

      const mappings = autoMapColumns(gstr2bHeaders);

      expect(mappings.invoice_no.excelColumn).toBe('Invoice Number');
      expect(mappings.invoice_no.confidence).toBe(100);
      
      expect(mappings.vendor_gstin.excelColumn).toBe('Supplier GSTIN');
      expect(mappings.vendor_gstin.confidence).toBeGreaterThanOrEqual(80);
      
      expect(mappings.pos.excelColumn).toBe('Place of Supply');
      expect(mappings.pos.confidence).toBeGreaterThanOrEqual(80);
    });
  });

  describe('autoMapColumns - Marg Format', () => {
    it('should auto-map Marg software columns', () => {
      const margHeaders = [
        'Bill No',
        'Bill Date',
        'Party GST No',
        'Party',
        'Assessed Value',
        'Central Tax',
        'State Tax',
        'Integrated Tax',
      ];

      const mappings = autoMapColumns(margHeaders);

      expect(mappings.invoice_no.excelColumn).toBe('Bill No');
      expect(mappings.invoice_no.confidence).toBeGreaterThanOrEqual(60);
      
      expect(mappings.taxable_value.excelColumn).toBe('Assessed Value');
      expect(mappings.taxable_value.confidence).toBeGreaterThanOrEqual(60);
    });
  });

  describe('autoMapColumns - Busy Format', () => {
    it('should auto-map Busy software columns', () => {
      const busyHeaders = [
        'Doc No',
        'Doc Date',
        'Vendor GSTIN',
        'Vendor',
        'Amount',
        'CGST Amount',
        'SGST Amount',
        'IGST Amount',
      ];

      const mappings = autoMapColumns(busyHeaders);

      expect(mappings.invoice_no.excelColumn).toBe('Doc No');
      expect(mappings.invoice_no.confidence).toBeGreaterThanOrEqual(60);
      
      expect(mappings.vendor_name.excelColumn).toBe('Vendor');
      expect(mappings.vendor_name.confidence).toBeGreaterThanOrEqual(60);
    });
  });
});

// Example usage demonstration
console.log('=== Universal Mapper Demo ===\n');

const exampleHeaders = [
  'Vch No',
  'Date',
  'Party GSTIN',
  'Party Name',
  'Taxable Value',
  'CGST Amt',
  'SGST Amt',
  'IGST Amt',
];

console.log('Input Headers:', exampleHeaders);
console.log('\nAuto-Mapped Results:\n');

const results = autoMapColumns(exampleHeaders);
Object.entries(results).forEach(([field, mapping]) => {
  if (mapping.confidence > 0) {
    console.log(`${field.padEnd(20)} → ${mapping.excelColumn.padEnd(20)} (${mapping.confidence}% confidence)`);
  }
});
